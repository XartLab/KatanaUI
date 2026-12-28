#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
KatanaUI Static Architecture, Ratchet, Hooks & Completeness Auditor.
Faithfully mirrors packages/react/scripts/{arch,motion,design}-ratchet.mjs
plus React Rules-of-Hooks, radix-ui isolation, SPDX, and export integrity checks.
"""
import argparse
import json
import os
import pathlib
import re
import sys
from collections import Counter

# ------------------------- Shared Helpers -------------------------

def walk_src(root: pathlib.Path, exts=(".ts", ".tsx", ".css")):
    out = []
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        name = p.name
        if not any(name.endswith(e) for e in exts):
            continue
        if re.search(r"\.(test|spec|stories|browser\.test)\.tsx?$", name):
            continue
        if name.endswith(".d.ts"):
            continue
        out.append(p)
    return out


# ------------------------- 1. Arch Ratchet -------------------------

LAYERS = {
    "lib": 0, "theme": 0, "fonts": 0,
    "primitives": 1, "layout": 1, "extend": 1,
    "katana": 2, "motion": 2, "patterns": 2,
    "quotes": 3, "quant": 3, "cn": 3, "ai": 3, "blocks": 3, "scenarios": 3,
    "a2ui": 4, "labs": 4,
}
ROOT_FILES = {"index.ts": 4}
EXEMPT_ARCH = ("src/a2ui/", "src/labs/")
MIN_TAGS = 10
SIMILAR_THRESHOLD = 0.45

def layer_of(rel: str) -> int:
    parts = rel.split("/")
    if len(parts) == 2 and not re.search(r"\.\w+$", parts[1]):
        parts.append("index.ts")
    if len(parts) == 2:
        return ROOT_FILES.get(parts[1], 0)
    if parts[1] not in LAYERS:
        raise ValueError(f"Unregistered layer directory: src/{parts[1]}/")
    return LAYERS[parts[1]]

def strip_js_comments(text: str) -> str:
    text = re.sub(r"/\*[\s\S]*?\*/", "", text)
    text = re.sub(r"^\s*//.*$", "", text, flags=re.MULTILINE)
    return text

def arch_layer_violations(rel: str, text: str, check_radix_isolation: bool = True) -> int:
    frm = layer_of(rel)
    stripped = strip_js_comments(text)
    n = 0
    for m in re.finditer(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}/[^'"]+)['"]""", stripped):
        target = os.path.normpath(os.path.join(os.path.dirname(rel), m.group(1))).replace("\\", "/")
        if target.startswith("src/") and layer_of(target) > frm:
            n += 1
    if check_radix_isolation and not rel.startswith("src/primitives/") and rel != "src/lib/radix-compat.tsx":
        for _ in re.finditer(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](?:radix-ui|@radix-ui/[^'"]+)['"]""", stripped):
            n += 1
    return n

def jsx_tags(text: str):
    out = []
    for m in re.finditer(r"<([A-Za-z][\w.]*)", text):
        before_str = text[:m.start()].rstrip()
        before = before_str[-1] if before_str else ""
        if before and re.match(r"[\w)\]]", before):
            continue
        i = m.end()
        depth = 0
        attrs = []
        n = len(text)
        while i < n:
            c = text[i]
            if c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
            elif depth == 0 and c == ">":
                break
            if depth == 0:
                attrs.append(c)
            i += 1
        attr_str = "".join(attrs)
        attr_names = re.findall(r"(?:^|\s)([a-zA-Z][\w-]*)=", attr_str)
        out.append((m.group(1), attr_names))
    return out

def shingles(text: str):
    tags = jsx_tags(text)
    if len(tags) < MIN_TAGS:
        return None
    s = set()
    for i in range(len(tags) - 2):
        s.add(f"{tags[i][0]}>{tags[i+1][0]}>{tags[i+2][0]}")
    for tag, attrs in tags:
        for a in attrs:
            s.add(f"{tag}@{a}")
    return s

def jaccard(a: set, b: set) -> float:
    inter = len(a & b)
    return inter / (len(a) + len(b) - inter) if (a or b) else 0.0

DETERMINISM_RE = re.compile(
    r"(?<![.\w$])(?:Date\.now|performance\.now|Math\.random|crypto\.randomUUID|crypto\.getRandomValues)\s*\("
    r"|(?<![.\w$])new\s+Date\s*\(\s*\)"
    r"|(?<![.\w$])(?:(?:window|globalThis)\.)?(?:setTimeout|setInterval|requestAnimationFrame)\s*\("
    r"|(?<![.\w$])new\s+ResizeObserver\s*\("
)
DETERMINISM_EXEMPT = {"src/lib/runtime/browser-runtime.ts"}
APP_NAME_RE = re.compile(r"\b(?:KATANAview|KatanaView|katanaview|kview)\b")
IMPORT_REL_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}/[^'"]+)['"]""")

