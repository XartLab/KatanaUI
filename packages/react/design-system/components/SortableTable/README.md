# SortableTable

按列排序，选择保持在同一条记录上。重排过程中保留行的位置变化和选中标记。

## Provide

`*` marks a required prop.

### SortableTable

按列排序，选择保持在同一条记录上。重排过程中保留行的位置变化和选中标记。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rows` * | `readonly Row[]` | — | Source records in their original order. |
| `columns` * | `readonly SortableTableColumn<Row>[]` | — | Columns, value accessors and display formats. |
| `rowKey` * | `keyof Row \| ((row: Row) => string)` | — | Stable key independent of the displayed row index. |
| `caption` * | `string` | — | Accessible table title. |
| `sorting` | `{ sort?: SortableTableSort \| null defaultSort?: SortableTableSort \| null onSortChange?: (sort: SortableTableSort) => void locale?: string sortLabel?: (label: string, direction?: 'asc' \| 'desc') => string }` | `{}` | Initial or controlled ordering, locale and accessible sort descriptions. |
| `selection` | `{ mode: 'single' \| 'multiple' selectedKeys?: readonly string[] defaultSelectedKeys?: readonly string[] onSelectionChange?: (keys: string[]) => void rowLabel?: (row: Row) => string selectAllLabel?: string clearLabel?: string }` | — | Single or multiple selection by stable keys. |
| `presentation` | `{ variant?: 'compact' \| 'full' className?: string emptyMessage?: string summarize?: (selected: number, total: number) => string }` | `{}` | Table density, summary and empty state. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SortableTable, type SortableTableColumn, type SortableTableSort } from '@katana-ui/react/blocks'
import { Avatar, Tag } from '@katana-ui/react'

const rows = [
  { id: 's1', strategy: '双边做市', venue: 'SIM1', status: '运行中', latency: 24, filled: 86 },
  { id: 's2', strategy: '跨期价差', venue: 'SIM2', status: '运行中', latency: 37, filled: 78 },
  { id: 's3', strategy: '指数增强', venue: 'SIM3', status: '已完成', latency: 12, filled: 97 },
  { id: 's4', strategy: '组合调仓', venue: 'SIM4', status: '待检查', latency: 163, filled: 64 },
  { id: 's5', strategy: '开盘竞价', venue: 'SIM5', status: '已完成', latency: 19, filled: 92 },
]
type Execution = (typeof rows)[number]

const columns: SortableTableColumn<Execution>[] = [
  { key: 'strategy', label: '策略' },
  {
    key: 'venue',
    label: '交易场所',
    render: (row) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <Avatar size="sm" alt={row.venue} fallback={row.venue.slice(-1)} />
        {row.venue}
      </span>
    ),
  },
  {
    key: 'status',
    label: '状态',
    render: (row) => (
      <Tag tone={row.status === '运行中' ? 'ok' : row.status === '待检查' ? 'warn' : 'neutral'}>{row.status}</Tag>
    ),
  },
  { key: 'latency', label: '确认耗时', render: (row) => row.latency + ' ms' },
  { key: 'filled', label: '成交率', render: (row) => row.filled + '%' },
]

export function SortableTableUsage() {
  const [sort, setSort] = useState<SortableTableSort>({ key: 'filled', direction: 'desc' })
  const [selected, setSelected] = useState<string[]>([])
  return (
    <div className="gal-wide" style={{ maxWidth: 652 }}>
      <SortableTable
        rows={rows}
        rowKey="id"
        columns={columns}
        caption="模拟场所执行质量"
        sorting={{
          sort,
          onSortChange: setSort,
          sortLabel: (name, direction) =>
            '按' + name + '排序' + (direction === 'asc' ? '，当前升序' : direction === 'desc' ? '，当前降序' : ''),
        }}
        selection={{
          mode: 'multiple',
          selectedKeys: selected,
          onSelectionChange: setSelected,
          selectAllLabel: '全选场所',
          rowLabel: (row) => '选择 ' + row.venue,
          clearLabel: '清空',
        }}
        presentation={{
          emptyMessage: '暂无执行记录',
          summarize: (count, total) => (count ? '已选 ' + count + ' / ' + total + ' 个场所' : total + ' 个模拟场所'),
        }}
      />
    </div>
  )
}
```

## States

- 用回车或空格操作列头和可选择的行。

## Don't

- 金额、百分比和时长都按原值排序。

## Composition

```
SortableTable
  排序表
```

## Keyboard

- `键盘`：用回车或空格操作列头和可选择的行。
