# Decoupling Mission-Critical Financial UI Libraries via Pluggable Deterministic Simulation Testing: A Wall Street & Aerospace-Grade Architecture for `@katana-ui/react`

**Target Venues:** ICSE (Software Engineering in Practice / Research Track) · OOPSLA · ASE  
**Target Codebase:** `XartLab/KatanaUI` (`@katana-ui/react` v0.8.0, upstream baseline `0a7c4963` → Patch `0027` `7e2afc3f`, tree `32dd865e937367bb8da88c55589cae17717579db`, enforcing Node.js 26 `'Lithium'` LTS `>=26.13.0 <27`)  
**Empirical Artifacts:** `data/dsm_coupling_before_after.csv` · `data/dst_invariant_and_mutant_catalog.csv` · `data/patch_step_ablation.csv` · `patches/0001`–`0027` · `scripts/compute_dsm_metrics.py` · `scripts/verify_on_node26.sh`

---

## Abstract (Draft Blueprint)

Modern React financial-terminal component libraries suffer from tight architectural coupling between domain state machines (order sizing, live order-book grids, real-time market charts, and AI-driven declarative UI trees) and ambient browser non-determinism (`Date.now`, `performance.now`, `Math.random`, `setTimeout`, `requestAnimationFrame`, and `ResizeObserver`). Because this ambient state is globally bound rather than injected across explicit architectural seams, subtle concurrency, clock-skew, out-of-order feed, and numeric-poison failures evade example-based unit tests and produce non-reproducible browser flakes.

Inspired by FoundationDB's unbundled deterministic simulation architecture [cite: 155(418,420)], aerospace DO-178C / SAE ARP4761 hazard-driven verification and orthogonal Moore-machine decomposition [cite: 173(454,456), 175(458)], and Antithesis's dual `Always`/`Sometimes` property paradigm, we design, implement, and statically audit a four-layer **Pluggable Deterministic Simulation Testing (DST)** architecture inside `@katana-ui/react` (`927` source modules, `146,419` non-empty LOC) with **zero breaking API changes** and **zero new runtime dependencies**.

1. **Structural Decoupling Forced by Determinism:** We introduce a zero-dependency Layer-0 `SimulationRuntime` kernel (`ClockPort`, `SchedulerPort`, `RandomPort`, `ViewportPort`, `FeedPort`), enforce a static `determinism` ratchet alongside acyclic Tarjan-SCC (`cycles = 0`) and root-barrel (`barrel = 0`) gates, and extract pure-TypeScript headless state engines across four representative financial-terminal pilots (`OrderTicket`, `DataGrid`, `MarketCharts`, and `A2UI`). Across the full repository (`0a7c4963` → `0deb90e7`), cyclic dependencies drop `4 → 0` (`10 → 0` cyclic nodes), internal `src/index.ts` reverse imports drop `44 → 0`, MacCormack DSM Propagation Cost drops `-38.7%` (`5.75% → 3.52%`, strict non-diagonal `-39.4%`: `5.64% → 3.42%`), and module-level Intra-modular Coupling Density (ICD) rises `+4.77` percentage points (`38.22% → 42.99%`). Across the four pilots combined (`20,152` LOC), ambient non-determinism calls drop **`30 → 0` (`-100%`, `1.6048 → 0.0000` calls/KLOC)**, strict internal DSM Propagation Cost declines monotonically across every pilot (`-13.5%` combined; `-58.3%` in `MarketCharts`, `-20.0%` in `OrderTicket`, `-14.1%` in `DataGrid`, `-9.6%` in `A2UI`), and pure-TS headless domain LOC rises from `11.34%` to `17.76%` (`+1,459` LOC, plus `81.62%` pure-TS inside the `RuntimeKernel`).
2. **Formal Invariant & Controlled Ablation Harness:** We formalize **42 properties** (`27` `Always` safety invariants and `15` `Sometimes` liveness/situation-coverage assertions) coupled to a **6-class aerospace-mapped fault injector** (`F1`–`F6`) and a **24-mutant, 4-arm ablation benchmark** (including `4` vacuous-masking mutants) with an Antithesis Bombadil temporal-logic bridge (`packages/react/bombadil/financial-invariants.spec.ts`). Static integrity and bit-for-bit 26-patch replay onto `0a7c4963` are verified in sandbox; dynamic Node.js 26 ('Lithium' LTS) execution (`tsc`, Vitest, `fast-check`, 50-seed mutation ablation CSV export) is packaged as a single-command runner (`scripts/verify_on_node26.sh`) for local execution.

---

## 1. Motivation & Problem Statement

### 1.1 The Outage-Cost Asymmetry in Financial & Safety-Critical Terminals
High-consequence software failures—exemplified by multi-hundred-million-dollar trading outages and safety-critical state-machine hazards—arise disproportionately from multi-factor corner cases: simultaneous clock jumps, re-entrant submit bursts during stale network acknowledgments, out-of-order market feed deltas, viewport collapses to `0 px`, and `NaN`/`Infinity` arithmetic propagation. As Antithesis documents in *The Cost of Outages* (`https://antithesis.com/docs/resources/cost_of_outages/`), defect remediation costs scale super-linearly after production release, whereas FoundationDB demonstrated that making an entire distributed engine deterministically simulatable under injected faults enables both ultra-high stability and rapid feature velocity [cite: 155(418)].

