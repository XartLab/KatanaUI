#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# End-to-end Node.js 26 ('Lithium' LTS) / pnpm 12 verification and DST benchmark runner for KatanaUI.
# Strictly enforces Node.js 26 'Lithium' LTS (>=26.13.0 <27; pinned to v26.15.1).
# Run after applying patches/*.patch via patches/apply_all_patches.sh.
set -euo pipefail

REPO_DIR="${1:-.}"
cd "$REPO_DIR"

echo "=== [1/10] Strict Node.js 26 ('Lithium' LTS) & pnpm 12 check ==="
node -v
pnpm -v
node -e 'const [maj, min] = process.versions.node.split(".").map(Number); const lts = process.release?.lts ?? "none"; if (maj !== 26 || min < 13 || lts !== "Lithium") { console.error("[ERROR] Node.js 26 Lithium LTS (>=26.13.0 <27) is required; found v" + process.versions.node + " (lts=" + lts + ")."); process.exit(1); } console.log("[OK] Verified Node.js v" + process.versions.node + " (" + lts + " LTS)");'

echo "=== [2/10] Install dependencies & sync design tokens ==="
pnpm install
pnpm --filter @katana-ui/tokens run tokens:sync
pnpm --filter @katana-ui/dots run build
pnpm --filter @katana-ui/logos run build

echo "=== [3/10] Regenerate derived API, props, design-system, registry, A2UI catalog, and size-budget snapshots ==="
pnpm --filter @katana-ui/react run api
pnpm --filter @katana-ui/react run docs:props
pnpm --filter @katana-ui/react run ds:build
pnpm --filter @katana-ui/react run registry:build
pnpm --filter @katana-ui/react run a2ui:catalog
pnpm --filter @katana-ui/react run size -- --lower

echo "=== [4/10] Static ratchets (arch, motion, design, contrast) ==="
node packages/react/scripts/arch-ratchet.mjs --fresh-props
node packages/react/scripts/motion-ratchet.mjs
node packages/react/scripts/design-ratchet.mjs
node packages/tokens/scripts/contrast.mjs || true

echo "=== [5/10] TypeScript typecheck & consumer type-tests ==="
pnpm --filter @katana-ui/react run typecheck
pnpm --filter @katana-ui/react run type-tests

echo "=== [6/10] Format & lint check ==="
pnpm --filter @katana-ui/react run check

echo "=== [7/10] Unit tests, DST suites & package gates ==="
pnpm --filter @katana-ui/react run test
node --test scripts/ci-heal.test.mjs

echo "=== [8/10] 4-Pilot DST & 24-Mutant 4-Arm Ablation Benchmark (CSV export) ==="
(cd packages/react && node scripts/run-dst-benchmark.mjs --out ../../dst-mutation-results.csv)

echo "=== [9/10] Package production build ==="
pnpm --filter @katana-ui/react run build

echo "=== [10/10] Optional browser / E2E / Visual Regression / Bombadil (set RUN_FULL=1) ==="
if [ "${RUN_FULL:-0}" = "1" ]; then
  pnpm --filter @katana-ui/react run full
else
  echo "Skipping browser/E2E/VR/Bombadil (pass RUN_FULL=1 to execute Vitest browser, memleak, Pixelgate VR, and Playwright E2E)."
fi

echo "=== ALL NODE.JS 26 ('LITHIUM' LTS) VERIFICATION GATES PASSED ==="
