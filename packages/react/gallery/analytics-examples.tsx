// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { DataLinkUsage } from './usage/DataLinkUsage'
import { ToggleGroup, ToggleGroupItem, linkedRows } from '../src/index'
import { AiInsightCard, ComparisonMatrix, SortableTable, Sunburst } from '../src/blocks'
import { AgentHandoffs, Beeswarm, BranchGraph } from '../src/quant'

const stock = '*ST长江新能源装备制造股份有限公司'
const asset = '1000SHIBUSDT-PERP.SIM'
const samples = [
  { id: 'F103', name: stock, price: null, change: null, state: '停牌' },
  { id: 'F102', name: asset, price: 0.00001284, change: -0.0043, state: '成交' },
  { id: 'F101', name: '北', price: 19.8, change: 0.1, state: '涨停' },
  { id: 'F100', name: '红利低波动交易型开放式指数基金', price: 0.906, change: -0.1, state: '跌停' },
  { id: 'F099', name: '零变动', price: 23, change: 0, state: '平盘' },
]
const title = '边界数据'
const ids = [
  'data-link',
  'ai-insight-card',
  'agent-handoffs',
  'branch-graph',
  'beeswarm',
  'comparison-matrix',
  'sortable-table',
  'sunburst',
]
const pct = (n: number) => (n * 100).toFixed(2) + '%'

export function AnalyticsExample({ id, mode = 'mixed' }: { id: string; mode?: string }) {
  const rows = mode === 'empty' ? [] : mode === 'one' ? samples.slice(1, 2) : samples
  const [selected, setSelected] = useState<string | null>(null)
  if (id === 'data-link' && mode === 'execution') return <DataLinkUsage execution />
  if (id === 'data-link' && mode === 'large') {
    // 让联动先筛明细，避免把一万行 DOM 塞进预览。
    const trades = Array.from({ length: 10000 }, (_, i) => ({
      account_id: 'SIM1',
      trade_id: String(i + 1),
      time: i,
      qty: ((i % 3) + 1) * 100,
    }))
    const recent = linkedRows(trades, { account: 'SIM1', range: { from: 9997, to: 10000 } })
    return (
      <SortableTable
        rows={recent}
        caption="10,000 笔中的最后三笔"
        rowKey="trade_id"
        columns={[
          { key: 'account_id', label: '账户' },
          { key: 'trade_id', label: '成交号' },
          { key: 'qty', label: '股数' },
        ]}
        presentation={{ summarize: () => recent.length + ' / ' + trades.length + ' 笔' }}
      />
    )
  }
  switch (id) {
    case 'ai-insight-card':
      return (
        <AiInsightCard
          metric={{
            id: mode,
            label: '组合涨跌',
            series: '涨跌幅',
            period: '2026-09-30',
            value: rows.length ? pct(rows.at(-1)!.change!) : '—',
            points: rows.map((r) => ({ label: r.name, value: r.change })),
            format: pct,
          }}
          labels={{
            explain: '解读',
            stop: '停止',
            retry: '重试',
            loading: '正在读取',
            error: '读取失败',
            empty: '暂无成交',
          }}
          insight={
            rows.length
              ? {
                  summary: rows.length > 1 ? '含停牌缺值，空缺不按零处理。' : '仅一笔成交。',
                  drivers: [
                    { id: asset, label: asset, amount: -0.0043, value: '−0.43%', point: rows.length === 1 ? 0 : 1 },
                  ],
                }
              : undefined
          }
        />
      )
    case 'branch-graph':
      return (
        <BranchGraph
          label={title}
          empty="暂无委托"
          nodes={rows.map((r, i) => ({
            id: r.id,
            label: r.name,
            lane: i % 2,
            tag: r.state,
            parentIds: rows[i + 1] ? [rows[i + 1]!.id] : [],
            value: r.price === null ? '—' : String(r.price),
            time: '14:59:59.231',
          }))}
        />
      )
    case 'agent-handoffs':
      return (
        <AgentHandoffs
          title="跨市场回报"
          agents={[
            { id: 'source', name: '多账户跨市场执行策略' },
            { id: 'dest', name: '网关' },
          ]}
          handoffs={rows.map((r, i) => ({
            from: i % 2 ? 'dest' : 'source',
            to: i % 2 ? 'source' : 'dest',
            value: i === 0 ? 0 : 10000000,
            unit: '股',
            seconds: i ? 0.128 : 0,
            note: r.name + ' · ' + r.state,
          }))}
          labels={{ play: '播放', pause: '暂停', replay: '重播', seek: '回报时间', empty: '暂无回报' }}
        />
      )
    case 'beeswarm':
      return (
        <Beeswarm
          label="收益分布"
          metric="change"
          metrics={[{ key: 'change', label: '涨跌', format: pct, formatTick: pct }]}
          categories={[{ key: 'sim', label: '模拟盘' }]}
          data={rows.flatMap((r) =>
            r.change == null ? [] : [{ id: r.id, category: 'sim', label: r.name, values: { change: r.change } }],
          )}
          presentation={{ height: 180, emptyLabel: '暂无回报' }}
        />
      )
    case 'comparison-matrix':
      return (
        <ComparisonMatrix
          label="每日变动"
          labels={{ feature: '标的', differences: '只看差异', empty: '暂无读数' }}
          columns={[
            { id: 'price', label: '最新价' },
            { id: 'change', label: '涨跌' },
          ]}
          groups={[
            {
              id: 'stocks',
              label: '自选',
              rows: rows.map((r) => ({
                id: r.id,
                label: r.name,
                values: {
                  price: r.price == null ? null : String(r.price),
                  change: r.change == null ? null : pct(r.change),
                },
              })),
            },
          ]}
        />
      )
    case 'sunburst':
      return (
        <Sunburst
          label="持仓"
          empty="暂无持仓"
          nodes={rows.map((r) => ({ id: r.id, label: r.name, value: Math.abs(r.change ?? 0) }))}
          format={pct}
          selected={selected}
          onSelect={setSelected}
        />
      )
    default:
      return (
        <SortableTable
          caption="价格与状态"
          rowKey="id"
          rows={rows}
          columns={[
            { key: 'name', label: '品种' },
            { key: 'price', label: '成交价', numeric: true, render: (r) => (r.price == null ? '—' : String(r.price)) },
            { key: 'state', label: '状态' },
          ]}
          presentation={{ emptyMessage: '暂无成交' }}
        />
      )
  }
}

export function AnalyticsExamples({ id }: { id: string }) {
  const [mode, setMode] = useState('mixed')
  const [open, setOpen] = useState(false)
  if (!ids.includes(id)) return null
  return (
    <details className="gal-usage" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {open && (
        <div className="gal-stack">
          <ToggleGroup aria-label="数据情形" value={mode} onValueChange={setMode}>
            <ToggleGroupItem value="mixed">长名称与缺值</ToggleGroupItem>
            <ToggleGroupItem value="one">一笔</ToggleGroupItem>
            <ToggleGroupItem value="empty">空数据</ToggleGroupItem>
            {id === 'data-link' && <ToggleGroupItem value="large">一万笔</ToggleGroupItem>}
            {id === 'data-link' && <ToggleGroupItem value="execution">成交联动</ToggleGroupItem>}
          </ToggleGroup>
          <div className="gal-usage-live" data-case={mode}>
            <AnalyticsExample key={mode} id={id} mode={mode} />
          </div>
        </div>
      )}
    </details>
  )
}
