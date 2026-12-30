// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src/index'
import { Beeswarm, type BeeswarmDatum, type BeeswarmMetric } from '../../src/quant'

const categories = [
  { key: 'SIM1', label: 'SIM1', color: 'var(--series-2)' },
  { key: 'SIM2', label: 'SIM2', color: 'var(--series-4)' },
  { key: 'SIM3', label: 'SIM3', color: 'var(--series-1)' },
]
const milliseconds = (value: number) => value.toLocaleString('zh-CN') + ' ms'
const money = (value: number) => '¥' + value.toLocaleString('zh-CN')
const metrics: BeeswarmMetric[] = [
  {
    key: 'ack',
    label: '确认',
    scale: 'log',
    format: milliseconds,
    formatTick: (n) => (n < 1000 ? n + ' ms' : n / 1000 + ' s'),
  },
  { key: 'fill', label: '首笔', scale: 'log', format: milliseconds, formatTick: (n) => n / 1000 + ' s' },
  { key: 'amount', label: '成交额', scale: 'log', format: money, formatTick: (n) => money(n / 1000) + 'K' },
]

// 固定的模拟回报。不同指标、分组共用同一笔成交的 id，切换时能追踪它移到哪里。
function observations(): BeeswarmDatum[] {
  let seed = 719
  const unit = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const bell = () => unit() + unit() + unit() + unit() - 2
  return categories.flatMap(({ key }, venue) =>
    Array.from({ length: [186, 79, 35][venue]! }, (_, n) => {
      const ack = Math.round([125, 2350, 24000][venue]! * Math.exp(bell() * [1.05, 0.65, 0.55][venue]!))
      const fill = ack + Math.round(3000 * Math.exp(bell() * 2))
      const amount = Math.round(28000 * Math.exp(bell() * 1.9))
      const id = key + '-' + String(n + 1).padStart(3, '0')
      return {
        id,
        label: id,
        category: key,
        values: { ack, fill, amount },
        groups: { venue: key, side: unit() > 0.5 ? '买入' : '卖出' },
      }
    }),
  )
}

const data = observations()
const groupingOrder = { venue: categories.map((c) => c.key), side: ['买入', '卖出'] }

export function BeeswarmUsage() {
  const [metric, setMetric] = useState('ack')
  const [group, setGroup] = useState('all')
  const [brush, setBrush] = useState<readonly [number, number] | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <div
      className="gal-stack"
      style={{
        boxSizing: 'border-box',
        width: '100%',
        maxWidth: 652,
        gap: 'var(--space-4)',
        padding: 'var(--space-5)',
        borderRadius: 'var(--radius-dialog)',
        border: '1px solid var(--k-separable-secondary-borderColor)',
        background: 'var(--k-container-primary-background)',
      }}
    >
      <div className="gal-row" style={{ gap: 'var(--space-2)' }}>
        <strong style={{ marginInlineEnd: 'auto', font: 'var(--text-body) var(--font-sans)' }}>模拟成交</strong>
        <ToggleGroup aria-label="成交指标" value={metric} onValueChange={setMetric}>
          {metrics.map((m) => (
            <ToggleGroupItem key={m.key} value={m.key}>
              {m.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup aria-label="分行比较" value={group} onValueChange={setGroup}>
          <ToggleGroupItem value="all">全部</ToggleGroupItem>
          <ToggleGroupItem value="venue">场所</ToggleGroupItem>
          <ToggleGroupItem value="side">方向</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Beeswarm
        label="模拟成交"
        data={data}
        categories={categories}
        metrics={metrics}
        metric={metric}
        grouping={{ by: group === 'all' ? null : group, order: groupingOrder }}
        presentation={{
          height: 288,
          emptyLabel: '没有可见成交',
          summarize: (items, brushed) =>
            (brushed ? '已选 ' : '') +
            items.length +
            ' 笔 · ' +
            money(items.reduce((sum, item) => sum + item.values.amount!, 0)),
        }}
        interaction={{
          brush,
          selectedId: selected,
          onBrushChange: (next) => {
            setBrush(next)
            setSelected(null)
          },
          onSelect: (item) => setSelected(selected === item.id ? null : item.id),
        }}
      />
    </div>
  )
}
