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

- 默认主题是 Graphite（用户 2026-11-14 定，KATANAview #1775；`tokens.css` 的 `:root` 就是 Graphite，Console 是 `data-theme="console"` 的覆盖块）。Graphite 与 Paper 的底色、分隔线、文字、蓝色强调、红绿涨跌照 TradingView 网页版图表页（用户 2026-12-29 定：「我们是要 TradingView 网页版现在的配色和风格」；取值当天实测）；次要字与状态字为过对比度门禁略调亮或调深；Console 留作可切主题。不用土黄、泥土色这类发闷的暖黄（用户 2026-12-10：「这个泥土黄色咱以后不要了」）：Console 的底与灰阶也是中性灰。不用暖白配高亮黄。
- 组件的样子以 KATANAview 工作台现在的样式为准；Salt 学 token 结构（原值 → 调色 → 语义特征）、密度、文档组织，Salt 是 Apache-2.0，能照搬的实现可以照搬，写出处。
- **行为层换成 UI SDK 只换交互行为（2026-11-27 用户定，#263；2026-11-28 用户定：不将就 UI SDK 默认）**：外观、`data-*` 属性（`data-slot`、`data-state` 等的名字与取值）、动画（时长、首屏是否播、fill-mode）、焦点环与键盘手感，以迁移前的 KatanaUI 为准；UI SDK 默认与之不同的，改成我们的，做不到的停下报告。
- **不跟系统的「减少动态效果」（2026-12-06 用户定，#230）**：默认 `full`，组件里不读 `prefers-reduced-motion`、不用 motion/react 的 `useReducedMotion`、不写 `@media (prefers-reduced-motion)`。要减少动效走产品自己的开关 `MotionPreference`（`data-motion`：`full` / `reduce` / `system`）：CSS 读 `--k-motion` 与 `--dur-*`，JS 用 `useMotionReduced()`，引擎件走动效驱动层；只有 `lib/motion-preference.tsx`、`lib/motion-driver/reduced.ts` 与令牌里的 `data-motion='system'` 块读系统设置。`src/lib/motion-preference.test.ts` 扫源码守着。
- 包名 `@katana-ui/*`，不带 `katanaview`：要能用在别的量化项目里。
- **设计决定写进文档站**（用户 2026-11-17：「为什么滑条还有这些的设计没写到我们设计需要里面」「那些 MD 文档很多废话」）：用户在对话里定了样子，落代码的同一个 PR 里写进文档站对应的页——基础 / Token 与主题（`gallery/foundations*.tsx`）、组件页的「怎么用 / 无障碍」（`gallery/guidance/<组>.ts`）、模式（`gallery/patterns/<id>.tsx`）。一条一句，写数值和做法，不写套话；照搬别处的写出处。跟旧规则冲突的写明，待用户定的列出来。只写在代码注释或 markdown 里不算。

## 门禁

- 加规则在 `packages/react/rules/<id>.mjs` 默认导出 `{ id, why, find, fix, bad, good }`，在 `scripts/rules.mjs` 的 `groups` 登记；不能自动改就用 `manual` 写原因替代 `fix`。
- `find({ file, text })` 返回命中数组，`fix(文件, 命中)` 用语法树返回新文本。`pnpm fix:all` 验证样例与幂等性，`--check` 只查基线，明细见仓库 `.tmp/fix-all/`。

