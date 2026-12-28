# KatanaUI 主干重构、技术债清零与前瞻架构升级实施方案

> **目标仓库**: `https://github.com/XartLab/KatanaUI`（基准提交：`main` @ `0a7c4963`，版本 `v0.8.0`）  
> **重构路线**: 平滑演进现代化架构（零破坏性 API 兼容）+ 主干排雷与三套棘轮清债 + 核心就绪 PR 收敛 + 完整工程补丁包交付  
> **工作区交付目录**: `katanaui_trunk_refactor_plan/`

---

## 1. 目标（Objective）

基于对 `XartLab/KatanaUI` 主干（4,343 个文件、4 个 workspace 包、10 个组件分层、430 个非测试 `.tsx` 组件源文件）与 27 个开放 PR 的实证盘点，系统解决以下四类核心问题：

1. **主干运行时缺陷与高危坏味道排雷**：根除 `#556`（`RollingText` 条件调用 Hook 崩溃）、`#542`（原生 `<dialog>` 顶层遮挡 `Select` 浮层）、2 处架构反向跨层引用（`layer` 棘轮）、非基础层绕过 `primitives/` 直连 `radix-ui`、以及 6 处显式 `: any` 与 74 处 lint 屏蔽中的可消除项。
2. **清除 AI/GPT 迭代遗留的“屎山”债务**：
   - 架构棘轮（`arch-baseline.json`）：2 处跨层引用清零、6 对高相似重复组件抽取共享内核并以薄别名保持兼容、对超限巨型组件（`DataGrid` 66 props、`GroupedTable` 62 props、`OrderTicket` 1,233 LOC、`RuleBuilder` 919 LOC、`Omnibox` 896 LOC、`Sparkline` 41 props）推行分层拆分与分组配置对象 API（保留平铺旧 props 的 `@deprecated` 兼容适配层）。
   - 视觉棘轮（`design-baseline.json`，975 处）与动效棘轮（`motion-baseline.json`，42 处）：清零全部 42 处动效硬编码；系统清零 `shadow`（2）、`literal`（40）、`caps`（35）、`stripe`（35）、`nudge`（72），并大规模将 791 处直接读取色阶（`scale`）迁移回 `--k-*` 语义特征令牌。
   - 解除 14,330 行手写单文件 `gallery/registry.ts`、92,082 行提交进 Git 的 `props.generated.json` 与 12,963 行 `registry.json` 造成的“改一件碰 15–73 文件 + 全员 PR 冲突”死锁（`#461`）。
3. **构建最前瞻且便于二次开发的现代组件库架构**：
   - **依赖解耦与按需加载**：将 `@katana-ui/react` 中 24 个强绑定的重型运行依赖（`gsap`、`animejs`、`@lottiefiles/dotlottie-web`、`@xyflow/react`、`markdown-it`、`cmdk` 等）中属于专项能力的引擎下沉为可选 `peerDependencies`（`peerDependenciesMeta.optional: true`）+ 独立子路径入口（`./primitives`、`./layout`、`./katana`、`./patterns`、`./ai`、`./motion-fx`、`./whiteboard`、`./extend`），核心消费方不再被迫打包四套动效引擎与流程图引擎。
   - **无头行为底座收敛**：将剩余 11 处 `radix-ui` 引用中 3 处纯 `Slot`（`button`/`card`/`link`）替换为零依赖 React 19 `Slot`；消除 `blocks/` 绕过 `primitives/` 直连 `radix-ui` 的 2 处越层泄漏；将 `Select`/`Slider`/Menu 族收口到统一顶层感知 `OverlayPortal` 与 `@ui-sdk/react` 适配边界，为后续 `#263` 拆出框架无关 `@katana-ui/core` 铺平零阻路径。
   - **二次开发扩展套件（`./extend`）**：提供统一根容器 `KatanaProvider`（一次性注入主题、密度、动效偏好、联动组、Portal 容器与图标/格式化器覆写），以及声明式组件清单规范（单文件定义 → 自动生成文档/注册表/A2UI/导出），显著降低外部项目（如 KATANAview 及其他量化/监控平台）二次开发与主题定制门槛。
4. **确保组件完整度与主干收敛**：
   - 将 6 个已通过审查且可无冲突合入的组件/图表分支（`#551` Arc 三批对齐、`#553` HorizonChart、`#555` HeatTerrain、`#538` TierMark/RuleTip、`#539` PeriodStrip/FactList、`#540` Intraday/CandleChart）与关键架构/稳健性分支（`#462` M1 文档拆分、`#521` AGENTS 渐进式披露、`#523` ci-heal、`#498/#500/#502` A 股极限边界修复、`#463` 图纸原语、`#464` MarginalPlot、`#492` OpStatus/InlineConfirm/BatchProgress、`#495` SourcedNumberCard、`#496` 封板/公式三态不跳动）做实证甄别、去冲突收敛，并补齐五维完整度矩阵（导出、设计稿覆盖、文档页、A2UI 目录、单测/截图）。

