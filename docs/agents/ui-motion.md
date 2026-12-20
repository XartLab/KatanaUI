# 界面技能、布局偏移、动效与交互统一

做新件、改交互与动效、查抖动时读。动效 / 架构 / 视觉三个棘轮的规则在 [ratchets.md](ratchets.md)。

**界面技能**（Emil Kowalski，MIT，`.claude/skills/`，出处见 `.claude/skills/THIRD-PARTY.md`；2026-12-02，#279）：做新件或改交互、动效时用。其中 prototype、review-animations、learn-taste、pick-ui-library、ask-emil 在上游标了不自动触发，要用就主动 Read 对应的 `SKILL.md`；派给 worker 的活，把要读的文件路径写进任务说明。本仓库的取舍（跟技能原文冲突时照这里）：
- prototype 的几个版本放在文档站里不进导航的临时页，挑完删掉；每个版本都只用我们的 token。
- 每个新件、每个改了数据展示的件，交付前都过一遍 break-ui（#279）。它的「最坏情况」数据不做成开发开关，做成该件文档页里的一个示例并配组件截图，让 pixelgate 一直守着。行情类的最坏情况要有：超长中文简称与带 `*ST` 前缀的名字、8 位以上小数的币价、负数与零、涨跌停、停牌缺值、空列表、一万行。
- review-animations 结论是 Block 就修到 Approve。
- learn-taste 提炼的规则不写 DESIGN.md：能用检查表达的做成 lint / token 限制 / 测试，其余照「设计决定写进文档站」写进对应的页；只对 agent 有用的写进本文件。
- 数字、行情、表格这类高频刷新的面不加装饰动效；弹簧与时长只用 `motion.tokens.json` 里的，不照抄技能里的数值。

**布局偏移**（kubai 028，#319）：状态切换时件抖动、挤开旁边的东西（选中变粗、位数变、滚动条出现），先读 `.claude/skills/diagnose-layout-shift/SKILL.md`：先量后改，改完用 `packages/react/scripts/state-room.mjs` 再量；占位的算术在 `src/lib/room.ts`。

**动效与交互统一**（2026-12-10 用户定，#349）：全库一套手感，别家产品只参考「要有什么功能」，样子与动法照文档站「设计决策 · 状态切换」的四个样板（忙碌用 Button `pending`、报错就地不挪提交按钮、展开只用一套测量高度、可点的都有 `k-press*`）。
- 动效参数只用令牌：CSS 写 `var(--dur-*) var(--ease-*)`，Tailwind 写 `duration-(--dur-hover) ease-(--ease-hover)`，motion/react 从 `src/lib/motion.ts` 取（snappy / gentle / settle / exit / hover / staggerDelay / SPIN_S / SHAKE_S）。不新加曲线。
- 全部走令牌曲线，不用物理弹簧（用户 2026-12-12 定，#415）：motion 里不写 `type: 'spring'`、不用 `useSpring`，snappy / gentle / settle 是弹簧参数解析出的同一条 ease + 时长，四家引擎同轨、可定格可步进可审核。跟手、跟滚动与拖拽松手要接速度的用 `carry(名)`（`useFollowValue(源, carry('settle'))`、松手传 `velocity`）。棘轮 spring 一类守着，基线 0。
- 几何不变量 `browser/state-geometry.browser.test.tsx`：`test.fails` 是已知违反，修好的子票把它改成 `test`。验收分两份报：几何 / 时序（这些测试）与视觉手感（用户 2026-12-06）。