def determinism_violations(rel: str, text: str) -> int:
    if rel in DETERMINISM_EXEMPT:
        return 0
    return len(DETERMINISM_RE.findall(strip_js_comments(text)))

def root_barrel_violations(rel: str, text: str) -> int:
    if rel == "src/index.ts":
        return 0
    n = 0
    for m in IMPORT_REL_RE.finditer(strip_js_comments(text)):
        target = os.path.normpath(os.path.join(os.path.dirname(rel), m.group(1))).replace("\\", "/")
        if target in ("src/index.ts", "src/index", "src"):
            n += 1
    return n

def app_boundary_violations(text: str) -> int:
    no_block = re.sub(r"/\*[\s\S]*?\*/", "", text)
    stripped = re.sub(r'(^|[^:"\'`\\])//[^\n]*', r"\1", no_block)
    return len(APP_NAME_RE.findall(stripped))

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

def find_cycles(edges: dict) -> dict:
    nodes = sorted(edges.keys())
    idx = 0
    index_map = {}
    lowlink = {}
    stack = []
    on_stack = set()
    cycles = {}
    sys.setrecursionlimit(max(sys.getrecursionlimit(), len(nodes) * 4 + 1000))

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
                cycles[" <-> ".join(sorted(scc))] = len(scc)

    for v in nodes:
        if v not in index_map:
            visit(v)
    return cycles

def scan_arch(react_dir: pathlib.Path, check_radix_isolation: bool = True):
    out = {"layer": {}, "similar": {}, "boundary": {}, "cycles": {}, "barrel": {}, "determinism": {}}
    prints = []
    files = list(walk_src(react_dir / "src", exts=(".ts", ".tsx")))
    rel_texts = []
    for p in files:
        rel = str(p.relative_to(react_dir)).replace("\\", "/")
        rel_texts.append((rel, p.read_text(errors="ignore")))
    file_set = {rel for rel, _ in rel_texts}
    edges = {rel: set() for rel, _ in rel_texts}

    for rel, txt in rel_texts:
        v = arch_layer_violations(rel, txt, check_radix_isolation)
        if v:
            out["layer"][rel] = v
        bv = app_boundary_violations(txt)
        if bv:
            out["boundary"][rel] = bv
        rb = root_barrel_violations(rel, txt)
        if rb:
            out["barrel"][rel] = rb
        det = determinism_violations(rel, txt)
        if det:
            out["determinism"][rel] = det
        for m in IMPORT_REL_RE.finditer(strip_js_comments(txt)):
            tgt = resolve_internal_edge(rel, m.group(1), file_set)
            if tgt and tgt != rel:
                edges[rel].add(tgt)
        if rel.endswith(".tsx") and not any(rel.startswith(e) for e in EXEMPT_ARCH):
            sh = shingles(txt)
            if sh:
                prints.append((rel, sh))

    out["cycles"] = find_cycles(edges)
    for i in range(len(prints)):
        a_file, a_set = prints[i]
        for j in range(i + 1, len(prints)):
            b_file, b_set = prints[j]
            if min(len(a_set), len(b_set)) / max(len(a_set), len(b_set)) < SIMILAR_THRESHOLD:
                continue
            if jaccard(a_set, b_set) >= SIMILAR_THRESHOLD:
                key = " ~ ".join(sorted([a_file, b_file]))
                out["similar"][key] = 1
    return out


# ------------------------- 2. Motion Ratchet -------------------------