---

## 2. 方法与分阶段实施路线（Approach & Methodology）

所有代码改造均在独立 Git 仓库副本（基于 `main` @ `0a7c4963`）按**原子、可审查、可独立回滚**的 7 个补丁阶段（Phase P0–P6）顺序提交，并导出为标准 `git format-patch` 补丁序列：

### Phase P0：主干高危 Bug 与越层红线清零（Patches 01–02）
- **P0.1 修复 `#556`（`RollingText` Hook 违规）与全仓 React Hooks 静态巡检**：
  - 将 `packages/react/src/katana/rolling-text.tsx` 中条件执行的 `useMotionReduced()` 提到组件顶层无条件调用，并补充切换 `animate` 的确定性回归单测。
  - 全仓扫描 430 个组件 `.tsx` 文件，排查所有条件/短路/循环内 Hook 调用隐患。
- **P0.2 修复 `#542`（`<dialog>` 顶层遮挡浮层）与 2 处架构越层引用**：
  - 升级 `packages/react/src/lib/overlay.tsx` 的 `OverlayPortal`：自动探测触发器最近的打开中 `<dialog open>`（或通过 `KatanaProvider` / `container` prop 显式指定）作为默认挂载容器，同时支持原生 `popover` 顶层模式，彻底修复 `Select`、菜单及所有浮层在原生模态框内不可点击的问题。
  - 将 `hash01` 从 `src/katana/dot-field-model.ts`（L2）下沉至 `src/lib/hash.ts`（L0，旧路径保留重导出），消除 `src/lib/card-exit-model.ts` 越层；重构 `src/katana/animated-avatar-group.tsx`（L2）对 `src/quotes/symbol-mark.tsx`（L3）的反向依赖（通过将轻量徽标基元下沉或 slot 注入并保持 `quotes` 导出不变），使 `arch-baseline.json` 的 `layer` 归零。

### Phase P1：无头交互底座收口与 Radix 债务剥离（Patches 03–04）
- **P1.1 零依赖 React 19 `Slot` 与 `blocks/` 越层清理**：
  - 新增 `packages/react/src/lib/slot.tsx`（兼容 React 19 `ref` 作为普通 prop + `mergeProps` 事件/样式合并，支持 `asChild`），替换 `primitives/button.tsx`、`primitives/card.tsx`、`katana/link.tsx` 对 `radix-ui` `Slot` 的依赖。
  - 将 `blocks/order-ticket-fields.tsx` 与 `blocks/rule-builder/rule-value.tsx` 绕过基础层直接引用 `radix-ui` 的代码改为经由 `primitives/slider.tsx` 与 `primitives/select.tsx` 调用，在 `arch-ratchet.mjs` 中新增“禁止 L2+ 层直接 import `radix-ui`”守卫规则。
- **P1.2 统一行为适配层收口**：
  - 审计并统一剩余 6 个 Radix 基础件（`select`、`slider`、`context-menu`、`dropdown-menu`、`menubar`、`navigation-menu`）的 `OverlayPortal` 顶层挂载、`data-slot`/`data-state` 属性契约与焦点恢复策略；清晰隔离 `lib/radix-compat.tsx` 边界，并在文档与架构规范中固化向 `@ui-sdk/react` + 原生 Popover/Dialog 演进的最终收口接口。

### Phase P2：三套棘轮债务系统性清债（Patches 05–07）
- **P2.1 动效棘轮清零（42 → 0）**：
  - 消除 `motion-baseline.json` 中全部 18 处 CSS 硬编码时长/曲线、1 处 TSX 类名硬编码（`tag-input.tsx`）和 23 处 JS 硬编码动效参数，全部收敛至 `var(--dur-*)`/`var(--ease-*)` 与 `lib/motion.ts` 令牌导出；校验零物理弹簧、零绕过 `motion-driver`。
- **P2.2 视觉棘轮大规模清债（975 → 接近 0）**：
  - 清零 `shadow`（2）、`literal`（40）、`caps`（35）、`stripe`（35）、`nudge`（72），并对 791 处 `scale`（直接读 `--bg-N`/`--ink-N`/`--signal-*`/`--alpha-white-N`）按主题语义映射表批量替换为 `--k-*` 语义特征令牌（对确属几何/视觉算法本身的 canvas 像素着色按规范加注精确 `design-ok:` 理由），同步压低 `src/design-baseline.json`。
