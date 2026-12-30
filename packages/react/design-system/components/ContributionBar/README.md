# ContributionBar

一根横条的全长对应满分，每段长 = 这一项贡献的分 ÷ 满分，段首尾相接，所以条的长度就是总分（#484，来自 KATANAview #2856 龙头分的 6 段拆解）。缺的项（value 为 null，或 NaN、Infinity）不画段、也不占长度，缺什么写在旁边或拆解卡里。段与段之间 1px 用容器底色隔开（画成段左缘内侧的阴影，不占长度：段宽像素比例 = 分值比例）。active 给一段：那段照常，其余淡到 0.35。负贡献不画成段（长度不能是负的），合计后从正贡献的末端往回盖一段 45° 斜纹，实心部分的长度 = 净分；超满分时截在末端（越过的那段截短、后面的不画），右端一道 2px 主文字色竖线（不用告警黄：跟 series-5 黄段分不开）。分类色用 TONE_SAFE_SERIES（蓝、黄、紫、浅灰、青，再多折进「其他」灰）：series-1 橙红、series-3 绿、series-7 玫红会被读成涨跌，series-6 青在 Graphite 离铬绿太近排最后。不加动效：行情表频繁刷新。

## Provide

`*` marks a required prop.

### ContributionBar

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `parts` * | `readonly ContributionPart[]` | — | Items in drawing order; each segment's length is its value divided by `max`. |
| `max` * | `number` | — | Full score: the whole bar's length in points. |
| `label` * | `string` | — | The bar's accessible name (e.g. |
| `active` | `string \| null` | `null` | Key of the segment being looked at: it stays solid and the others dim. |
| `onActive` | `(key: string \| null, target: HTMLElement \| null) => void` | — | Called when the pointer moves onto a segment or off the bar, and on keyboard focus and arrow keys; the target is the segment or the bar (null when leaving). |
| `labels` | `Partial<ContributionBarLabels>` | — | Words for the accessible name and the live readout (defaults are English). |
| `formatValue` | `(value: number) => string` | `formatContribution` | Formats points in the accessible name; one decimal by default. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Inline style on the root element. |

### layoutContribution(parts, max)

纯函数：每段的 start / width（0–1）、是否截短，正贡献和、扣分、净分、overflow、斜纹的位置，缺项与不画的项的 key。

### describeContribution(label, parts, labels?, format?)

纯函数：读屏名——整根的名字接上每一项的「名 分」，缺的念 labels.missing。

### TONE_SAFE_SERIES / assignToneSafeSeries(keys)

跟涨跌色放在一起时的分类色顺序：series-2、series-5、series-4、--k-content-body-foreground、series-6；第 6 个起折进 series-other。数值与理由见「基础 → 颜色」。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ContributionBar, assignToneSafeSeries, type ContributionPart } from '@katana-ui/react/quant'

// Example data: a made-up 0–100 score from five factors, not a real stock. Colors come from the up/down-safe order.
const COLOR = assignToneSafeSeries(['momentum', 'turnover', 'amount', 'cap', 'volume'])
const PARTS: ContributionPart[] = [
  { key: 'momentum', label: 'Momentum', value: 28.8, color: COLOR.momentum! },
  { key: 'turnover', label: 'Turnover', value: 12.3, color: COLOR.turnover! },
  { key: 'amount', label: 'Amount', value: 17.6, color: COLOR.amount! },
  { key: 'cap', label: 'Market cap', value: 6.4, color: COLOR.cap! },
  { key: 'volume', label: 'Volume ratio', value: null, color: COLOR.volume! },
]

export function ContributionBarUsage() {
  const [active, setActive] = useState<string | null>(null)
  return (
    <div style={{ width: 240 }}>
      <ContributionBar
        parts={PARTS}
        max={100}
        label="Leader score 65, from 4 of 5 items"
        active={active}
        onActive={(key) => setActive(key)}
      />
    </div>
  )
}
```

## States

- 常规：段按 parts 的次序从左往右排，条右边没画到的一截是轨道（--k-container-track-background）。
- 缺项：不画、不占长；读屏名里念「名缺」（labels.missing）。
- 全满：段铺满整根；全空（都是 0）：只剩轨道。
- active：那段照常，其余 opacity 0.35；不认识的 key 不让谁变淡。
- 负贡献：斜纹从正贡献末端往回盖，实心部分 = 净分；净分为负时斜纹盖满全部正贡献。
- 超满分：截在末端，data-overflow，右端 2px 主文字色竖线（左边 1px 缝）。
- 可交互（给了 onActive）：可聚焦，焦点环 2px 画在条外；读屏名之外还有一个 aria-live 区域念键盘走到的段。

## Don't

- 不要用 series-1、series-3、series-7 给段上色：红涨绿跌、绿涨红跌下都会被读成涨跌。
- 不要拿它画有正有负、以 0 为中线的量：那是 AttributionBars（零轴条形）。
- 不要给条加过渡动画：表一刷新整列都会动。

## Composition

```
ContributionBar（role="img"，读屏名含各段的数）
  段 × n（data-key；active / dim）
  斜纹（负贡献，可选）
  超满分竖线（可选）
[aria-live 区域（给了 onActive 时）]
```

## Keyboard

- `Tab`：聚焦整根条（onActive(null, 条)）
- `← / → / ↑ / ↓`：到上一段 / 下一段（没选中时 → 落到第一段、← 落到最后一段），每步 onActive(段, 段元素)
- `Home / End`：第一段 / 最后一段
- `Esc`：回到整根（onActive(null, 条)）
