// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { AiInsightCard, type AiInsightCardProps } from './ai-insight-card.tsx'

const props: AiInsightCardProps = {
  metric: {
    id: '1',
    label: '执行损耗',
    series: '累计损耗',
    reference: '累计手续费',
    value: '4.50',
    points: [
      { label: '09:00', value: 2, reference: 1 },
      { label: '10:00', value: null },
      { label: '11:00', value: 4.5, reference: 2 },
    ],
  },
  labels: { explain: '分析', loading: '正在分析', stop: '停止', retry: '重试', empty: '没有成交', error: '无法分析' },
  insight: {
    summary: '买入价差上升',
    source: '模拟台账',
    drivers: [
      { id: 'X', label: 'X', point: 2, value: '+4.00', amount: 4 },
      { id: 'Y', label: 'Y', point: 2, value: '−2.00', amount: -2 },
    ],
  },
}
it('不同序列保留缺口，两个因素在同一时间只有一个标记，贡献保留正负', () => {
  const body = renderToStaticMarkup(<AiInsightCard {...props} onSelect={() => {}} />)
  expect(body.match(/class="k-insight-single"/g)).toHaveLength(2)
  expect(body.match(/class="k-insight-pin"/g)).toHaveLength(1)
  expect(body).toContain('scaleX(0.5)')
  expect(body).toContain('−2.00')
  expect(body).toContain('模拟台账')
  expect(body).not.toMatch(/NaN|Infinity|>分析</)
})
it('未知读数没有虚假 0，只有宿主给了解释能力才可请求', () => {
  const body = renderToStaticMarkup(
    <AiInsightCard
      {...props}
      metric={{ ...props.metric, points: [{ label: '空', value: NaN }] }}
      insight={undefined}
      explain={() => props.insight!}
    />,
  )
  expect(body).toContain('没有成交')
  expect(body).toContain('分析')
  expect(body).not.toContain('insight-plot')
})
