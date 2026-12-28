# Implementation Plan: Wall Street & Aerospace-Grade Pluggable Deterministic Simulation Testing (DST) Architecture for KatanaUI

- **Target Repository**: `XartLab/KatanaUI` (`@katana-ui/react` v0.8.0, branch `refactor/trunk-modernize`, current HEAD `2ccd15c2` after 22 verified patches `0001`–`0022`)
- **Work Directory**: `katanaui_trunk_refactor_plan/`
- **Plan Status**: Draft awaiting researcher approval (preserves existing `implementation_plan_katanaui_refactor.md`)
- **Standards Target**: Wall Street electronic-trading resilience + Aerospace safety-critical architectural assurance (DO-178C / ARP4761 / FAA Overarching Properties alignment) + Top-tier SE/Systems venue publishability (ICSE / OOPSLA / ASE)

---

## 1. Objective

Transform `@katana-ui/react` from a structurally acyclic component library (`cycles = 0`, `barrel = 0`, `layer = 0` as of Patch `0022`) into a **deterministically simulatable, fault-tolerant financial UI architecture** using a **FoundationDB-style Pluggable Non-Determinism Architecture** [cite: 155(418,420)].

This phase delivers **two coupled artifacts** (confirming dual-deliverable scope):
1. **Production Code & Verification Patches (`0023`–`0026`)**: Zero-breaking-change architectural patches introducing a 5-port `SimulationRuntime` kernel, an Antithesis-style `Always`/`Sometimes` property ledger, a statically ratcheted `determinism` gate in `arch-ratchet.mjs`, pure headless deterministic state machines across **four representative financial-terminal pilot engines** (`OrderTicket`, `DataGrid`, `Sparkline` + `CandleChart`/`IntradayChart`, and `A2UI`), an adversarial 6-class fault injector, and a **24-mutant empirical benchmark suite** built on KatanaUI's already-installed `fast-check` (v4.11.0) and aligned with `@antithesishq/bombadil` (v0.8.1).
2. **Publication-Grade Formal Architecture & Experimental Blueprint (`katanaui_dst_aerospace_paper_blueprint.md`)**: A top-tier venue (ICSE / OOPSLA / ASE) research specification containing formal state-machine invariants (`Always` safety + `Sometimes` reachability), Design Structure Matrix (DSM) coupling/propagation metrics before vs. after deterministic port inversion, seeded domain mutation kill-rate experimental protocol (RQ1–RQ4), and a 4-arm comparative ablation design (example-based unit tests vs. unguided random fuzzing vs. fault-injected DST vs. fault-injected DST + `Sometimes` situation coverage).

### Zero-Breaking-Change & Repository Guardrails
- Preserve 100% of existing public component exports, prop signatures, types, and all 25 subpath exports in `packages/react/package.json` (`KATANAview` compatibility).
- Zero new runtime dependencies (`fast-check` 4.11.0 and `@antithesishq/bombadil` 0.8.1 are already in `devDependencies`; production runtime ports are zero-dependency pure TypeScript).
- Strict adherence to `AGENTS.md`: MIT license (`// SPDX-License-Identifier: MIT`), strict TypeScript (`verbatimModuleSyntax`, `erasableSyntaxOnly`, `allowImportingTsExtensions`, zero explicit `any`, zero `@ts-ignore`), zero regressions across all `arch-ratchet.mjs` gates (`layer = 0`, `similar = 0`, `boundary = 0`, `cycles = 0`, `barrel = 0`, `motion = 0`, Design Pipeline hard gates = `0`).

---

## 2. Empirical Baseline & Research Motivation

### 2.1 Verified Post-Patch-`0022` Structural & Non-Determinism Audit (`HEAD 2ccd15c2`)
KatanaUI already maintains a clean structural dependency graph (`916` non-test TS/TSX files, `152,832` LOC, `3,802` internal import edges, `0` cyclic SCCs, `0` reverse `a2ui -> src/index.ts` imports) and already ships `@antithesishq/bombadil` (`packages/react/bombadil/docs-site.spec.ts`) for browser-level black-box exploration alongside 20+ `fast-check` stateless math/model property suites.

However, a full-repository static audit of `packages/react/src` reveals **429 ambient non-determinism calls** directly binding UI logic to wall-clock time, OS timers, browser frame scheduling, uncontrolled randomness, and DOM layout observers:

| Ambient Non-Determinism Primitive | Occurrences (non-test `src/`) | Affected Files | Architectural Coupling Risk |
| --- | ---: | ---: | --- |
| `setTimeout` / `setInterval` | 141 | 47 | Non-reproducible race conditions, timer leaks, flaky tests |
| `requestAnimationFrame` / `cancelAnimationFrame` | 102 | 36 | Frame-budget starvation, unreplayable drag/animation state |
| `ResizeObserver` | 79 | 56 | Unreproducible zero-width/oscillating viewport layout collapses |
| `Date.now` / `new Date` | 62 | 40 | Clock-skew bugs, stale TTL/SLA displays, non-deterministic snapshots |
| `performance.now` | 40 | 19 | Unseeded throttle/debounce windows & animation drift |
| `Math.random` | 5 | 4 | Unreproducible ID/jitter generation |
| `crypto.random*` | 0 | 0 | Clean |

