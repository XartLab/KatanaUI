// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { demoCandles, limitBoardCandles } from '../../gallery/usage/preview-chart-demo-data.ts'
import { CandleChart } from './candle-chart.tsx'
import {
  bodyWidthOf,
  candleAt,
  candleChartShape,
  candleDirection,
  movingAverage,
  type CandleBar,
} from './candle-chart-model.ts'

// #536 日 K：几何的纯函数与服务端渲染。演示数据是闭式公式编的，不是行情。
const shapeOf = (candles: readonly CandleBar[], extra: Partial<Parameters<typeof candleChartShape>[0]> = {}) =>
  candleChartShape({ candles, averages: [5, 10, 20], width: 480, height: 240, variant: 'default', ...extra })!
const pointCount = (points: string) => (points === '' ? 0 : points.split(' ').length)

describe('均线', () => {
  it('n 日均线不够 n 根是 null，不拿短窗口凑', () => {
    expect(movingAverage([1, 2, 3, 4, 5, 6], 3)).toEqual([null, null, 2, 3, 4, 5])
  })
  it('全部在窗口里：MA5 / MA10 / MA20 的点数是 根数 − n + 1', () => {
    const shape = shapeOf(demoCandles({ count: 30 }))
    expect(shape.visible).toHaveLength(30)
    expect(shape.averages.map((line) => [line.period, line.count, pointCount(line.points)])).toEqual([
      [5, 26, 26],
      [10, 21, 21],
      [20, 11, 11],
    ])
  })
  it('只画最后 40 根时均线按全部历史算：窗口第一根就有 MA20', () => {
    const shape = shapeOf(demoCandles({ count: 120 }), { count: 40 })
    expect(shape.start).toBe(80)
    for (const line of shape.averages) expect(line.count).toBe(40)
    // 第一根的 MA20 等于窗口外 19 根加它自己的收盘平均。
    const all = demoCandles({ count: 120 })
    const expected = all.slice(61, 81).reduce((sum, c) => sum + c.close, 0) / 20
    expect(shape.averages[2]!.values[0]).toBeCloseTo(expected)
  })
  it('纵轴把均线也包进来：均线的点都落在价格区里', () => {
    const shape = shapeOf(demoCandles({ count: 120 }), { count: 40 })
    for (const line of shape.averages)
      for (const pair of line.points.split(' ')) {
        const y = Number(pair.split(',')[1])
        expect(y).toBeGreaterThanOrEqual(shape.frame.band - 1e-6)
        expect(y).toBeLessThanOrEqual(shape.frame.priceH - shape.frame.band + 1e-6)
      }
  })
  it('averages=[] 不画均线，也不留均线读数那一行', () => {
    const shape = shapeOf(demoCandles({ count: 30 }), { averages: [] })
    expect(shape.averages).toEqual([])
    expect(shape.frame.legendH).toBe(0)
    expect(shapeOf(demoCandles({ count: 30 })).frame.legendH).toBe(16)
  })
})

describe('区间最高最低的标注', () => {
  const shape = shapeOf(demoCandles({ count: 120 }), { count: 60 })
  const { high, low } = shape.extremes!
  it('标在区间最高 / 最低那一根，价是那一根的高 / 低', () => {
    expect(high.price).toBe(Math.max(...shape.visible.map((c) => c.high)))
    expect(low.price).toBe(Math.min(...shape.visible.map((c) => c.low)))
    expect(shape.visible[high.index]!.high).toBe(high.price)
    expect(shape.visible[low.index]!.low).toBe(low.price)
  })
  it('字在影线端之外：最高的字底在任何一根的影线上端之上，最低的字顶在任何一根的影线下端之下（不压蜡烛）', () => {
    for (const rect of shape.rects) {
      expect(high.y).toBeLessThanOrEqual(rect.wickTop)
      expect(low.y).toBeGreaterThanOrEqual(rect.wickBottom)
    }
    // 字放在带里：带高 14px，放得下一行 num-sm（12px 行高）。
    expect(high.y).toBeGreaterThanOrEqual(12)
    expect(shape.frame.priceH - low.y).toBeGreaterThanOrEqual(12)
  })
  it('那一根在左半边往右写、在右半边往左写', () => {
    for (const mark of [high, low]) expect(mark.align).toBe(mark.x < 240 ? 'start' : 'end')
  })
  it('compact 不标', () => {
    expect(shapeOf(demoCandles({ count: 30 }), { variant: 'compact', height: 28 }).extremes).toBeNull()
  })
})