- **平时只跑快速模式**（2026-11-18 用户定：速度太慢）：改完跑 `pnpm fast`（根目录或 `packages/react`）。预算 60 秒，超过就算 bug：修最慢的那一步，不调大预算。
- **全量**在一批改动合并前集中跑一次，CI（`.github/workflows/ci.yml`）也跑同样几项：`pnpm test`（`vp check` 有一条提示就不过、token 生成物与源头一致、设计系统产物与代码一致、单测）、`pnpm typecheck`、`pnpm build:site`；视觉回归全量 `pnpm vr`，e2e 全量 `pnpm test:e2e`。
- **发包检查**（2026-12-11，#398，照 lightweight-charts 与 Vela）：公开接口快照 `api/`、使用方类型测试 `type-tests/`、包体积预算 `size-budget.json`、随包技能 `skills/` 与 `llms.txt`，fast 改到相关文件时并行跑。接口变了跑 `pnpm api` 更新快照随改动提交，删掉或改了的行多半是破坏性改动；体积超预算先查是不是误把大依赖打进来；新出口要自己在预算里加一项。随包技能是教 KATANAview 那边的 agent 用公开接口的，改了它讲到的接口就同一个 PR 改它，示例在 `type-tests/skill-examples.tsx` 里编译。
- **文字对比度**（2026-12-20，#524）：`node scripts/contrast.mjs` 按 WCAG 公式从 `tokens.css` 算：primary / secondary / body 文字在各主题的容器与表面底上都要 ≥ 4.5；tertiary 是非文字档，CSS 里不许当 `color:` 用（装饰的那行写 `contrast-ok: 原因`）。红了跑 `--fix`：令牌沿明度推到刚好够写回 `tokens.json`，用法改 secondary，别手调。fast 每次都跑（不到 1 秒），全量在 `scripts/contrast.test.mjs`。
- **内存泄漏** `pnpm memleak`（慢档，全量与 CI 跑）：面板类的新件（会被反复开关的）加进 `memleak/leaks.memleak.test.tsx`。
- 快速模式查什么、预算怎么守、Vite+ 任务缓存与提交钩子、截图测试的范围与字体、浏览器版本：见文档站「开发接入」页（`packages/react/gallery/foundations-more.tsx` 的 `DevelopingPage`，「本地门禁与快速模式」「视觉回归」两节）。
- **视觉回归（pixelgate，自研）**：改了视觉相关的件，汇报里附 `pnpm vr:fast` 的 changed 列表与 report 路径（`.pixelgate/report/index.html`），改了令牌 / theme 样式 / lib / primitives 这类共用层再跑一次全量 `pnpm vr`；预期的变化用 `pnpm vr:approve` 收为新基线并随代码提交。新组件要配组件截图，测试名等于文件名（lcd.tsx → 'lcd'），否则快速模式认不出、只能退回整页。云会话沙箱先跑 `out="$(bash .claude/skills/verify-katanaui/scripts/pw-setup.sh)" && eval "$out"` 装 chromium-1194。
  - **云会话出的截图不能收为基线**（2026-12-15 踩过）：现象：云会话里 `pnpm vr` 全量 239 页 0 页对上，组件截图拿两个与改动无关、刚收过基线的文件跑也是 60 张红 58 张（差 1%–6%）。原因：云容器与 5090（CI 的 runner `au-5090-kui`）的渲染环境不同，基线是 5090 出的。做法：云会话里截图测试只用来看图（自己看 current 里的图对不对），不 `-u`、不 `vr:approve`、不把 current 拷进 baseline；缺的或要更新的基线写进 PR 正文，由 5090 那边（本地门禁或 CI 的 shots / visual）出图后收。
- 语法直接写最新的：tsconfig target/lib 都是 ESNext，`Object.groupBy`、`toSorted/findLast`、`using`、`Promise.withResolvers` 等直接用，不写兼容垫片。做对话框、浮层、进出场、滚动、表单、布局这类件时，可用 `npx -y modern-web-guidance@latest search "<要做的事>"` / `retrieve <guide-id>` 查平台原生写法（popover、dialog、View Transitions、field-sizing 等），交付前可跑 `npx -y modern-web-guidance@latest legacy-scan src`。