### 2.2 Baseline Profile of the Four Pilot Financial-Terminal Engines

| Pilot Engine | Verified File Scope | Non-Test Files / LOC | Pure `.ts` Logic Files | Observed Ambient Non-Determinism Sites | Core Decoupling Gap |
| --- | --- | ---: | ---: | --- | --- |
| **1. `OrderTicket`** | `blocks/order-ticket*.tsx`, `blocks/sizing-model.ts`, `lib/delayed-flag.ts` | 3 files / 1,666 LOC (ticket TSX) | 0 / 3 ticket files (only `sizing-model.ts` is pure) | Indirect via `useDelayedFlag` (`setTimeout`) + React `useState` transitions | Entire order-entry state machine (open/close, limit/market, marginMode, leverage, sizingMode, TP/SL 4-unit solver, exit templates, locked/submitting re-entrancy guards) is fused inside 1,234-LOC React TSX |
| **2. `DataGrid`** | `blocks/data-grid/*` | 23 files / 5,086 LOC | 6 / 23 | 12 calls (`data-grid.tsx`: 7 `ResizeObserver`; `grid-cells.tsx`: 1 `ResizeObserver`; `use-row-drag.ts`: 2 `rAF`, 1 `cancelAF`, 1 `setTimeout`) | Pure models exist (`model.ts`, `row-order-model.ts`, `grouped-model.ts`, `layout-model.ts`, `fit-width.ts`), but live tick sorting, selection reconciliation, drag scheduling, and viewport measurement lack a unified deterministic runtime controller |
| **3. `Sparkline` + `CandleChart` / `IntradayChart`** | `quotes/sparkline*`, `cn/candle-chart*`, `cn/intraday-*` | 12 files / 4,631 LOC | 5 / 12 | 9 calls (`sparkline-shared.ts`: 2 `ResizeObserver`, 2 `performance.now`, 2 `setTimeout`; `sparkline-ascii.tsx`: 1 `setInterval`) | Pure geometry models exist (`sparkline-model.ts`, `candle-chart-model.ts`, `intraday-chart-model.ts`), but throttle/resize/tick loops read ambient timers directly and lack adversarial feed/viewport DST invariant checks |
| **4. `A2UI`** | `a2ui/*` (core + 102 components) | 107 files / 10,076 LOC | 4 / 107 | 18 calls (`blocks-support.ts`: 1 `new Date`; `chart-support.ts`: 1 `new Date`; 6 `katana-*.tsx` streaming widgets: `Date.now`/`setInterval`) | Missing deterministic streaming surface-patch state machine (handling out-of-order patches, duplicate IDs, dangling parent references, malformed numeric payloads, clock skew, and atomic rollback) |

### 2.3 Theoretical & Literature Grounding
- **Unbundled Pluggable Non-Determinism (FoundationDB Paradigm)**: Decoupling computation from environment I/O via injectable deterministic interfaces allows testing every new feature under combinatorial faults with single-seed replay [cite: 155(418,420)].
- **Correctness Stack & Separated Verification**: AWS and high-assurance payment systems layer static analysis, formal invariants, property-based testing, deterministic simulation, and adversarial fault injection [cite: 160(425), 157(422), 68(275)]; independent specification/verification breaks correlated blind spots between implementation and hand-written unit tests [cite: 166(442)].
- **Aerospace Safety-Critical Alignment**: Following DO-178B/C, SAE ARP4761, and FAA Overarching Properties (*intent*, *correctness*, *acceptability*) [cite: 173(454,456), 174(459)], decomposing complex reactive logic into orthogonal deterministic Moore/Mealy submachines controls state-space complexity [cite: 175(458)], while static gates verify structural guarantees ahead of execution [cite: 178(462)].
- **DSM Coupling & Indirect Propagation**: Architectural coupling metrics capturing indirect dependencies and cyclic smells predict agility, evolvability, and testability [cite: 149(404), 146(394), 148(401), 150(407), 152(415)]; Intra-modular Coupling Density (ICD) quantifies interface segregation gains [cite: 114(392)].
- **Mutation-Validated Empirical Rigor**: Following *Proved Nines* (10,000 DST histories, 20/20 seeded mutants killed, median 1.0 seed) [cite: 156(419,421)], concurrency mutation assessment [cite: 170(450)], and TDAD (`MutationSmith` semantic mutation + Reliability Pass Rate `N=50, tau=1.0` for high-risk paths) [cite: 167(443,448)], architectural claims must be validated by seeded fault kill rates rather than line coverage alone.

