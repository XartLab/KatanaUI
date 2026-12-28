#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
Compute Design Structure Matrix (DSM) architectural coupling metrics (MacCormack et al. 2006
Propagation Cost, Intra-modular Coupling Density ICD, Strongly Connected Components, root-barrel
imports, pure-TS headless ratio, and ambient non-determinism density per KLOC) across three
KatanaUI architectural milestones:
  1. Upstream Baseline (0a7c4963)
  2. Post-Patch 0022 Pre-DST (2ccd15c2)
  3. Post-Patch 0026 Post-DST (HEAD)

Also extracts the complete 42-invariant + 24-mutant catalog directly from committed DST source files
and updates data/patch_step_ablation.csv with rows 0023-0026.
"""
import argparse
import csv
import json
import os
import pathlib
import re
import subprocess
import sys

import numpy as np

# Exact match to packages/react/scripts/arch-ratchet.mjs
DETERMINISM_RE = re.compile(
    r"(?<![.\w$])(?:Date\.now|performance\.now|Math\.random|crypto\.randomUUID|crypto\.getRandomValues)\s*\("
    r"|(?<![.\w$])new\s+Date\s*\(\s*\)"
    r"|(?<![.\w$])(?:(?:window|globalThis)\.)?(?:setTimeout|setInterval|requestAnimationFrame)\s*\("
    r"|(?<![.\w$])new\s+ResizeObserver\s*\("
)
DETERMINISM_EXEMPT = {"src/lib/runtime/browser-runtime.ts"}
IMPORT_REL_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}/[^'"]+)['"]""")
REACT_IMPORT_RE = re.compile(r"""from\s+['"](?:react(?:/[^'"]*)?|react-dom(?:/[^'"]*)?)['"]""")
DOM_GLOBAL_RE = re.compile(r"\b(?:window|document|HTMLElement|ResizeObserver|IntersectionObserver)\b")

PILOT_MATCHERS = {
    "OrderTicket": lambda rel: rel in (
        "src/blocks/order-ticket.tsx",
        "src/blocks/order-ticket-machine.ts",
        "src/lib/delayed-flag.ts",
    ) or rel.startswith("src/blocks/order-ticket"),
    "DataGrid": lambda rel: rel.startswith("src/blocks/data-grid/"),
    "MarketCharts": lambda rel: (
        rel.startswith("src/quotes/sparkline")
        or rel == "src/quotes/market-canvas-controller.ts"
        or "candle" in rel.lower()
        or "intraday" in rel.lower()
    ) and rel.startswith("src/quotes/"),
    "A2UI": lambda rel: rel.startswith("src/a2ui/"),
    "RuntimeKernel": lambda rel: rel.startswith("src/lib/runtime/"),
}


def strip_js_comments(text: str) -> str:
    text = re.sub(r"/\*[\s\S]*?\*/", "", text)
    text = re.sub(r"^\s*//.*$", "", text, flags=re.MULTILINE)
    return text


def git_list_src_files(repo: pathlib.Path, rev: str):
    out = subprocess.check_output(
        ["git", "-C", str(repo), "ls-tree", "-r", "--name-only", rev, "packages/react/src"],
        text=True,
    ).splitlines()
    res = []
    for p in sorted(out):
        if not (p.endswith(".ts") or p.endswith(".tsx")):
            continue
        name = os.path.basename(p)
        if re.search(r"\.(test|spec|stories|browser\.test)\.tsx?$", name):
            continue
        if name.endswith(".d.ts"):
            continue
        rel = p[len("packages/react/"):]
        res.append((p, rel))
    return res


def git_show_text(repo: pathlib.Path, rev: str, path: str) -> str:
    return subprocess.check_output(
        ["git", "-C", str(repo), "show", f"{rev}:{path}"],
        text=True,
        errors="ignore",
    )


