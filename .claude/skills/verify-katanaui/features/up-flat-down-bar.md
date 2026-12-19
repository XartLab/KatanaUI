# UpFlatDownBar 涨平跌三段条

一根 4px 高的细条，左到右按家数占比画涨、平、跌；涨跌色跟 data-updown 走（红涨绿跌 / 绿涨红跌一切换就互换），平盘是中性灰；三个数都是 0 只画空轨道。读屏名念三个数与占比。KatanaUI#484。

## Sub-features

- `shares` 段宽按占比；某项是 0 不画那段。
- `updown` 页内切「红涨绿跌 / 绿涨红跌」，涨跌两段颜色互换，平盘不变。
- `empty` 全部停牌（0 / 0 / 0）只剩轨道。
- `a11y` 读屏名「名：上涨 42 家（84%），平盘 3 家（6%），下跌 5 家（10%）」，占比整数、加起来 100。
- `narrow` 80px 宽也照样按比例画。

## How to get to it (user POV)

文档站「报价与行情 → UpFlatDownBar 涨平跌三段条」，地址 `#/up-flat-down-bar`。家数是编的。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走，或 `$KUI shot up-flat-down-bar`）。条是 `[data-slot="up-flat-down-bar"]`，段是 `.k-ufd-seg[data-tone]`。

- **占比。** `[data-testid="ufd-rows"]` 第一根三段宽度比 42 : 3 : 5；`aria-label` 是「示例算力：上涨 42 家（84%），平盘 3 家（6%），下跌 5 家（10%）」。
- **涨跌约定。** 读 `[data-tone="up"]` 的计算底色 → 点「绿涨红跌」→ 同一段的颜色换成原来 `[data-tone="down"]` 的颜色。
- **全 0。** 「示例停牌板块」那根 `data-empty`，没有 `.k-ufd-seg`，包围盒仍是 4px 高。
- **证据。** 每步截图；颜色互换与段宽由 `browser/contribution.browser.test.tsx` 断言。

## Gotchas

- 涨跌色读的是外层最近的 `data-updown`：页内开关写在演示外层的 div 上，不改根元素，所以别的页不受影响。
