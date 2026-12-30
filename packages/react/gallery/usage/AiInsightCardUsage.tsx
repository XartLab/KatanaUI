// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { AiInsightCard, type MetricInsight } from '../../src/blocks'

const points = [
  ['10/20', 68.6, 71.2],
  ['10/21', 61.1, 73.3],
  ['10/22', 67.4, 71.9],
  ['10/23', 63.7, 70.1],
  ['10/24', 65.3, 69.4],
  ['10/25', 56.2, 61.7],
  ['10/26', 62.8, 62.3],
] as const
const contributions = [
  { id: 'maker', label: '被动成交', amount: -3.6, point: 5 },
  { id: 'pass', label: '跨期价差', amount: -2.6, point: 1 },
  { id: 'rebalance', label: '组合调仓', amount: 1.2, point: 2 },
]
const currency = (value: number) => value.toFixed(1) + ' 万'
const insight: MetricInsight = {
  summary: '本周两个回落日主要来自被动成交与跨期价差。组合调仓增加了 1.2 万。',
  drivers: contributions.map((d) => ({ ...d, value: (d.amount > 0 ? '+' : '') + currency(d.amount) })),
  source: '模拟成交 · 10/20 – 10/26',
}
export function AiInsightCardUsage() {
  const [selected, setSelected] = useState('')
  return (
    <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 640 }}>
      <AiInsightCard
        labels={{
          explain: '解读',
          stop: '停止',
          retry: '重试',
          loading: '正在读取模拟成交',
          error: '读取失败',
          empty: '暂无成交',
        }}
        metric={{
          id: 'paper-week',
          label: '日均成交额',
          period: '10/20 – 10/26',
          value: currency(points.reduce((sum, p) => sum + p[1], 0) / points.length),
          comparison: {
            value:
              ((points.reduce((sum, p) => sum + p[1], 0) / points.reduce((sum, p) => sum + p[2], 0) - 1) * 100).toFixed(
                1,
              ) + '%',
            tone: 'bad',
            label: '较上周',
          },
          series: '本周',
          reference: '上周',
          format: currency,
          points: points.map(([label, value, reference]) => ({ label, value, reference })),
        }}
        insight={insight}
        explain={async function* ({ signal, followUp }) {
          const summary = followUp === 'low' ? '10/25 成交额 56.2 万，低于上周同日的 61.7 万。' : insight.summary
          for (let n = 0; n <= insight.drivers.length && !signal.aborted; n++) {
            yield { ...insight, summary, drivers: insight.drivers.slice(0, n) }
            await new Promise((resolve) => setTimeout(resolve, 300))
          }
        }}
        followUps={[
          { id: 'low', label: '哪天成交最少？' },
          { id: 'summary', label: '按策略拆分' },
        ]}
        onSelect={(driver) => setSelected(driver.label + ' · ' + driver.value)}
        onPoint={(i) => setSelected(points[i]![0] + ' · ' + currency(points[i]![1]))}
      />
      <output>{selected}</output>
    </div>
  )
}