**并行派发**（2026-11-18，G1–G6 一轮用了约 7 小时的教训）：这台机器 2 核 7G，同时最多 2 个 worker；worker 只跑 `pnpm fast`，不跑全量 e2e / vr。并行批次里 worker 不提交生成物（registry.json、props.generated.json、design-system/**、a2ui v1.json、tokens.css），合并后统一重新生成；单独一张、不与别的 PR 并行改同一批生成物的 PR 照常提交（一致性检查要求）。按文件边界切批，共享的 tokens.json、ui.css、registry.ts、index.ts 由编排者在合并时一次改；批次间先约定好新 token 名。
几个会话共用一台机器时（2026-12-13）：每个会话的 e2e 各设一个 `E2E_PORT`（默认 5331 被占时 playwright 起不来）；派活前先 `gh api 'repos/XartLab/KatanaUI/pulls?state=all&per_page=20'` 看有没有别的会话已经在做同一张票（当天模块 2、#211、#272 都被两个会话各做了一遍）。

## 界面与动效

**界面技能**（Emil Kowalski，MIT，`.claude/skills/`，出处见 `.claude/skills/THIRD-PARTY.md`；2026-12-02，#279）：做新件或改交互、动效时用。其中 prototype、review-animations、learn-taste、pick-ui-library、ask-emil 在上游标了不自动触发，要用就主动 Read 对应的 `SKILL.md`；派给 worker 的活，把要读的文件路径写进任务说明。本仓库的取舍（跟技能原文冲突时照这里）：
- prototype 的几个版本放在文档站里不进导航的临时页，挑完删掉；每个版本都只用我们的 token。
- 每个新件、每个改了数据展示的件，交付前都过一遍 break-ui（#279）。它的「最坏情况」数据不做成开发开关，做成该件文档页里的一个示例并配组件截图，让 pixelgate 一直守着。行情类的最坏情况要有：超长中文简称与带 `*ST` 前缀的名字、8 位以上小数的币价、负数与零、涨跌停、停牌缺值、空列表、一万行。
- review-animations 结论是 Block 就修到 Approve。
- learn-taste 提炼的规则不写 DESIGN.md：能用检查表达的做成 lint / token 限制 / 测试，其余照「设计决定写进文档站」写进对应的页；只对 agent 有用的写进本文件。
- 数字、行情、表格这类高频刷新的面不加装饰动效；弹簧与时长只用 `motion.tokens.json` 里的，不照抄技能里的数值。

**Interfaces 技能**（Jakub Krehel，MIT，`.claude/skills/`，出处见 `THIRD-PARTY.md`；2026-12-15 用户要求接入）：`better-interface` 是枢纽，按领域分给 `better-*`；另有四个只能点名的工作台。跟 Emil 的技能重叠时 Emil 的为主，这一套补它缺的那部分：
- **break**：给 break-ui 补「挑轴」。先照 `break/scenarios.md` 只留组件真接收的那几条轴（定死的文案不测超长，输入框不测条数），写下留了哪些、丢了哪些和理由，再按上面 break-ui 的规矩做成文档页示例加截图；不建临时路由。每处坏掉的写明归哪个 `better-*` 管。
- **state-machine**：一个件按产品状态逐个过（加载、空、报错、一条、很多条、停牌缺值、权限）。状态从代码已有的分支里找，数据从件自己的入口喂（props，其次 mock provider）；设计稿有、代码走不到的列为缺失，不为了演示加分支。页面放文档站不进导航的临时页，做完删。
- **variant**：配合 prototype 用，挑一条主轴（结构、密度、强调、字号、语气）让几个版本各占一个位置；每个版本先过 `better-interface` 的升级条件那条底线。
- **viewport-audit**：查文档站与组件在各宽度下：宽度取项目断点前后 1px 和布局变化处，分「坏了」（看不到、点不到）与「别扭」（能用但人会注意到），只用约束修（换行、封顶、可收缩、自带滚动、挪断点），要改设计的列出来交用户。截图写到 `.pixelgate/` 之外的临时目录，不进仓库。
- **interface-review**：审 PR 时用，见下面「验收」里审查那条。
- 跟本仓库冲突时照本仓库：不跟系统「减少动态效果」（上面 #230），时长曲线只用令牌，颜色只读 `--k-*` 与语义 token。

**布局偏移**（kubai 028，#319）：状态切换时件抖动、挤开旁边的东西（选中变粗、位数变、滚动条出现），先读 `.claude/skills/diagnose-layout-shift/SKILL.md`：先量后改，改完用 `packages/react/scripts/state-room.mjs` 再量；占位的算术在 `src/lib/room.ts`。

**动效与交互统一**（2026-12-10 用户定，#349）：全库一套手感，别家产品只参考「要有什么功能」，样子与动法照文档站「设计决策 · 状态切换」的四个样板（忙碌用 Button `pending`、报错就地不挪提交按钮、展开只用一套测量高度、可点的都有 `k-press*`）。
- 动效参数只用令牌：CSS 写 `var(--dur-*) var(--ease-*)`，Tailwind 写 `duration-(--dur-hover) ease-(--ease-hover)`，motion/react 从 `src/lib/motion.ts` 取（snappy / gentle / settle / exit / hover / staggerDelay / SPIN_S / SHAKE_S）。不新加曲线。
- 全部走令牌曲线，不用物理弹簧（用户 2026-12-12 定，#415）：motion 里不写 `type: 'spring'`、不用 `useSpring`，snappy / gentle / settle 是弹簧参数解析出的同一条 ease + 时长，四家引擎同轨、可定格可步进可审核。跟手、跟滚动与拖拽松手要接速度的用 `carry(名)`（`useFollowValue(源, carry('settle'))`、松手传 `velocity`）。棘轮 spring 一类守着，基线 0。
- 棘轮 `src/motion-ratchet.test.ts`（规则在 `packages/react/scripts/motion-ratchet.mjs` 文件头）：违规逐文件计数，只许比 `src/motion-baseline.json` 少；修掉的跑 `node scripts/motion-ratchet.mjs --lower` 一起提交；例外在那一行写 `motion-ok: 原因`。基线不手改调高。
- 几何不变量 `browser/state-geometry.browser.test.tsx`：`test.fails` 是已知违反，修好的子票把它改成 `test`。验收分两份报：几何 / 时序（这些测试）与视觉手感（用户 2026-12-06）。

**架构棘轮**（#461 M2，取法 ELY NSH UI 的分层与「相似件合并为 variant」）：`scripts/arch-ratchet.mjs` 守四项，逐项只许比 `scripts/arch-baseline.json` 少，新件四项都得是 0；fast 改了源码就跑它，全量在 `scripts/arch-ratchet.test.ts`。修掉的跑 `node scripts/arch-ratchet.mjs --lower`。
- 分层：L0 `lib`、`theme`、`fonts`、src 根下的工具文件 → L1 `primitives`、`layout` → L2 `katana`、`motion`、`patterns` → L3 `quotes`、`quant`、`cn`、`ai`、`blocks`、`scenarios` → L4 `a2ui`、`labs`、出口桶。低层不引高层（`import type` 与动态 `import()` 也算）；L3 之间互引照常。新建顶层目录先在脚本的 `LAYERS` 里定层，不登记直接报错。
- props：一个件的 props 表不超过 8 项。复杂件把细项收进分组对象（`columns`、`format`、`labels`、`slots` 这类），不往顶层平铺。
- 外观不用布尔：`bare`、`fill`、`show*`、`hide*` 这类写成 `variant` 枚举（零值就是默认），尺寸最多三档。行为类布尔在脚本的 `BEHAVIOR` 里（`default`、`allow`、`auto`、`enable`、`disable`、`is` 开头的整类算行为）。
- 相似件：两个件的渲染树指纹相似度 ≥ 0.45 就报，多半该合成一个件的 variant、原名做别名导出。
- a2ui 与 labs 不查 props、外观布尔、相似件（a2ui 跟着 A2UI 协议，labs 是实验件），分层照查。
- 基线只降不升。两种情况例外：确属不同的件、确属行为的布尔，在基线的 `allow` 里登记 `{ kind, key, why }`，原因不能空，审查时看；件改名或移动，在同一个 PR 里把基线里的旧 key 原样改成新 key，数不变。

**Token**：新代码只读 characteristics（`--k-*`）与语义 token（`--pnl-up`、`--chart-grid`、`--shadow-overlay` 这类），不直接读色阶（`--bg-*`、`--ink-*`、`--signal-*`、`--alpha-white-*`）；阴影不写 rgba，用 `--shadow-*`；状态与涨跌的类型用 `src/lib/severity.ts`、`src/lib/tone.ts`（2026-11-18，G0）。改 token 改 `packages/tokens/src/tokens.json`（弹簧改 `motion.tokens.json`），跑 `pnpm tokens:sync`；改了文档站的页数据或件，跑 `pnpm ds:build`。生成文件不手改。

**视觉棘轮**（#518，取法 Tern 的 design-rulebook：能机械判断的设计规则做成检查，不靠人再看）：`packages/react/scripts/design-ratchet.mjs` 数六类，逐文件计数，只许比 `src/design-baseline.json` 少，新文件必须是 0；fast 改了源码就跑（不到 1 秒），全量在 `src/design-ratchet.test.ts`。
- `scale` 直接读色阶（`var(--bg-N|--ink-N|--signal-*|--alpha-white-N)` 与 `bg-ink-2` 这类类名）：读 characteristics 与语义 token。
- `shadow` 阴影里写死颜色：用 `var(--shadow-*)`。
- `literal` 阴影之外的裸颜色（`#hex`、`rgb()`、`hsl()`）：去 `tokens.json` 找或加；`color-mix()` 拿令牌派生色不算。
- `stripe` 圆角盒子上的彩色侧边条（`border-left: 3px solid`、`inset 2px 0 0`）、`caps` 全大写：取自 Tern 的「禁用写法」，层次靠字号与字重；方角整行的标记写 `design-ok`。
- `nudge` 像素微调对齐（`top: 1px`、`mt-px`、`translateY(-1px)`）：靠盒子与基线对齐，一像素对不齐是量错了（diagnose-layout-shift）。
- 修掉的跑 `node scripts/design-ratchet.mjs --lower` 一起提交；几何本身的偏移（角标、勾）在那一行写 `design-ok: 原因`。基线不手改调高。
- Tern 里偏口味的禁令（侧边色条、文字按钮不做胶囊、不许大写）没有进检查：它们属于「已定的设计决定」，要用户定了再加。

## 验收（2026-11-23 用户定，#143）

词的意思见 [GLOSSARY.md](GLOSSARY.md)：回执、审查、验收、功能地图、判据。做法照 pstack（Lauren Tan）的 `create-verification-skill` 与 `create-formal-verification-skill`。

- **正向证明**（2026-12-11，#398，取自 Vela）：绿的门禁证明不了新能力。每个新能力要有一条「能力不在就会红」的检查；修 bug 先写一条在修之前会红的测试。新加的检查器自己要能红：判定写成纯函数配单测（`scripts/package-gates.test.ts`），要量的东西各有一条只漏那一样的对照（内存泄漏的三条对照）。
- **探用户真看到的，不探元素在不在**（同上）：浏览器里的检查断言计算后的结果——主题里解析出的颜色、非空的包围盒、可见性、真点出来的数变化；`data-state=open` 但透明、节点在但跑出了主题变量的范围，这种都要能抓到。
- **回执不算数**：执行者（人或 agent）交回的 PASS / ISSUES 只是自述，不能代替审查或验收。
- **审查与验收分开**：审查是另一个会话读 diff 找缺陷，管代码好不好；验收是另一个会话照功能地图亲手驱动、按票里的判据逐条给证据（过 / 不过 / 没法验），管功能到没到。
- **审查用 `.claude/agents/reviewer.md`（2026-12-10，#347）**：只读、只提问题，按放的位置与做法、范围、测试质量、简洁四项打分，再核对回执；每条问题标引入 / 退化 / 原有，并读删掉的行（做法取自 interface-review，本仓库的删除信号表在 reviewer.md）。审查跟 CI 并行跑，不拦合并（「门禁绿就合 + 抽查」不变），「需修改」的问题开修复 PR。审查用 Sonnet 或 Opus，不用 Haiku。出处：MergeReady-Bench（arXiv:2612.02506）测出测试通过的改动里一半多达不到合并标准，固定模型只加一个独立审查者，可合并率从 23% 到 49%。
- **回执要指到最后一次改动之后的验证**：提交后在 `packages/react` 跑 `pnpm fast --base origin/main`，把末尾那行「回执：fast 通过 · patch …」原样贴进 PR 正文；patch 是 `git patch-id --stable`，rebase 不变、内容一改就变，审查者自己算一遍对照（思路出自组织内 Mouriya-Emma/skills 的 gh-contract；整套 `ghc` 要求 issue 照它的模板写，接不接等对照实验，见 #347）。改完没再跑就写「没验证」。
- **验收不拦合并，只拦关票**：门禁过了照旧可以合（2026-11-14 那条不变）；票要等验收过了才关，验收没过就另开修复 PR。
- **验证技能 `.claude/skills/verify-katanaui/`**：在真实浏览器里驱动文档站、留证据；新件或改了行为的件，同一个 PR 里补它在功能地图（`.claude/skills/verify-katanaui/features/`）里的那一份。
- **形式化验证只挑最贵的承诺**：违背了会伤用户、测试又难覆盖的才做（第一个是订单簿合并档位，`.claude/skills/formal-tick-merge/`）。验证要能失败：故意改坏被保护的代码要变红。代码动了按技能里记的覆盖范围重跑，重新对齐后再推进同步提交。

## 发版

还没有 npm（仓库私有，见 #2「发布与消费」）。发版就是在 main 上打标签 `vX.Y.Z`，同时改 `packages/*/package.json` 的 version；
消费方写 `git+https://github.com/XartLab/KatanaUI.git#vX.Y.Z&path:packages/react`。破坏性改动在 PR 正文写清怎么改。

