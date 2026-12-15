# BreakdownCard 拆解悬停卡

一项得分是怎么来的：标题行（名字 · 总分与口径）、「项 / 原值 / 分 / 权重 / 贡献」的小表（行首色块跟贡献条同色）、卡底注释。当前段那一行高亮；缺的项整行写原因，告警色，色块空心。KatanaUI#484。

## Sub-features

- `table` 数字列等宽数字、右对齐，列头跟着右对齐；项名超过 10em 省略号截断。
- `active` 当前段那一行有高亮底色，字换主文字色。
- `missing` 缺项原因跨四列、告警色；色块空心；项名不压暗（卡里所有文字对比度 ≥ 4.5）。
- `width` 卡宽跟着内容走（至少 240px，最宽视窗减 32px）：表、标题（名字截在 14em）、缺项原因（一行最多 18em）、注释（一行最多 26em）谁宽听谁的。
- `placement` 给 anchor 时贴着锚点放（默认下方 8px），放不下翻面，平移回视窗 16px 以内，并让开吸顶 / 吸底的固定栏。
- `worst-case` 最坏情况：*ST 长名、超长项名、8 位小数原值、负数、两条缺项（一条原因很长）。

## How to get to it (user POV)

- 文档站「量化 → BreakdownCard 拆解悬停卡」，地址 `#/breakdown-card`：卡摆在页面里（position: static）。
- 实际用法：`#/contribution-bar` 的「悬停联动」，指到贡献条的一段。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走，或 `$KUI shot breakdown-card`）。卡是 `[data-slot="breakdown-card"]`（role="tooltip"）。

- **高亮行。** `[data-testid="breakdown-card"]` 第一张卡的 `tr[data-state="active"]` 是 `turnover`，底色跟别的行不同。
- **缺项。** 第二张卡（示例材料）有两行 `tr[data-missing]`，原因在 `td.k-bdc-why`（`colspan=4`），文字是「缺，不进分：涨停池没取到，不知道是不是连板」「缺，不进分：数据源没有量比」。
- **最坏情况。** `[data-testid="breakdown-card-worst"]`：标题截断带省略号；表的右边不超出卡的右边；「近二十个交易日主力…」截在 10em。
- **贴着锚点。** 到 `#/contribution-bar` 悬停一段，卡的 `data-side` 与包围盒在视窗 16px 以内。
- **证据。** 每步截图；组件截图与断言在 `browser/contribution.browser.test.tsx`。

## Gotchas

- 卡 `pointer-events: none`：点不到、也不能选里面的字，这是设计（它跟着指针换内容）。
- 文档站的 `.gal-doc td` 带下边线与内距，卡里把它们压掉了；在别的宿主页里看到表格线，先查宿主的样式是不是更高的权重。