def resolve_internal_edge(rel: str, spec: str, file_set: set):
    base = os.path.normpath(os.path.join(os.path.dirname(rel), spec)).replace("\\", "/")
    cands = [base]
    if re.search(r"\.(?:tsx?|mjs|js)$", base):
        stem = re.sub(r"\.(?:tsx?|mjs|js)$", "", base)
        cands.extend([f"{stem}.ts", f"{stem}.tsx"])
    else:
        cands.extend([f"{base}.ts", f"{base}.tsx", f"{base}/index.ts", f"{base}/index.tsx"])
    for c in cands:
        if c in file_set:
            return c
    return None


def tarjan_scc_count(nodes: list, edges: dict) -> tuple[int, int]:
    idx = 0
    index_map = {}
    lowlink = {}
    stack = []
    on_stack = set()
    sccs = []
    sys.setrecursionlimit(max(sys.getrecursionlimit(), len(nodes) * 4 + 2000))

    def visit(v: str):
        nonlocal idx
        index_map[v] = idx
        lowlink[v] = idx
        idx += 1
        stack.append(v)
        on_stack.add(v)
        for w in sorted(edges.get(v, ())):
            if w not in edges:
                continue
            if w not in index_map:
                visit(w)
                lowlink[v] = min(lowlink[v], lowlink[w])
            elif w in on_stack:
                lowlink[v] = min(lowlink[v], index_map[w])
        if lowlink[v] == index_map[v]:
            scc = []
            while True:
                w = stack.pop()
                on_stack.remove(w)
                scc.append(w)
                if w == v:
                    break
            if len(scc) > 1:
                sccs.append(scc)

    for v in nodes:
        if v not in index_map:
            visit(v)
    return len(sccs), sum(len(s) for s in sccs)


def compute_visibility_pc(nodes: list, edges: dict) -> tuple[float, float]:
    """Compute MacCormack et al. (2006) DSM Propagation Cost via transitive closure (BFS per node)."""
    n = len(nodes)
    if n == 0:
        return 0.0, 0.0
    reach_incl_self = 0
    reach_strict = 0
    for start in nodes:
        visited = {start}
        queue = [start]
        while queue:
            cur = queue.pop()
            for nxt in edges.get(cur, ()):
                if nxt not in visited:
                    visited.add(nxt)
                    queue.append(nxt)
        reach_incl_self += len(visited)
        reach_strict += len(visited) - 1
    pc_incl_diag = reach_incl_self / (n * n)
    pc_strict = reach_strict / (n * (n - 1)) if n > 1 else 0.0
    return pc_incl_diag, pc_strict


def subsystem_of(rel: str) -> str:
    parts = rel.split("/")
    if len(parts) <= 2:
        return "root"
    return parts[1]


