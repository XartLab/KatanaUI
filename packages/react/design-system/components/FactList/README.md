# FactList

紧凑的定义列表：一项一行「标签 + 等宽读数 + 时刻」，auto-fill 每项最窄 150px。时段条展开后的明细这类地方用。搬自 KATANAview #2980 的 .kc-rp-fact。

## Provide

`*` marks a required prop.

### FactList

items 每项 { id?, label, value, tone?, note? }：读数由调用方格式化好，tone 只给读数上色，note 一般写时刻。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` * | `readonly FactItem[]` | — | The facts in reading order. |
| `label` | `string` | — | Accessible name of the list; omit when a heading next to it already names it. |
| `className` | `string` | — | Extra class names on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { FactList } from '@katana-ui/react/quotes'

export function FactListUsage() {
  return (
    <FactList
      label="Open, 09:30 to 10:00"
      items={[
        { label: 'Change', value: '+0.58%', tone: 'up' },
        { label: 'High', value: '3118.42', note: '09:58' },
        { label: 'Low', value: '3099.10', note: '09:31' },
        { label: 'Drawdown', value: '-0.21%', tone: 'down', note: '09:44' },
        { label: 'Volume', value: '31%' },
      ]}
    />
  )
}
```

## States

- 网格 repeat(auto-fill, minmax(150px, 1fr))，行距 2px、列距 12px；窄到 150px 以下每行一项。
- 标签 caption 11px 次级墨色、最窄 3.5em（读数对齐成一列）；读数 data 12px 等宽，涨跌色跟 data-updown；时刻 caption 等宽次级墨色。
- 读数放不下时省略号截断，标签与时刻不缩。

## Don't

- 不要拿它当大号指标卡：要标题与大号数值用 KeyStats。
- 标签与时刻不上涨跌色。

## Composition

```
FactList（dl）
  div.k-fact × n
    dt（标签）
    dd
      读数 · 时刻
```
