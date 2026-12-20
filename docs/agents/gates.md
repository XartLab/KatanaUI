# 门禁、视觉回归与并行派发

[AGENTS.md](../../AGENTS.md) 里「平时只跑 `pnpm fast`」之外的门禁细则：全量、发包检查、视觉回归、云会话的坑、多 worker 与多会话怎么派。

- **全量**在一批改动合并前集中跑一次，CI（`.github/workflows/ci.yml`）也跑同样几项：`pnpm test`（`vp check` 有一条提示就不过、token 生成物与源头一致、设计系统产物与代码一致、单测）、`pnpm typecheck`、`pnpm build:site`；视觉回归全量 `pnpm vr`，e2e 全量 `pnpm test:e2e`。
- **发包检查**（2026-12-11，#398，照 lightweight-charts 与 Vela）：公开接口快照 `api/`、使用方类型测试 `type-tests/`、包体积预算 `size-budget.json`、随包技能 `skills/` 与 `llms.txt`，fast 改到相关文件时并行跑。接口变了跑 `pnpm api` 更新快照随改动提交，删掉或改了的行多半是破坏性改动；体积超预算先查是不是误把大依赖打进来；新出口要自己在预算里加一项。随包技能是教 KATANAview 那边的 agent 用公开接口的，改了它讲到的接口就同一个 PR 改它，示例在 `type-tests/skill-examples.tsx` 里编译。
- **内存泄漏** `pnpm memleak`（慢档，全量与 CI 跑）：面板类的新件（会被反复开关的）加进 `memleak/leaks.memleak.test.tsx`。
- 快速模式查什么、预算怎么守、Vite+ 任务缓存与提交钩子、截图测试的范围与字体、浏览器版本：见文档站「开发接入」页（`packages/react/gallery/foundations-more.tsx` 的 `DevelopingPage`，「本地门禁与快速模式」「视觉回归」两节）。
- **视觉回归（pixelgate，自研）**：改了视觉相关的件，汇报里附 `pnpm vr:fast` 的 changed 列表与 report 路径（`.pixelgate/report/index.html`），改了令牌 / theme 样式 / lib / primitives 这类共用层再跑一次全量 `pnpm vr`；预期的变化用 `pnpm vr:approve` 收为新基线并随代码提交。新组件要配组件截图，测试名等于文件名（lcd.tsx → 'lcd'），否则快速模式认不出、只能退回整页。云会话沙箱先跑 `out="$(bash .claude/skills/verify-katanaui/scripts/pw-setup.sh)" && eval "$out"` 装 chromium-1194。
  - **云会话出的截图不能收为基线**（2026-12-15 踩过）：现象：云会话里 `pnpm vr` 全量 239 页 0 页对上，组件截图拿两个与改动无关、刚收过基线的文件跑也是 60 张红 58 张（差 1%–6%）。原因：云容器与 5090（CI 的 runner `au-5090-kui`）的渲染环境不同，基线是 5090 出的。做法：云会话里截图测试只用来看图（自己看 current 里的图对不对），不 `-u`、不 `vr:approve`、不把 current 拷进 baseline；缺的或要更新的基线写进 PR 正文，由 5090 那边（本地门禁或 CI 的 shots / visual）出图后收。
- 语法直接写最新的：tsconfig target/lib 都是 ESNext，`Object.groupBy`、`toSorted/findLast`、`using`、`Promise.withResolvers` 等直接用，不写兼容垫片。做对话框、浮层、进出场、滚动、表单、布局这类件时，可用 `npx -y modern-web-guidance@latest search "<要做的事>"` / `retrieve <guide-id>` 查平台原生写法（popover、dialog、View Transitions、field-sizing 等），交付前可跑 `npx -y modern-web-guidance@latest legacy-scan src`。

**并行派发**（2026-11-18，G1–G6 一轮用了约 7 小时的教训）：这台机器 2 核 7G，同时最多 2 个 worker；worker 只跑 `pnpm fast`，不跑全量 e2e / vr。并行批次里 worker 不提交生成物（registry.json、props.generated.json、design-system/**、a2ui v1.json、tokens.css），合并后统一重新生成；单独一张、不与别的 PR 并行改同一批生成物的 PR 照常提交（一致性检查要求）。按文件边界切批，共享的 tokens.json、ui.css、registry.ts、index.ts 由编排者在合并时一次改；批次间先约定好新 token 名。
几个会话共用一台机器时（2026-12-13）：每个会话的 e2e 各设一个 `E2E_PORT`（默认 5331 被占时 playwright 起不来）；派活前先 `gh api 'repos/XartLab/KatanaUI/pulls?state=all&per_page=20'` 看有没有别的会话已经在做同一张票（当天模块 2、#211、#272 都被两个会话各做了一遍）。

**CI 红了先分真假**（#522）：`pnpm ci:heal --pr <号>` 等那次 CI 跑完，逐个失败的 job 看日志：有断言失败、`N failed`、类型错误的是真失败，原样列证据；步骤失败却没有任何失败证据（测试没出汇总行就退出、runner 被关、被杀、磁盘满）的是中断，自动重跑，最多 3 轮。退出码 0 全绿，1 有真失败，2 中断重跑到上限仍红（查宿主内存、磁盘与并发 runner 数，不是代码）。别手点 Re-run 去碰运气。
