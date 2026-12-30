// SPDX-License-Identifier: MIT
/**
 * Pure geometry of CandleChart: the visible window of daily candles on whole pixels, moving averages over the full history,
 * volume bars, the window's high / low marks and the hover slot.
 * 日 K 图（CandleChart，#536）的纯函数。搬自 KATANAview #2986 的 PreviewCandles 与 #2981 的自选日 K 小图（minichart-shape.ts 的 candleShape）：
 * - 纵轴映射与实体最矮 1px 复用 mini-k-model 的 candleShapes（给了 domain，把均线一起包进来）；横向按整像素排（#2981 评审：小数宽的蜡烛在窄格里像散点短横），
 *   左沿取整、实体取奇数宽、影线落在实体正中那一列。
 * - 一字板（开 = 收）按前一根收盘定涨跌（TSP 的 isCandleBullish 同一规则），没有前一根是平。
 * - 根数多于放得下的（一万根）只画最后能放下的那些（默认每根至少 3px），均线按全部历史算，窗口最左边那根的 MA20 也是真的。
 */
import type { Tone } from '../lib/tone.ts'
import { candleShapes, validCandles, type Candle } from './mini-k-model.ts'

/** One daily candle. 一根日 K。 */
export type CandleBar = {
  /** Date or time of the candle, written by format.date in the readout. */
  time: string | number
  /** Opening price. */
  open: number
  /** Highest price. */
  high: number
  /** Lowest price. */
  low: number
  /** Closing price. */
  close: number
  /** Volume; null or omitted draws no bar. */
  volume?: number | null
}

export type CandleVariant = 'default' | 'compact'

/** 版面（像素）：均线读数一行、上下写区间最高最低价的带、量柱区占比、每根最窄与最宽。 */
export const CANDLE_LAYOUT = {
  default: { legend: 16, band: 14, gap: 6, volume: 0.22, minSlot: 3, maxSlot: 16 },
  compact: { legend: 0, band: 2, gap: 0, volume: 0, minSlot: 2, maxSlot: 8 },
} as const

/** A 股软件日 K 默认的三条均线（通达信、同花顺默认都带 5、10、20 日）。 */
export const DEFAULT_AVERAGES = [5, 10, 20] as const

/** n 日均线：第 i 根是它与前 n − 1 根收盘的平均；不够 n 根是 null（不拿短窗口凑）。 */
export function movingAverage(closes: readonly number[], n: number): (number | null)[] {
  const period = Math.max(1, Math.floor(n))
  let sum = 0
  return closes.map((close, index) => {
    sum += close
    if (index >= period) sum -= closes[index - period]!
    return index >= period - 1 ? sum / period : null
  })
}

/** 方向：收高于开涨、低于开跌；开收相等（一字板、十字星）按前一根收盘定，没有前一根是平。 */
export function candleDirection(candle: Pick<CandleBar, 'open' | 'close'>, previousClose: number | null): Tone {
  if (candle.close > candle.open) return 'up'
  if (candle.close < candle.open) return 'down'
  if (previousClose === null || !Number.isFinite(previousClose)) return 'flat'
  return candle.close > previousClose ? 'up' : candle.close < previousClose ? 'down' : 'flat'
}

/** 一根的整像素几何。 */
export type CandleRect = {
  tone: Tone
  /** 这一格的中心（悬停竖线、均线的点）。 */
  center: number
  wickX: number
  wickTop: number
  wickBottom: number
  bodyX: number
  bodyWidth: number
  bodyTop: number
  bodyHeight: number
}

/** 区间最高或最低价的标注：贴着那一根的影线端，字往远离中线的一侧写（左半边往右写、右半边往左写），竖直方向在影线端之外。 */
export type ExtremeMark = { index: number; price: number; x: number; y: number; align: 'start' | 'end' }

export type CandleFrame = {
  width: number
  legendH: number
  /** svg 高。 */
  plot: number
  priceH: number
  band: number
  volumeH: number
  volumeTop: number
}

/** legend 为假（不画均线）时不留均线读数那一行。 */
export function candleFrame(width: number, height: number, variant: CandleVariant, legend = true): CandleFrame {
  const layout = CANDLE_LAYOUT[variant]
  const legendH = legend ? layout.legend : 0
  const plot = Math.max(0, height - legendH)
  const volumeH = layout.volume > 0 ? Math.round(plot * layout.volume) : 0
  const priceH = Math.max(layout.band * 2 + 1, plot - volumeH - (volumeH > 0 ? layout.gap : 0))
  return { width, legendH, plot, priceH, band: layout.band, volumeH, volumeTop: plot - volumeH }
}

/** 实体宽：一格的七成取整、取奇数（影线落在正中一列），至少 1，至少给相邻两根留 1px。 */
export function bodyWidthOf(slot: number): number {
  if (slot < 2) return 1
  let width = Math.max(1, Math.floor(slot * 0.7))
  width = Math.min(width, Math.floor(slot) - 1)
  if (width > 2 && width % 2 === 0) width -= 1
  return Math.max(1, width)
}

export type CandleShape = {
  frame: CandleFrame
  /** 画出来的这些根在全部有效蜡烛里从第几根起。 */
  start: number
  visible: CandleBar[]
  /** 每根的前一根收盘（窗口第一根也有，取窗口外的那根）。 */
  previous: (number | null)[]
  slot: number
  offset: number
  domain: [number, number]
  rects: CandleRect[]
  averages: { period: number; points: string; count: number; values: (number | null)[] }[]
  volumes: { x: number; y: number; width: number; height: number; tone: Tone }[]
  extremes: { high: ExtremeMark; low: ExtremeMark } | null
}

