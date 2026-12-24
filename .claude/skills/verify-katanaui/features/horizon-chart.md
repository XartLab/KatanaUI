# HorizonChart 地平线图

一行一个品种（或板块），正负值各折成几条带，值越大颜色越深；一根竖线管全部行。A 股一天的示例带刻度、午休线、点选与换序。KatanaUI#552。

## Sub-features

- `scrub` 指针在任一行上移动，或键盘 ← → / Home / End：每行同一根竖线，右边一列与读数行变成那一格；Esc 或移开回到最新。
- `latest` 盘中没到的时段空着，右边一列写最新一格的数，不是「—」。
- `pick` 行名是按钮：点行名、点带、回车都选中那一行（描边、名字变亮），别的行颜色不变。
- `reorder` 换排序，行滑到新位置，选中跟着走。
- `session` 刻度 09:30 / 11:30/13:00 / 15:00，午休画一根分隔，不占宽度；缺数据的一段断开。
- `legend` 图例左负右正，两端写满刻度。

## How to get to it (user POV)

文档站左侧目录「量化 → HorizonChart 地平线图」，地址 `#/horizon-chart`。一天的示例在「A 股一天」那一节，六个编出来的板块，画到 13:56。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。没有流程脚本（手走）。一天的示例收到 `[data-gallery-horizon="session"]`，行 `[data-slot="horizon-row"]`（名字在 `data-row`）。

- **最新。** 不碰它时六行的 `[data-slot="horizon-value"]` 都是带「亿」的数，没有「—」。
- **扫读。** 鼠标移到绘图区 30% 处：六根 `[data-slot="horizon-cross"]`，`[data-slot="horizon-readout"]` 出时刻；移开后读数行空、右边一列回到原来的数。
- **点选。** 点「示例医药」，再点「示例银行」那一行的带，再聚焦「示例算力」按回车：每次 `[data-selected]` 只有一行，按钮 `aria-pressed="true"`。
- **换序。** 点「峰值」：`data-row` 的次序变了，选中的还是「示例算力」。录像看：行是滑过去的，中途没有哪一行消失。
- **缺数据。** 「示例银行」中间一段是空的，两头不连。
- **证据。** 每步截图；像素由 `browser/quant.browser.test.tsx` 的 `horizon-chart` 守着。

## Gotchas

- 「示例算力」排序前后都在，用它验「选中跟着走」；次序由示例自己排，件只管挪。
- 换带数的折叠展开示例里没有开关，在 KATANAview「板块盘中轮动」里看。