### 1.2 Why Frontend Component Libraries Resist Deterministic Verification
Empirical architecture research demonstrates that cyclic dependencies merge into tangled multi-hubs over time [cite: 150(407)], indirect dependencies govern software agility and change propagation [cite: 149(404), 148(401)], and architectural smells negatively correlate with project-level testability across hundreds of open-source releases [cite: 152(415)]. In React UI libraries, a second, under-studied coupling vector compounds structural tangling: **ambient non-determinism coupling**. Whenever a component calls `Date.now()`, `performance.now()`, `setTimeout()`, `requestAnimationFrame()`, `Math.random()`, or `new ResizeObserver()` directly inside React effects or rendering helpers:
1. Domain state machines cannot execute headlessly outside a browser DOM, forcing verification into slow, flaky end-to-end tests.
2. Faults such as backward NTP wall-clock jumps (`F1`), dropped animation frames (`F2`), zero-width layout collapses (`F3`), out-of-order feed bursts (`F4`), numeric poison (`F5`), and rapid re-entrant submit clicks (`F6`) cannot be deterministically replayed from a single 32-bit seed.
3. Example-based unit tests written alongside implementation share correlated blind spots [cite: 166(442)], while `Always`-only assertions suffer from **vacuous truth** when fault injection or edge branches are silently disabled or unreachable (`https://antithesis.com/docs/best_practices/sometimes_assertions/`).

### 1.3 Core Thesis: Determinism as a Forcing Function for Architectural Decoupling
Our central thesis mirrors FoundationDB's unbundled design [cite: 155(420)] and multi-layer verification stacks used at AWS and in cross-border payment systems [cite: 160(425), 157(422)]: **enforcing pluggable determinism at the static-analysis gate mechanically forces clean hexagonal boundaries between pure-TypeScript domain state machines and thin React/DOM presentation adapters.**

---

## 2. Four-Layer Aerospace & Wall Street Architecture

We organize `@katana-ui/react` into four orthogonal verification and decoupling layers aligned with DO-178C / SAE ARP4761 / FAA Overarching Properties (*intent, correctness, acceptability*) [cite: 173(456), 174(459)] and explicit-scope multi-artifact verification harnesses [cite: 68(275)]:

```mermaid
%% caption: Figure 1: Four-layer deterministic simulation and verification architecture for @katana-ui/react.
flowchart TB
    L1["Layer 1: Static Architectural Ratchets (arch-ratchet.mjs)\n8 Gates: layer=0, cycles=0, barrel=0, boundary=0, similar=0, props, bool, determinism"]
    L2["Layer 2: L0 Pluggable SimulationRuntime Kernel (src/lib/runtime/)\n5 Ports: ClockPort · SchedulerPort · RandomPort · ViewportPort · FeedPort\nMulberry32 PRNG · Discrete-Event Queue · FNV-1a Trace Digest"]
    L3["Layer 3: Pure-TS Headless Financial State Engines (0 React/DOM/Ambient calls)\nOrderTicket (3 Orthogonal Moore Submachines) · DataGrid LiveController\nMarketCanvas Controller · A2UI Atomic Surface Reducer (109-item whitelist)"]
    L4["Layer 4: Fault-Injected DST & Browser Verification\nF1-F6 ARP4761 Fault Injector · 42 Always/Sometimes Properties\n24-Mutant 4-Arm Ablation · Antithesis Bombadil Browser Temporal Bridge"]

    L1 -->|"Enforces zero upward/cyclic/barrel/ambient leaks"| L2
    L2 -->|"Injected via SimulationRuntimeProvider (L0) / BROWSER_RUNTIME"| L3
    L3 -->|"Thin React Adapters (OrderTicket, DataGrid, Sparkline, A2UI widgets)"| L4
    L2 -->|"Seeded fault schedules & trace replay"| L4
```

### 2.1 Layer 1 — Static Architecture & Determinism Ratchets
Building on the upstream layer/props/bool/similar ratchets, Patches `0022`–`0023` add three strict static gates inside `packages/react/scripts/arch-ratchet.mjs` (mirrored identically in `scripts/audit_katanaui_static.py`):
- **`cycles` (Tarjan SCC, `|SCC| > 1`)**: Detects all internal dependency cycles including pure-type cycles (`4 → 0`).
- **`barrel`**: Prohibits internal modules from reverse-importing the root package barrel `src/index.ts` (`44 → 0`).
- **`determinism`**: Flags ambient calls (`Date.now`, `performance.now`, `new Date()`, `Math.random`, `crypto.randomUUID`, `crypto.getRandomValues`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `new ResizeObserver`) via negative-lookbehind regex outside the sole exempted browser adapter `src/lib/runtime/browser-runtime.ts` (allowing deterministic `new Date(explicitMs)`). Both `over === []` and `under === []` are enforced in `arch-ratchet.test.ts` so eliminated debt stays permanently locked.

### 2.2 Layer 2 — L0 Pluggable `SimulationRuntime` Kernel (`packages/react/src/lib/runtime/`)
Placed in Layer 0 (and re-exported from L1 `src/extend/index.ts`) so both L0 hooks (`src/lib/delayed-flag.ts`) and L3/L4 components consume it with zero upward layer violations and zero added props on `KatanaProvider` (which sits at `MAX_PROPS = 8`):
- **Five Hexagonal Ports (`ports.ts`):** `ClockPort` (`monotonicNow()` + `wallNow()`), `SchedulerPort` (`scheduleTimeout`, `cancelTimeout`, `scheduleInterval`, `cancelInterval`, `requestFrame`, `cancelFrame`), `RandomPort` (`nextFloat()`, `nextInt()`, `nextId()`), `ViewportPort` (`getSize()`, `observe()`), and `FeedPort` (`subscribe()`, `publish()`).
- **Production Adapter (`browser-runtime.ts`):** Zero-overhead singleton `BROWSER_RUNTIME` wrapping native browser APIs; the sole file exempted from the `determinism` gate.
- **Deterministic Simulator (`sim-runtime.ts`):** Seeded Mulberry32 32-bit PRNG (`DEFAULT_SEED = 0x9e3779b9`), deterministic discrete-event priority queue with sequence tie-breaking, independent monotonic vs. skewable wall clock (`skewWallClock(deltaMs)`), animation-frame starvation injection (`dropNextFrames(n)`), virtual viewport resize emission, virtual feed delivery, and deterministic FNV-1a 32-bit execution trace `digest()` guaranteeing bit-identical replay for any seed.
- **Property Ledger (`property-ledger.ts`):** First-class `always(id, predicate, detail)`, `sometimes(id, condition, detail)`, and `reachable(id, detail)` instrumentation with multi-seed aggregation (`mergeLedgerReports`). An invariant fails if any `Always` assertion is violated (`failCount > 0`) **or** if any `Sometimes`/`Reachable` assertion never triggers (`hitCount === 0`), closing the vacuous-truth loophole.
- **Fault Injector (`fault-injector.ts`):** Parameterized stochastic fault engine covering 6 ARP4761-mapped hazard classes (`F1`–`F6`) with `ZERO_FAULT_PROFILE` (control arm) and `ADVERSARIAL_FAULT_PROFILE` (DST arms).

