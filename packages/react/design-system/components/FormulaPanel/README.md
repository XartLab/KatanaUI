# FormulaPanel

按名称或分组搜索公式。每行显示命中数、较前日增减与走势。选择后核对条件的实际值、比较符、阈值与结果。示例数据由调用方提供。

## Provide

`*` marks a required prop.

### FormulaPanel

items 按组排列，value 与 onValueChange 控制当前公式。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` * | `readonly FormulaItem[]` | — | Formulas grouped in order of first appearance. |
| `value` * | `string \| null` | — | Selected formula ID, preserved when filtering the list. |
| `onValueChange` * | `(id: string) => void` | — | Called with the newly selected formula ID. |
| `labels` | `FormulaPanelLabels` | `zh` | Panel and condition labels, in Simplified Chinese by default. |
| `loading` | `boolean` | — | Loading: a loading marker covers the body after 200ms (chart contract); the root gets aria-busy. |
| `loadingText` | `string` | — | Text next to the loading marker. |
| `error` | `ChartErrorInfo` | — | Error: wins over loading and empty; title, description, raw error and retry. |
| `className` | `string` | — | Extra class names. |

### FormulaItem

id 跨组唯一。count、delta、trend 为命中数、增减和由旧到新的走势。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `id` * | `string` | — | Unique identifier across all groups. |
| `name` * | `string` | — | Searchable display name. |
| `group` * | `string` | — | Searchable group name. |
| `count` * | `number \| null` | — | Number of matching stocks, or null when unavailable. |
| `delta` * | `number \| null` | — | Change in match count since the previous day. |
| `trend` * | `readonly (number \| null)[]` | — | Historical counts from oldest to newest, with nulls for gaps. |
| `description` | `string` | — | Description shown for the selected formula. |
| `conditions` * | `readonly FormulaCondition[]` | — | Evaluated conditions in display order. |

### FormulaConditions

可单放在表格展开行或卡片下方。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `conditions` * | `readonly FormulaCondition[]` | — | Conditions to display, including actual and threshold values. |
| `labels` | `FormulaPanelLabels` | `zh` | Condition labels, in Simplified Chinese by default. |

### FormulaCondition

name、actual、operator、threshold 和 status，数值可带单位。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `name` * | `string` | — | Condition name. |
| `actual` * | `number \| string \| null` | — | Observed value, formatted text with units, or null when missing. |
| `operator` * | `string` | — | Comparison operator as displayed. |
| `threshold` * | `number \| string \| null` | — | Target value or formatted text with units. |
| `status` * | `'pass' \| 'fail' \| 'missing'` | — | Caller-supplied result, distinguishing missing data from failure. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { FormulaPanel, type FormulaItem } from '@katana-ui/react/cn'

const formulas: FormulaItem[] = [
  {
    id: 'macd',
    group: '趋势',
    name: 'MACD 金叉',
    count: 18,
    delta: 3,
    trend: [6, 8, 12, 9, 15, 18],
    description: '示例甲的指标读数与筛选阈值',
    conditions: [
      { name: 'DIF', actual: 0.31, operator: '上穿', threshold: 'DEA 0.28', status: 'pass' },
      { name: '量比', actual: 1.2, operator: '≥', threshold: 1.5, status: 'fail' },
      { name: '前日成交额', actual: null, operator: '>', threshold: 0, status: 'missing' },
    ],
  },
  {
    id: 'break',
    group: '趋势',
    name: '60 日新高放量突破',
    count: 0,
    delta: -8,
    trend: [3, 7, 5, 9, 8, 0],
    conditions: [{ name: '涨幅', actual: '0.00%', operator: '≥', threshold: '2%', status: 'fail' }],
  },
  {
    id: 'rsi',
    group: '波段',
    name: 'RSI 超卖回升',
    count: 7,
    delta: 0,
    trend: [12, 9, null, 4, 7, 7],
    conditions: [
      { name: 'RSI14', actual: 24, operator: '<', threshold: 30, status: 'pass' },
      { name: '涨幅', actual: '-1.25%', operator: '>', threshold: '1%', status: 'fail' },
    ],
  },
  {
    id: 'range',
    group: '区间',
    name: '近二十个交易日区间下沿支撑确认',
    count: null,
    delta: null,
    trend: [],
    conditions: [],
  },
]

export function FormulaPanelUsage() {
  const [value, setValue] = useState('macd')
  return <FormulaPanel items={formulas} value={value} onValueChange={setValue} />
}
```

## States

- 搜索忽略大小写和首尾空格，保留当前选择。
- pass 通过、fail 失败、missing 缺数。零按原值显示。
- 窄容器下明细移到列表下方。

## Don't

- 不要用涨跌颜色表示通过和失败。
- 不要把缺数当成失败。

## Composition

```
FormulaPanel
  Input
  ListBox · Sparkline
  FormulaConditions
```

## Keyboard

- `↑ / ↓`：移动列表焦点
- `Space`：选择公式
