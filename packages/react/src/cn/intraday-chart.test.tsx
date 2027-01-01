// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import {
  demoMinutes,
  limitBoardMinutes,
  limitDownMinutes,
  tenThousandTicks,
} from '../../gallery/usage/preview-chart-demo-data.ts'
import { IntradayChart } from './intraday-chart.tsx'
import {
  TICK_GAP_PX,
  autoAxis,
  chartTicks,
  hasAuction,
  intradayShape,
  m4,
  priceDecimals,
  readoutRow,
  readoutSide,
  sideArea,
  symmetricAxis,
  writePrice,
  type IntradayMinute,
} from './intraday-chart-model.ts'

// #536 个股分时：几何的纯函数与服务端渲染。演示数据是闭式公式编的，不是行情。
const BASE = 12.34
const LIMITS = { up: 13.57, down: 11.11 }
const DAY = demoMinutes({ base: BASE, seed: 2 })
const shapeOf = (minutes: readonly IntradayMinute[], extra: Partial<Parameters<typeof intradayShape>[0]> = {}) =>
  intradayShape({ minutes, base: BASE, width: 480, height: 240, variant: 'default', ...extra })!

/** path 里的全部点（M / L 后面的 x y）。 */
const pointsOf = (d: string) =>
  [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const)

describe('均价线', () => {
  it('一分钟一个点：240 分钟有均价就是 240 个点，缺均价的分钟不出点、线在那里断开', () => {
    expect(DAY).toHaveLength(240)
    const shape = shapeOf(DAY)
    expect(shape.averagePoints).toBe(240)
    expect(pointsOf(shape.average)).toHaveLength(240)
    const holes = DAY.map((minute, i) => (i >= 100 && i < 110 ? { ...minute, avg: null } : minute))
    const broken = shapeOf(holes)
    expect(broken.averagePoints).toBe(230)
    expect(broken.average.match(/M/g)).toHaveLength(2)
  })
  it('不给均价就不画', () => {
    const shape = shapeOf(DAY.map(({ avg: _avg, ...rest }) => rest))
    expect(shape.average).toBe('')
    expect(shape.averagePoints).toBe(0)
  })
})

describe('纵轴与上下沿', () => {
  it('以昨收为轴心对称；给了涨跌停价时半幅至少到涨跌停；全平时给 ±1%', () => {
    const axis = symmetricAxis(10, [10.3, 9.9], null)
    expect(axis.high - 10).toBeCloseTo(10 - axis.low)
    expect(axis.high).toBeCloseTo(10.3)
    expect(symmetricAxis(10, [10.3], { up: 11, down: 9 })).toMatchObject({ high: 11, low: 9, limited: true })
    // 数据跑出涨跌停带（新股、数据异常）：跟着数据放大，不裁线。
    expect(symmetricAxis(10, [12], { up: 11, down: 9 }).high).toBe(12)
    expect(symmetricAxis(10, [10, 10], null)).toMatchObject({ low: 9.9, high: 10.1 })
    expect(symmetricAxis(0, [0], null)).toMatchObject({ low: -1, high: 1 })
  })
  it('limits="auto" 时按数据与昨收自适应，单边走势占满纵轴；传涨跌停对象仍按涨跌停对称', () => {
    expect(autoAxis(10, [9.5, 9.8])).toEqual({ low: 9.5, high: 10, limited: false })
    expect(autoAxis(10, [10, 10])).toEqual({ low: 9.9, high: 10.1, limited: false })
    const below = [
      { time: '09:30', close: 12.1 },
      { time: '09:31', close: 12.0 },
    ]
    const auto = shapeOf(below, { limits: 'auto' })
    expect(auto.axis).toEqual({ low: 12.0, high: BASE, limited: false })
    expect(auto.limits).toBeNull()
    const limited = shapeOf(below, { limits: LIMITS })
    expect(limited.axis.limited).toBe(true)
    expect(limited.axis.high).toBeCloseTo(LIMITS.up)
    expect(limited.axis.low).toBeCloseTo(LIMITS.down)
  })

  // 上下沿各留 14px 的带写字：价格线、均价线的每个点都落在带外，字不被线压。涨停一字板与跌停封板是贴边最狠的两种。
  for (const [name, minutes, limits] of [
    ['正常', DAY, null],
    ['涨跌停对称', DAY, LIMITS],
    ['涨停一字板', limitBoardMinutes(BASE, LIMITS.up), LIMITS],
    ['跌停封板', limitDownMinutes(BASE, LIMITS.down), LIMITS],
  ] as const) {
    it(`${name}：线不进上下沿的带`, () => {
      const shape = shapeOf(minutes, { limits })
      const { band, priceH } = shape.frame
      expect(band).toBe(14)
      const ys = [...pointsOf(shape.line), ...pointsOf(shape.average)].map(([, y]) => y)
      expect(ys.length).toBeGreaterThan(0)
      for (const y of ys) {
        expect(y).toBeGreaterThanOrEqual(band - 1e-6)
        expect(y).toBeLessThanOrEqual(priceH - band + 1e-6)
      }
    })
  }

  it('上下沿的字写的是轴的上下沿：涨停一字板时上沿就是涨停价', () => {
    const html = renderToStaticMarkup(
      <IntradayChart minutes={limitBoardMinutes(BASE, LIMITS.up)} base={BASE} limits={LIMITS} labels={LABELS} />,
    )
    expect(html).toMatch(/data-edge="top"[^>]*><b>13\.57<\/b><span>\+9\.97%<\/span>/)
    expect(html).toMatch(/data-edge="bottom"[^>]*><b>11\.11<\/b><span>-9\.97%<\/span>/)
  })
})