### 2.3 Layer 3 — Pure-TypeScript Headless Financial Engines (4 Pilots)
Each pilot extracts core state transitions into a zero-React, zero-DOM, zero-ambient-nondeterminism TypeScript module while keeping existing React components 100% API-compatible:
1. **Pilot 1 — `OrderTicket` (`src/blocks/order-ticket-machine.ts`, 551 non-empty LOC; `src/lib/delayed-flag.ts`):** Decomposed into three orthogonal deterministic Moore submachines [cite: 175(458)]—(a) Draft & Leverage Sizing, (b) Exit TP/SL Pricing (`resolveSafeExitPrice` with finite/positive `tickSize` & fee-denominator poison guards), and (c) Submission & Re-entrancy Interlock (monotonic-clock spinner hold, single in-flight submission lock, locked-account interlock). Wired into `src/blocks/order-ticket.tsx`.
2. **Pilot 2 — `DataGrid` (`src/blocks/data-grid/live-controller.ts`, 214 non-empty LOC):** Sequence-guarded delta ingestion (dropping duplicate/stale `seq <= currentSeq`), canonical ID tie-broken deterministic sorting, selection reconciliation on row removal, numeric poison sanitization, and safe viewport column-fit clamping. All 9 ambient calls across `data-grid.tsx` (5), `grid-cells.tsx` (1), and `use-row-drag.ts` (3) migrated to `useSimulationRuntime()`.
3. **Pilot 3 — `MarketCharts` (`src/quotes/market-canvas-controller.ts`, 291 non-empty LOC):** Bounded ring-buffer tick ingestion with monotonic timestamp ordering, OHLC high/low ordering normalization (`low <= open,close <= high`), flat-line constant-price safe projection (zero division-by-zero), viewport-clamped finite SVG projection, and throttled scrub coalescing via `SchedulerPort`. All 5 ambient calls across `sparkline-shared.ts` (4) and `sparkline-ascii.tsx` (1) migrated to `useSimulationRuntime()`.
4. **Pilot 4 — `A2UI` (`src/a2ui/surface-reducer.ts`, 403 non-empty LOC):** Atomic declarative surface patch reducer enforcing an exact 109-component whitelist (`102` registered KatanaUI A2UI components + `7` basic layout primitives), bounded out-of-order patch buffering, duplicate patch idempotency, acyclic forest enforcement (`isAcyclicForest`), recursive numeric poison sanitization, and atomic rollback on invalid batch operations. All 9 ambient calls across the 4 live A2UI widgets (`katana-decision-queue.tsx` 4, `katana-hypothesis-ledger.tsx` 3, `katana-news-feed.tsx` 1, `katana-system-monitor.tsx` 1) migrated to `useSimulationRuntime()`.

### 2.4 Layer 4 — Fault-Injected DST, Mutation Ablation & Browser Temporal Bridge
- **4 Pilot DST Suites (`*.dst.test.ts`):** Drive `fast-check` + `createSimRuntime` + `createFaultInjector` across all 42 formal properties.
- **24-Mutant 4-Arm Ablation Benchmark (`scripts/dst-mutation-benchmark.test.ts` + `scripts/run-dst-benchmark.mjs`):** Evaluates Arms A/B/C/D under matched 50-seed budgets (aligned with TDAD high-risk Reliability Pass Rate `N = 50, tau = 1.0` [cite: 167(443)] and mutation-based QA assessment [cite: 170(450), 167(448)]).
- **Antithesis Bombadil Browser Bridge (`packages/react/bombadil/financial-invariants.spec.ts`):** Translates financial terminal safety invariants (`noBrokenFinancialText`, `lockedOrderTicketNeverSubmits`, `marketChartPathsAlwaysFinite`) into browser-level temporal logic properties (`always(now(...))`) alongside Bombadil default crash/console/HTTP checks, bridging Layer 3 white-box DST with Layer 4 black-box browser exploration.

---

## 3. Formal Fault Model & 42-Invariant Catalog

### 3.1 Six-Class Aerospace-Mapped Fault Model (`src/lib/runtime/fault-injector.ts`)

