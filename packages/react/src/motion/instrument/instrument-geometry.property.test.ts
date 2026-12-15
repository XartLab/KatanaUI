// SPDX-License-Identifier: MIT
// 显示器图形件的几何性质（#488）：刻度等距、十字场交错与对称、蜂窝密铺、扇区等分、同步条与闪烁节拍、迹线与畸变场有界。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  blinkOn,
  counterAt,
  crossField,
  crossLabel,
  DOUBLE_ARM_X,
  DOUBLE_ARM_Y,
  distortionField,
  eightDigits,
  formatOffset,
  hexGrid,
  hexPoints,
  pitsAt,
  ringRadii,
  sectors,
  SYNC_BAR,
  syncBars,
  syncVisible,
  tickMarks,
  TRACE_REACH,
  traceOffset,
} from './instrument-geometry.ts'
import { SEGMENT_PRESETS } from '../../lib/segment-glyphs.ts'

const params = { numRuns: Number(process.env.FC_RUNS ?? 200) }
const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps

describe('tickMarks', () => {
  const opts = fc.record({
    from: fc.integer({ min: -500, max: 500 }),
    span: fc.integer({ min: 1, max: 400 }),
    step: fc.constantFrom(0.5, 1, 2, 5, 10),
    majorEvery: fc.integer({ min: 1, max: 10 }),
    labelEvery: fc.integer({ min: 0, max: 10 }),
  })
  it('等距、从 0 起、不超过 1，数目 = ⌊跨度 / 步长⌋ + 1', () =>
    fc.assert(
      fc.property(opts, ({ from, span, step, majorEvery, labelEvery }) => {
        const ticks = tickMarks({ from, to: from + span, step, majorEvery, labelEvery })
        expect(ticks.length).toBe(Math.floor(span / step + 1e-9) + 1)
        expect(ticks[0]!.at).toBe(0)
        expect(ticks.at(-1)!.at).toBeLessThanOrEqual(1 + 1e-9)
        const gaps = ticks.slice(1).map((tick, i) => tick.at - ticks[i]!.at)
        for (const gap of gaps) expect(close(gap, step / span)).toBe(true)
      }),
      params,
    ))
  it('大刻度与数字落在约定的格上，数字写出的就是刻度值', () =>
    fc.assert(
      fc.property(opts, ({ from, span, step, majorEvery, labelEvery }) => {
        tickMarks({ from, to: from + span, step, majorEvery, labelEvery }).forEach((tick) => {
          const k = Math.round(tick.value / step)
          expect(tick.kind === 'major').toBe(k % majorEvery === 0)
          expect(tick.label !== undefined).toBe(labelEvery > 0 && k % labelEvery === 0)
          if (tick.label) expect(Number(tick.label.replace('±', ''))).toBe(tick.value)
        })
      }),
      params,
    ))
  it('from 不在倍数上，数字照样落在整十上（原片 s/001 的底尺）', () => {
    const labels = tickMarks({ from: 5, to: 105, step: 1, majorEvery: 2, labelEvery: 10 }).flatMap((t) => t.label ?? [])
    expect(labels).toEqual(['+10', '+20', '+30', '+40', '+50', '+60', '+70', '+80', '+90', '+100'])
  })
  it('坏输入不画', () => {
    expect(tickMarks({ from: 0, to: 10, step: 0, majorEvery: 5, labelEvery: 5 })).toEqual([])
    expect(tickMarks({ from: 10, to: 0, step: 1, majorEvery: 5, labelEvery: 5 })).toEqual([])
  })
  it('写法：+10、-10、±0、两位补零', () => {
    expect([formatOffset(10), formatOffset(-10), formatOffset(0), formatOffset(-1, 2), formatOffset(0, 2)]).toEqual([
      '+10',
      '-10',
      '±0',
      '-01',
      '±00',
    ])
    expect(crossLabel(1, -2)).toBe('β-02')
  })
})