- **P2.3 架构棘轮：6 对重复组件收敛 + 巨型单文件模块化拆分**：
  - 对 `arch-baseline.json` 标出的 6 对高相似组件（`cost-waterfall`~`trace-waterfall`、`panel-tabs`~`workspace-tabs`、`small-multiples`~`horizon-chart`、`exposure-slider`~`ruler-slider`、`connected-scatter`~`param-scatter`、`ridgeline`~`slope-chart`）抽取共享无头模型与基座渲染器，原组件保留为薄包装导出（API 100% 兼容）。
  - 拆分 6 个超大型巨无霸文件（`order-ticket.tsx` 1,233 LOC、`data-grid.tsx` 1,221 LOC、`rule-builder.tsx` 919 LOC、`omnibox.tsx` 896 LOC、`sparkline.tsx` 843 LOC、`src/index.ts` 1,182 LOC 改为分层子桶聚合），并为 `DataGrid`、`GroupedTable`、`Sparkline`、`NewsFeed`、`EquityCurve`、`BrushChart`、`CalendarHeatmap` 提供前瞻的**分组配置对象 Props API**（如 `layout` / `features` / `slots` / `formatting` / `variant` 枚举），同时在适配层无损承接既有平铺 Props（标注 `@deprecated`），消除未来新增代码的 Props 爆炸与视觉布尔开关泛滥。

### Phase P3：前瞻模块化架构与二次开发体验升级（Patches 08–09）
- **P3.1 细粒度子路径出口与重型依赖下沉**：
  - 重构 `packages/react/package.json` 的 `exports`、`dependencies`、`peerDependencies` 与 `peerDependenciesMeta`：将 `gsap`、`animejs`、`@lottiefiles/dotlottie-web`、`@xyflow/react`、`markdown-it` 等非核心重型引擎转为可选依赖 + 惰性动态加载（`motion-driver` 适配器按需加载、提供优雅 CSS/WAAPI 降级），并新增 `./primitives`、`./layout`、`./katana`、`./patterns`、`./ai`、`./motion-fx`、`./whiteboard`、`./extend` 细粒度入口（保留原 16 个导出路径不变），显著降低业务方首屏包体积。
  - 修复 `#528` 提出的包卫生问题（清除包源码中的应用硬编码名、完善 Playwright 零重试配置选项、规范 `sideEffects`）。
- **P3.2 二次开发扩展套件（`@katana-ui/react/extend`）**：
  - 新增统一根上下文 `KatanaProvider`（整合 `theme`、`density`、`motion`、`emphasis`、`portalContainer`、`locale/formatters`、`iconOverrides`），避免消费方嵌套 5 层 Provider。
  - 定义可扩展的 `KatanaRegistry` / `defineComponentSpec` 契约，支持二次开发方注册自定义 DataGrid 单元格渲染器、自定义 Omnibox 命令源、自定义 A2UI 目录项与自定义主题 token 覆盖层，并附带完整 TypeScript 类型推断与使用范例。

### Phase P4：解除协作死锁——声明式单源与文档/CI 现代化（Patch 10）
- 审慎吸收 `#462`（M1 文档一页一文件 + 移除手写 14k 行 `gallery/registry.ts` 单点冲突源）、`#521`（`AGENTS.md` 渐进式披露分层）与 `#523`（`ci-heal` 区分真失败与 runner 中断）的设计与核心改动，彻底根除“加一个组件改 50 个文件、每个 PR 都冲突在 `gallery/registry.ts` / `CHANGELOG.md` / `api/`”的工程瓶颈。

### Phase P5：核心就绪 PR 收敛与五维组件完整度闭环（Patches 11–14）
- **第一批（无冲突干净分支优先收敛）**：合入并校验 `#551`（Arc 三批：通用折线/柱状/环形图、SearchInput、TimePicker、ColorPicker、MentionInput、StatusDot、CopyButton、UserMenu）、`#553`（HorizonChart）、`#555`（HeatTerrain）、`#538`（TierMark + RuleTip）、`#539`（PeriodStrip + FactList）、`#540`（IntradayChart + CandleChart），逐一核验其符合新架构棘轮、零视觉/动效回退与顶层 `<dialog>` 兼容。
- **第二批（解决机械冲突后的高价值稳定与缺失组件收敛）**：审慎解冲突合入 `#498/#500/#502`（A 股组件极端边界修复）、`#463`（图纸原语 `SheetFrame`/`Dimension`/`Leader`/`ScaleBar`/`HatchFill`）、`#464`（`MarginalPlot`）、`#492`（`OpStatus`/`InlineConfirm`/`BatchProgress`）、`#495`（`SourcedNumberCard`）、`#496`（封板图与公式三态防跳动），并对剩余未合入 PR（如 `#481`/`#493`/`#486`/`#491`/`#471` 等）出具明确的分级处置矩阵（立即合入 / 变基后合入 / 拆入 labs / 废弃）。
- **组件完整度闭环核查**：建立覆盖全库组件的五维矩阵（`src` 源码 ↔ 公共出口 ↔ `gallery` 文档 ↔ `registry`/`a2ui` 注册 ↔ 单测/浏览器截图测试），补齐所有漏导出组件与缺失的类型/单测，并在 `docs/coverage-map.json` 中清晰区分“应用级面板（属 KATANAview）”与“通用库组件（属 KatanaUI）”。