MOTION_SOURCES = {"src/lib/motion.ts", "src/lib/spring.ts", "src/lib/live.ts"}
MOTION_DRIVER_DIR = "src/lib/motion-driver/"
MOTION_OK = re.compile(r"motion-ok:\s*\S")
CSS_DECL = re.compile(
    r"\b(transition|transition-duration|transition-timing-function|transition-delay|animation|animation-duration|animation-timing-function|animation-delay)\s*:\s*([^;{}]*)"
)
CSS_TIME = re.compile(r"(?<![\w-])(?:\d*\.)?\d+m?s\b")
CSS_CURVE = re.compile(r"cubic-bezier\(|(?<![\w-])(?:ease|ease-in|ease-out|ease-in-out)(?![\w-])")
MOTION_CLASS = re.compile(r"(?<![\w-])(?:duration-(?:\d+|\[[^\]]+\])|delay-(?:\d+|\[[^\]]+\])|ease-\[[^\]]+\]|ease-in-out)(?![\w-])")
MOTION_JS = [
    re.compile(r"\b(?:duration|delay|repeatDelay):\s*(?!0(?![\d.]))(?:\d*\.)?\d"),
    re.compile(r"\b(?:stiffness|damping|bounce|mass|velocity):\s*(?!0(?![\d.]))(?:\d*\.)?\d"),
    re.compile(r"\bease:\s*\["),
    re.compile(r"""\bease:\s*['"](?:easeIn|easeOut|easeInOut|circIn|circOut|circInOut|backIn|backOut|backInOut|anticipate)['"]"""),
    re.compile(r"""\beasing:\s*['"](?:ease|ease-in|ease-out|ease-in-out|cubic-bezier\([^'"]*\))['"]"""),
]
MOTION_ENGINE = [
    re.compile(r"""\bfrom\s+['"](?:animejs|gsap|@lottiefiles/dotlottie-web)(?:/[^'"]*)?['"]"""),
    re.compile(r"""\bimport\(\s*['"](?:animejs|gsap|@lottiefiles/dotlottie-web)(?:/[^'"]*)?['"]"""),
    re.compile(r"\b(?:MotionGlobalConfig|processFrame|useManualTiming|frameData)\b"),
    re.compile(r"""\bease:\s*['"](?:none|power[0-4]|back|bounce|circ|elastic|expo|sine|steps|quad|cubic|quart|quint|strong)(?:\.\w+)?(?:\([^'"]*\))?['"]"""),
    re.compile(r"""\bease:\s*['"](?:in|out|inOut|outIn)(?:Quad|Cubic|Quart|Quint|Sine|Expo|Circ|Back|Elastic|Bounce)?(?:\([^'"]*\))?['"]"""),
]
MOTION_SPRING = [
    re.compile(r"""\btype:\s*['"]spring['"]"""),
    re.compile(r"\b(?:useSpring|springValue|attachSpring)\b"),
    re.compile(r"""\bimport\s*\{[^}]*\bspring\b[^}]*\}\s*from\s*['"](?:motion|motion/react|motion-dom|framer-motion)['"]"""),
    re.compile(r"\b(?:snappy|gentle|settle)\.(?:stiffness|damping|mass)\b"),
]

def exempt_line(lines, i, ok_re):
    return bool(ok_re.search(lines[i])) or (i > 0 and bool(ok_re.search(lines[i - 1])))

def strip_css_vars(s: str) -> str:
    return re.sub(r"var\(--[\w-]+(?:\s*,\s*(?:[^()]|\([^()]*\))*)?\)", "VAR", s)

def count_motion_css(text: str):
    lines = text.split("\n")
    hits = []
    for m in CSS_DECL.finditer(text):
        line_idx = text[:m.start()].count("\n")
        if exempt_line(lines, line_idx, MOTION_OK):
            continue
        val = strip_css_vars(re.sub(r"/\*[\s\S]*?\*/", "", m.group(2)))
        times = [t for t in CSS_TIME.findall(val) if float(t.rstrip("ms")) != 0.0]
        curves = CSS_CURVE.findall(val)
        n = len(times) + len(curves)
        if n > 0:
            hits.append((line_idx + 1, n, lines[line_idx].strip()))
    return sum(h[1] for h in hits), hits

def count_motion_lines(text: str, patterns):
    lines = text.split("\n")
    hits = []
    for i, line in enumerate(lines):
        if exempt_line(lines, i, MOTION_OK) or re.match(r"^\s*(//|\*|/\*)", line):
            continue
        n = sum(len(pat.findall(line)) for pat in patterns)
        if n > 0:
            hits.append((i + 1, n, line.strip()))
    return sum(h[1] for h in hits), hits

