// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { MiniKCardGrid, MiniKline, type MiniKItem } from './mini-k-card-grid.tsx'
import {
  averagePoints,
  candleDomain,
  candleShapes,
  candleTone,
  changeText,
  gridColumns,
  lastChange,
  validCandles,
  type Candle,
} from './mini-k-model.ts'

// #110 第 2 批第 5 项：选股结果卡片网格。示例数据，蜡烛都是虚构的。
const UP: Candle[] = [
  { open: 10, high: 10.6, low: 9.9, close: 10.5 },
  { open: 10.5, high: 11.2, low: 10.4, close: 11 },
  { open: 11, high: 11.1, low: 10.2, close: 10.4 },
]

describe('小 K 线的纯函数', () => {
  it('滚动均线从满窗口那根开始，移除最旧收盘并沿用价格轴', () => {
    const candles = Array.from({ length: 21 }, (_, i) => ({ open: i, close: i, high: 20, low: 0 }))
    const geometry = candleShapes(candles, 210, 112)!
    for (const period of [5, 10, 20] as const) {
      const points = averagePoints(candles, geometry, 112, period).split(' ')
      expect(points).toHaveLength(22 - period)
      expect(Number(points[0]!.split(',')[0])).toBe(period * 10 - 5)
      expect(Number(points.at(-1)!.split(',')[1])).toBeCloseTo(6 + (period - 1) * 2.5)
    }
  })
  it('candleTone：收高于开涨、低于开跌、相等 flat', () => {
    expect(candleTone({ open: 1, close: 2 })).toBe('up')
    expect(candleTone({ open: 2, close: 1 })).toBe('down')
    expect(candleTone({ open: 2, close: 2 })).toBe('flat')
  })

  it('validCandles 丢掉取不到的数与最高价低于最低价的蜡烛', () => {
    const bad = [...UP, { open: NaN, high: 1, low: 0, close: 1 }, { open: 1, high: 0, low: 2, close: 1 }]
    expect(validCandles(bad)).toHaveLength(3)
    expect(validCandles(null)).toEqual([])
  })

  it('candleShapes：影线覆盖最高到最低，实体盖住开收；价高的蜡烛在上（y 小）', () => {
    const geometry = candleShapes(UP, 120, 56)!
    const [first, second] = geometry.shapes
    expect(first!.wickTop).toBeLessThan(first!.bodyTop)
    expect(first!.wickBottom).toBeGreaterThan(first!.bodyTop + first!.bodyHeight - 1e-9)
    expect(second!.bodyTop).toBeLessThan(first!.bodyTop)
    expect(second!.bodyX).toBeGreaterThan(first!.bodyX)
    expect(geometry.shapes.map((shape) => shape.tone)).toEqual(['up', 'up', 'down'])
    expect(candleDomain([])).toBeNull()
    expect(candleShapes([], 120, 56)).toBeNull()
  })

  it('平盘的蜡烛实体至少 1 高，看得见', () => {
    const shapes = candleShapes([{ open: 5, high: 5, low: 5, close: 5 }], 120, 56)!.shapes
    expect(shapes[0]!.bodyHeight).toBeGreaterThanOrEqual(1)
  })

  it('lastChange / changeText / gridColumns', () => {
    expect(lastChange(UP)).toBeCloseTo(((10.4 - 11) / 11) * 100)
    expect(lastChange(UP.slice(0, 1))).toBeNull()
    expect(changeText(3.214)).toBe('+3.21%')
    expect(changeText(-1.05)).toBe('-1.05%')
    expect(changeText(0)).toBe('0.00%')
    expect(changeText(null)).toBe('—')
    expect(gridColumns(undefined)).toBe(3)
    expect(gridColumns(1)).toBe(2)
    expect(gridColumns(9)).toBe(4)
  })
})