---

## 3. Approach & Methodology

### 3.1 Four-Layer Wall Street / Aerospace Reference Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Layer 4 · Empirical Verification & Mutation Harness (Dev / CI / Paper)  │
│  • Seeded DST Driver (fast-check + deterministic scheduler + shrinks)   │
│  • 6-Class Adversarial Fault Injector + Always/Sometimes Property Ledger│
│  • 24-Mutant Kill-Rate Benchmark (4-Arm Ablation) + Bombadil LTL Bridge │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 3 · Thin Reactive Presentation Shell (React 19 TSX, L2–L4)        │
│  • Pure projections of headless state + SimulationRuntimeProvider hook  │
│  • Zero business state transitions or ambient clock/timer/PRNG reads    │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 2 · Headless Deterministic State Machines (Pure TS, 0 React/DOM)  │
│  • OrderTicketMachine (orthogonal submachines: Sizing / Exits / Submit) │
│  • DataGridLiveController (tick-merge, stable sort, selection, viewport)│
│  • MarketCanvasController (Sparkline / Candle / Intraday frame & bounds)│
│  • A2UISurfaceReducer (streaming patch DAG, schema guard, rollback)     │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 1 · Pluggable Deterministic Runtime Kernel (@katana-ui/react/extend)│
│  • 5 Pure Ports: ClockPort, SchedulerPort, RandomPort, ViewportPort,    │
│    FeedPort (BrowserRuntime adapter for prod; SimRuntime for DST)       │
│  • Always/Sometimes Assertion Ledger + Deterministic Event-Loop Queue   │
│  • Static Ratchet Gate: `determinism` in arch-ratchet.mjs (ratcheted)   │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Patch-by-Patch Implementation Roadmap (`0023`–`0026`)

#### Patch `0023`: Pluggable DST Kernel, `Always`/`Sometimes` Property Ledger & Static `determinism` Ratchet Gate
- **New Pure-TS Kernel (`packages/react/src/lib/runtime/`)**:
  - `ports.ts`: Defines the 5 immutable capability ports:
    1. `ClockPort` (`now(): number`, `monotonicNow(): number`)
    2. `SchedulerPort` (`setTimeout`, `clearTimeout`, `setInterval`, `clearInterval`, `requestFrame`, `cancelFrame`)
    3. `RandomPort` (`nextFloat(): number`, `nextInt(min, max): number`, `nextId(prefix): string`)
    4. `ViewportPort` (`observe(target, cb): () => void`, `measure(target): { width: number; height: number }`)
    5. `FeedPort<T>` (`subscribe(channel, cb): () => void`, `publish(channel, payload): void`)
  - `browser-runtime.ts`: Zero-overhead production adapter delegating to browser globals (`Date.now`, `performance.now`, `window.setTimeout/rAF`, `ResizeObserver`, `Math.random`).
  - `sim-runtime.ts`: FoundationDB-style deterministic virtual runtime with:
    - Seeded Mulberry32/SplitMix64 PRNG (32-bit/64-bit reproducible seed replay),
    - Discrete-event priority queue ordered by `(scheduledTickMs, insertionSeq)` for `setTimeout`/`setInterval`/`rAF` with explicit `advanceBy(ms)`, `stepNext()`, `flushFrame()`, and `clockSkew(deltaMs)` fault hooks,
    - Virtual `ViewportPort` supporting scripted or fuzzed resize events (including `0x0`, `NaN`, and high-frequency oscillation bursts),
    - Virtual `FeedPort` supporting drop, duplicate, reorder, delay, and payload-corruption fault injection.
  - `property-ledger.ts`: Antithesis-inspired `PropertyLedger` recording:
    - `always(id, predicate, context?)`: Safety invariant — fails immediately on first counterexample and captures the minimal `(seed, step, eventLog, stateSnapshot)` trace.
    - `sometimes(id, condition, context?)`: Reachability assertion — tracks hit counts across simulation runs and fails the suite if a required domain situation (e.g., `order.reentrancy_blocked`, `grid.zero_width_recovered`, `a2ui.out_of_order_buffered`) is *never* exercised across the campaign (preventing vacuous passing tests).
    - `reachable(id, condition)`: Coverage telemetry for state-machine transition matrices.
  - `fault-injector.ts`: Configurable 6-class adversarial fault schedule driven by `RandomPort`:
    - `F1_CLOCK_ANOMALY` (backward wall-clock jump, NTP leap, stale tick)
    - `F2_FRAME_STARVATION` (dropped/delayed RAF frames, burst timer firing)
    - `F3_VIEWPORT_COLLAPSE` (`width=0`, `height=0`, negative/NaN dimensions, rapid resize thrash)
    - `F4_FEED_DISORDER` (packet drop, duplicate delivery, out-of-order sequence numbers)
    - `F5_NUMERIC_POISON` (`NaN`, `±Infinity`, `-0`, subnormal prices, inverted OHLC `high < low`, zero tickSize)
    - `F6_REENTRANCY_BURST` (double-click submit during in-flight lock, mid-flight prop/market mutation, abort/cancel race)
