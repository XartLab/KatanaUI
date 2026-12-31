// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SortableTable, type SortableTableColumn, type SortableTableSort } from '../../src/blocks'
import { Avatar, Tag } from '../../src/index'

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