describe('面积按基准分两边', () => {
  it('上涨的面积全在基准以上、下跌的全在以下，穿过基准处补交点', () => {
    const run = [
      [0, 50],
      [10, 30],
      [20, 70],
      [30, 40],
    ] as const
    const up = pointsOf(sideArea(run, 50, 'up').replace(/Z$/, ''))
    const down = pointsOf(sideArea(run, 50, 'down').replace(/Z$/, ''))
    for (const [, y] of up) expect(y).toBeLessThanOrEqual(50)
    for (const [, y] of down) expect(y).toBeGreaterThanOrEqual(50)
    // 10→20 那段从 30 穿到 70，在 x = 15 处过基准。
    expect(up.some(([x, y]) => x === 15 && y === 50)).toBe(true)
    expect(
      sideArea(
        [
          [0, 60],
          [10, 70],
        ],
        50,
        'up',
      ),
    ).toBe('')
  })
})

describe('读数框换边', () => {
  it('光标在右半边放左边，在左半边放右边', () => {
    expect(readoutSide(400, 480)).toBe('left')
    expect(readoutSide(100, 480)).toBe('right')
    expect(readoutSide(240, 480)).toBe('right')
  })
  it('框那一边的上沿压着线时放到下沿：涨了一天的票光标在左半边，右上角的线与末点不被盖住', () => {
    const shape = shapeOf(demoMinutes({ base: BASE, seed: 2, drift: 0.03, swing: 0.002 }))
    const marks = shape.points.map((point) => {
      const y =
        shape.frame.band +
        ((shape.axis.high - point.close) / (shape.axis.high - shape.axis.low)) * (shape.frame.priceH - 28)
      return { x: point.x * 480, top: y, bottom: y }
    })
    expect(readoutRow(marks, 'right', shape.frame)).toBe('bottom')
    // 线贴着下沿时放上面；两边都不压时放上面。
    const low = marks.map((mark) => ({ ...mark, top: shape.frame.priceH - 20, bottom: shape.frame.priceH - 20 }))
    expect(readoutRow(low, 'right', shape.frame)).toBe('top')
    expect(readoutRow([], 'left', shape.frame)).toBe('top')
  })
})