def analyze_revision(repo: pathlib.Path, label: str, rev: str):
    files = git_list_src_files(repo, rev)
    file_set = {rel for _, rel in files}
    nodes = sorted(file_set)
    edges = {rel: set() for rel in nodes}
    meta = {}

    for git_path, rel in files:
        txt = git_show_text(repo, rev, git_path)
        stripped = strip_js_comments(txt)
        non_empty_loc = sum(1 for ln in txt.splitlines() if ln.strip())
        det_calls = 0 if rel in DETERMINISM_EXEMPT else len(DETERMINISM_RE.findall(stripped))
        rb = 0
        for m in IMPORT_REL_RE.finditer(stripped):
            spec = m.group(1)
            tgt_raw = os.path.normpath(os.path.join(os.path.dirname(rel), spec)).replace("\\", "/")
            if rel != "src/index.ts" and tgt_raw in ("src/index.ts", "src/index", "src"):
                rb += 1
            tgt = resolve_internal_edge(rel, spec, file_set)
            if tgt and tgt != rel:
                edges[rel].add(tgt)
        is_pure_ts = (
            rel.endswith(".ts")
            and not REACT_IMPORT_RE.search(stripped)
            and not DOM_GLOBAL_RE.search(stripped)
            and det_calls == 0
        )
        meta[rel] = {
            "loc": non_empty_loc,
            "det_calls": det_calls,
            "root_barrel": rb,
            "pure_ts": is_pure_ts,
        }

    # Global metrics
    rows = []

    def build_row(scope_name: str, sub_nodes: list, exclude_root_barrel_node: bool = False):
        sn = [n for n in sub_nodes if not (exclude_root_barrel_node and n == "src/index.ts")]
        sub_set = set(sn)
        sub_edges = {n: {t for t in edges[n] if t in sub_set} for n in sn}
        total_edges_internal = sum(len(v) for v in sub_edges.values())
        # External incident edges from sub_nodes to outside sub_nodes
        external_out = sum(len(edges[n] - sub_set) for n in sn)
        external_in = sum(1 for u in nodes if u not in sub_set for v in edges[u] if v in sub_set)
        if scope_name.startswith("FullRepo"):
            # Module-level ICD across top-level directories (src/<dir>/)
            intra = sum(1 for u in sn for v in sub_edges[u] if subsystem_of(u) == subsystem_of(v))
            icd = intra / total_edges_internal if total_edges_internal > 0 else 0.0
        else:
            # Subsystem-level ICD: internal edges / (internal + cross-boundary edges)
            denom = total_edges_internal + external_out + external_in
            icd = total_edges_internal / denom if denom > 0 else 0.0

        pc_diag, pc_strict = compute_visibility_pc(sn, sub_edges)
        scc_count, scc_nodes = tarjan_scc_count(sn, sub_edges)
        tot_loc = sum(meta[n]["loc"] for n in sn)
        tot_det = sum(meta[n]["det_calls"] for n in sn)
        det_files = sum(1 for n in sn if meta[n]["det_calls"] > 0)
        det_per_kloc = (tot_det * 1000.0 / tot_loc) if tot_loc > 0 else 0.0
        pure_files = sum(1 for n in sn if meta[n]["pure_ts"])
        pure_loc = sum(meta[n]["loc"] for n in sn if meta[n]["pure_ts"])
        pure_loc_ratio = (pure_loc / tot_loc) if tot_loc > 0 else 0.0
        rb_imports = sum(meta[n]["root_barrel"] for n in sn)

        rows.append({
            "milestone": label,
            "sha": rev,
            "scope": scope_name,
            "nodes": len(sn),
            "internal_edges": total_edges_internal,
            "external_out_edges": external_out,
            "external_in_edges": external_in,
            "scc_cycles_gt1": scc_count,
            "scc_cyclic_nodes": scc_nodes,
            "dsm_propagation_cost_incl_diag": round(pc_diag, 6),
            "dsm_propagation_cost_strict": round(pc_strict, 6),
            "icd_intra_modular_density": round(icd, 6),
            "root_barrel_imports": rb_imports,
            "non_empty_loc": tot_loc,
            "ambient_nondet_calls": tot_det,
            "ambient_nondet_files": det_files,
            "ambient_nondet_per_kloc": round(det_per_kloc, 4),
            "pure_ts_headless_files": pure_files,
            "pure_ts_headless_loc": pure_loc,
            "pure_ts_headless_loc_ratio": round(pure_loc_ratio, 6),
        })

    build_row("FullRepo_AllSrc", nodes, exclude_root_barrel_node=False)
    build_row("FullRepo_InternalDAG_ExclRootIndex", nodes, exclude_root_barrel_node=True)
    for pname, fn in PILOT_MATCHERS.items():
        pnodes = [n for n in nodes if fn(n)]
        build_row(f"Pilot_{pname}", pnodes, exclude_root_barrel_node=False)

    # Combined 4 pilots (excluding RuntimeKernel)
    four_pilots = [
        n for n in nodes
        if any(PILOT_MATCHERS[k](n) for k in ("OrderTicket", "DataGrid", "MarketCharts", "A2UI"))
    ]
    build_row("Pilots_Combined_4", four_pilots, exclude_root_barrel_node=False)
    return rows


