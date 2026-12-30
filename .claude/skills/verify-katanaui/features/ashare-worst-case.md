# A 股件的最坏情况示例（break-ui）

六个 A 股件（#498）与 RangeScrubber、TradingDatePicker（#499）的文档页末尾各有一块「最坏情况」：超长中文简称与 `*ST` 名、一个字的名字、浮点算出的「应该是 0」、涨跌停（创业板 +20%、北交所 +30%、主板 *ST −10%）、停牌缺值、空列表、一万行。用户看得见的是：长名截断但读数不让位、写出来是 0 的不带负号也不着色、只有一个点也看得见、一万行能滚。示例数据集中在 `packages/react/gallery/pages/cn-worst-data.ts`，都是编的。KatanaUI 票见 PR。

## Sub-features

- `flow-race-worst` `#/flow-race` 的 `flow-race-worst`：十个板块只画前 8，排行第 6 名「示例浮点误差」写 `0`，颜色跟「示例全天为零」一样；长名截断。
- `auction-step-worst` `#/auction-step` 的 `auction-step-worst`：200px 一格；「撮合价」「匹配量」各占一行；复权尾数那格写 `0.00%` 不着色；昨收为 0 那格没有参考线、写「—」；只有 09:25 一个点那格右上角是一个圆点；第 2、3 格最右端的竖线是 09:25 撮合价真跳了（不是缺值当 0）；「09:20 起不可…」在图上方、悬停看全文。
- `mini-k-card-grid-worst` `#/mini-k-card-grid` 的 `mini-k-card-grid-worst`：浮点平盘那张 `0.00%` 是平色；停牌那张写「暂无 K 线」与两个「—」；币价那张 `0.00001235`；空列表写「暂无选股结果」。
- `auction-bar-cell-worst` `#/auction-bar-cell` 的 `auction-bar-cell-worst`：量比 `2600.00` 不撑破格；「示例量比临界」写 `1.00` 并加亮（`data-above`）；下面一万行的表只画二十来个格子，能滚到底。
- `threshold-gap-worst` `#/threshold-gap` 的 `threshold-gap-worst`：第二行写 `+19.99%`、「临近」「差 <0.01%」；「示例浮点」写 `0.00%`；「示例正好」写「已达阈值」；「示例阈值缺」写 `+8.20%`、条是空轨（跟「示例停牌」一样）、底行「暂无数据」。
- `range-scrubber-worst` `#/range-scrubber` 的 `range-scrubber-worst`（#499）：六个 240px 宽的件。「空柱」与「整天取不到」在「现在」之前那截轨道正中写「暂无数据」（`[data-slot="range-scrubber-empty"]`）；「现在 09:20」读数写「未开盘」、整条斜纹、四个快捷钮都是 disabled；「只有一根柱（10:15）」那根柱包围盒宽 ≥ 2px；「停牌」那张 10:35–13:30 之间没有柱、14:00–14:20 留一段缺口；四个快捷钮两行两列，都不越出件的右边。
- `trading-date-picker-worst` `#/trading-date-picker` 的 `trading-date-picker-worst`（#499）：「国庆前一天」点下一个是 `2026-10-09`，「春节前一天」是 `2027-02-18`，「跨年」是 `2027-01-04`，「月末」是 `2026-12-01`；「选中的日子休市」与「在范围外」的日期划掉，后者点上一个是 `2026-11-27`；「范围只有一天」两侧按钮禁用、日历里只有 20 号能点；「范围里没有交易日」「最小日期晚于最大日期」的日期按钮禁用、写「无可选交易日」；两个 160px 窄栏里日期与「选择交易日」各占一行。
- `intraday-series-worst` `#/intraday-series` 的 `intraday-series-worst`：图例长名截断（悬停看全名），首条最新写 `0.00%`；「示例一个点」在 14:57 是一个圆点（`[data-slot="intraday-dot"]`）；「示例小数」写 `0.3`。

## How to get to it (user POV)

文档站左侧目录「A 股」下的八页，各页往下翻到「最坏情况：…」那段说明，下面就是示例。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走；2026-12-16 用 playwright 脚本在 Graphite / Console、红涨绿跌 / 绿涨红跌四种组合下截过图，证据在 PR 里）。

- **负零不着色。** 打开 `#/flow-race`，读 `[data-testid="flow-race-worst"] [data-slot="flow-rank"] [data-key="w-float"] .k-fr-value` 的文字与计算后的 `color`：文字是 `0`，颜色等于 `[data-key="w-zero"]` 那行、不等于 `[data-key="w-ticks"]` 那行。
- **临界舍入。** 打开 `#/threshold-gap`，第二个 `[data-slot="threshold-gap"]` 的 `data-state` 是 `near`，`[data-slot="threshold-gap-text"]` 写「差 <0.01%」。打开 `#/auction-bar-cell`，第一张表第二行的 `[data-slot="auction-bar-text"]` 写 `1.00` 且带 `data-above`。
- **单点。** 打开 `#/auction-step`，`auction-step-worst` 里第 6 张卡的 `[data-slot="auction-line"]` 包围盒宽度大于 1px。
- **一万行。** 打开 `#/auction-bar-cell`，第二张表的 `.k-grid-scroll` 里 `[data-slot="auction-bar-cell"]` 不到 30 个；把 `scrollTop` 拉到底，最后一行是第 9999 行（*ST 长名，名字截断）。
- **范围外跳回。** 打开 `#/trading-date-picker`，在 `trading-date-picker-worst` 里找说明以「选中的日子在范围外」开头的那格，点 `[data-slot="trading-date-prev"]`，`[data-slot="trading-date-value"]` 从 `2026-12-31` 变成 `2026-11-27`。
- **未开盘。** 打开 `#/range-scrubber`，`range-scrubber-worst` 里「现在 09:20」那格的 `[data-slot="range-scrubber-readout"]` 写「未开盘」，`getByRole('button', { name: '近 5 分' })` 是 disabled。
- **证据。** 每步截图；组件级像素由 `browser/cn-worst.browser.test.tsx`（#498 六件）与 `browser/cn-worst-2.browser.test.tsx`（#499 两件）守着（基线待 5090 runner 收）。

## Gotchas

- 示例都在页的最后，先滚到 `data-testid` 再截，不然截到一半。
- 红涨绿跌要在根上设 `data-updown="cn"`；文档站默认绿涨红跌，两种都要看。
- 一万只卡片（MiniKCardGrid）不在页上：`miniKTenThousand()` 只给量时长用，直接渲染要十几秒（见 PR 的「要用户定」）。
