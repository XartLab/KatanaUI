# TierMark

几格由低到高的竖条，亮几格就是第几档；不分档（数据不足）一格不亮、每格画虚线框。10 高，格宽 2px、格间 2px，4 格的高是 4 / 6 / 8 / 10。只是装饰，档名由调用方写在旁边。搬自 KATANAview #2995（竞价评分）。

## Provide

`*` marks a required prop.

### TierMark

只管画：档位到格数的映射（强 4、较强 3……）与档位色都留在调用方。level 超出 0–steps 按边界取、小数四舍五入，null 与 NaN 算不分档。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `level` * | `number \| null` | — | How many bars are lit, from 0 to steps; null means the item is not tiered (no data): no bar is lit and every bar is dashed. |
| `steps` | `number` | `4` | Total number of bars, 4 by default. |
| `color` | `string` | — | Color of the lit bars, usually a CSS variable the caller sets per tier; currentColor by default. |
| `label` | `string` | — | Accessible name. |
| `className` | `string` | — | Extra class names on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { TierMark } from '@katana-ui/react'

// The caller maps its own tiers to a bar count and a color; the mark only draws.
const TIERS = [
  { name: 'Strong', level: 4, mix: 100 },
  { name: 'Firm', level: 3, mix: 68 },
  { name: 'Watch', level: 2, mix: 38 },
  { name: 'Weak', level: 1, mix: 0 },
  { name: 'Not enough data', level: null, mix: 0 },
]

export function TierMarkUsage() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {TIERS.map((tier) => (
        <span key={tier.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <TierMark
            level={tier.level}
            color={`color-mix(in srgb, var(--k-status-info-foreground) ${tier.mix}%, var(--k-content-tertiary-foreground))`}
          />
          {tier.name}
        </span>
      ))}
    </div>
  )
}
```

## States

- 亮格读 color（调用方给，默认 currentColor）；不亮的格是粗分隔线色（--k-separable-bold-borderColor）。
- 不分档（level 为 null）：每格透明底、1px 虚线框（三级墨色），跟「0 格」的最低一档分得开。
- 格高从 4px 线性升到 10px、取整到整像素：4 格是 4 / 6 / 8 / 10，12 格时相邻几格同高，最高一格总是 10。
- 没有动效：档位是读数，变了直接换。

## Don't

- 不要单靠它说档位：旁边写档名，或单独出现时给 label。
- 档位色不用涨跌色：档位是强弱，不是涨跌；用一个色相的几档明度。
- 不要拿它画进度或连续数值：它是离散的几档，连续量用 GaugeBar 或 Meter。

## Composition

```
TierMark（span，aria-hidden；给 label 时 role=img）
  格 × steps（span，亮的带 data-on）
```