describe('整像素排', () => {
  it('实体取奇数宽、至少留 1px 间距；影线在实体正中一列', () => {
    expect(bodyWidthOf(16)).toBe(11)
    expect(bodyWidthOf(6)).toBe(3)
    expect(bodyWidthOf(3)).toBe(2)
    expect(bodyWidthOf(1.5)).toBe(1)
    const shape = shapeOf(demoCandles({ count: 30 }))
    for (const rect of shape.rects) {
      expect(Number.isInteger(rect.bodyX)).toBe(true)
      expect(rect.wickX - rect.bodyX).toBe((rect.bodyWidth - 1) / 2 + 0.5)
    }
    // 根数不够铺满：每格最宽 16px，靠右排。
    expect(shape.slot).toBe(16)
    expect(shape.offset).toBe(480 - 16 * 30)
  })
  it('一万根只排放得下的最后 floor(宽 ÷ 3) 根', () => {
    const shape = shapeOf(demoCandles({ count: 10_000, seed: 8 }))
    expect(shape.visible).toHaveLength(160)
    expect(shape.start).toBe(9840)
    expect(shape.rects).toHaveLength(160)
  })
})

describe('涨跌方向', () => {
  it('收对开；一字板（开 = 收）按前一根收盘，没有前一根是平', () => {
    expect(candleDirection({ open: 10, close: 11 }, null)).toBe('up')
    expect(candleDirection({ open: 11, close: 10 }, 12)).toBe('down')
    expect(candleDirection({ open: 11, close: 11 }, 10)).toBe('up')
    expect(candleDirection({ open: 9, close: 9 }, 10)).toBe('down')
    expect(candleDirection({ open: 9, close: 9 }, null)).toBe('flat')
  })
  it('连续一字涨停都是涨色，一字跌停是跌色；量柱跟蜡烛同色', () => {
    const shape = shapeOf(limitBoardCandles())
    const tones = shape.rects.map((rect) => rect.tone)
    expect(tones.slice(16, 22)).toEqual(Array(6).fill('up'))
    expect(tones.slice(22, 24)).toEqual(['down', 'down'])
    expect(shape.volumes.map((bar) => bar.tone)).toEqual(tones)
  })
  it('停牌缺值（取不到的价）丢掉、不占位', () => {
    const candles = demoCandles({ count: 30 }).map((c, i) => (i === 10 ? { ...c, close: Number.NaN } : c))
    expect(shapeOf(candles).visible).toHaveLength(29)
    expect(candleChartShape({ candles: [], averages: [5], width: 480, height: 240, variant: 'default' })).toBeNull()
  })
})

describe('宽度变化与悬停', () => {
  it('宽度变了重排：同样 160 根，480 宽每格 3px，960 宽每格 6px', () => {
    const candles = demoCandles({ count: 160 })
    expect(shapeOf(candles, { width: 480 }).slot).toBe(3)
    expect(shapeOf(candles, { width: 960 }).slot).toBe(6)
  })
  it('指针落在第几根：按格，越界夹到头尾', () => {
    const shape = shapeOf(demoCandles({ count: 30 }))
    expect(candleAt(shape.offset + 1, shape)).toBe(0)
    expect(candleAt(479, shape)).toBe(29)
    expect(candleAt(-50, shape)).toBe(0)
  })
})

const LABELS = {
  chart: 'CHART',
  open: 'O',
  high: 'H',
  low: 'L',
  close: 'C',
  volume: 'V',
  average: (n: number) => `MA${n}`,
  empty: 'EMPTY',
}

describe('渲染', () => {
  it('包里不带文案：画出来的字只有调用方给的名字与数', () => {
    const html = renderToStaticMarkup(<CandleChart candles={demoCandles({ count: 60 })} labels={LABELS} />)
    const text = html.replace(/<[^>]+>/g, ' ').replace(/CHART|EMPTY|MA\d+|\b[OHLCV]\b/g, ' ')
    expect(text).toMatch(/^[\d\s.:/%+\-—,]*$/)
    expect(html.match(/data-slot="candle-legend-item"/g)).toHaveLength(3)
  })
  it('compact：只画蜡烛，不画均线、量柱、标注，不能聚焦', () => {
    const html = renderToStaticMarkup(
      <CandleChart variant="compact" height={24} candles={demoCandles({ count: 60 })} count={30} labels={LABELS} />,
    )
    expect(html).toContain('role="img"')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('candle-ma')
    expect(html).not.toContain('candle-volume')
    expect(html).not.toContain('candle-extreme')
    expect(html.match(/class="k-candle-bar"/g)).toHaveLength(30)
  })
})
