// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { endLabelLift } from '../lib/chart/chart-kit/end-marker.tsx'
import { readoutTop, READOUT_TOP } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { labelStride, timeTickCount, TIME_TICK_PX } from '../lib/chart/chart-kit/use-element-width.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { slopeDomain } from '../quant/slope-model.ts'
import { LimitLadder } from '../quant/limit-ladder.tsx'
import { GaugeBar } from './gauge-bar.tsx'
import { MetricCard } from './metric-card.tsx'
import { sparkTileShape } from './metric-tile.tsx'
import { MiniChart } from './mini-chart.tsx'
import { RangeBar, rangeShare } from './range-bar.tsx'
import { RatingGauge } from './rating-gauge.tsx'
import { Sparkline } from './sparkline.tsx'
import { bridgeGaps } from './sparkline-model.ts'
import { Treemap } from './treemap.tsx'
import { layoutTreemap } from './treemap-model.ts'

// 图表契约接入 4（XartLab/KatanaUI#294）：行情类小图的三种状态与缺数据，以及前几批留下的毛病。

const error = { title: 'Failed', description: 'No answer', detail: 'HTTP 502', retryLabel: 'Retry', onRetry: () => {} }

describe('横轴刻度个数（#294 按真实面板宽度校）', () => {
  it('相邻刻度至少隔一个半字宽加间隔：240 / 360 / 480 / 680 宽面板的绘图区各 2 / 3 / 4 / 5 个', () => {
    expect(TIME_TICK_PX).toBe(114)
    expect([184, 304, 424, 624, 1224].map((width) => timeTickCount(width))).toEqual([2, 3, 4, 5, 5])
  })
  it('没量到当 5 个；字更长时少画', () => {
    expect(timeTickCount(0)).toBe(5)
    expect(timeTickCount(424, 100)).toBe(3)
  })
  it('类别刻度隔几个写一个：取 1、2、3、4、6、12 里最小够用的', () => {
    expect(labelStride(1000, 12, 20)).toBe(1)
    expect(labelStride(300, 12, 20)).toBe(2)
    expect(labelStride(184, 12, 20)).toBe(3)
    expect(labelStride(0, 12, 20)).toBe(1)
  })
})

describe('联动读数让开纵轴刻度字', () => {
  it('顶上有刻度时往下找第一段放得下的空当', () => {
    expect(readoutTop([8, 60, 112], 120)).toBe(17)
  })
  it('没有刻度时在顶上', () => {
    expect(readoutTop([], 120)).toBe(READOUT_TOP)
  })
  it('刻度密到哪段都放不下：放在头两个刻度正中', () => {
    expect(readoutTop([8, 34, 60, 86, 112], 120)).toBe(13)
  })
})

describe('末点数值让开线', () => {
  it('线从下面涨上来：放上面；从上面跌下来：放下面', () => {
    expect(endLabelLift([90, 80, 70, 60], 120)).toBe('above')
    expect(endLabelLift([20, 30, 40, 60], 120)).toBe('below')
  })
  it('贴着顶边放下面、贴着底边放上面', () => {
    expect(endLabelLift([90, 50, 8], 120)).toBe('below')
    expect(endLabelLift([10, 50, 110], 120)).toBe('above')
  })
  it('没有值的点不算', () => {
    expect(endLabelLift([Number.NaN, 90, Number.NaN, 60], 120)).toBe('above')
  })
})

describe('斜率图纵轴至少跨四分之一', () => {
  it('只有一项 10 → 10.7：撑开到 10.7 × 0.25', () => {
    const [lo, hi] = slopeDomain(10, 10.7)
    expect(hi - lo).toBeCloseTo(2.675)
    expect((lo + hi) / 2).toBeCloseTo(10.35)
  })
  it('本来就散开的不变；全空照旧', () => {
    expect(slopeDomain(6, 10.7)).toEqual([6, 10.7])
    expect(slopeDomain(Infinity, -Infinity)).toEqual([Infinity, -Infinity])
  })
})

describe('迷你图缺数据的画法', () => {
  const values = [1, null, 3, null, null, null, 7]
  it('break 原样返回', () => {
    expect(bridgeGaps(values)).toBe(values)
  })
  it('connect 把中间缺口按前后线性补上', () => {
    expect(bridgeGaps(values, 'connect')).toEqual([1, 2, 3, 4, 5, 6, 7])
  })
  it('maxGap 只补不长于它的缺口；头尾不补', () => {
    expect(bridgeGaps(values, { maxGap: 1 })).toEqual([1, 2, 3, null, null, null, 7])
    expect(bridgeGaps([null, 1, 2, null], 'connect')).toEqual([null, 1, 2, null])
  })
})