describe('宽度变化重画', () => {
  it('同样的分钟，宽 480 与 240 出两套坐标：末点与刻度都跟着宽度走，不靠 viewBox 拉伸', () => {
    const wide = shapeOf(DAY, { width: 480 })
    const narrow = shapeOf(DAY, { width: 240 })
    expect(wide.frame.width).toBe(480)
    expect(narrow.frame.width).toBe(240)
    expect(wide.last!.x).toBeCloseTo(480, 0)
    expect(narrow.last!.x).toBeCloseTo(240, 0)
    expect(Math.max(...pointsOf(narrow.line).map(([x]) => x))).toBeLessThanOrEqual(240)
    expect(narrow.line).not.toBe(wide.line)
    expect(narrow.ticks.map((t) => t.text)).toEqual(['09:30', '11:30/13:00', '15:00'])
  })
})

describe('横轴刻度', () => {
  it('相邻刻度至少隔 TICK_GAP_PX；带竞价段时 09:15 与 09:30 只留 09:15；尾巴总在', () => {
    for (const width of [200, 240, 320, 480, 720])
      for (const auction of [false, true]) {
        const ticks = chartTicks(width, auction)
        expect(ticks.at(-1)!.text).toBe('15:00')
        for (let i = 1; i < ticks.length; i++)
          expect((ticks[i]!.x - ticks[i - 1]!.x) * width).toBeGreaterThanOrEqual(TICK_GAP_PX)
      }
    expect(chartTicks(520, true)[0]!.text).toBe('09:15')
    expect(chartTicks(520, true).map((t) => t.text)).not.toContain('09:30')
  })
})

describe('竞价段与缺值', () => {
  const live = demoMinutes({ base: BASE, auction: true, until: '10:47' })
  it('09:30 前有价才有竞价段；竞价段与连续竞价的线断开', () => {
    expect(hasAuction(live)).toBe(true)
    expect(hasAuction(DAY)).toBe(false)
  })
  it('只有 09:15–09:25 的有价点才打开竞价段：08:00 这种轴外的点、09:26–09:29 的点、价为 null 的竞价点都不算，09:30 之后的点位置不变', () => {
    for (const time of ['08:00', '09:14', '09:26', '09:29']) {
      const minutes = [{ time, close: BASE }, ...DAY]
      expect(hasAuction(minutes), time).toBe(false)
      const shape = shapeOf(minutes)
      expect(shape.auctionTo, time).toBeNull()
      expect(shape.points[0]!.x, time).toBe(shapeOf(DAY).points[0]!.x)
    }
    expect(hasAuction([{ time: '09:20', close: null }, ...DAY])).toBe(false)
    expect(hasAuction([{ time: '09:15', close: BASE }, ...DAY])).toBe(true)
    expect(hasAuction([{ time: '09:25', close: BASE }, ...DAY])).toBe(true)
    const shape = shapeOf(live)
    expect(shape.auctionTo).toBeGreaterThan(0)
    expect(shape.line.match(/M/g)).toHaveLength(2)
    // 盘中：线只画到最后一分钟，右边留空。
    expect(shape.last!.x).toBeLessThan(480 / 2)
  })
  it('停牌的分钟（close 为 null）断开线与面积；整天停牌、空数组返回 null（画空态）', () => {
    const halted = DAY.map((minute, i) => (i >= 50 && i < 80 ? { ...minute, close: null } : minute))
    expect(shapeOf(halted).line.match(/M/g)).toHaveLength(2)
    expect(shapeOf(DAY.map((minute) => ({ ...minute, close: null })))).toBeNull()
    expect(shapeOf([])).toBeNull()
  })
})

describe('一万个点', () => {
  it('价格线按像素列 M4 降采样，量柱按列合并：点数与柱数都不超过宽度的倍数', () => {
    const ticks = tenThousandTicks(BASE)
    expect(ticks).toHaveLength(10_000)
    const shape = shapeOf(ticks)
    expect(pointsOf(shape.line).length).toBeLessThanOrEqual(480 * 4)
    expect(shape.volumes.length).toBeLessThanOrEqual(480)
    expect(shape.points).toHaveLength(10_000)
  })
  it('M4 留每列的首、最低、最高、末', () => {
    const points = Array.from({ length: 100 }, (_, i) => ({ x: i / 100, v: i % 10 === 3 ? 9 : i % 10 === 7 ? -9 : 0 }))
    const kept = m4(points, (p) => p.v, 10)
    expect(kept).toHaveLength(40)
    expect(kept.filter((p) => p.v === 9)).toHaveLength(10)
    expect(kept.filter((p) => p.v === -9)).toHaveLength(10)
  })
})

