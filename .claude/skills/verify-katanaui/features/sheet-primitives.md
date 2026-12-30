# 图纸原语与 DataGrid 作废行（#460）

图纸外框：四角十字对位标记、正文、底边标题栏（标题、副标题、一格一项的字段）。尺寸线：两点间横竖一段，读数把线截断、两侧留白；两端太近时读数挪到线外。引线：锚点圆点拉折线到标签，一组引线的标签互不重叠、不出界，放不下的不画。比例尺：黑白相间分段条，刻度字不挤在一起。斜线填充：形状里的 45° 剖面线。
DataGrid 作废行：整行降灰、字被划掉，读屏读行时先读「已作废」。

## Sub-features

- `sheet-titleblock` 标题栏：标题在左、字段在右；300px 宽时标题折行、字段整格换行，值不截断。
- `sheet-marks` 四角对位标记压在外框角上，default / double / bare 三种外观。
- `dim-gap` 读数在线内：线断成两段，读数两侧各有 4px 空，线不穿字。
- `dim-outside` 两端太近或读数太长：读数在线外（横向在右端外、竖向在上端外），线完整。
- `leader-avoid` 一组引线的标签互不相交、都在框里；放不下的不画，组上 `data-overflow` 写个数。
- `scale-labels` 比例尺看得见的刻度字互不相交，终点（带单位）总写。
- `voided-row` 作废行 `data-voided`，格子字 `line-through`、颜色比正常行淡（涨跌色也降），读屏名以「已作废」开头。

## How to get to it (user POV)

- 文档站左侧目录「布局与导航 → SheetFrame 图纸外框」，地址 `#/sheet-frame`。
- 「读数与状态 → Dimension 尺寸线 / Leader 引线 / ScaleBar 比例尺 / HatchFill 斜线填充」，地址 `#/dimension`、`#/leader`、`#/scale-bar`、`#/hatch-fill`。
- 「积木 → DataGrid 数据表」页最下面的工件清单（`getByTestId('grid-voided')`）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive` 流程：`$KUI shot <页 id>` 截图，几何照下面在页里量（getBoundingClientRect）。

- **尺寸线截断。** `#/dimension` 预览区里每个 `[data-slot=dimension]`：`data-label-place=inline` 的有两条 `[data-slot=dimension-line]`，它们的盒子与 `[data-slot=dimension-label]` 的盒子（左右各扩 3.5px）不相交；`outside` 的只有一条。
- **引线避让。** `#/leader` 的 `getByTestId('leader-worst')`：`[data-slot=leader-label]` 两两不相交、都在外层 svg 的盒子里；`[data-slot=leaders]` 的 `data-overflow` = 12 − 画出来的标签数（大于 0）。
- **比例尺。** `#/scale-bar` 的 `getByTestId('scale-bar-worst')`：每个 `[data-slot=scale-bar]` 里没有 `visibility=hidden` 的刻度字两两不相交，最后一个总在。
- **作废行。** `getByTestId('grid-voided')`：`[data-row=p2]` 有 `data-voided`，它的格子 `getComputedStyle().textDecorationLine` 含 `line-through`，名字格的颜色比 `[data-row=p1]` 的暗；`getByRole('row', { name: /^已作废 法兰盘/ })` 找得到。
- **证据。** 组件截图 `browser/sheet.browser.test.tsx`（两主题五张）；几何与作废行的断言在 `browser/sheet-geometry.browser.test.tsx`、`browser/data-grid-voided.browser.test.tsx`，`$KUI shot` 的截图放 PR 正文列的目录。

## Gotchas

- 读数宽是字体加载完重量过的：刚打开页就量，DM Mono 还没到时读数窄一截，等 `document.fonts.ready` 再等两帧。
- 对位标记往外框外伸出半个标记：外层有 `overflow: hidden` 时会被裁掉，这是放错了地方，不是件坏了。
- 作废行只改样子：点它照样打开、选中，不要拿「点不动」当判据。
