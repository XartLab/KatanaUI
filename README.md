# KatanaUI Modernization & Pluggable DST Research Artifacts

This orphan branch stores the standalone research deliverables, empirical datasets, verification scripts, and 28-patch modernization series (`0001`–`0028`) for `XartLab/KatanaUI` (enforcing **Node.js 26 'Lithium' LTS** `>=26.13.0 <27` and pinning **Rust `1.101.0`** fast-compile configuration).

## Quick Navigation

- **Paper Blueprint**: [`katanaui_trunk_refactor_plan/katanaui_dst_aerospace_paper_blueprint.md`](katanaui_trunk_refactor_plan/katanaui_dst_aerospace_paper_blueprint.md)
- **Architecture & Completeness Report**: [`katanaui_trunk_refactor_plan/katanaui_architecture_and_completeness_report.md`](katanaui_trunk_refactor_plan/katanaui_architecture_and_completeness_report.md)
- **Reference Ablation Report**: [`katanaui_trunk_refactor_plan/katanaui_reference_ablation_report.md`](katanaui_trunk_refactor_plan/katanaui_reference_ablation_report.md)
- **Implementation Plans**:
  - [`implementation_plan_dst_aerospace_architecture.md`](katanaui_trunk_refactor_plan/implementation_plan_dst_aerospace_architecture.md)
  - [`implementation_plan_katanaui_refactor.md`](katanaui_trunk_refactor_plan/implementation_plan_katanaui_refactor.md)
- **Empirical Datasets (`data/`)**:
  - [`dsm_coupling_before_after.csv`](katanaui_trunk_refactor_plan/data/dsm_coupling_before_after.csv) (24 rows: MacCormack DSM Propagation Cost, ICD, SCC, ambient non-determinism, headless TS LOC ratio)
  - [`dst_invariant_and_mutant_catalog.csv`](katanaui_trunk_refactor_plan/data/dst_invariant_and_mutant_catalog.csv) (66 rows: 42 formal properties + 24 mutants across 4 pilots)
  - [`patch_step_ablation.csv`](katanaui_trunk_refactor_plan/data/patch_step_ablation.csv) (29 rows: `0000`–`0028` cumulative ratchet & debt trajectory)
- **Portable One-Click Verification Bundle**:
  - [`katanaui_dst_verification_bundle.tar.gz`](katanaui_trunk_refactor_plan/katanaui_dst_verification_bundle.tar.gz) (contains all 28 patches, `apply_all_patches.sh`, scripts, CSV datasets, and paper blueprint)
- **Git Patches (`patches/`)**: `0001`–`0028` + [`apply_all_patches.sh`](katanaui_trunk_refactor_plan/patches/apply_all_patches.sh)

## Figures

![KatanaUI Refactor Metrics](katanaui_trunk_refactor_plan/katanaui_refactor_metrics.png)

![KatanaUI Reference Ablation](katanaui_trunk_refactor_plan/katanaui_reference_ablation.png)

## Local Replay & Verification (Node.js 26 'Lithium' LTS)

```bash
bash katanaui_trunk_refactor_plan/patches/apply_all_patches.sh /path/to/KatanaUI
cd /path/to/KatanaUI
pnpm verify:static
pnpm verify:dsm
pnpm verify:node26
pnpm verify:rust-fast
```