def count_motion_press(text: str):
    if re.search(r"\bk-press", text):
        return 0, []
    lines = text.split("\n")
    hits = []
    for i, line in enumerate(lines):
        if not exempt_line(lines, i, MOTION_OK) and re.search(r"<button\b", line):
            hits.append((i + 1, 1, line.strip()))
    return len(hits), hits

def scan_motion(react_dir: pathlib.Path, details: bool = False):
    counts = {k: {} for k in ("css", "class", "js", "press", "engine", "spring")}
    detail_map = {k: {} for k in counts}
    for p in walk_src(react_dir / "src"):
        rel = str(p.relative_to(react_dir)).replace("\\", "/")
        if rel in MOTION_SOURCES or rel.startswith(MOTION_DRIVER_DIR):
            continue
        txt = p.read_text(errors="ignore")
        if rel.endswith(".css"):
            n, h = count_motion_css(txt)
            if n:
                counts["css"][rel] = n
                if details: detail_map["css"][rel] = h
        else:
            for kind, pats in (("class", [MOTION_CLASS]), ("js", MOTION_JS), ("engine", MOTION_ENGINE), ("spring", MOTION_SPRING)):
                n, h = count_motion_lines(txt, pats)
                if n:
                    counts[kind][rel] = n
                    if details: detail_map[kind][rel] = h
            if rel.endswith(".tsx"):
                n, h = count_motion_press(txt)
                if n:
                    counts["press"][rel] = n
                    if details: detail_map["press"][rel] = h
    gal = react_dir / "gallery"
    if gal.exists():
        for p in walk_src(gal):
            rel = str(p.relative_to(react_dir)).replace("\\", "/")
            n, h = count_motion_lines(p.read_text(errors="ignore"), MOTION_SPRING)
            if n:
                counts["spring"][rel] = n
                if details: detail_map["spring"][rel] = h
    return counts, detail_map


# ------------------------- 3. Design Ratchet -------------------------

DESIGN_OK = re.compile(r"design-ok:\s*\S")
SCALE_PATS = [
    re.compile(r"var\(\s*--(?:bg|ink|signal|alpha-white)-[\w-]+"),
    re.compile(r"(?<![\w-])(?:bg|text|border|ring|outline|decoration|fill|stroke|divide|shadow|from|via|to|caret|accent)-(?:alpha-white-\d+(?:_\d)?|ink(?:-[1-4])?|surface-\d|signal-[a-z-]+)(?![\w-])"),
]
COLOR_FN = re.compile(
    r"(?<![\w-])(?:rgba?|hsla?)\(|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#(?=[0-9]*[a-fA-F])[0-9a-fA-F]{3,4}(?![\w-])|#([0-9a-fA-F])\1{2,3}(?![\w-])"
)
SHADOW_DECL = re.compile(r"(?<![\w-])(?:box-shadow|text-shadow|filter|drop-shadow|backdrop-filter)\b|(?<![\w-])(?:drop-)?shadow-\[|\bboxShadow\b")
NUDGE_PATS = [
    re.compile(r"(?<![\w-])(?:top|margin-top|padding-top|bottom)\s*:\s*-?[123]px\b"),
    re.compile(r"(?<![\w-])(?:mt|pt|top)-\[-?[123]px\]"),
    re.compile(r"(?<![\w-])-?(?:mt|pt|top)-px(?![\w-])"),
    re.compile(r"translateY\(\s*-?[12]px\s*\)"),
    re.compile(r"(?<![\w-])-?translate-y-\[-?[12]px\]"),
    re.compile(r"vertical-align\s*:\s*-?\d+px"),
]
STRIPE_PATS = [
    re.compile(r"(?<![\w-])border-(?:left|right|inline-start|inline-end)\s*:\s*(?:[2-9]|\d{2,})px\s+solid"),
    re.compile(r"inset\s+-?(?:[2-9]|\d{2,})px\s+0\s+0"),
    re.compile(r"(?<![\w-])border-[lr]-(?:[2-9]|\[[2-9]px\])(?![\w-])"),
]
CAPS_PATS = [
    re.compile(r"text-transform\s*:\s*uppercase"),
    re.compile(r"(?<![\w-])uppercase(?![\w-])"),
]

def strip_inline_comments(line: str) -> str:
    line = re.sub(r"/\*.*?\*/", "", line)
    line = re.sub(r"(^|\s)//.*$", r"\1", line)
    return line