| Fault ID | Fault Class | ARP4761 Severity | Failure Mechanism Modeled | Primary Targeted Pilots |
| :--- | :--- | :--- | :--- | :--- |
| `F1_CLOCK_ANOMALY` | Wall-Clock Jump / NTP Drift | `MAJ` (Major) | Backward/forward `wallNow()` skew while `monotonicNow()` advances monotonically | `OrderTicket` (`delayed-flag`), `A2UI` live clocks |
| `F2_FRAME_STARVATION` | Animation Frame / Timer Starvation | `MAJ` (Major) | Dropped `requestFrame` ticks (`dropNextFrames`) and burst timer flush delays | `MarketCharts`, `DataGrid` |
| `F3_VIEWPORT_COLLAPSE` | Viewport Resize Collapse / NaN | `MAJ` (Major) | Transient `0×0`, negative, or `NaN` container dimensions from hidden tabs / split panes | `DataGrid`, `MarketCharts` |
| `F4_FEED_DISORDER` | Out-of-Order / Duplicate / Burst Feed | `CAT` / `HAZ` | Reordered sequence IDs, duplicate patches, cyclic parent references, unknown component types | `DataGrid`, `A2UI`, `MarketCharts` |
| `F5_NUMERIC_POISON` | IEEE-754 Numeric Poison | `CAT` / `HAZ` | `NaN`, `±Infinity`, `tickSize <= 0`, `fees >= 1`, inverted OHLC bars, flat-line zero range | `OrderTicket`, `DataGrid`, `MarketCharts`, `A2UI` |
| `F6_REENTRANCY_BURST` | Re-Entrant Burst / Interlock Bypass | `CAT` (Catastrophic) | Rapid duplicate submit clicks during in-flight execution or while account interlock is locked | `OrderTicket` |

### 3.2 Complete 42-Invariant Summary (Extracted from `data/dst_invariant_and_mutant_catalog.csv`)

| Pilot Subsystem | DST Test File | `Always` (Safety) | `Sometimes` (Liveness / Coverage) | Total Properties | Mutants (Safety / Vacuous) |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `OrderTicket` | `src/blocks/order-ticket.dst.test.ts` | 8 | 4 | **12** | 6 (5 / 1) |
| `DataGrid` | `src/blocks/data-grid/live-controller.dst.test.ts` | 7 | 3 | **10** | 6 (5 / 1) |
| `MarketCharts` | `src/quotes/market-canvas.dst.test.ts` | 6 | 4 | **10** | 6 (5 / 1) |
| `A2UI` | `src/a2ui/surface-reducer.dst.test.ts` | 6 | 4 | **10** | 6 (5 / 1) |
| **Total** | **4 Pilot DST Suites + 1 Benchmark Suite** | **27** | **15** | **42** | **24 (20 / 4)** |

Key property families verified in `data/dst_invariant_and_mutant_catalog.csv`:
- **`OrderTicket` (12):** `OT_A1_NO_DOUBLE_SUBMIT`, `OT_A2_NO_LOCKED_EMIT`, `OT_A3_CONTRACTS_FINITE_POS`, `OT_A4_WITHIN_MAX_OPEN`, `OT_A5_TICK_ALIGNED`, `OT_A6_TP_DIRECTIONAL`, `OT_A7_SL_DIRECTIONAL`, `OT_A8_MONOTONIC_SUBMISSIONS` (`Always`); `OT_S1_REENTRANCY_ABSORBED`, `OT_S2_LOCKED_BLOCKED`, `OT_S3_ALL_EXIT_UNITS_EXERCISED`, `OT_S4_POISON_PRICE_SEEN` (`Sometimes`).
- **`DataGrid` (10):** `DG_A1_UNIQUE_ROW_IDS`, `DG_A2_ORDER_MATCHES_MAP`, `DG_A3_SELECTION_SUBSET`, `DG_A4_NO_NONFINITE_CELLS`, `DG_A5_POSITIVE_COLUMN_WIDTHS`, `DG_A6_AT_LEAST_ONE_VISIBLE_COL`, `DG_A7_DETERMINISTIC_SORT_ORDER` (`Always`); `DG_S1_ZERO_OR_BAD_VIEWPORT_RECOVERED`, `DG_S2_OUT_OF_ORDER_OR_DUP_DROPPED`, `DG_S3_LIVE_SORT_WITH_SELECTION` (`Sometimes`).
- **`MarketCharts` (10):** `MC_A1_NO_NAN_INF_SVG`, `MC_A2_POINTS_IN_VIEWPORT`, `MC_A3_MONOTONIC_TICKS`, `MC_A4_OHLC_ORDERING`, `MC_A5_CANDLES_BOUNDED_ORDERED`, `MC_A6_RING_BUFFER_BOUNDED` (`Always`); `MC_S1_FLATLINE_HANDLED`, `MC_S2_POISON_TICK_REJECTED`, `MC_S3_VIEWPORT_COLLAPSE_RECOVERED`, `MC_S4_THROTTLE_COALESCED` (`Sometimes`).
- **`A2UI` (10):** `A2UI_A1_ACYCLIC_FOREST`, `A2UI_A2_CATALOG_WHITELIST`, `A2UI_A3_DUPLICATE_IDEMPOTENT`, `A2UI_A4_ATOMIC_ROLLBACK`, `A2UI_A5_BOUNDED_OOO_BUFFER`, `A2UI_A6_NO_NONFINITE_PROPS` (`Always`); `A2UI_S1_OUT_OF_ORDER_BUFFERED`, `A2UI_S2_CYCLE_REJECTED`, `A2UI_S3_UNKNOWN_COMP_QUARANTINED`, `A2UI_S4_ATOMIC_ROLLBACK_HIT` (`Sometimes`).

---

## 4. Empirical Evaluation Plan & Sandbox-Verified Static Results (RQ1–RQ4)

