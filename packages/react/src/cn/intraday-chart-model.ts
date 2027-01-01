// SPDX-License-Identifier: MIT
/**
 * Pure geometry of IntradayChart: one stock's price minutes on the A-share session axis, a symmetric axis around the previous close,
 * up / down areas split at the baseline, the average-price line, per-minute volume bars, edge labels and the hover readout side.
 * 个股分时图（IntradayChart，#536）的纯函数。搬自 KATANAview #2986 的 PreviewIntraday 与 #2981 的自选分时小图（cn-minichart.ts、minichart-shape.ts），
 * 两处的口径合成一份：横轴复用 intraday-series-model（A 股时段轴，午休、09:25–09:30 压成细缝，竞价段 09:15–09:25 有点才画），
 * 纵轴以昨收为轴心上下对称（给了涨跌停价时半幅至少到涨跌停，数据跑出带外时跟着数据放大，不裁线），
 * 价格区上下各留一条写字的带（线不进带，字不被线压）。颜色不在这里，由 CSS 的 token 给。
 */
import { formatPrice } from '../lib/chart/format/price.ts'
import type { Tone } from '../lib/tone.ts'
import { CN_SESSIONS, parseClock } from './session.ts'
import {
  INTRADAY_SEAM,
  intradayMinutes,
  intradayRuns,
  intradaySeams,
  intradayTicks,
  intradayX,
  type IntradayPlotPoint,
  type IntradayTick,
} from './intraday-series-model.ts'

/** One minute of the day. 一分钟：时刻、收盘价、均价、量。 */
export type IntradayMinute = {
  /** Clock time of the minute, "09:31" (seconds allowed: "09:31:05"); 09:15–09:25 are the call auction. 时刻，竞价段 09:15–09:25 有点才画。 */
  time: string
  /** Last price of the minute; null (halt, missing) leaves a gap. 价；null 留空、线在这里断开。 */
  close: number | null
  /** Average price so far (VWAP); null or omitted draws no average there. 均价；不给不画。 */
  avg?: number | null
  /** Volume of the minute; null or omitted draws no bar. 量；不给不画柱。 */
  volume?: number | null
}

/** Limit-up and limit-down prices of the day. 当天的涨停价与跌停价。 */
export type IntradayLimits = { up: number; down: number }

export type IntradayVariant = 'default' | 'compact'