- **React Context Bridge (`packages/react/src/extend/runtime-provider.tsx` + re-export from `extend/index.ts`)**:
  - `SimulationRuntimeProvider` and `useSimulationRuntime()` (defaults cleanly to singleton `BROWSER_RUNTIME` when omitted -> **zero breaking change** for all existing consumers).
  - Export public types & factory helpers from `@katana-ui/react/extend` (preserving existing 25 subpath exports without altering package entrypoints unless needed).
- **Static Architecture Gate (`packages/react/scripts/arch-ratchet.mjs`, `arch-ratchet.d.mts`, `arch-ratchet.test.ts`, `arch-baseline.json`)**:
  - Add **`determinism`** check scanning `packages/react/src/**` (excluding `lib/runtime/browser-runtime.ts`, `*.test.*`, `*.spec.*`) for ambient `Date.now`, `new Date()`, `performance.now`, `Math.random`, `setTimeout`, `setInterval`, `requestAnimationFrame`, and `ResizeObserver`.
  - Ratchet existing legacy occurrences in `arch-baseline.json` (zero-regression ceiling across the whole repo) AND enforce a **strict zero-violation whitelist (`0` ambient calls)** for all pure-TS headless models (`*-model.ts`, `*-machine.ts`, `*-controller.ts`, `*-reducer.ts`) and all migrated pilot modules!
  - Unit tests (`packages/react/src/lib/runtime/sim-runtime.test.ts`) proving bit-exact replay (`digest(run(seed)) === digest(run(seed))`), timer ordering, clock-skew isolation, and `Always`/`Sometimes` ledger semantics.

#### Patch `0024`: Headless Deterministic Extraction & Runtime Wiring of Pilot Engines 1 & 2 (`OrderTicket` + `DataGrid`)
- **Pilot 1 — `OrderTicket` (`blocks/order-ticket-machine.ts` + thin wiring in `blocks/order-ticket.tsx` & `lib/delayed-flag.ts`)**:
  - Extract pure-TS deterministic finite state machine (`order-ticket-machine.ts`, zero React/DOM imports) partitioned into **3 orthogonal Moore/Mealy submachines** (per Balachandran & Atkins [cite: 175(458)]) to control state-space complexity:
    1. *Draft & Sizing Submachine*: `(action, orderType, marginMode, leverage, price, amount, sizingMode, market, account, instrument) -> ValidatedDraft` with pure tick rounding, side-consistent `maxOpen` capping, and `NaN/Inf/negative` sanitization.
    2. *Exit Strategy (TP/SL) Submachine*: Pure bidirectional solver across all 4 `ExitUnit` modes (`price`, `change`, `roe`, `pnl`) and `ExitTemplate` application with directional sanity invariants (long TP > entry > SL; short SL > entry > TP).
    3. *Submission & Safety-Interlock Submachine*: Deterministic state transitions `IDLE -> SUBMITTING -> SETTLED | REJECTED` with `locked` interlock, idempotent submission token (`clientOrderId` from `RandomPort`), re-entrancy absorption (duplicate clicks while `SUBMITTING` never emit a second order), and deterministic spinner timing (`300ms` delay / `500ms` minimum hold driven by `SchedulerPort` instead of ambient `setTimeout`).
  - Refactor `lib/delayed-flag.ts` to optionally consume `useSimulationRuntime().scheduler` (backwards-compatible default).
  - Refactor `blocks/order-ticket.tsx` to delegate state transitions and validation to `order-ticket-machine.ts` while preserving 100% of existing props, DOM attributes, ARIA contracts, and visual behavior.
- **Pilot 2 — `DataGrid` (`blocks/data-grid/live-controller.ts` + runtime wiring in `data-grid.tsx`, `grid-cells.tsx`, `use-row-drag.ts`)**:
  - Create pure-TS `live-controller.ts` managing deterministic live-market row ingestion, sequence-guarded delta merges, deterministic tie-broken sorting (never mutating row order nondeterministically on equal keys), selection-key preservation across live row insertions/deletions/reorders, column-fit width calculation under viewport changes (graceful fallback on `width <= 0` or `NaN`), and drag-scroll frame stepping.
  - Route the 12 ambient `ResizeObserver`/`rAF`/`setTimeout` calls in `data-grid.tsx`, `grid-cells.tsx`, and `use-row-drag.ts` through `useSimulationRuntime()` (`viewport` and `scheduler` ports), dropping `DataGrid` ambient non-determinism from **12 -> 0**!