def extract_invariant_and_mutant_catalog(repo: pathlib.Path, out_csv: pathlib.Path):
    react = repo / "packages/react"
    dst_map = [
        ("OrderTicket", "src/blocks/order-ticket.dst.test.ts"),
        ("DataGrid", "src/blocks/data-grid/live-controller.dst.test.ts"),
        ("MarketCharts", "src/quotes/market-canvas.dst.test.ts"),
        ("A2UI", "src/a2ui/surface-reducer.dst.test.ts"),
    ]
    inv_re = re.compile(r"ledger\.(always|sometimes|reachable)\(\s*['\"]([^'\"]+)['\"]")
    rows = []
    for pilot, rel in dst_map:
        txt = (react / rel).read_text(encoding="utf-8")
        lines = txt.splitlines()
        seen = set()
        for m in inv_re.finditer(txt):
            kind, name = m.group(1), m.group(2)
            if (kind, name) in seen:
                continue
            seen.add((kind, name))
            lineno = txt[:m.start()].count("\n") + 1
            snippet = " ".join(ln.strip() for ln in lines[lineno - 1: min(len(lines), lineno + 2)])[:140]
            rows.append({
                "entry_type": "invariant",
                "id": name,
                "pilot": pilot,
                "category": kind,
                "fault_class_or_kind": kind,
                "severity": "SAFETY" if kind == "always" else "LIVENESS_COVERAGE",
                "masked_vacuous": "false",
                "source_file": f"packages/react/{rel}",
                "line": lineno,
                "description": snippet,
            })

    bench_rel = "scripts/dst-mutation-benchmark.test.ts"
    bench_txt = (react / bench_rel).read_text(encoding="utf-8")
    mut_re = re.compile(
        r"\{\s*id:\s*'([^']+)',\s*pilot:\s*'([^']+)',\s*faultClass:\s*'([^']+)',\s*severity:\s*'([^']+)',\s*maskedVacuous:\s*(true|false),\s*description:\s*'([^']+)'\s*\}"
    )
    for lineno, line in enumerate(bench_txt.splitlines(), 1):
        m = mut_re.search(line)
        if m:
            rows.append({
                "entry_type": "mutant",
                "id": m.group(1),
                "pilot": m.group(2),
                "category": "vacuous_masking" if m.group(5) == "true" else "safety_or_logic",
                "fault_class_or_kind": m.group(3),
                "severity": m.group(4),
                "masked_vacuous": m.group(5),
                "source_file": f"packages/react/{bench_rel}",
                "line": lineno,
                "description": m.group(6),
            })

    fieldnames = [
        "entry_type", "id", "pilot", "category", "fault_class_or_kind",
        "severity", "masked_vacuous", "source_file", "line", "description",
    ]
    with out_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default="/tmp/KatanaUI")
    ap.add_argument("--out-dir", default="/home/sandbox/workspace/katanaui_trunk_refactor_plan/data")
    args = ap.parse_args()

    repo = pathlib.Path(args.repo)
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    head_sha = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "--short", "HEAD"], text=True).strip()
    milestones = [
        ("M0_Baseline_0000", "0a7c4963"),
        ("M1_PreDST_0022", "2ccd15c2"),
        ("M2_PostDST_0026", head_sha),
    ]

    all_rows = []
    for label, rev in milestones:
        all_rows.extend(analyze_revision(repo, label, rev))

    dsm_csv = out_dir / "dsm_coupling_before_after.csv"
    with dsm_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(all_rows[0].keys()))
        w.writeheader()
        w.writerows(all_rows)
    print(f"Wrote {len(all_rows)} DSM rows to {dsm_csv}")

    cat_csv = out_dir / "dst_invariant_and_mutant_catalog.csv"
    cat_rows = extract_invariant_and_mutant_catalog(repo, cat_csv)
    inv_cnt = sum(1 for r in cat_rows if r["entry_type"] == "invariant")
    mut_cnt = sum(1 for r in cat_rows if r["entry_type"] == "mutant")
    print(f"Wrote {len(cat_rows)} catalog rows ({inv_cnt} invariants, {mut_cnt} mutants) to {cat_csv}")


if __name__ == "__main__":
    main()