describe('MiniKline', () => {
  it('缺量、零量、无效蜡烛不占量区，过滤后按日期对齐命中日', () => {
    const candles = [
      { ...UP[0]!, volume: 0 },
      { ...UP[1]!, high: NaN, volume: 500, time: 'bad' },
      { ...UP[2]!, volume: null, time: 'hit' },
    ]
    const html = renderToStaticMarkup(<MiniKline candles={candles} volume movingAverages hitTime="hit" />)
    expect(html).toContain('data-slot="mini-k-hit" x="60"')
    expect(html).not.toContain('mini-k-volume')
    expect(html).not.toContain('polyline')
    expect(renderToStaticMarkup(<MiniKline candles={candles} hitTime="bad" />)).not.toContain('mini-k-hit')
  })

  it.each([5, 10, 20])('MA%d 有两个完整窗口才连线', (period) => {
    const candles = Array.from({ length: period + 1 }, () => UP[0]!)
    const line = `data-ma="${period}"`
    expect(renderToStaticMarkup(<MiniKline movingAverages candles={candles.slice(1)} />)).not.toContain(line)
    expect(renderToStaticMarkup(<MiniKline movingAverages candles={candles} />)).toContain(line)
  })
  it('frame 定宽高：viewBox 用自定尺寸，影线不随拉伸变粗，量柱按新高度画', () => {
    const candles = UP.map((c, i) => ({ ...c, volume: 100 * (i + 1) }))
    const html = renderToStaticMarkup(<MiniKline candles={candles} volume frame={{ width: 300, height: 120 }} />)
    expect(html).toContain('viewBox="0 0 300 120"')
    expect(html).toContain('preserveAspectRatio="none"')
    expect(html).toContain('vector-effect="non-scaling-stroke"')
    // 量区占四分之一高（120→30），最大量柱高 28，底边贴图底 120。
    expect(html).toContain('data-slot="mini-k-volume"')
    expect(html).toContain('y="92"')
  })

  it('frame 按位置标命中：hitIndex 不靠 time，整句读屏名盖过拼的名字，均线照画', () => {
    const candles = Array.from({ length: 25 }, (_, i) => ({ ...UP[i % 3]!, volume: 10 }))
    const html = renderToStaticMarkup(
      <MiniKline
        candles={candles}
        movingAverages
        frame={{ width: 300, height: 120, hitIndex: 24, label: '示例甲最近 25 根日 K，命中日 2026-12-30' }}
      />,
    )
    expect(html).toContain('data-slot="mini-k-hit" x="288"')
    expect(html).toContain('aria-label="示例甲最近 25 根日 K，命中日 2026-12-30"')
    expect(html).toContain('data-ma="20"')
  })

  it('frame 不足两根的空态可定：画自定义节点；不给 frame 一根照画、零根画默认字', () => {
    const one = renderToStaticMarkup(<MiniKline candles={UP.slice(0, 1)} frame={{ emptyText: '—' }} />)
    expect(one).toContain('mini-k-none')
    expect(one).toContain('>—<')
    const zero = renderToStaticMarkup(<MiniKline candles={[]} frame={{ emptyText: '—' }} />)
    expect(zero).toContain('>—<')
    const drawn = renderToStaticMarkup(<MiniKline candles={UP.slice(0, 1)} />)
    expect(drawn).toContain('mini-k-chart')
    expect(drawn).toContain('viewBox="0 0 120 56"')
  })
})

describe('MiniKCardGrid', () => {
  const ITEMS: MiniKItem[] = [
    { code: '000001', name: '示例甲', candles: UP },
    { code: '000002', name: '示例乙', candles: UP.slice(0, 2), change: 5.5, price: 12.3 },
    { code: '000003', name: '示例丙', candles: [] },
  ]

  it('一行几只由 columns 定（2 / 3 / 4），每张卡一个小 K 线；没有蜡烛的卡写「暂无 K 线」', () => {
    for (const columns of [2, 3, 4] as const) {
      const html = renderToStaticMarkup(<MiniKCardGrid items={ITEMS} columns={columns} />)
      expect(html).toContain(`data-columns="${columns}"`)
      expect(html).toContain(`--mink-cols:${columns}`)
    }
    const html = renderToStaticMarkup(<MiniKCardGrid items={ITEMS} />)
    expect(html.match(/data-slot="mini-k-chart"/g)).toHaveLength(2)
    expect(html).toContain('暂无 K 线')
    expect(html.match(/data-slot="mini-k-card"/g)).toHaveLength(3)
  })

  it('涨跌幅：给了就用，没给用最后两根收盘算，算不出写「—」；最新价取最后一根收盘', () => {
    const html = renderToStaticMarkup(<MiniKCardGrid items={ITEMS} />)
    expect(html).toContain('data-slot="mini-k-change">-5.45%<')
    expect(html).toContain('data-slot="mini-k-change">+5.50%<')
    expect(html).toContain('data-slot="mini-k-change">—<')
    expect(html).toContain('data-slot="mini-k-price">10.40<')
    expect(html).toContain('data-slot="mini-k-price">12.30<')
    expect(html).toContain('data-tone="down"')
  })

  it('给了 onSelect 卡片是按钮；不给是普通块；没有票写空态', () => {
    expect(renderToStaticMarkup(<MiniKCardGrid items={ITEMS} onSelect={() => {}} />)).toContain('<button')
    expect(renderToStaticMarkup(<MiniKCardGrid items={ITEMS} />)).not.toContain('<button')
    expect(renderToStaticMarkup(<MiniKCardGrid items={[]} />)).toContain('暂无选股结果')
  })
})