describe('小图的三种状态（size="mini"）', () => {
  it('出错：一行小字、只有图标的重试钮，说明与原始错误进 title 与读屏', () => {
    const html = renderToStaticMarkup(<ChartState state="error" size="mini" {...error} />)
    expect(html).toContain('data-size="mini"')
    expect(html).toContain('aria-label="Retry"')
    expect(html).toContain('No answer')
    expect(html).not.toContain('k-cstate-box')
  })
  it('Sparkline：出错盖在同高的框里；给了 emptyText 的空数据盖空态；老调用没数据仍是「—」', () => {
    const failed = renderToStaticMarkup(<Sparkline values={[1, 2, 3]} label="s" height={24} error={error} />)
    expect(failed).toContain('data-slot="sparkline-state"')
    expect(failed).toContain('height:24px')
    expect(failed).not.toContain('k-spark-line')
    expect(renderToStaticMarkup(<Sparkline values={[]} label="s" emptyText="No trades" />)).toContain('No trades')
    expect(renderToStaticMarkup(<Sparkline values={[]} label="s" />)).toContain('k-spark-empty')
  })
  it('Sparkline：加载时不画线，设 aria-busy', () => {
    const html = renderToStaticMarkup(<Sparkline values={[1, 2, 3]} label="s" loading loadingText="Loading" />)
    expect(html).toContain('aria-busy="true"')
    expect(html).not.toContain('k-spark-line')
  })
  it('MiniChart 整张卡是按钮时，出错不再套一个重试钮', () => {
    const html = renderToStaticMarkup(
      <MiniChart
        symbol="BTC"
        price={1}
        change={0}
        values={[1, 2]}
        labels={{ card: 'c', chart: 'ch' }}
        onSelect={() => {}}
        error={error}
      />,
    )
    expect(html).toContain('Failed')
    expect(html).not.toContain('data-slot="chart-state-retry"')
  })
  it('KPI 瓦片：出错盖在线的位置，带 null 的线断开', () => {
    const failed = renderToStaticMarkup(
      <MetricCard variant="tile" label="L" value="1" series={[1, 2]} labels={{ spark: 's' }} error={error} />,
    )
    expect(failed).toContain('data-slot="spark-tile-state"')
    const shape = sparkTileShape([1, null, 3, 4])!
    expect(shape.gapPath).toMatch(/^M0\.00,[\d.]+M66\.67/)
    expect(sparkTileShape([1, 2, 3])!.gapPath).toBeNull()
    expect(sparkTileShape([1, null])).toBeNull()
  })
  it('矩形树图：出错盖在格子区上，不画格子；没给 emptyText 的老调用没格子照旧', () => {
    const blocks = layoutTreemap([{ data: 'a', size: 1, group: 'g' }], false)
    const describe = (name: string) => ({ name, text: '1%', change: 0.01 })
    const html = renderToStaticMarkup(<Treemap blocks={blocks} describe={describe} legendText={String} error={error} />)
    expect(html).toContain('role="alert"')
    expect(html).not.toContain('k-treemap-cell')
    expect(renderToStaticMarkup(<Treemap blocks={[]} describe={describe} legendText={String} />)).not.toContain(
      'chart-state',
    )
  })
})

describe('读数类小件的缺数据', () => {
  it('RangeBar：缺的数写「—」、不画标记，不再写 NaN', () => {
    expect(rangeShare(null, 2, 1)).toBeNull()
    const html = renderToStaticMarkup(<RangeBar low={1} high={Number.NaN} value={1.5} label="r" />)
    expect(html).not.toContain('NaN')
    expect(html).toContain('—')
    expect(html).not.toContain('range-mark')
  })
  it('RatingGauge：null 不亮哪一段、不画指针，写 emptyText；NaN 照旧当中性', () => {
    const zones = ['a', 'b', 'c', 'd', 'e'] as const
    const none = renderToStaticMarkup(<RatingGauge score={null} zones={zones} label="g" emptyText="No rating" />)
    expect(none).toContain('No rating')
    expect(none).not.toContain('is-active')
    expect(none).not.toContain('k-rating-needle')
    expect(renderToStaticMarkup(<RatingGauge score={Number.NaN} zones={zones} label="g" />)).toContain('g: c')
  })
  it('GaugeBar：share 是 NaN 不画填充', () => {
    expect(renderToStaticMarkup(<GaugeBar label="l" value="v" share={Number.NaN} />)).not.toContain('k-gauge-fill')
  })
  it('LimitLadder：出错时列表换成状态框', () => {
    const html = renderToStaticMarkup(<LimitLadder levels={[]} labels={{ empty: 'none' } as never} error={error} />)
    expect(html).toContain('k-chart-frame')
    expect(html).toContain('role="alert"')
  })
})

describe('深度图价位竖线', () => {
  it('范围内画虚线与字，范围外不画线、在边上写带箭头的字', async () => {
    const { DepthChart } = await import('../blocks/depth-chart/depth-chart.tsx')
    const labels = { chart: 'c', bid: 'b', ask: 'a', mid: 'm', total: 't', offset: 'o', empty: 'e' }
    const html = renderToStaticMarkup(
      <DepthChart
        bids={[{ price: 99, size: 1 }]}
        asks={[{ price: 101, size: 1 }]}
        priceDecimals={2}
        sizeDecimals={0}
        labels={labels}
        markers={[
          { price: 100.5, label: 'Liq', severity: 'danger' },
          { price: 200, label: 'Far' },
        ]}
      />,
    )
    expect(html.match(/k-th-vline/g)).toHaveLength(1)
    expect(html).toContain('Liq 100.50')
    expect(html).toContain('data-edge="after"')
    expect(html).toContain('Far 200.00 →')
  })
})