#### Patch `0025`: Headless Deterministic Extraction & Runtime Wiring of Pilot Engines 3 & 4 (`Sparkline`+`Candle`/`Intraday` + `A2UI`)
- **Pilot 3 — `Sparkline` + `CandleChart` / `IntradayChart` (`quotes/market-canvas-controller.ts` + wiring in `quotes/sparkline-shared.ts`, `quotes/sparkline-ascii.tsx`)**:
  - Create pure-TS `market-canvas-controller.ts` unifying bounded ring-buffer tick ingestion, OHLC candle integrity normalization (`low <= min(open, close) <= max(open, close) <= high`, finite positive volumes, monotonic timestamp reconciliation), viewport projection clamping (`x in [0, width]`, `y in [0, height]`, finite SVG path coordinates even on constant-price or zero-width series), and deterministic frame-throttled scrubbing.
  - Route the 7 ambient calls in `quotes/sparkline-shared.ts` (`ResizeObserver`, `performance.now`, `setTimeout`) and `quotes/sparkline-ascii.tsx` (`setInterval`) through `useSimulationRuntime()`, dropping `Sparkline+Candle` ambient non-determinism from **9 -> 0**!
- **Pilot 4 — `A2UI` Streaming Protocol (`a2ui/surface-reducer.ts` + runtime wiring in `a2ui/blocks-support.ts`, `a2ui/chart-support.ts`, and the 6 streaming `katana-*.tsx` widgets)**:
  - Create pure-TS `a2ui/surface-reducer.ts`: a deterministic Agent-to-UI streaming surface reducer implementing:
    - Monotonic sequence/version tracking with bounded out-of-order patch buffering and duplicate-patch idempotency,
    - Acyclic parent-child component-tree integrity verification (rejecting dangling references and self/cycle-creating patches before commit),
    - Catalog whitelist validation (102 registered KatanaUI A2UI components) and numeric/timestamp payload sanitization,
    - Atomic transaction semantics (malformed batch rolls back cleanly to last known-good surface snapshot — zero torn UI states).
  - Route `Date.now()` and `window.setInterval` in `katana-decision-queue.tsx`, `katana-hypothesis-ledger.tsx`, `katana-news-feed.tsx`, `katana-system-monitor.tsx` through `useSimulationRuntime()` (`clock` and `scheduler` ports), dropping all mutable clock/timer non-determinism in the pilot `A2UI` widgets to **0** (retaining pure epoch-to-UTC formatting helpers `new Date(explicitEpochMs).toISOString()` which are already pure deterministic functions of their argument, distinguished cleanly in `arch-ratchet.mjs` from zero-arg `new Date()` / `Date.now()`!).

#### Patch `0026`: Seeded DST Campaign Suites, 24-Mutant Empirical Kill-Rate Benchmark & 4-Arm Ablation Harness
- **4 Pilot DST Suites (`packages/react/src/lib/runtime/__dst__/`)** (using existing `fast-check` + `vite-plus/test`):
  - `order-ticket.dst.test.ts`: 12 formal invariants (`Always`: no double-submission under re-entrancy, no locked-state submission, `contracts >= 0` & finite, `contracts <= maxOpen` when finite, long TP > entry > SL, short SL > entry > TP, tick-aligned limit price, bit-exact replay; `Sometimes`: re-entrancy absorbed, locked block triggered, TP/SL unit switch across all 4 modes, poison price sanitized).
  - `data-grid.dst.test.ts`: 10 formal invariants (`Always`: row ID uniqueness, total deterministic sort order with stable tie-breaking, selection subset invariant `selected ⊆ visibleIds ∪ retainedIds`, finite positive column widths after `0x0`/`NaN` viewport collapse, no uncaught drag-frame leak; `Sometimes`: zero-width recovery, out-of-order tick merge, live sort permutation under active selection).
  - `market-charts.dst.test.ts`: 10 formal invariants (`Always`: zero `NaN`/`Infinity` in computed SVG/canvas paths, OHLC ordering `low <= min(O,C) <= max(O,C) <= high`, monotonic timestamps after out-of-order feed ingestion, all plotted points clamped within `[0, width] x [0, height]`, constant-price degenerate series handled safely; `Sometimes`: flat-line series, negative/NaN poison tick rejected, viewport collapse & restore, burst-frame throttle coalesced).
  - `a2ui-surface.dst.test.ts`: 10 formal invariants (`Always`: surface component tree remains a valid acyclic forest, every rendered node type exists in the 102-component A2UI catalog, duplicate patch delivery is idempotent `apply(apply(S, p), p) === apply(S, p)`, malformed batch rolls back atomically with zero partial mutation, bounded out-of-order buffer never leaks; `Sometimes`: out-of-order patch buffered & applied in sequence, cycle-forming patch rejected, unknown component quarantined, atomic rollback triggered).