def scan_design(react_dir: pathlib.Path, details: bool = False):
    counts = {k: {} for k in ("scale", "shadow", "literal", "nudge", "stripe", "caps")}
    detail_map = {k: {} for k in counts}
    for p in walk_src(react_dir / "src"):
        rel = str(p.relative_to(react_dir)).replace("\\", "/")
        lines = p.read_text(errors="ignore").split("\n")
        file_tot = Counter()
        file_hits = {k: [] for k in counts}
        for i, line in enumerate(lines):
            if re.match(r"^\s*(//|\*|/\*)", line) or exempt_line(lines, i, DESIGN_OK):
                continue
            for kind, pats in (("scale", SCALE_PATS), ("nudge", NUDGE_PATS), ("stripe", STRIPE_PATS), ("caps", CAPS_PATS)):
                c = sum(len(pat.findall(line)) for pat in pats)
                if c:
                    file_tot[kind] += c
                    if details: file_hits[kind].append((i + 1, c, line.strip()))
            colors = len(COLOR_FN.findall(strip_inline_comments(line)))
            if colors:
                decl = bool(SHADOW_DECL.search(line)) or (
                    i > 0 and bool(SHADOW_DECL.search(lines[i - 1])) and not re.search(r";\s*$", lines[i - 1])
                )
                kind = "shadow" if decl else "literal"
                file_tot[kind] += colors
                if details: file_hits[kind].append((i + 1, colors, line.strip()))
        for kind, val in file_tot.items():
            if val > 0:
                counts[kind][rel] = val
                if details: detail_map[kind][rel] = file_hits[kind]
    return counts, detail_map


# ------------------------- 4. Hooks, SPDX & Export Integrity -------------------------