describe('价的默认写法', () => {
  it('位数取数据里最多的小数位，浮点尾巴不算；舍入成 0 不写负号', () => {
    expect(priceDecimals([12.34, 12.3])).toBe(2)
    expect(priceDecimals([0.00001234])).toBe(8)
    expect(priceDecimals([8.08 + 0.08])).toBe(2)
    expect(priceDecimals([-2.5, Number.NaN])).toBe(1)
    expect(writePrice(-1e-17, 2)).toBe('0.00')
    expect(writePrice(9.5, 2)).toBe('9.50')
  })
})

const LABELS = { chart: 'CHART', price: 'PRICE', average: 'AVG', volume: 'VOL', empty: 'EMPTY' }

describe('渲染', () => {
  it('包里不带文案：画出来的字只有调用方给的名字、数与时刻', () => {
    const html = renderToStaticMarkup(<IntradayChart minutes={DAY} base={BASE} limits={LIMITS} labels={LABELS} />)
    const text = html
      .replace(/<[^>]+>/g, ' ')
      .replaceAll('&amp;', '&')
      .replace(/CHART|PRICE|AVG|VOL|EMPTY/g, ' ')
    expect(text).toMatch(/^[\d\s.:/%+\-—,]*$/)
    expect(html).toContain('aria-label="CHART"')
  })
  it('compact：不写刻度与上下沿、不能聚焦；昨收线、涨跌停线、竞价段照画', () => {
    const live = demoMinutes({ base: BASE, auction: true, until: '10:47' })
    const html = renderToStaticMarkup(
      <IntradayChart variant="compact" height={24} minutes={live} base={BASE} limits={LIMITS} labels={LABELS} />,
    )
    expect(html).toContain('role="img"')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('data-slot="intraday-ticks"')
    expect(html).not.toContain('k-intra-edge')
    expect(html).not.toContain('data-slot="intraday-volume"')
    expect(html).toContain('data-slot="intraday-base"')
    expect(html.match(/k-intra-limit/g)).toHaveLength(2)
    expect(html).toContain('data-slot="intraday-auction"')
    expect(html).toContain('height:24px')
  })
  it('default 能聚焦，键盘走读数；空数据写 labels.empty', () => {
    expect(renderToStaticMarkup(<IntradayChart minutes={DAY} base={BASE} labels={LABELS} />)).toContain('tabindex="0"')
    const empty = renderToStaticMarkup(<IntradayChart minutes={[]} base={BASE} labels={LABELS} />)
    expect(empty).toContain('data-empty')
    expect(empty).toContain('EMPTY')
  })
  it('base 为 null 时仍按数据范围画价格线：不画昨收基准线、涨跌停线与面积，末点平色，可挂 SVG title', () => {
    const shape = shapeOf(DAY, { base: null, limits: LIMITS })
    expect(shape.baseY).toBeNull()
    expect(shape.limits).toBeNull()
    expect(shape.area).toEqual({ up: '', down: '' })
    expect(shape.last?.tone).toBe('flat')
    expect(shape.line).not.toBe('')
    const flat = shapeOf([{ time: '09:30', close: 10 }], { base: null })
    expect(flat.axis).toEqual({ low: 9.9, high: 10.1, limited: false })
    const html = renderToStaticMarkup(
      <IntradayChart
        variant="compact"
        height={24}
        minutes={DAY}
        base={null}
        limits={LIMITS}
        labels={{ ...LABELS, tooltip: 'TOOLTIP' }}
      />,
    )
    expect(html).toContain('data-slot="intraday-line"')
    expect(html).toContain('data-tone="flat"')
    expect(html).not.toContain('data-slot="intraday-base"')
    expect(html).not.toContain('k-intra-limit')
    expect(html).toContain('<title>TOOLTIP</title>')
  })
})