- **24-Mutant Seeded Fault Benchmark & 4-Arm Ablation Runner (`packages/react/src/lib/runtime/__dst__/mutation-benchmark.ts` + `mutation-benchmark.test.ts` + CLI `scripts/run-dst-benchmark.mjs`)**:
  - Implements **24 realistic financial-UI domain mutants** (6 per pilot engine) spanning 6 fault categories (re-entrancy/race, numerical/precision corruption, clock/timer skew, viewport collapse, out-of-order/duplicate stream, state-integrity violation), modeled on *Proved Nines*' 20-mutant benchmark [cite: 156(419)] and *TDAD MutationSmith* [cite: 167(448)].
  - Evaluates **4 experimental arms** under matched execution budgets (`N = 50` independent seeds per mutant, Reliability Pass Rate `tau = 1.0` for clean code [cite: 167(443)]):
    - **Arm A (Baseline Unit Tests)**: Curated example-based unit assertions per pilot engine.
    - **Arm B (Unguided Random Fuzzing)**: Pure `fast-check` random input generation *without* adversarial fault injection or `Sometimes` reachability constraints.
    - **Arm C (Fault-Injected DST — `Always` only)**: Seeded `SimRuntime` with all 6 fault classes + `Always` safety oracles.
    - **Arm D (Full Wall Street / Aerospace DST — `Always` + `Sometimes` + Shrinking)**: Arm C plus Antithesis-style `Sometimes` situation-reachability enforcement (catches vacuous/masked-execution mutants where safety invariants pass trivially because fault paths are never entered).
  - Outputs machine-readable CSV/JSON tables (`kill_rate`, `median_seeds_to_kill`, `p95_steps_to_kill`, `replay_determinism_rate`, `sometimes_coverage_pct`) directly runnable via `verify_on_node22.sh` on local Node 22.
- **Bombadil Bridge (`packages/react/bombadil/financial-invariants.spec.ts`)**:
  - Adds temporal-logic (`always` / `next` / `now`) browser-level invariants matching KatanaUI's existing `bombadil/docs-site.spec.ts` conventions to bridge Layer 2 white-box DST with Layer 4 black-box browser exploration.

### 3.3 DSM Coupling & Architecture Evaluation Script + Paper Blueprint
- Extend `katanaui_trunk_refactor_plan/scripts/audit_katanaui_static.py` (or add companion `scripts/compute_dsm_metrics.py`) to compute and export exact pre-DST (`2ccd15c2`, Patch `0022`) vs. post-DST (Patch `0026`) structural metrics in Python directly from the TypeScript import AST:
  - **DSM Propagation Cost (PC)** (transitive reachability density `sum(R) / N^2` [cite: 149(404), 146(394)]),
  - **Intra-modular Coupling Density (ICD)** [cite: 114(392)],
  - **Headless Logic Ratio** (pure `.ts` LOC / total pilot LOC),
  - **Ambient Non-Determinism Density** (ambient calls per 1,000 LOC, globally and per pilot engine),
  - **Cyclicity (`SCC > 1`) & Reverse Barrel Imports** (locked at `0`).
- Author **`katanaui_trunk_refactor_plan/katanaui_dst_aerospace_paper_blueprint.md`**:
  - Publication-ready ICSE / OOPSLA / ASE structure:
    1. *Abstract & Contributions* (gap between distributed-systems DST and reactive financial UIs; outage-cost economics via Antithesis SEC 10-K benchmarks; 3 concrete contributions).
    2. *Threat Model & Failure Taxonomy for Financial Terminals* (6 fault classes mapped to Wall Street outage incidents & ARP4761 / DO-178C hazard severity levels).
    3. *Formal Architecture: 5-Port Pluggable Non-Determinism & Orthogonal Submachines* (formal operational semantics of `SimRuntime`, `Always`/`Sometimes` temporal trace predicates, static ratchet soundness proof sketch).
    4. *Case Study Instantiation on KatanaUI* (4 pilot engines, exact pre/post DSM & non-determinism telemetry, zero-breaking-change migration strategy).
    5. *Empirical Evaluation Protocol (RQ1–RQ4)*:
       - **RQ1 (Architectural Decoupling)**: Does port-enforced DST measurably reduce DSM Propagation Cost, ambient non-determinism, and UI-logic coupling?
       - **RQ2 (Fault Detection & Mutation Kill Rate)**: How do Arms A, B, C, and D compare on kill rate and median seeds-to-kill across the 24 seeded financial-UI mutants?
       - **RQ3 (Determinism & Replay Fidelity)**: Does the 5-port runtime achieve 100% bit-exact single-seed replay and RPR = 1.0 (`N = 50`) across clean runs?
       - **RQ4 (Engineering & Performance Overhead)**: What are the LOC overhead, bundle-size impact (tree-shaken `BROWSER_RUNTIME`), and simulation throughput (histories/sec) in Node 22?
    6. *Threats to Validity & Replication Package* (explicit separation of sandbox static verification vs. local Node 22 dynamic execution; complete artifact evaluation checklist for ICSE/OOPSLA Artifact Evaluation Badges: *Available*, *Functional*, *Reusable*).

