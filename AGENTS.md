# KatanaUI Agent 指南

给在本仓库干活的 AI Agent（Claude Code、Codex 等）的规矩。跟用户说中文，先说结论。

## 这是什么

KatanaUI 是设计系统的**源头仓库**（2026-11-14 用户定，#2）：token、React 组件、文档站都在这里开发。
以前它是 KATANAview `packages/ui` 的只读镜像，现在反过来，KATANAview 按 git 标签依赖这里发布的版本，不再带组件库源码。

- 结构照 salt-ds：仓库根是 pnpm workspace，包在 `packages/`。现在有 `packages/react`（`@katana-ui/react`）；
  `packages/tokens`（`@katana-ui/tokens`：三层 token 与密度、弹簧，生成 `tokens.css`）；`packages/logos`（`@katana-ui/logos`：徽标解析、来源、缓存、`LogoProvider`、命令行 `katana-logos`，#94）；`packages/dots`（`@katana-ui/dots`：点阵动效引擎，核心不依赖框架，`./react` 出 `DotField`；自带文档站与 Playground `site/`（`pnpm dev:dots`）和 Agent 技能 `skills/dots/SKILL.md`，2026-12-04 #302）。`@katana-ui/react` 依赖这三个，在 package.json 里写确切版本、不写 `workspace:`，放 `peerDependencies` 并同版本写进 `devDependencies`。
- 包内的分层、件的归属、文档站与设计系统产物的规矩见 [packages/react/docs/zh-CN.md](packages/react/docs/zh-CN.md)。
- 许可证 MIT。每个源文件头写 `SPDX-License-Identifier: MIT`。不引进 AGPL 的代码；取自别处的写明出处与许可证，记进包的 `NOTICE`。
- 包不依赖任何应用。应用相关的事（行情、面板、文案语言）由调用方传。

## 已定的设计决定（要改先问用户）

- 默认主题是 Graphite（用户 2026-11-14 定，KATANAview #1775；`tokens.css` 的 `:root` 就是 Graphite，Console 是 `data-theme="console"` 的覆盖块）。Graphite 是中性色纯灰，信号色是油画颜料色（镉黄 `#eebd30`、铬绿 `#5fae8c`、玫瑰茜红 `#f2607c`）；Console 留作可切主题。不用土黄、泥土色这类发闷的暖黄（用户 2026-12-10：「这个泥土黄色咱以后不要了」）：Console 的底与灰阶也是中性灰。不用 TradingView 蓝，不用暖白配高亮黄。
- 组件的样子以 KATANAview 工作台现在的样式为准；Salt 学 token 结构（原值 → 调色 → 语义特征）、密度、文档组织，Salt 是 Apache-2.0，能照搬的实现可以照搬，写出处。
- **行为层换成 UI SDK 只换交互行为（2026-11-27 用户定，#263；2026-11-28 用户定：不将就 UI SDK 默认）**：外观、`data-*` 属性（`data-slot`、`data-state` 等的名字与取值）、动画（时长、首屏是否播、fill-mode）、焦点环与键盘手感，以迁移前的 KatanaUI 为准；UI SDK 默认与之不同的，改成我们的，做不到的停下报告。
- **不跟系统的「减少动态效果」（2026-12-06 用户定，#230）**：默认 `full`，组件里不读 `prefers-reduced-motion`、不用 motion/react 的 `useReducedMotion`、不写 `@media (prefers-reduced-motion)`。要减少动效走产品自己的开关 `MotionPreference`（`data-motion`：`full` / `reduce` / `system`）：CSS 读 `--k-motion` 与 `--dur-*`，JS 用 `useMotionReduced()`，引擎件走动效驱动层；只有 `lib/motion-preference.tsx`、`lib/motion-driver/reduced.ts` 与令牌里的 `data-motion='system'` 块读系统设置。`src/lib/motion-preference.test.ts` 扫源码守着。
- 包名 `@katana-ui/*`，不带 `katanaview`：要能用在别的量化项目里。
- **设计决定写进文档站**（用户 2026-11-17：「为什么滑条还有这些的设计没写到我们设计需要里面」「那些 MD 文档很多废话」）：用户在对话里定了样子，落代码的同一个 PR 里写进文档站对应的页——基础 / Token 与主题（`gallery/foundations*.tsx`）、组件页的「怎么用 / 无障碍」（`gallery/guidance/<组>.ts`）、模式（`gallery/patterns/<id>.tsx`）。一条一句，写数值和做法，不写套话；照搬别处的写出处。跟旧规则冲突的写明，待用户定的列出来。只写在代码注释或 markdown 里不算。

## 门禁

- **平时只跑快速模式**（2026-11-18 用户定：速度太慢）：改完跑 `pnpm fast`（根目录或 `packages/react`）。预算 60 秒，超过就算 bug：修最慢的那一步，不调大预算。

**Token**：新代码只读 characteristics（`--k-*`）与语义 token（`--pnl-up`、`--chart-grid`、`--shadow-overlay` 这类），不直接读色阶（`--bg-*`、`--ink-*`、`--signal-*`、`--alpha-white-*`）；阴影不写 rgba，用 `--shadow-*`；状态与涨跌的类型用 `src/lib/severity.ts`、`src/lib/tone.ts`（2026-11-18，G0）。改 token 改 `packages/tokens/src/tokens.json`（弹簧改 `motion.tokens.json`），跑 `pnpm tokens:sync`；改了文档站的页数据或件，跑 `pnpm ds:build`。生成文件不手改。

## 按任务读（用到再读，不用全读）

| 做什么 | 读 |
| --- | --- |
| 做新件、改交互与动效、状态切换抖动、break-ui | [docs/agents/ui-motion.md](docs/agents/ui-motion.md) |
| 棘轮红了（motion / arch / design）、要改棘轮 | [docs/agents/ratchets.md](docs/agents/ratchets.md) |
| 全量门禁、发包检查、视觉回归、多 worker 并行、云会话 | [docs/agents/gates.md](docs/agents/gates.md) |
| 交 PR 的回执、审查、验收、关票 | [docs/agents/verification.md](docs/agents/verification.md) |
| 打标签、更新日志、给 KATANAview 升版本 | [docs/agents/release.md](docs/agents/release.md) |

**每次都会踩的几条**：云会话出的截图不收为基线（缺的写进 PR 正文，由 5090 出图）；棘轮基线只降不升；回执要贴最后一次改动之后的 `pnpm fast` 那一行；生成文件不手改。

## 提交

- 每件事先开 issue，每个改动走 PR（`Closes #N`），squash 合并；不直推 main。
- `feat:` / `fix:` / `docs:` / `chore:` 前缀加中文主题；提交带 `Co-Authored-By` 与会话署名行，`git commit -s`。不替别人写作者行。
- 内部文档、注释、提交说明用中文；README、CONTRIBUTING 用英文。