### Phase P6：全量静态验证、补丁打包与本地验收工具链（Patch 15 + 验证套件）
- 导出全套按阶段编号的 `git format-patch` 补丁集（`patches/0001-*.patch` …），逐一在干净 `main`（`0a7c4963`）上通过 `git apply --check` / `git am` 端到端重放验证。
- 编写独立 Python 静态验收审计器（验证：0 Hook 违规、0 跨层引用、0 L2+ `radix-ui` 直连、0 动效硬编码、视觉棘轮大幅下降、全部子路径导出可解析、SPDX 许可证头 100%、A2UI/注册表/覆盖表一致性）+ 供用户在 Node 22 / pnpm 12 本地或 `au-5090-kui` runner 一键执行的 `verify_on_node22.sh` 验收脚本（自动串联 `pnpm install`、`pnpm api`、`pnpm ds:build`、`pnpm typecheck`、`pnpm test`、`pnpm size`、`pnpm fast`、`pnpm vr:fast`）。

---

## 3. 验证策略与控制边界（Verification & Controls）

| 验证维度 | 基准态（`main` @ `0a7c4963`） | 目标验收门槛 | 验证方式 |
| :--- | :--- | :--- | :--- |
| 运行时阻塞缺陷（`#556`, `#542`） | 2 项未修（Hook 崩溃 + Dialog 遮挡） | **0 阻塞缺陷**，附回归单测 | 源码 AST 检查 + 回归测试代码 + 本地 `pnpm test` |
| 架构棘轮 `layer` 越层 | 2 处 | **0 处** + 新增 L2+ 禁直连 `radix-ui` 规则 | 静态依赖图验证 + `arch-ratchet.mjs` |
| 架构棘轮 `similar` 重复对 | 6 对 | **共享内核收敛至 0 逻辑重复**（原导出保留别名） | 渲染指纹审计 + `arch-ratchet.mjs` |
| 动效棘轮 `motion-baseline` | 42 处（18 CSS + 1 class + 23 JS） | **0 处** | 静态规则扫描器 + `motion-ratchet.mjs` |
| 视觉棘轮 `design-baseline` | 975 处（791 scale + 72 nudge + 40 literal + 35 stripe + 35 caps + 2 shadow） | `shadow/literal/caps/stripe/nudge` 清零，`scale` 大幅清债并同步压低基线 | 静态规则扫描器 + `design-ratchet.mjs` |
| `radix-ui` 残留范围 | 11 文件（含 `blocks/` 2 处、`katana/` 1 处） | `blocks/` & `katana/` **0 处**，`primitives/` 仅保留隔离适配的 6 个复杂菜单/选择原语 | 导入拓扑全仓扫描 |
| 公共 API 向后兼容性 | 16 个子路径导出、全部既有组件名 | **0 破坏性删改**，新增 8 个细粒度子路径出口，旧平铺 Props 全兼容 | 导出符号对比脚本 + `pnpm type-tests` |
| 补丁可应用性 | — | 全部补丁在干净 `0a7c4963` 上 `git am` **100% 无冲突通过** | 沙箱内新建干净 clone 实测重放 |
| 环境边界透明声明 | 沙箱无 Node 22 / pnpm 12 运行时 | 沙箱内完成 100% 静态 AST/正则/依赖图/Git 重放验收；动态编译/截图回归明确移交 `verify_on_node22.sh` 在用户本地/CI 跑通 | 严格区分“已验证”与“待 Node 22 实跑” |

---

## 4. 交付物清单（Deliverables）

全部交付物将输出至 `/home/sandbox/workspace/katanaui_trunk_refactor_plan/`：

1. `implementation_plan_katanaui_refactor.md` — 本重构实施方案。
2. `katanaui_architecture_and_completeness_report.md` — 实证架构审计报告、重构前后定量指标对比表、27 个 PR 处置矩阵、五维组件完整度报告与二次开发接入指南。
3. `patches/` — 按 P0–P5 清晰分层的标准 `git format-patch` 补丁序列及 `apply_all_patches.sh` 一键应用脚本。
4. `data/` — 自动化采集的结构化数据表（`component_completeness_matrix.csv`、`pr_convergence_triage.csv`、`ratchet_before_after.csv`、`dependency_topology.json`）。
5. `scripts/` — `audit_katanaui_static.py`（全仓静态架构/Hooks/令牌/导出/SPDX 验收脚本）与 `verify_on_node22.sh`（本地 Node 22 / pnpm 12 端到端构建与回归验收脚本）。