---

## 4. Verification & Controls

| Verification Layer | Executed Where | Concrete Acceptance Criteria |
| --- | --- | --- |
| **1. Static Architecture Ratchet** | Sandbox Python auditor + Local Node 22 (`arch-ratchet.mjs`) | `cycles = 0`, `barrel = 0`, `layer = 0`, `similar = 0`, `boundary = 0`, `motion = 0`, Design Pipeline hard gates = `0`; `determinism` = `0` in all pure headless engines & migrated pilot files; zero legacy regressions across repo |
| **2. Pure-TS Boundary Proof** | Sandbox Python AST/import check | All 4 new headless engine files (`order-ticket-machine.ts`, `live-controller.ts`, `market-canvas-controller.ts`, `surface-reducer.ts`) and `lib/runtime/*` (except `browser-runtime.ts` / `runtime-provider.tsx`) have **0 imports** from `react`, `react-dom`, or DOM globals |
| **3. Bit-for-Bit Patch Replay** | Sandbox fresh clone (`git am --3way`) | Full sequential replay of `0001`–`0026` cleanly onto upstream `0a7c4963` with `0` conflicts and exact SHA-1 tree match |
| **4. Dynamic Typecheck & Unit/DST Execution** | Local Node 22 + pnpm 12 (`scripts/verify_on_node22.sh`) | `tsc --noEmit` (zero errors), all existing + new `vite-plus/test` suites green, `a2ui:catalog` passes, `0` `Always` violations, `100%` `Sometimes` reachability triggers met, bit-exact replay digest match (`run(s) === run(s)` across 50 seeds), and 24-mutant 4-arm ablation CSV generated |
| **5. Statistical Controls (Paper Evaluation)** | Local Node 22 benchmark + Python analysis | Fixed PRNG seed list (`seeds 1..50`) across Arms A–D; McNemar / Fisher exact test on paired kill rates; Mann-Whitney U + Cliff's delta on seeds-to-kill; non-overlapping mutant isolation (mutants never imported into production build) |

> **Sandbox vs. Local Boundary (Explicit Honesty Constraint)**: Because Node 22 and pnpm 12 are not installed in this sandbox, all static AST/DSM/ratchet/import/SPDX/patch-replay checks will be executed and verified here, while dynamic TypeScript compilation, Vitest/`fast-check` execution, and 24-mutant benchmark runtime numbers will be wired into `scripts/verify_on_node22.sh` and `scripts/run-dst-benchmark.mjs` for one-command execution on your local Node 22 machine (never fabricated or simulated in prose).

---

## 5. Deliverables

1. **Git Patches (`katanaui_trunk_refactor_plan/patches/`)**:
   - `0023-feat-runtime-add-pluggable-dst-kernel-property-ledger-and-determinism-ratchet.patch`
   - `0024-refactor-pilots-extract-deterministic-order-ticket-and-data-grid-controllers.patch`
   - `0025-refactor-pilots-wire-deterministic-market-charts-and-a2ui-surface-reducer.patch`
   - `0026-test-dst-add-pilot-simulation-suites-24-mutant-benchmark-and-bombadil-spec.patch`
   - Updated `patches/apply_all_patches.sh` (full 26-patch replay `0001`–`0026`)
2. **Verification & Metrics Scripts (`katanaui_trunk_refactor_plan/scripts/`)**:
   - Updated `scripts/audit_katanaui_static.py` (adds ambient non-determinism & pure-TS boundary metrics)
   - New `scripts/compute_dsm_metrics.py` (computes exact DSM Propagation Cost, ICD, pilot coupling deltas, exports `data/dsm_coupling_before_after.csv`)
   - Updated `scripts/verify_on_node22.sh` (adds DST suite + 24-mutant ablation benchmark execution flags)
3. **Empirical Data Tables (`katanaui_trunk_refactor_plan/data/`)**:
   - Updated `data/patch_step_ablation.csv` (appending rows `0023`–`0026`)
   - New `data/dsm_coupling_before_after.csv` (pre- vs. post-DST DSM Propagation Cost, ICD, ambient non-determinism, and headless ratio across repo & 4 pilots)
   - New `data/dst_invariant_and_mutant_catalog.csv` (42 formal `Always`/`Sometimes` invariants + 24 seeded domain mutants mapped to the 6 fault classes & ARP4761 hazard levels)
4. **Publication-Grade Blueprint (`katanaui_trunk_refactor_plan/`)**:
   - `katanaui_dst_aerospace_paper_blueprint.md`: Complete ICSE/OOPSLA/ASE-structured architecture & experimental protocol paper blueprint, ready to populate with your local Node 22 benchmark CSV results.

