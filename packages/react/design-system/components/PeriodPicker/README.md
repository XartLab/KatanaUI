# PeriodPicker

在报表工具条选择年度、单季或滚动十二个月及起止财期。切换频率时取该组完整区间，起止交叉时收为刚选的一期。

## Provide

`*` marks a required prop.

### PeriodPicker

每组财期按从早到晚传入，值是频率与首尾财期 ID。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `periods` * | `Record<FiscalFrequency, readonly { id: string; label: string }[]>` | — | Available reporting periods by frequency, oldest first with unique nonempty IDs. |
| `value` * | `FiscalRange` | — | Controlled inclusive range. |
| `onValueChange` * | `(range: FiscalRange) => void` | — | Emits both endpoints together. |
| `labels` * | `Record<FiscalFrequency \| 'frequency' \| 'start' \| 'end' \| 'empty', string>` | — | Localized frequency names, control labels and empty message. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { PeriodPicker, type FiscalRange } from '@katana-ui/react'
import { StatementTable } from '@katana-ui/react/blocks'

const periods = {
  fy: [
    { id: '2025FY', label: '2025 FY' },
    { id: '2026FY', label: '2026 FY' },
  ],
  q: ['2025Q3', '2025Q4', '2026Q1', '2026Q2'].map((id) => ({ id, label: id })),
  ttm: ['2026Q1', '2026Q2'].map((id) => ({ id, label: id + ' TTM' })),
}
const revenue = {
  fy: { '2025FY': 368, '2026FY': null },
  q: { '2025Q3': 98, '2025Q4': 102, '2026Q1': 107, '2026Q2': 115 },
  ttm: { '2026Q1': 395, '2026Q2': 422 },
}
const labels = {
  frequency: '报告频率',
  fy: '年度',
  q: '单季',
  ttm: 'TTM',
  start: '起始财期',
  end: '结束财期',
  empty: '暂无财期',
}

export function PeriodPickerUsage() {
  const [value, setValue] = useState<FiscalRange>({ frequency: 'q', start: '2025Q3', end: '2026Q2' })
  const list = periods[value.frequency]
  const visible = list.slice(
    list.findIndex((p) => p.id === value.start),
    list.findIndex((p) => p.id === value.end) + 1,
  )
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 740 }}>
      <PeriodPicker periods={periods} value={value} onValueChange={setValue} labels={labels} />
      <StatementTable
        items={[{ id: 'revenue', label: '营业收入' }]}
        periods={visible}
        values={{ revenue: revenue[value.frequency] }}
        periodsPerYear={value.frequency === 'fy' ? 1 : 4}
        labels={{
          table: '模拟利润表',
          item: '科目',
          modeGroup: '口径',
          value: '原值',
          yoy: '同比',
          qoq: '环比',
          collapse: (item) => '收起 ' + item.label,
          expand: (item) => '展开 ' + item.label,
          revised: (n) => '修订 ' + n,
          empty: '暂无科目',
        }}
        source="模拟数据 · 截至 2026-08-31 · 人民币百万元 · 原始披露 · 未披露用破折号表示"
      />
    </div>
  )
}
```

## States

- 没有财期的频率不可选。
- 当前频率没有财期时显示空态。

## Don't

- 不从自然年推算财年，不把单季和 TTM 数值混用。

## Composition

```
PeriodPicker
  ToggleGroup + Select × 2
```

## Keyboard

- `方向键`：在频率或财期选项间移动
- `Enter`：确认财期