/**
 * 日 K 排进 width × height（像素，height 含均线读数行）。蜡烛先丢掉取不到的（validCandles），停牌没有那一根就不占位。
 * count 给了最多画这么多根；放不下时只画最后能放下的。不够铺满时每格最宽 maxSlot，靠右排（最新的在右边）。没有蜡烛返回 null。
 */
export function candleChartShape(input: {
  candles: readonly CandleBar[]
  averages: readonly number[]
  count?: number
  width: number
  height: number
  variant: CandleVariant
}): CandleShape | null {
  const { averages, width, height, variant } = input
  const layout = CANDLE_LAYOUT[variant]
  const ok = new Set<unknown>(validCandles(input.candles as unknown as Candle[]))
  const all = input.candles.filter((candle) => ok.has(candle))
  if (all.length === 0 || !(width > 0)) return null
  const fit = Math.max(1, Math.floor(width / layout.minSlot))
  const limit = input.count !== undefined && input.count > 0 ? Math.floor(input.count) : Infinity
  const n = Math.min(all.length, limit, fit)
  const start = all.length - n
  const visible = all.slice(start)
  const previous = visible.map((_, i) => (start + i > 0 ? all[start + i - 1]!.close : null))
  const closes = all.map((candle) => candle.close)
  const lines = (variant === 'compact' ? [] : averages).map((period) => ({
    period,
    values: movingAverage(closes, period).slice(start),
  }))

  let low = Infinity
  let high = -Infinity
  for (const candle of visible) {
    low = Math.min(low, candle.low)
    high = Math.max(high, candle.high)
  }
  for (const line of lines)
    for (const value of line.values)
      if (value !== null) {
        low = Math.min(low, value)
        high = Math.max(high, value)
      }
  const pad = high > low ? 0 : Math.abs(high) * 0.01 || 1
  const domain: [number, number] = [low - pad, high + pad]

  const frame = candleFrame(width, height, variant, lines.length > 0)
  const inner = frame.priceH - frame.band * 2
  const slot = Math.min(layout.maxSlot, width / n)
  const offset = Math.max(0, Math.floor(width - slot * n))
  const bodyWidth = bodyWidthOf(slot)
  const laid = candleShapes(visible as unknown as Candle[], slot * n, inner, 0.3, domain)!
  const span = domain[1] - domain[0]
  const yOf = (price: number) => frame.band + inner - ((price - domain[0]) / span) * inner

  const rects = laid.shapes.map((shape, i): CandleRect => {
    const left = offset + Math.floor(slot * i)
    const top = Math.round(shape.bodyTop)
    const bottom = Math.max(top + 1, Math.round(shape.bodyTop + shape.bodyHeight))
    const wickX = left + Math.floor((bodyWidth - 1) / 2) + 0.5
    return {
      tone: candleDirection(visible[i]!, previous[i]!),
      center: wickX,
      wickX,
      wickTop: frame.band + Math.round(shape.wickTop),
      wickBottom: frame.band + Math.round(shape.wickBottom),
      bodyX: left,
      bodyWidth,
      bodyTop: frame.band + top,
      bodyHeight: bottom - top,
    }
  })

  const averageLines = lines.map((line) => {
    const points: string[] = []
    line.values.forEach((value, i) => {
      if (value !== null) points.push(`${rects[i]!.center},${Math.round(yOf(value) * 100) / 100}`)
    })
    return { period: line.period, points: points.join(' '), count: points.length, values: line.values }
  })

  const volumes: CandleShape['volumes'] = []
  if (frame.volumeH > 0) {
    const max = Math.max(0, ...visible.map((candle) => (Number.isFinite(candle.volume) ? candle.volume! : 0)))
    if (max > 0)
      visible.forEach((candle, i) => {
        const value = Number.isFinite(candle.volume) ? candle.volume! : 0
        if (!(value > 0)) return
        const h = Math.max(1, Math.round((value / max) * frame.volumeH))
        const rect = rects[i]!
        volumes.push({
          x: rect.bodyX,
          y: frame.volumeTop + frame.volumeH - h,
          width: bodyWidth,
          height: h,
          tone: rect.tone,
        })
      })
  }

  let extremes: CandleShape['extremes'] = null
  if (variant === 'default') {
    let top = 0
    let bottom = 0
    visible.forEach((candle, i) => {
      if (candle.high > visible[top]!.high) top = i
      if (candle.low < visible[bottom]!.low) bottom = i
    })
    const mark = (index: number, price: number, y: number): ExtremeMark => ({
      index,
      price,
      x: rects[index]!.wickX,
      y,
      align: rects[index]!.wickX < width / 2 ? 'start' : 'end',
    })
    extremes = {
      high: mark(top, visible[top]!.high, rects[top]!.wickTop),
      low: mark(bottom, visible[bottom]!.low, rects[bottom]!.wickBottom),
    }
  }

  return { frame, start, visible, previous, slot, offset, domain, rects, averages: averageLines, volumes, extremes }
}

/** 指针横坐标（px）落在第几根；没有蜡烛返回 null。 */
export function candleAt(x: number, shape: Pick<CandleShape, 'offset' | 'slot' | 'visible'>): number | null {
  if (shape.visible.length === 0) return null
  return Math.min(shape.visible.length - 1, Math.max(0, Math.floor((x - shape.offset) / shape.slot)))
}