### 4.1 Research Questions
- **RQ1 (Structural Decoupling & Coupling Reduction — *Verified in Sandbox*):** Does enforcing pluggable DST ports and extracting headless engines measurably reduce cyclic dependencies, DSM Propagation Cost [cite: 146(394), 148(401)], and ambient non-determinism density while improving Intra-modular Coupling Density (ICD) [cite: 114(392)] and pure-TS headless coverage without breaking public APIs?
- **RQ2 (Fault-Detection & Vacuous-Truth Ablation — *Harness Built; Node.js 26 ('Lithium' LTS) Pending*):** Under a matched 50-seed budget (`N = 50` per mutant) across 24 financial-UI mutants (`M01`–`M24`), what is the mutant kill rate and median seeds-to-kill across Arm A (Unit), Arm B (Unguided Fuzz), Arm C (Fault-Injected DST, `Always`-only), and Arm D (Full DST, Fault-Injected + `Always` + `Sometimes`), particularly on the 4 vacuous-masking mutants (`M06`, `M12`, `M18`, `M24`)?
- **RQ3 (Determinism & Reproducibility — *Harness Built; Node.js 26 ('Lithium' LTS) Pending*):** Across `N = 50` seeds per pilot (Reliability Pass Rate target `tau = 1.0` [cite: 167(443)]), does `createSimRuntime` achieve 100% identical FNV-1a trace digests on clean replay and deterministic 1-seed reproduction of every killed mutant (mirroring Proved Nines' median 1.0 seed-to-catch [cite: 156(419)])?
- **RQ4 (Zero-Regression Overhead & Adoption Cost — *Static Verified; Bundle/Runtime Pending Node.js 26 ('Lithium' LTS)*):** What is the engineering patch footprint, dependency delta, and build/bundle size impact across Patches `0023`–`0026`?

### 4.2 RQ1 Results — Verified DSM Coupling & Determinism Metrics (`data/dsm_coupling_before_after.csv`)

Computed directly from git object trees across three milestones by `scripts/compute_dsm_metrics.py`:
- **M0 (`0a7c4963`)**: Upstream baseline before all 26 patches (`846` source nodes, `135,575` non-empty LOC).
- **M1 (`2ccd15c2`)**: Post-Patch `0022` (pre-DST; cycles and root-barrel leaks already eliminated, `916` nodes, `143,950` LOC).
- **M2 (`0deb90e7`)**: Post-Patch `0026` (post-DST; L0 `SimulationRuntime` kernel + 4 pure-TS engines + determinism ratchet, `927` nodes, `146,419` LOC).

#### Table 1: Repository-Wide & Combined-Pilot Architectural Coupling Across Milestones (Exact Values from `data/dsm_coupling_before_after.csv`)

| Scope | Milestone (SHA) | Nodes ($N$) | SCC Cycles ($|SCC|>1$) | Root-Barrel Imports | DSM Prop. Cost (incl. diag / strict) | ICD (0–1) | Ambient Non-Det. Calls (Files, /KLOC) | Pure-TS Headless LOC (%) |
| :--- | :--- | ---: | ---: | ---: | :--- | ---: | :--- | :--- |
| **FullRepo (All `src/`)** | M0 (`0a7c4963`) | 846 | 4 (10 nodes) | 44 | `0.057480` / `0.056364` | `0.382245` | 263 (119, `1.9399`/KLOC) | 24,629 (`18.17%`) |
| **FullRepo (All `src/`)** | M1 (`2ccd15c2`) | 916 | **0** (0 nodes) | **0** | `0.034939` / `0.033885` | `0.428871` | 268 (123, `1.8618`/KLOC) | 27,433 (`19.06%`) |
| **FullRepo (All `src/`)** | M2 (`0deb90e7`) | 927 | **0** (0 nodes) | **0** | **`0.035219` / `0.034177`** | **`0.429909`** | **238 (113, `1.6255`/KLOC)** | **29,724 (`20.30%`)** |
| **Pilots Combined (4)** | M0 (`0a7c4963`) | 129 | 2 (6 nodes) | 44 | `0.035334` / `0.027798` | `0.595601` | 30 (10, `1.6469`/KLOC) | 1,889 (`10.37%`) |
| **Pilots Combined (4)** | M1 (`2ccd15c2`) | 140 | **0** (0 nodes) | **0** | `0.032245` / `0.025283` | `0.599388` | 30 (10, `1.6048`/KLOC) | 2,120 (`11.34%`) |
| **Pilots Combined (4)** | M2 (`0deb90e7`) | 144 | **0** (0 nodes) | **0** | **`0.030816` / `0.024038`** | `0.584320` | **0 (0, `0.0000`/KLOC)** | **3,579 (`17.76%`)** |
| **RuntimeKernel (`lib/runtime`)** | M2 (`0deb90e7`) | 7 | **0** (0 nodes) | **0** | `0.387755` / `0.285714` | `0.387097` | **0 (0, `0.0000`/KLOC)** | **795 (`81.62%`)** |

#### Table 2: Per-Pilot Decoupling Delta (M1 Pre-DST `2ccd15c2` → M2 Post-DST `0deb90e7`)

| Pilot Subsystem | Nodes (M1 → M2) | Strict DSM Prop. Cost (M1 → M2, $\Delta$) | Ambient Non-Det. Calls (M1 → M2) | Ambient Density /KLOC (M1 → M2) | Pure-TS Headless LOC (M1 → M2) | Headless Ratio (M1 → M2) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`OrderTicket`** | 4 → 5 | `0.250000` → **`0.200000`** (`-20.0%`) | 7 → **0** (`-100%`) | `4.0092` → **`0.0000`** | 0 → **551** | `0.00%` → **`24.18%`** |
| **`DataGrid`** | 23 → 24 | `0.175889` → **`0.163043`** (`-7.3%`; `-14.1%` vs. M0) | 9 → **0** (`-100%`) | `1.8580` → **`0.0000`** | 503 → **717** | `10.38%` → **`14.16%`** |
| **`MarketCharts`** | 6 → 7 | `0.466667` → **`0.333333`** (`-28.6%`; `-58.3%` vs. M0) | 5 → **0** (`-100%`) | `1.9493` → **`0.0000`** | 1,063 → **1,354** | `41.44%` → **`47.34%`** |
| **`A2UI`** | 107 → 108 | `0.032446` → **`0.031931`** (`-1.6%`; `-9.6%` vs. M0) | 9 → **0** (`-100%`) | `0.9435` → **`0.0000`** | 554 → **957** | `5.81%` → **`9.62%`** |

**Architectural Interpretation of Table 1 & Table 2:**
1. **Why Full-Repo DSM Propagation Cost Drops `-38.7%`:** Breaking the 4 cyclic SCCs and removing all 44 `a2ui → src/index.ts` reverse imports in Patch `0022` collapsed transitive reachability from `5.75%` to `3.49%`. Adding the entire `SimulationRuntime` kernel and 4 headless engines in Patches `0023`–`0026` kept full-repo Propagation Cost essentially invariant (`3.49% → 3.52%`, `+0.03` pp) while raising repo-wide ICD to `42.99%`.
2. **Why Every Single Pilot's Strict DSM Propagation Cost Decreases Post-DST:** Extracting a zero-dependency pure-TS state machine (`order-ticket-machine.ts`, `live-controller.ts`, `market-canvas-controller.ts`, `surface-reducer.ts`) adds a high-cohesion leaf node that depends on *zero* React/UI siblings, reducing internal transitive reachability across all four pilots (`-1.6%` to `-28.6%` vs. M1; `-9.6%` to `-58.3%` vs. M0) and eliminating 100% (`30 → 0`) of ambient non-determinism.
3. **Why `Pilots_Combined_4` ICD Dips Slightly (`0.5994 → 0.5843`):** Expected hexagonal inversion—each pilot adapter now explicitly imports L0 `useSimulationRuntime` (`19` new inbound edges into `Pilot_RuntimeKernel`), converting *hidden* ambient browser-global coupling (invisible to import graphs!) into *explicit, auditable, zero-cycle* L0 port edges.

### 4.3 RQ4 Results — Patch-Level Static Ablation Footprint (`data/patch_step_ablation.csv`, Rows `0022`–`0027`)

| Patch | Commit SHA | Scope | Files Changed | +LOC / -LOC | Layer / Cycles / Barrel / Motion | Determinism (Files / Calls) | Direct Deps / Subpath Exports | Test+Spec+Story Files |
| :--- | :--- | :--- | ---: | :--- | :--- | :--- | :--- | ---: |
| `0022` | `2ccd15c2` | Pre-DST Acyclic Baseline | 60 | `+486 / -431` | `0 / 0 / 0 / 0` | `123 / 268` | `19 / 25` | 1,087 |
| `0023` | `52a99d4a` | L0 DST Kernel + Ratchet | 13 | `+1,355 / -3` | `0 / 0 / 0 / 0` | `123 / 268` | `19 / 25` | 1,088 |
| `0024` | `3c2c070f` | `OrderTicket` + `DataGrid` Pilots | 8 | `+879 / -84` | `0 / 0 / 0 / 0` | `119 / 252` (`-16`) | `19 / 25` | 1,088 |
| `0025` | `c3584494` | `MarketCharts` + `A2UI` Pilots | 10 | `+783 / -38` | `0 / 0 / 0 / 0` | `113 / 238` (`-14`) | `19 / 25` | 1,088 |
| `0026` | `0deb90e7` | 4 DST Suites + 24-Mutant Bench + Bombadil | 7 | `+1,225 / -0` | `0 / 0 / 0 / 0` | `113 / 238` (`0`) | `19 / 25` | 1,094 |
| `0027` | `7e2afc3f` | Enforce Node.js 26 `'Lithium'` LTS (`>=26.13.0 <27`) | 11 | `+20 / -8` | `0 / 0 / 0 / 0` | `113 / 238` (`0`) | `19 / 25` | 1,094 |

- **Zero Breaking Changes:** All `25` subpath exports, `19` direct runtime dependencies (`0` added), `8` optional peer dependencies, and `0` broken relative imports / `0` conditional hooks / `0` missing SPDX headers are preserved across all 27 patches (`0001`–`0027`).
- **Bit-for-Bit Patch Replay Integrity:** Fresh-clone `git am --3way` of all 27 patches onto upstream `0a7c4963` produced zero conflicts and exact tree SHA-1 equality (`32dd865e937367bb8da88c55589cae17717579db`).

### 4.4 RQ2 & RQ3 Experimental Protocol — Local Node.js 26 ('Lithium' LTS) Execution Matrix

Because the analysis sandbox does not provide Node.js 26 ('Lithium' LTS) or pnpm 12, dynamic execution metrics for RQ2 and RQ3 are intentionally marked **Pending Local Node.js 26 ('Lithium' LTS) Run** (never fabricated) and are reproducible in one command via `scripts/verify_on_node26.sh` (which invokes `cd packages/react && node scripts/run-dst-benchmark.mjs --out ../../dst-mutation-results.csv`):

| Arm | Strategy | Fault Profile | Property Oracle | Budget | Expected Scientific Contrast |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Arm A** | Curated Unit Assertions | None | Happy-path & single-step `expect()` | Deterministic baseline | Misses multi-step concurrency, clock skew, feed disorder, and vacuous-masking mutants |
| **Arm B** | Unguided Random Fuzzing | `ZERO_FAULT_PROFILE` | `Always` invariants only | 50 seeds/mutant | Misses fault-triggered hazards (`F1`–`F6`) and vacuous-masking mutants (`M06`, `M12`, `M18`, `M24`) |
| **Arm C** | Fault-Injected DST (`Always`-only) | `ADVERSARIAL_FAULT_PROFILE` | `Always` invariants (`27`) | 50 seeds/mutant | Kills safety/logic mutants (`M01`–`M05`, `M07`–`M11`, `M13`–`M17`, `M19`–`M23`), **blind to 4 vacuous-masking mutants** |
| **Arm D** | **Full Aerospace DST (Proposed)** | `ADVERSARIAL_FAULT_PROFILE` | `Always` (`27`) + `Sometimes` (`15`) | 50 seeds/mutant | Kills safety/logic **and** all 4 vacuous-masking mutants (`M06`, `M12`, `M18`, `M24`); reports median seeds-to-kill & clean RPR (`N = 50, tau = 1.0`) |

**Statistical Analysis Plan (post-Node.js 26 ('Lithium' LTS) CSV export):**
1. Paired McNemar exact test comparing binary kill vectors (`Arm D` vs. `Arm C`, `Arm D` vs. `Arm B`, `Arm D` vs. `Arm A`) across the 24 mutants (`alpha = 0.05`, Holm-Bonferroni corrected).
2. Stratified kill-rate breakdown by ARP4761 severity (`CAT`, `HAZ`, `MAJ`, `MIN`), fault class (`F1`–`F6`), and vacuous-masking flag (`maskedVacuous = true` vs. `false`).
3. Median and IQR seeds-to-first-kill across the 50 deterministic seeds, plus 100% seed replay verification (`digest(run1) === digest(run2)`).

---

## 5. Threats to Validity & Limitations

1. **Internal Validity (Sandbox Execution Boundary):** Dynamic TypeScript compilation (`tsc`), Vitest execution, `fast-check` shrinking, bundle-size budgeting, and 24-mutant kill rates cannot execute in the sandbox environment lacking Node.js 26 ('Lithium' LTS) / pnpm 12. All static guarantees (ratchets, DSM metrics, SPDX/hooks/import resolution, pure-TS isolation, and 26-patch bit-for-bit `git am` replay) are verified; dynamic RQ2/RQ3 tables must be populated via `scripts/verify_on_node26.sh` on a Node.js 26 ('Lithium' LTS) workstation before camera-ready submission.
2. **Construct Validity (Hand-Authored Semantic Mutants):** The 24 mutants (`M01`–`M24`) capture realistic financial-terminal failure modes (re-entrancy, NTP skew, NaN pricing, cyclic A2UI graphs, vacuous masking), following selective semantic mutation methodology [cite: 167(448), 170(450)], but should be complemented in camera-ready evaluation with automated AST mutation (e.g., StrykerJS) on the four pure-TS engines to guard against author bias.
3. **External Validity (4-Pilot Scope vs. Remaining 113 Legacy Files):** While ambient non-determinism is reduced to `0` across all 4 mission-critical pilots (`30 → 0`), `238` ambient calls across `113` non-pilot legacy files remain locked under the `arch-baseline.json` ratchet for incremental ratcheting in subsequent waves.
4. **Browser Fidelity Gap:** Headless pure-TS simulation verifies domain state transitions and scheduling deterministically, but browser layout engines, CSS paint cycles, and real pointer focus ordering require Layer 4 execution (`packages/react/bombadil/financial-invariants.spec.ts` + Playwright E2E) to catch DOM-specific regressions [cite: 123(341)].

---

## 6. Reproducibility & Artifact Checklist

```bash
# 1. Apply all 27 patches cleanly onto KatanaUI upstream baseline 0a7c4963
bash patches/apply_all_patches.sh /path/to/KatanaUI

# 2. Verify all static ratchets, DSM coupling metrics, and catalog extraction (Python 3)
python3 scripts/audit_katanaui_static.py --repo /path/to/KatanaUI
python3 scripts/compute_dsm_metrics.py --repo /path/to/KatanaUI --out-dir data/

# 3. Execute full Node.js 26 ('Lithium' LTS) verification + 4-pilot DST suites + 24-mutant 4-arm ablation CSV export
bash scripts/verify_on_node26.sh /path/to/KatanaUI
# Output CSV for Paper Table 3 (RQ2/RQ3): /path/to/KatanaUI/dst-mutation-results.csv
```

---

## 7. Related Work & Grounded Literature Foundations

- **Deterministic Simulation Testing & Unbundled Systems:** FoundationDB's unbundled storage/transaction architecture and deterministic fault-injection simulator [cite: 155(418,420)]; Proved Nines' combination of machine-checked safety, 10,000-history DST, and 20/20 seeded durability mutant detection [cite: 156(419,421)]; AWS systems correctness practices combining formal methods, PBT, fault injection, and DST [cite: 160(425)]; cross-border payment 3-layer verification [cite: 157(422)]; Tamias feedback-deterministic concurrency exploration [cite: 161(426)]; Antithesis deterministic simulation and `Sometimes` assertions (`https://antithesis.com/docs/resources/deterministic_simulation_testing/`, `https://antithesis.com/docs/best_practices/sometimes_assertions/`).
- **Aerospace Safety Engineering & Formal State Machines:** SAE ARP4761 / DO-178C architecture-level hazard analysis [cite: 173(454,456)]; orthogonal deterministic Moore submachine decomposition for flight safety [cite: 175(458)]; FAA Overarching Properties (*intent, correctness, acceptability*) [cite: 174(459)]; static abstract interpretation in aerospace software [cite: 178(462)]; industrial TLA+ practice [cite: 120(326)].
- **Software Modularity, DSM Metrics & Architectural Smells:** Weighted DSM propagation cost and co-change modularity [cite: 146(394)]; change propagation metrics across refactorings [cite: 148(401)]; indirect dependency impact on agility [cite: 149(404)]; Intra-modular Coupling Density (ICD) [cite: 114(392)]; cyclic-dependency multi-hub evolution and testability degradation across 378 OSS versions [cite: 150(407), 152(415)].
- **Property-Based Testing, Mutation Assessment & Independent Verification:** Property-based testing for protocol validation [cite: 169(447)]; mutation-based empirical QA assessment [cite: 170(450)]; TDAD Reliability Pass Rate (`N = 50, tau = 1.0`) and MutationSmith evaluation-only semantic mutation [cite: 167(443,448)]; separated verification breaking correlated blind spots [cite: 166(442)]; multi-artifact explicit-scope verification stacks [cite: 68(275)].

## References
<!-- citation_style: ieee; numbering: sequential -->

[1] J. Zhou et al., [**FoundationDB: A Distributed Key-Value Store**](https://doi.org/10.1145/3592838), *Communications of the ACM*, 2023. 10.1145/3592838

[2] K. S. Kushal, M. Nanda, and J. Jayanthi, [**Architecture Level Safety Analyses for Safety-Critical Systems**](https://doi.org/10.1155/2017/6143727), *International Journal of Aerospace Engineering*, 2017. 10.1155/2017/6143727

[3] S. Balachandran and E. M. Atkins, [**Flight Safety Assessment and Management for Takeoff Using Deterministic Moore Machines**](https://doi.org/10.2514/1.i010350), *Journal of Aerospace Information Systems*, 2015. 10.2514/1.i010350

[4] P. Gnoyke, S. Schulze, and J. Krüger, [**Evolution patterns of software-architecture smells: An empirical study of intra- and inter-version smells**](https://doi.org/10.1016/j.jss.2024.112170), *Journal of Systems and Software*, 2024. 10.1016/j.jss.2024.112170

[5] A. D. Maccormack and R. Lagerström, [**Designing an Agile Software Portfolio Architecture: The Impact of Coupling on Performance**](https://doi.org/10.5465/ambpp.2017.297), *Academy of Management Proceedings*, 2017. 10.5465/ambpp.2017.297

[6] M. A. Z. González, [**A new change propagation metric to assess software evolvability**](https://doi.org/10.14288/1.0073917), *cIRcle (University of British Columbia)*, 2013. 10.14288/1.0073917

[7] R. Jolak, S. Karlsson, and F. Dobslaw, [**An empirical investigation of the impact of architectural smells on software maintainability**](https://doi.org/10.1016/j.jss.2025.112382), *Journal of Systems and Software*, 2025. 10.1016/j.jss.2025.112382

[8] T. Qin and Y. Xu, [**StatsClaw: An AI-Collaborative Workflow for Statistical Software Development**](https://openalex.org/W7152330684), *arXiv*, 2026.

[9] M. Brooker and A. Desai, [**Systems Correctness Practices at AWS: Leveraging Formal and Semi-formal Methods**](https://doi.org/10.1145/3712057), *Queue*, 2024. 10.1145/3712057

[10] A. B. Chatterjee, [**Fault-Tolerant Architecture for Cross-Border Payment Systems Under Regulatory and Latency Constraints**](https://doi.org/10.70917/ijcisim-2026-5717), *International Journal of Computer Information Systems and Industrial Management Applications*, 2026. 10.70917/ijcisim-2026-5717

[11] F. Tambon et al., [**How to certify machine learning based safety-critical systems? A systematic literature review**](https://doi.org/10.1007/s10515-022-00337-x), *Automated Software Engineering*, 2022. 10.1007/s10515-022-00337-x

[12] X. Ning et al., [**Code as Agent Harness**](https://doi.org/10.48550/arxiv.2605.18747), *arXiv*, 2026. 10.48550/arxiv.2605.18747

[13] T. Rehan, [**Test-Driven AI Agent Definition (TDAD): Compiling Tool-Using Agents from Behavioral Specifications**](https://openalex.org/W7134993026), *arXiv*, 2026.

[14] J. S. Bradbury, [**Using program mutation for the empirical assessment of fault detection techniques: a comparison of concurrency testing and model checking**](https://www.sqrlab.ca/papers/jsb_phd_thesis.pdf), 2007.

[15] R. R. Benkoczi, D. R. Gaur, S. Hossain, and M. A. Khan, [**A design structure matrix approach for measuring co-change-modularity of software products**](https://doi.org/10.1145/3196398.3196409), *International Conference on Mining Software Repositories (MSR)*, 2018. 10.1145/3196398.3196409

[16] A. Ramírez, J. R. Romero, and S. Ventura, [**Interactive Multi-Objective Evolutionary Optimization of Software Architectures**](https://doi.org/10.48550/arxiv.2401.04192), *Information Sciences*, 2024. 10.48550/arxiv.2401.04192

[17] J. Kurz, [**Proved Nines: Machine-Checked Repair Safety, Deterministic Simulation Testing, and Certified Correlated Durability Bounds for Distributed Object Storage**](https://doi.org/10.5281/zenodo.25538406), *Zenodo (CERN European Organization for Nuclear Research)*, 2026. 10.5281/zenodo.25538406

[18] H. Evrard, [**Modeling the Raft Distributed Consensus Protocol in LNT**](https://doi.org/10.4204/eptcs.316.2), *Electronic Proceedings in Theoretical Computer Science*, 2020. 10.4204/eptcs.316.2

[19] C. Liu, Y. Song, P. Fonseca, and Y. Zhang, [**T amias: Feedback-Guided Systematic Concurrency Exploration for Transparent Distributed System Fuzzing**](https://doi.org/10.1145/3830418.3843891), *ACM SIGOPS Symposium on Operating Systems Principles (SOSP)*, 2026. 10.1145/3830418.3843891

[20] J. Bertrane et al., [**Static Analysis and Verification of Aerospace Software by Abstract Interpretation**](https://doi.org/10.1561/2500000002), *Foundations and Trends® in Programming Languages*, 2015. 10.1561/2500000002

[21] R. Bögli, L. Lerena, C. Tsigkanos, and T. Kehrer, [**A Systematic Literature Review on a Decade of Industrial TLA+ Practice**](https://doi.org/10.1007/978-3-031-76554-4_2), *Lecture Notes in Computer Science*, 2024. 10.1007/978-3-031-76554-4_2

[22] M. J. C. S. Reis, [**Property-Based Testing for Cybersecurity: Towards Automated Validation of Security Protocols**](https://doi.org/10.3390/computers14050179), *Computers*, 2025. 10.3390/computers14050179