def scan_hygiene(react_dir: pathlib.Path):
    src = react_dir / "src"
    cond_hook = re.compile(r"(&&|\|\||\?)\s*!?\s*\buse[A-Z][A-Za-z0-9_]*\s*\(")
    if_hook = re.compile(r"\bif\s*\([^)]*\)\s*[^{;\n]*\buse[A-Z][A-Za-z0-9_]*\s*\(")
    radix_re = re.compile(r"""from\s+['"](?:radix-ui|@radix-ui/[^'"]+)['"]""")

    hooks_issues = []
    missing_spdx = []
    radix_files = []
    broken_rel_imports = []

    for p in walk_src(src):
        rel = str(p.relative_to(react_dir)).replace("\\", "/")
        txt = p.read_text(errors="ignore")
        if "SPDX-License-Identifier: MIT" not in txt[:500]:
            missing_spdx.append(rel)
        if not rel.endswith(".css"):
            if radix_re.search(strip_js_comments(txt)):
                radix_files.append(rel)
            for i, line in enumerate(txt.splitlines(), 1):
                s = line.strip()
                if s.startswith("//") or s.startswith("*"):
                    continue
                if cond_hook.search(line) or if_hook.search(line):
                    hooks_issues.append((rel, i, s[:100]))
            # Verify relative imports resolve on disk
            for m in re.finditer(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}/[^'"]+)['"]""", strip_js_comments(txt)):
                spec = m.group(1)
                if spec.endswith(".css") or spec.endswith(".json"):
                    cand = (p.parent / spec).resolve()
                    if not cand.exists():
                        broken_rel_imports.append((rel, spec))
                else:
                    cand = (p.parent / spec).resolve()
                    if not (cand.exists() or cand.with_suffix(".ts").exists() or cand.with_suffix(".tsx").exists() or (cand / "index.ts").exists() or (cand / "index.tsx").exists()):
                        broken_rel_imports.append((rel, spec))

    return {
        "conditional_hooks": hooks_issues,
        "missing_spdx": missing_spdx,
        "radix_files": radix_files,
        "broken_rel_imports": broken_rel_imports,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default="/tmp/KatanaUI")
    ap.add_argument("--show-motion", action="store_true")
    ap.add_argument("--show-design", default="", help="comma-separated design kinds to dump")
    ap.add_argument("--json-out", default="")
    args = ap.parse_args()

    repo = pathlib.Path(args.repo)
    react = repo / "packages/react"

    arch = scan_arch(react)
    motion, motion_det = scan_motion(react, details=args.show_motion)
    design_kinds_dump = set(k for k in args.show_design.split(",") if k)
    design, design_det = scan_design(react, details=bool(design_kinds_dump))
    hygiene = scan_hygiene(react)

    # Compare against committed baselines
    motion_base = json.loads((react / "src/motion-baseline.json").read_text())
    design_base = json.loads((react / "src/design-baseline.json").read_text())
    arch_base = json.loads((react / "scripts/arch-baseline.json").read_text())

    pure_ts_pilots = [
        "src/blocks/order-ticket-machine.ts",
        "src/blocks/data-grid/live-controller.ts",
        "src/quotes/market-canvas-controller.ts",
        "src/a2ui/surface-reducer.ts",
    ]
    pure_ts_checks = {}
    for rel in pure_ts_pilots:
        p = react / rel
        if p.exists():
            txt = strip_js_comments(p.read_text(errors="ignore"))
            has_react = bool(re.search(r"""from\s+['"]react(?:/[^'"]*)?['"]""", txt))
            has_dom = bool(re.search(r"\b(?:window|document|HTMLElement|ResizeObserver|IntersectionObserver)\b", txt))
            det = determinism_violations(rel, txt)
            pure_ts_checks[rel] = {"react_import": has_react, "dom_global": has_dom, "determinism_calls": det}

    summary = {
        "arch": {
            "layer": len(arch["layer"]),
            "layer_baseline": len(arch_base.get("layer", {})),
            "similar": len(arch["similar"]),
            "similar_baseline": len(arch_base.get("similar", {})),
            "boundary": len(arch["boundary"]),
            "boundary_baseline": len(arch_base.get("boundary", {})),
            "cycles": len(arch["cycles"]),
            "cycles_baseline": len(arch_base.get("cycles", {})),
            "barrel": len(arch["barrel"]),
            "barrel_baseline": len(arch_base.get("barrel", {})),
            "determinism_files": len(arch["determinism"]),
            "determinism_calls": sum(arch["determinism"].values()),
            "determinism_baseline_files": len(arch_base.get("determinism", {})),
            "determinism_baseline_calls": sum(arch_base.get("determinism", {}).values()),
            "props_baseline_entries": len(arch_base.get("props", {})),
            "bool_baseline_entries": len(arch_base.get("bool", {})),
        },
        "pure_ts_pilots": pure_ts_checks,
        "motion": {k: sum(v.values()) for k, v in motion.items()},
        "motion_baseline": {k: sum(motion_base.get(k, {}).values()) for k in motion},
        "design": {k: sum(v.values()) for k, v in design.items()},
        "design_baseline": {k: sum(design_base.get(k, {}).values()) for k in design},
        "hygiene": {
            "conditional_hooks": len(hygiene["conditional_hooks"]),
            "missing_spdx": len(hygiene["missing_spdx"]),
            "radix_files": len(hygiene["radix_files"]),
            "radix_outside_primitives": len([f for f in hygiene["radix_files"] if not f.startswith("src/primitives/")]),
            "broken_rel_imports": len(hygiene["broken_rel_imports"]),
        },
    }

    print(json.dumps(summary, ensure_ascii=False, indent=2))

    if hygiene["broken_rel_imports"]:
        print("\n[BROKEN RELATIVE IMPORTS]", hygiene["broken_rel_imports"][:20])
    if hygiene["conditional_hooks"]:
        print("\n[CONDITIONAL HOOKS]", hygiene["conditional_hooks"])
    if hygiene["missing_spdx"]:
        print("\n[MISSING SPDX]", hygiene["missing_spdx"][:20])

    if args.show_motion:
        print("\n=== MOTION VIOLATIONS DETAIL ===")
        for kind, files in motion_det.items():
            for fn, hits in sorted(files.items()):
                for ln, c, line in hits:
                    print(f"  [{kind}] {fn}:{ln} ({c}): {line[:120]}")

    if design_kinds_dump:
        print(f"\n=== DESIGN VIOLATIONS DETAIL ({design_kinds_dump}) ===")
        for kind in sorted(design_kinds_dump):
            for fn, hits in sorted(design_det.get(kind, {}).items()):
                for ln, c, line in hits:
                    print(f"  [{kind}] {fn}:{ln} ({c}): {line[:120]}")

    if args.json_out:
        pathlib.Path(args.json_out).write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n")

if __name__ == "__main__":
    main()
