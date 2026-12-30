# TierMark 分档信号条与 RuleTip 规则提示卡

分档信号条：几格由低到高的竖条，亮几格就是第几档；不分档（null）一格不亮、每格虚线框。
规则提示卡：悬停或 Tab 到规则徽记上，弹出几行的卡（名字、等宽原文、说明、口径），Esc 收起。两件都搬自 KATANAview #2995（#537）。

## Sub-features

- `tier-levels` 「五档」一行：level 4 到 0 亮格依次 4、3、2、1、0；「null 不分档」那枚每格是虚线框、没有亮格。
- `tier-color` 「按档给色」一行：亮格颜色跟着档（info 蓝按 100% / 68% / 38% 混三级墨色），旁边写档名；切 Console 主题颜色跟着换。
- `tier-label` 「单独出现」那枚是 role=img、读屏名「较强（第 2 档，共 4 档）」；其余的 aria-hidden。
- `tier-worst` 12 档亮 7 格（最高一格仍 10px）、1 档、越界 9 满格、负数 0 格、NaN 虚线；120px 窄格里超长档名省略、信号条不被挤扁。
- `rule-open` 悬停「高开放量」停 500ms 出卡；Tab 到它立即出；Esc 收起、焦点留在 Tag 上。
- `rule-long` 「换手异常」的卡最宽 360px，原文在任意处折行，不撑出卡。
- `rule-bare` 「只有名字与原文」的卡只有两行；「空原文」的卡只有名字一行。
- `rule-edge` 「右沿」那枚 side=right 放不下时换边，卡不出视窗。

## How to get to it (user POV)

- 文档站左侧目录「读数与状态 → TierMark 分档信号条」，地址 `#/tier-mark`。
- 「浮层 → RuleTip 规则提示卡」，地址 `#/rule-tip`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive` 流程：用 `$KUI shot tier-mark` / `$KUI shot rule-tip` 截图，交互照下面直接用 Playwright 走。

- **档位。** 预览区 `[data-slot=tier-mark]` 的 `data-level` 依次是 4、3、2、1、0、none；数 `span[data-on]` 等于 level。
- **规则卡。** 悬停 `getByTestId('rule-tip-short')`，等 `[data-slot=tooltip-content].k-rule-tip` 可见；它也带 `k-tip` 类。读它的 `aria-label`：「名字, 原文, 说明, 口径」。
- **长原文。** 悬停 `rule-tip-long`，量卡宽 ≤ 360，`code.k-rule-tip-code` 的右边不超出卡。
- **证据。** 截图放在 PR 正文列的目录里（文件名带提交号）。

## Gotchas

- 卡在 portal 里，不在 `[data-gallery]` 预览区下面：按 `[data-slot=tooltip-content]` 在整页找。
- Tag 是 span，演示里加了 `tabIndex={0}` 才能 Tab 到；应用里用别的元素当触发器也要能聚焦。