/** 一个落在轴上的点：x 是 0 到 1，tone 是相对前一个有价的点（第一个相对昨收），给量柱着色。 */
export type IntradayPlaced = IntradayPlotPoint & {
  /** 在调用方数组里的序号。 */
  index: number
  close: number
  avg: number | null
  volume: number | null
  tone: Tone
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
/** 09:30：竞价段与连续竞价的分界（分钟）。 */
const OPEN = 9 * 60 + 30
/** 集合竞价段 09:15–09:25。 */
const AUCTION = CN_SESSIONS.find((session) => session.key === 'auction')!

/**
 * 默认的价格位数：数据里出现过的最多小数位（12.34 → 2，0.00001234 → 8），最多 8 位；浮点尾巴不算（8.08 + 0.08 = 8.160000000000002 算 2 位）。
 * 调用方没给 format.price 时，上下沿、均价、均线这些算出来的数也按这个位数写，不出「9.5」与「12.3456789」混排。
 */
export function priceDecimals(values: Iterable<number>): number {
  let places = 0
  for (const value of values) {
    if (!finite(value)) continue
    let d = 0
    while (d < 8 && Math.abs(value - Number(value.toFixed(d))) > Math.abs(value) * 1e-9 + 1e-12) d++
    places = Math.max(places, d)
  }
  return places
}

/** 按位数写价；舍入后是 0 的写 0，不出「-0.00」（均线在 0 附近会算出 -1e-17 这种数）。 */
export function writePrice(value: number, places: number): string {
  const rounded = Number(value.toFixed(places))
  return formatPrice(rounded === 0 ? 0 : rounded, { precision: places })
}

export const toneAgainst = (value: number, base: number): Tone => (value > base ? 'up' : value < base ? 'down' : 'flat')

/** 相对基准的涨跌幅（百分数）；基准是 0 或取不到时是 null。基准是负数（期货负价）时按绝对值算，方向不反。 */
export function percentFrom(value: number, base: number | null): number | null {
  if (!finite(value) || !finite(base) || base === 0) return null
  return ((value - base) / Math.abs(base)) * 100
}

/** 有没有竞价段：09:15–09:25（集合竞价段，取自 CN_SESSIONS）里有一个有价的点才画；08:00 这类轴外的点、09:26–09:29 的点反正会被丢掉，不算（KatanaUI#540 审查 P2）。 */
export function hasAuction(minutes: readonly IntradayMinute[]): boolean {
  return minutes.some((minute) => {
    const at = parseClock(minute.time)
    return finite(minute.close) && at !== null && at >= AUCTION.from && at <= AUCTION.to
  })
}

/**
 * 把分钟落到轴上：写不对的时刻、不在轴上的点丢掉，按时刻排序；close 不是有限数的点留着（value 为 null，线在那里断开），
 * 但不进 hover 与量柱。tone 按前一个有价的点算（第一个按昨收）。
 */
export function placeMinutes(
  minutes: readonly IntradayMinute[],
  base: number | null,
  auction: boolean,
): { all: (IntradayPlotPoint & { index: number })[]; valid: IntradayPlaced[] } {
  const all = minutes
    .map((minute, index) => {
      const at = parseClock(minute.time)
      return {
        index,
        minutes: at ?? NaN,
        x: intradayX(at, { auction }),
        value: finite(minute.close) ? minute.close : null,
      }
    })
    .filter((point): point is IntradayPlotPoint & { index: number } => point.x !== null)
    .sort((a, b) => a.minutes - b.minutes || a.index - b.index)
  const valid: IntradayPlaced[] = []
  let previous: number | null = finite(base) ? base : null
  for (const point of all) {
    if (point.value === null) continue
    const minute = minutes[point.index]!
    valid.push({
      ...point,
      close: point.value,
      avg: finite(minute.avg) ? minute.avg : null,
      volume: finite(minute.volume) && minute.volume > 0 ? minute.volume : null,
      tone: previous === null ? 'flat' : toneAgainst(point.value, previous),
    })
    previous = point.value
  }
  return { all, valid }
}

/**
 * 纵轴：以昨收为轴心对称，半幅取数据（价与均价）离昨收最远的那一边；给了涨跌停价时半幅至少到涨跌停（涨跌停对称轴）。
 * 全天压在昨收上（一字板开盘即封、数据全平）时给 ±1% 的带，不让线贴着上下沿；昨收是 0 时给 ±1。
 */
export function symmetricAxis(
  base: number,
  values: readonly number[],
  limits: IntradayLimits | null | undefined,
): { low: number; high: number; limited: boolean } {
  let half = 0
  for (const value of values) if (finite(value)) half = Math.max(half, Math.abs(value - base))
  const limited = Boolean(limits && finite(limits.up) && finite(limits.down))
  if (limited) half = Math.max(half, Math.abs(limits!.up - base), Math.abs(base - limits!.down))
  if (!(half > 0)) half = Math.abs(base) * 0.01 || 1
  return { low: base - half, high: base + half, limited }
}

/** 自适应纵轴：包含昨收与全部有效点（昨收线总在图里），不强制上下对称，适合表格行内小图把高度用满；全平时给 ±1%（或 ±1）。 */
export function autoAxis(base: number, values: readonly number[]): { low: number; high: number; limited: boolean } {
  let low = base
  let high = base
  for (const value of values) {
    if (!finite(value)) continue
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  if (!(high > low)) {
    const pad = Math.abs(base) * 0.01 || 1
    return { low: base - pad, high: base + pad, limited: false }
  }
  return { low, high, limited: false }
}

function intradayAxis(
  base: number | null,
  values: readonly number[],
  limits: IntradayLimits | 'auto' | null | undefined,
): { low: number; high: number; limited: boolean } {
  if (base === null) return dataAxis(values)
  if (limits === 'auto') return autoAxis(base, values)
  return symmetricAxis(base, values, limits)
}

/** 没有昨收时按数据最小/最大值定纵轴；全平时给 ±1%（或 ±1）留白。 */
function dataAxis(values: readonly number[]): { low: number; high: number; limited: boolean } {
  let low = Infinity
  let high = -Infinity
  for (const value of values) {
    if (!finite(value)) continue
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  if (!(high > low)) {
    const pad = Math.abs(low) * 0.01 || 1
    return { low: low - pad, high: high + pad, limited: false }
  }
  return { low, high, limited: false }
}

/** 版面（像素）：刻度行、上下写字的带、价格区与量柱区之间的空、量柱区占比。compact 只留 2px 的上下边，不画刻度与量柱。 */
export const INTRADAY_LAYOUT = {
  default: { tick: 16, band: 14, gap: 6, volume: 0.22 },
  compact: { tick: 0, band: 2, gap: 0, volume: 0 },
} as const

export type IntradayFrame = {
  width: number
  /** svg 高（价格区 + 空 + 量柱区）。 */
  plot: number
  /** 价格区高，含上下两条带。 */
  priceH: number
  band: number
  volumeH: number
  /** 量柱区的上沿。 */
  volumeTop: number
  tickH: number
}

export function intradayFrame(width: number, height: number, variant: IntradayVariant): IntradayFrame {
  const layout = INTRADAY_LAYOUT[variant]
  const plot = Math.max(0, height - layout.tick)
  const volumeH = layout.volume > 0 ? Math.round(plot * layout.volume) : 0
  const priceH = Math.max(layout.band * 2 + 1, plot - volumeH - (volumeH > 0 ? layout.gap : 0))
  return { width, plot, priceH, band: layout.band, volumeH, volumeTop: plot - volumeH, tickH: layout.tick }
}

/** 价 → 纵坐标（px）：落在 [band, priceH − band] 里，带里只放字。 */
export function priceY(price: number, axis: { low: number; high: number }, frame: IntradayFrame): number {
  const span = axis.high - axis.low || 1
  return frame.band + ((axis.high - price) / span) * (frame.priceH - frame.band * 2)
}

const fixed = (value: number) => Math.round(value * 100) / 100
/** 1px 横线落在半像素上，不糊成两行灰（昨收线、涨跌停线）。 */
export const snapLine = (value: number) => Math.round(value - 0.5) + 0.5

/** 一串点连成 path：M x y L x y …（两位小数）。 */
export function pathOf(points: readonly (readonly [number, number])[]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${fixed(x)} ${fixed(y)}`).join('')
}

/**
 * 线到基准之间的面积，只留基准一侧：up 留基准以上（y 小于 baseY），down 留以下。穿过基准的那一段先补上交点，再把另一侧的点压到基准上，
 * 所以上涨的面积永远在基准以上、下跌的在以下（不靠 clipPath，单测与浏览器都量得到）。整段都在另一侧时返回空串。
 */
export function sideArea(run: readonly (readonly [number, number])[], baseY: number, side: 'up' | 'down'): string {
  if (run.length < 2) return ''
  const clamp = side === 'up' ? (y: number) => Math.min(y, baseY) : (y: number) => Math.max(y, baseY)
  const points: [number, number][] = []
  for (let i = 0; i < run.length; i++) {
    const [x, y] = run[i]!
    if (i > 0) {
      const [x0, y0] = run[i - 1]!
      if ((y0 - baseY) * (y - baseY) < 0) points.push([x0 + ((baseY - y0) / (y - y0)) * (x - x0), baseY])
    }
    points.push([x, clamp(y)])
  }
  if (points.every(([, y]) => y === baseY)) return ''
  const first = points[0]!
  const last = points.at(-1)!
  return `M${fixed(first[0])} ${fixed(baseY)}${pathOf(points).replace(/^M/, 'L')}L${fixed(last[0])} ${fixed(baseY)}Z`
}

/**
 * M4 降采样（Jugel 等，VLDB 2014，#2981 用过的同一做法）：按像素列分组，每列留首、最低、最高、末四个点（去重、保序），
 * 画出来跟不降采样逐像素一样。点数不到 4 × 列数原样返回。
 */
export function m4<T extends { x: number }>(points: readonly T[], value: (point: T) => number, columns: number): T[] {
  const count = Math.max(1, Math.floor(columns))
  if (points.length <= count * 4) return [...points]
  const kept: T[] = []
  let column = -1
  let group: T[] = []
  const flush = () => {
    if (group.length === 0) return
    let low = group[0]!
    let high = group[0]!
    for (const point of group) {
      if (value(point) < value(low)) low = point
      if (value(point) > value(high)) high = point
    }
    for (const point of [group[0]!, low, high, group.at(-1)!].toSorted((a, b) => group.indexOf(a) - group.indexOf(b)))
      if (kept.at(-1) !== point) kept.push(point)
  }
  for (const point of points) {
    const at = Math.min(count - 1, Math.floor(point.x * count))
    if (at !== column) {
      flush()
      column = at
      group = []
    }
    group.push(point)
  }
  flush()
  return kept
}

/** 相邻两个刻度字的中心至少隔多远（px）：「11:30/13:00」约 60px 宽，居中写时两边各要半个字宽加一点空。 */
export const TICK_GAP_PX = 64

/**
 * 横轴刻度：intradayTicks 的那几个（首尾贴边写）。从左往右挑，跟上一个留下的隔不到 TICK_GAP_PX 就不要；尾巴总要留，
 * 跟它挤的那个（不是头一个）让给它。所以带竞价段时 09:15 与 09:30 只留 09:15，240px 窄时只剩头、午休、尾。
 */
export function chartTicks(width: number, auction: boolean): IntradayTick[] {
  const ticks = intradayTicks({ auction })
  const kept: IntradayTick[] = []
  for (const tick of ticks.slice(0, -1)) {
    const previous = kept.at(-1)
    if (!previous || (tick.x - previous.x) * width >= TICK_GAP_PX) kept.push(tick)
  }
  const last = ticks.at(-1)!
  while (kept.length > 1 && (last.x - kept.at(-1)!.x) * width < TICK_GAP_PX) kept.pop()
  return [...kept, last]
}

/** 读数框放哪边：光标在右半边放左边，反之放右边，不挡光标附近的线。 */
export const readoutSide = (x: number, width: number): 'left' | 'right' => (x > width / 2 ? 'left' : 'right')

/** 读数框大约多大（px）：LCD 窗四行（时刻、价、均价、量）或六行（日期、开高低收、量）的高，宽按最长一行「价 12.47 +1.05%」量的。只拿来挑上下，不用来排版。 */
export const READOUT_BOX = { width: 160, height: 84 }

/**
 * 读数框放上面还是下面（第 2 轮看图：框总贴着上沿，涨了一天的票，右上角那段线与末点被框盖住）：
 * 框在它那一边（离边 10px）的上沿或下沿，数两种放法各盖住几段线（每段是一个 x 上从 top 到 bottom 的竖条，分时的点 top = bottom），挑盖得少的，一样多放上面。
 */
export function readoutRow(
  marks: readonly { x: number; top: number; bottom: number }[],
  side: 'left' | 'right',
  frame: { width: number; priceH: number; band: number },
  box: { width: number; height: number } = READOUT_BOX,
): 'top' | 'bottom' {
  const left = side === 'left' ? 10 : frame.width - 10 - box.width
  const right = left + box.width
  const rows = {
    top: [frame.band + 4, frame.band + 4 + box.height],
    bottom: [frame.priceH - frame.band - 4 - box.height, frame.priceH - frame.band - 4],
  } as const
  const covered = (row: 'top' | 'bottom') =>
    marks.filter((mark) => mark.x >= left && mark.x <= right && mark.bottom >= rows[row][0] && mark.top <= rows[row][1])
      .length
  return covered('bottom') < covered('top') ? 'bottom' : 'top'
}

/** 最近的点（xs 升序，0 到 1）；没有点是 -1。 */
export function nearestIndex(xs: readonly number[], x: number): number {
  if (xs.length === 0) return -1
  let lo = 0
  let hi = xs.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (xs[mid]! < x) lo = mid + 1
    else hi = mid
  }
  return lo > 0 && x - xs[lo - 1]! <= xs[lo]! - x ? lo - 1 : lo
}

/** 量柱：一个有量的点一根，按前一分钟涨跌着色；点比像素多时同一像素列的量合成一根（取那一列最后一个点的涨跌）。 */
export type VolumeBar = { x: number; y: number; width: number; height: number; tone: Tone }

export type IntradayShape = {
  frame: IntradayFrame
  axis: { low: number; high: number; limited: boolean }
  auction: boolean
  /** 昨收线的纵坐标；没有昨收（base 为 null）时为 null，不画基准线与面积。 */
  baseY: number | null
  /** 涨跌停线（给了涨跌停价才有）。 */
  limits: { upY: number; downY: number } | null
  /** 价格线的段（缺分钟、停牌处断开；竞价段与连续竞价之间也断开）。 */
  line: string
  /** 均价线；一个点也没有是空串。 */
  average: string
  /** 均价线的点数（降采样之后，单测用）。 */
  averagePoints: number
  area: { up: string; down: string }
  volumes: VolumeBar[]
  seams: { from: number; to: number }[]
  /** 竞价段的右沿（0 到 1）；没有竞价段是 null。 */
  auctionTo: number | null
  ticks: IntradayTick[]
  /** 悬停走的点（有价的）。 */
  points: IntradayPlaced[]
  /** 末点。 */
  last: { x: number; y: number; tone: Tone } | null
}

/** 拆段：值缺、隔了一分钟以上、或跨过 09:30（竞价段与连续竞价）就断开。 */
function runsOf(points: readonly IntradayPlotPoint[]): IntradayPlotPoint[][] {
  return intradayRuns(points, 1).flatMap((run) => {
    const cut = run.findIndex((point, i) => i > 0 && run[i - 1]!.minutes < OPEN && point.minutes >= OPEN)
    return cut > 0 ? [run.slice(0, cut), run.slice(cut)] : [run]
  })
}

/**
 * 一天的分时排进 width × height（像素，height 含刻度行）。没有一个有价的点返回 null（调用方画空态）。
 * 价格线、均价线点多时按像素列 M4 降采样；面积用降采样后的价格线，跟线严丝合缝。
 */
export function intradayShape(input: {
  minutes: readonly IntradayMinute[]
  base: number | null
  limits?: IntradayLimits | 'auto' | null
  width: number
  height: number
  variant: IntradayVariant
}): IntradayShape | null {
  const { minutes, base, limits, width, height, variant } = input
  if (!(width > 0) || (base !== null && !finite(base))) return null
  const auction = hasAuction(minutes)
  const { all, valid } = placeMinutes(minutes, base, auction)
  if (valid.length === 0) return null
  const values = valid.flatMap((point) => (point.avg === null ? [point.close] : [point.close, point.avg]))
  const bounds = limits === 'auto' ? null : limits
  const axis = intradayAxis(base, values, limits)
  const frame = intradayFrame(width, height, variant)
  const y = (price: number) => priceY(price, axis, frame)
  const px = (x: number) => x * width
  const columns = width

  const lineRuns = runsOf(all).map((run) =>
    m4(run, (point) => point.value!, columns).map((point) => [px(point.x), y(point.value!)] as const),
  )
  const avgPlot = valid.map((point) => ({ x: point.x, minutes: point.minutes, value: point.avg }))
  const avgRuns = runsOf(avgPlot).map((run) => m4(run, (point) => point.value!, columns))
  const baseY = base === null ? null : y(base)
  const area =
    baseY === null
      ? { up: '', down: '' }
      : {
          up: lineRuns.map((run) => sideArea(run, baseY, 'up')).join(''),
          down: lineRuns.map((run) => sideArea(run, baseY, 'down')).join(''),
        }

  const volumes: VolumeBar[] = []
  if (frame.volumeH > 0) {
    const slot = (width * (1 - intradaySeams({ auction }).length * INTRADAY_SEAM)) / intradayMinutes(auction)
    const barW = Math.max(1, Math.floor(slot * 0.6))
    // 点比像素列多（秒级数据）时，同一列（按柱宽分）的量合成一根：不画一万根叠在一起的柱。分钟数据一分钟一根，不合（合了会在列边界上冒出双倍高的柱）。
    const dense = valid.length > width / barW
    // 合成的那根按「这一列最后一个价」对「上一列最后一个价」着色（秒级数据逐点多半是平，取最后一点的涨跌会整片发灰）。
    const merged = new Map<number, { x: number; volume: number; tone: Tone; from: number | null }>()
    let before: number | null = base
    for (const [i, point] of valid.entries()) {
      const column = dense ? Math.round(px(point.x) / barW) : i
      let hit = merged.get(column)
      if (!hit) {
        hit = { x: px(point.x), volume: 0, tone: point.tone, from: before }
        merged.set(column, hit)
      }
      if (point.volume !== null) hit.volume += point.volume
      hit.tone = dense ? (hit.from === null ? 'flat' : toneAgainst(point.close, hit.from)) : point.tone
      before = point.close
    }
    for (const [key, bar] of merged) if (!(bar.volume > 0)) merged.delete(key)
    const max = Math.max(0, ...[...merged.values()].map((bar) => bar.volume))
    if (max > 0)
      for (const bar of merged.values()) {
        const h = Math.max(1, Math.round((bar.volume / max) * frame.volumeH))
        volumes.push({
          x: Math.round(bar.x - barW / 2),
          y: frame.volumeTop + frame.volumeH - h,
          width: barW,
          height: h,
          tone: bar.tone,
        })
      }
  }

  const lastPoint = valid.at(-1)!
  const seams = intradaySeams({ auction })
  return {
    frame,
    axis,
    auction,
    baseY: baseY === null ? null : snapLine(baseY),
    limits: axis.limited && bounds ? { upY: snapLine(y(bounds.up)), downY: snapLine(y(bounds.down)) } : null,
    line: lineRuns.map((run) => pathOf(run)).join(''),
    average: avgRuns.map((run) => pathOf(run.map((point) => [px(point.x), y(point.value!)] as const))).join(''),
    averagePoints: avgRuns.reduce((sum, run) => sum + run.length, 0),
    area,
    volumes,
    seams,
    auctionTo: auction ? seams[0]!.from : null,
    ticks: chartTicks(width, auction),
    points: valid,
    last: {
      x: px(lastPoint.x),
      y: y(lastPoint.close),
      tone: base === null ? 'flat' : toneAgainst(lastPoint.close, base),
    },
  }
}