**更新日志**（2026-12-11，#398，照 Vela）：用户看得到的改动在同一个 PR 里写进根目录 `CHANGELOG.md` 的 `[Unreleased]`；发过的版本那一段不再改，发版时把 `[Unreleased]` 改成版本号。写给用组件库的人看：能多做什么、哪里变了、要不要改调用，破坏性改动写「Breaking：改了什么、怎么改」；内部重构、测试、CI 不写。

**按批发版**（2026-11-21 用户定，《人月神话》：团队之间的接口按版本走）：一批改动（用户点头的几件，或一天里给 KATANAview 用的组件 PR）合完打一个标签，不为每个 PR 打。KATANAview 只升到标签、一批升一次（它的 AGENTS.md「组件库已搬出」）；它被这边某个修复卡住时可以先升到提交号，下一批打标签时换回。改了 `dependencies` 的批次在发版说明里写明，KATANAview 那边要正常 `pnpm install` 重算锁文件。

## 提交

- 每件事先开 issue，每个改动走 PR（`Closes #N`），squash 合并；不直推 main。
- `feat:` / `fix:` / `docs:` / `chore:` 前缀加中文主题；提交带 `Co-Authored-By` 与会话署名行，`git commit -s`。不替别人写作者行。
- 内部文档、注释、提交说明用中文；README、CONTRIBUTING 用英文。