describe('crossField', () => {
  const size = fc.record({
    width: fc.integer({ min: 120, max: 2400 }),
    height: fc.integer({ min: 80, max: 1600 }),
    rows: fc.integer({ min: 1, max: 9 }),
    cols: fc.integer({ min: 1, max: 12 }),
    stagger: fc.double({ min: 0, max: 0.99, noNaN: true }),
  })
  it('双线：每行等距、奇数行横移 stagger 个列距、行关于场中线对称、臂长按列距与行距', () =>
    fc.assert(
      fc.property(size, ({ width, height, rows, cols, stagger }) => {
        const f = crossField({ width, height, rows, cols, stagger, variant: 'double' })
        expect(close(f.armX, DOUBLE_ARM_X * f.colPitch)).toBe(true)
        expect(close(f.armY, DOUBLE_ARM_Y * f.rowPitch)).toBe(true)
        const ys = [...new Set(f.crosses.map((c) => c.y))].toSorted((a, b) => a - b)
        expect(ys.length).toBe(rows)
        expect(close(ys[0]! + ys.at(-1)!, height, 1e-6)).toBe(true)
        for (let r = 0; r < rows; r += 1) {
          const xs = f.crosses.filter((c) => c.row === r).map((c) => c.x)
          xs.slice(1).forEach((x, i) => expect(close(x - xs[i]!, f.colPitch)).toBe(true))
          const phase = (((xs[0]! / f.colPitch - 0.5) % 1) + 1) % 1
          const want = r % 2 === 1 ? stagger : 0
          expect(Math.min(Math.abs(phase - want), 1 - Math.abs(phase - want))).toBeLessThan(1e-6)
          for (const x of xs) expect(x + f.armX > 0 && x - f.armX < width).toBe(true)
        }
      }),
      params,
    ))
  it('双线：没有交错的行里，列号 0 在场中线上（cols 奇数时）', () =>
    fc.assert(
      fc.property(size, ({ width, height, rows, cols }) => {
        const odd = cols * 2 + 1
        const f = crossField({ width, height, rows, cols: odd, stagger: 0.5, variant: 'double' })
        const centre = f.crosses.find((c) => c.row === 0 && c.column === 0)!
        expect(close(centre.x, width / 2)).toBe(true)
      }),
      params,
    ))
  it('网格：铺满、隔列一条高线、高线上的十字是高线记号', () =>
    fc.assert(
      fc.property(size, ({ width, height, rows, cols }) => {
        const f = crossField({ width, height, rows, cols, stagger: 0, variant: 'grid' })
        expect(f.tallColumns.length).toBe(Math.floor(cols / 2))
        for (const c of f.crosses) if (c.tall) expect(f.tallColumns.some((x) => close(x, c.x))).toBe(true)
        expect(f.crosses.filter((c) => c.x > 0 && c.x < width).length).toBe(rows * cols)
      }),
      params,
    ))
})

describe('hexGrid', () => {
  it('邻格中心距 = √3·R（同行）且铺满整块', () =>
    fc.assert(
      fc.property(
        fc.integer({ min: 40, max: 900 }),
        fc.integer({ min: 40, max: 600 }),
        fc.integer({ min: 4, max: 40 }),
        (w, h, R) => {
          const cells = hexGrid(w, h, R)
          const byKey = new Map(cells.map((c) => [`${c.row}:${c.col}`, c]))
          for (const c of cells) {
            const right = byKey.get(`${c.row}:${c.col + 1}`)
            if (right) expect(close(Math.hypot(right.x - c.x, right.y - c.y), Math.sqrt(3) * R)).toBe(true)
            const below = byKey.get(`${c.row + 1}:${c.col}`)
            if (below) expect(close(Math.hypot(below.x - c.x, below.y - c.y), Math.sqrt(3) * R)).toBe(true)
          }
          expect(Math.max(...cells.map((c) => c.x)) + R).toBeGreaterThanOrEqual(w)
          expect(Math.max(...cells.map((c) => c.y)) + R).toBeGreaterThanOrEqual(h)
        },
      ),
      params,
    ))
  it('六个顶点都在半径上、相邻顶点距 = 半径', () =>
    fc.assert(
      fc.property(fc.double({ min: 1, max: 50, noNaN: true }), (r) => {
        const pts = hexPoints(0, 0, r)
        pts.forEach(([x, y], i) => {
          expect(close(Math.hypot(x, y), r)).toBe(true)
          const [nx, ny] = pts[(i + 1) % 6]!
          expect(close(Math.hypot(nx - x, ny - y), r)).toBe(true)
        })
      }),
      params,
    ))
})

describe('sectors 与 ringRadii', () => {
  it('n 块等分 360°、梯形关于自己的轴对称、外端比内端宽', () =>
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 12 }),
        fc.double({ min: 20, max: 400, noNaN: true }),
        fc.double({ min: -360, max: 360, noNaN: true }),
        (n, R, start) => {
          const list = sectors(n, R, start)
          list.forEach((s, i) => {
            expect(close(s.angle, start + (360 / n) * i)).toBe(true)
            const [p0, p1, p2, p3] = s.points
            const width = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1])
            expect(width(p1!, p2!)).toBeGreaterThan(width(p0!, p3!))
            const a = (s.angle * Math.PI) / 180
            const across = ([x, y]: [number, number]) => -x * Math.sin(a) + y * Math.cos(a)
            expect(close(across(p0!), -across(p3!), 1e-6)).toBe(true)
            expect(close(across(p1!), -across(p2!), 1e-6)).toBe(true)
          })
        },
      ),
      params,
    ))
  it('环等距、两端对齐', () =>
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 30 }),
        fc.double({ min: 0, max: 100, noNaN: true }),
        fc.double({ min: 101, max: 500, noNaN: true }),
        (n, a, b) => {
          const r = ringRadii(n, a, b)
          expect(r[0]).toBe(a)
          expect(close(r.at(-1)!, b)).toBe(true)
          r.slice(1).forEach((x, i) => expect(close(x - r[i]!, (b - a) / (n - 1))).toBe(true))
        },
      ),
      params,
    ))
})