## References
<!-- citation_style: ieee; numbering: sequential -->

[1] J. Zhou et al., [**FoundationDB: A Distributed Key-Value Store**](https://doi.org/10.1145/3592838), *Communications of the ACM*, 2023. 10.1145/3592838

[2] M. Brooker and A. Desai, [**Systems Correctness Practices at AWS: Leveraging Formal and Semi-formal Methods**](https://doi.org/10.1145/3712057), *Queue*, 2024. 10.1145/3712057

[3] A. B. Chatterjee, [**Fault-Tolerant Architecture for Cross-Border Payment Systems Under Regulatory and Latency Constraints**](https://doi.org/10.70917/ijcisim-2026-5717), *International Journal of Computer Information Systems and Industrial Management Applications*, 2026. 10.70917/ijcisim-2026-5717

[4] X. Ning et al., [**Code as Agent Harness**](https://doi.org/10.48550/arxiv.2605.18747), *arXiv*, 2026. 10.48550/arxiv.2605.18747

[5] T. Qin and Y. Xu, [**StatsClaw: An AI-Collaborative Workflow for Statistical Software Development**](https://openalex.org/W7152330684), *arXiv*, 2026.

[6] K. S. Kushal, M. Nanda, and J. Jayanthi, [**Architecture Level Safety Analyses for Safety-Critical Systems**](https://doi.org/10.1155/2017/6143727), *International Journal of Aerospace Engineering*, 2017. 10.1155/2017/6143727

[7] F. Tambon et al., [**How to certify machine learning based safety-critical systems? A systematic literature review**](https://doi.org/10.1007/s10515-022-00337-x), *Automated Software Engineering*, 2022. 10.1007/s10515-022-00337-x

[8] S. Balachandran and E. M. Atkins, [**Flight Safety Assessment and Management for Takeoff Using Deterministic Moore Machines**](https://doi.org/10.2514/1.i010350), *Journal of Aerospace Information Systems*, 2015. 10.2514/1.i010350

[9] J. Bertrane et al., [**Static Analysis and Verification of Aerospace Software by Abstract Interpretation**](https://doi.org/10.1561/2500000002), *Foundations and Trends® in Programming Languages*, 2015. 10.1561/2500000002

[10] A. D. Maccormack and R. Lagerström, [**Designing an Agile Software Portfolio Architecture: The Impact of Coupling on Performance**](https://doi.org/10.5465/ambpp.2017.297), *Academy of Management Proceedings*, 2017. 10.5465/ambpp.2017.297

[11] R. R. Benkoczi, D. R. Gaur, S. Hossain, and M. A. Khan, [**A design structure matrix approach for measuring co-change-modularity of software products**](https://doi.org/10.1145/3196398.3196409), *International Conference on Mining Software Repositories (MSR)*, 2018. 10.1145/3196398.3196409

[12] M. A. Z. González, [**A new change propagation metric to assess software evolvability**](https://doi.org/10.14288/1.0073917), *cIRcle (University of British Columbia)*, 2013. 10.14288/1.0073917

[13] P. Gnoyke, S. Schulze, and J. Krüger, [**Evolution patterns of software-architecture smells: An empirical study of intra- and inter-version smells**](https://doi.org/10.1016/j.jss.2024.112170), *Journal of Systems and Software*, 2024. 10.1016/j.jss.2024.112170

[14] R. Jolak, S. Karlsson, and F. Dobslaw, [**An empirical investigation of the impact of architectural smells on software maintainability**](https://doi.org/10.1016/j.jss.2025.112382), *Journal of Systems and Software*, 2025. 10.1016/j.jss.2025.112382

[15] A. Ramírez, J. R. Romero, and S. Ventura, [**Interactive Multi-Objective Evolutionary Optimization of Software Architectures**](https://doi.org/10.48550/arxiv.2401.04192), *Information Sciences*, 2024. 10.48550/arxiv.2401.04192

[16] J. Kurz, [**Proved Nines: Machine-Checked Repair Safety, Deterministic Simulation Testing, and Certified Correlated Durability Bounds for Distributed Object Storage**](https://doi.org/10.5281/zenodo.25538406), *Zenodo (CERN European Organization for Nuclear Research)*, 2026. 10.5281/zenodo.25538406

[17] J. S. Bradbury, [**Using program mutation for the empirical assessment of fault detection techniques: a comparison of concurrency testing and model checking**](https://www.sqrlab.ca/papers/jsb_phd_thesis.pdf), 2007.

[18] T. Rehan, [**Test-Driven AI Agent Definition (TDAD): Compiling Tool-Using Agents from Behavioral Specifications**](https://openalex.org/W7134993026), *arXiv*, 2026.
