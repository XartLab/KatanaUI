// SPDX-License-Identifier: MIT
// MetricCard 卡片形态新能力：trendTone=signed 数值按正负上色、labels.labelTitle 标题口径、labels.missingReason 缺值原因、note 画在卡片（不再只给瓦片）。原有默认外观不变。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { MetricCard } from './metric-card.tsx'

const spark = { spark: '走势' }

describe('MetricCard 卡片新能力', () => {
  it('signed：正数值上色 is-up、负数值 is-down', () => {
    const up = renderToStaticMarkup(<MetricCard label="净利同比" value="+12.34%" trendTone="signed" labels={spark} />)
    expect(up).toContain('is-up')
    const down = renderToStaticMarkup(<MetricCard label="营收同比" value="-3.20%" trendTone="signed" labels={spark} />)
    expect(down).toContain('is-down')
  })

  it('默认与 direction 不上色：数值格没有 is-up/is-down', () => {
    const plain = renderToStaticMarkup(<MetricCard label="总资产" value="1,234亿" labels={spark} />)
    expect(plain).not.toContain('is-up')
    expect(plain).not.toContain('is-down')
    const dir = renderToStaticMarkup(<MetricCard label="总资产" value="+1.2%" trendTone="direction" labels={spark} />)
    expect(dir).not.toContain('is-up')
  })

  it('labelTitle 写在标题 title 上，note 画在标题旁', () => {
    const html = renderToStaticMarkup(
      <MetricCard
        label="每股收益"
        value="1.23"
        unit="元"
        trendTone="signed"
        note={<span title="按归母净利润 ÷ 总股本推算">推算</span>}
        labels={{ ...spark, labelTitle: '每股收益：归母净利润 ÷ 总股本' }}
      />,
    )
    expect(html).toContain('title="每股收益：归母净利润 ÷ 总股本"')
    expect(html).toContain('k-metric-note')
    expect(html).toContain('推算')
  })

  it('缺值带原因：画「— 原因」且数值格 title 是原因；不给原因仍只画破折号', () => {
    const html = renderToStaticMarkup(
      <MetricCard label="市盈率" value={null} labels={{ ...spark, missingReason: '尚未公布' }} />,
    )
    expect(html).toContain('— 尚未公布')
    expect(html).toContain('title="尚未公布"')
    const bare = renderToStaticMarkup(<MetricCard label="市盈率" value={null} labels={spark} />)
    expect(bare).toContain('—')
    expect(bare).not.toContain('尚未公布')
  })

  it('note 在卡片上画出（原先只在瓦片画）', () => {
    const html = renderToStaticMarkup(<MetricCard label="股息率" value="2.10%" note="口径：近12个月" labels={spark} />)
    expect(html).toContain('口径：近12个月')
  })
})