describe('同步条与节拍', () => {
  it('斜条是平行四边形、同列条距固定、亮起数不超过总数且单调到满', () =>
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 20 }), { minLength: 1, maxLength: 6 }), (columns) => {
        const bars = syncBars(columns, 800)
        expect(bars.length).toBe(columns.reduce((a, b) => a + b, 0))
        for (const bar of bars) {
          const [a, b, c, d] = bar.points
          expect(close(b![0] - a![0], c![0] - d![0])).toBe(true)
          expect(close(b![1] - a![1], c![1] - d![1])).toBe(true)
          expect(close(d![1] - a![1], SYNC_BAR.thickness)).toBe(true)
        }
        const total = bars.length
        let previous = 0
        for (let f = 0; f * 2 < total; f += 1) {
          const lit = syncVisible(f, total)
          expect(lit).toBeGreaterThanOrEqual(previous)
          expect(lit).toBeLessThanOrEqual(total)
          previous = lit
        }
      }),
      params,
    ))
  it('闪烁：30 帧一轮，前 18 帧亮灭交替（9 亮 9 灭），后 12 帧常亮', () => {
    const cycle = Array.from({ length: 30 }, (_, f) => blinkOn(f))
    expect(cycle.slice(0, 18).filter(Boolean).length).toBe(9)
    expect(cycle.slice(18).every(Boolean)).toBe(true)
    fc.assert(
      fc.property(fc.integer({ min: -1e6, max: 1e6 }), (f) => {
        expect(blinkOn(f)).toBe(blinkOn(f + 30))
      }),
      params,
    )
  })
})

describe('迹线、畸变场、计数', () => {
  it('迹线偏移不越过 TRACE_REACH 列宽', () =>
    fc.assert(
      fc.property(
        fc.constantFrom('jitter', 'burst', 'wave'),
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.integer({ min: 0, max: 1000 }),
        (kind, u, seed) => {
          expect(Math.abs(traceOffset(kind, u, seed))).toBeLessThanOrEqual(TRACE_REACH)
        },
      ),
      params,
    ))
  it('没有坑时场就是 x：等值线是直竖线；离坑很远处场趋于 x', () =>
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.integer({ min: 0, max: 99 }),
        (x, y, seed) => {
          expect(distortionField([])(x, y)).toBe(x)
          const pits = pitsAt(3, seed, 0)
          expect(close(distortionField(pits)(x + 40, y), x + 40, 1e-9)).toBe(true)
        },
      ),
      params,
    ))
  it('坑深 < 1：场沿 x 严格递增，等值线不打圈', () =>
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 99 }),
        fc.integer({ min: 0, max: 720 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (seed, frame, y) => {
          const field = distortionField(pitsAt(5, seed, frame))
          let previous = -Infinity
          for (let x = 0; x <= 1; x += 0.005) {
            const h = field(x, y)
            expect(h).toBeGreaterThan(previous)
            previous = h
          }
        },
      ),
      { numRuns: 150 },
    ))
  it('坑沿闭合的路径走：360 帧回到原处', () =>
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 99 }), fc.integer({ min: 0, max: 2000 }), (seed, frame) => {
        const a = pitsAt(2, seed, frame)
        const b = pitsAt(2, seed, frame + 360)
        a.forEach((p, i) => expect(close(p.x, b[i]!.x, 1e-9) && close(p.y, b[i]!.y, 1e-9)).toBe(true))
      }),
      params,
    ))
  it('计数总是八位', () =>
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 99 }),
        fc.integer({ min: 0, max: 3 }),
        fc.integer({ min: 0, max: 5000 }),
        (seed, i, frame) => {
          expect(eightDigits(counterAt(seed, i, frame))).toMatch(/^\d{8}$/)
        },
      ),
      params,
    ))
})

describe('SegmentCounter 预设（#488 spec）', () => {
  it('lcd 与 emissive 照模板库量出的数', () => {
    expect(SEGMENT_PRESETS.lcd).toMatchObject({ width: 0.55, stem: 0.138, bar: 0.102, space: 0.087 })
    expect(SEGMENT_PRESETS.emissive).toMatchObject({ width: 0.82, space: 0.37 })
    expect(Math.atan(SEGMENT_PRESETS.lcd.slant) * (180 / Math.PI)).toBeCloseTo(0.75, 6)
  })
})
