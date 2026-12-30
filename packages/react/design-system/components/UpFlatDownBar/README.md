# UpFlatDownBar

一根 4px 高、2px 圆角的细条，从左到右按家数占比画涨、平、跌（#484，来自 KATANAview #2856 两榜每行的上涨占比条）。涨跌两段用 --k-tone-up / down-foreground，跟着 data-updown 换红绿；平盘是中性的 --k-tone-flat-foreground；轨道 --k-container-track-background。三个数都是 0（全部停牌）只画空轨道。默认 role="img"，读屏名念三个数与整数占比（最大余数法，三项加起来正好 100），文字由 labels 写；旁边已经写了数时给 decorative。

## Provide

`*` marks a required prop.

### UpFlatDownBar

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `up` * | `number` | — | Number of rising members. |
| `flat` * | `number` | — | Number of unchanged members. |
| `down` * | `number` | — | Number of falling members. |
| `label` | `string` | — | Prefix of the accessible name (e.g. |
| `labels` | `Partial<UpFlatDownBarLabels>` | — | Words for the accessible name. |
| `variant` | `'data' \| 'decorative'` | `'data'` | `data` (default) is read by screen readers as an image named by `label` and the counts; `decorative` hides it from screen readers when the numbers are already written next to the bar. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Inline style on the root element. |

### upFlatDownShares(counts)

纯函数：三个整数百分比，加起来 100（最大余数法）；总数为 0 时都是 0。负数、NaN 当 0。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { UpFlatDownBar } from '@katana-ui/react/quotes'

// Example counts, not market data. Up and down follow data-updown on any ancestor (cn = red up, green down).
export function UpFlatDownBarUsage() {
  return (
    <div data-updown="cn" style={{ width: 160 }}>
      <UpFlatDownBar up={42} flat={3} down={5} label="Example board" />
    </div>
  )
}
```

## States

- 常规：涨、平、跌三段按占比；某项是 0 就不画那段。
- 全 0：data-empty，只剩轨道。
- 红涨绿跌 / 绿涨红跌：外层 data-updown 一换，涨跌两段的颜色互换，平盘不变。

## Don't

- 不要拿它画涨跌幅分布：那是 DistributionBars（分档柱）。
- 不要自己写红绿色值：颜色跟 data-updown 走，写死了 A 股与美股就会有一边错。

## Composition

```
UpFlatDownBar（role="img"）
  涨段 · 平段 · 跌段（各自按占比的宽度）
```
