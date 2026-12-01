// SPDX-License-Identifier: MIT
// 序列图共用的几何（纯函数，不碰 DOM）：比例尺、好看的刻度、折线与面积的路径。BrushChart、HorizonChart、SmallMultiples、SeriesExplorer 都用它，
// 比例尺不另加图表依赖（#1917：几十行自己写）。图画在 viewBox 里：横向宽度是抽象的 PLOT_W，竖向就是像素高度（元素高度固定、preserveAspectRatio="none"），
// 所以不需要量尺寸；文字与十字线是叠在上面的 HTML，按百分比定位。

import { extent as numExtent, pct as share } from '../num.ts'

/** 横向抽象宽度。 */
export const PLOT_W = 1000

export type Domain = readonly [number, number]

const niceNum = (range: number, round: boolean): number => {
  const exp = Math.floor(Math.log10(range))
  const frac = range / 10 ** exp
  const nice = round
    ? frac < 1.5
      ? 1
      : frac < 3
        ? 2
        : frac < 7
          ? 5
          : 10
    : frac <= 1
      ? 1
      : frac <= 2
        ? 2
        : frac <= 5
          ? 5
          : 10
  return nice * 10 ** exp
}

/** 把 [lo, hi] 扩成整齐步长的区间，并给出刻度（Heckbert 的 nice numbers：步长取 (hi-lo)/(count-1) 就近的 1、2、5×10ⁿ；先把 range 取整再除会让步长偏大一档，区间被撑得对称而空一半）。lo === hi 时上下各留 1。 */
export function niceTicks(
  lo: number,
  hi: number,
  count = 4,
): { domain: Domain; ticks: readonly number[]; step: number } {
  if (!(hi > lo)) {
    lo = lo - 1
    hi = hi + 1
  }
  const step = niceNum((hi - lo) / Math.max(1, count - 1), true)
  const from = Math.floor(lo / step) * step
  const to = Math.ceil(hi / step) * step
  const ticks: number[] = []
  for (let value = from; value <= to + step / 2; value += step) ticks.push(+value.toFixed(10))
  return { domain: [ticks[0]!, ticks[ticks.length - 1]!], ticks, step }
}

/** 一列数的最低与最高（跳过非有限数），可选把 0 包进来；全空返回 [0, 1]。 */
export const extent = (values: readonly number[], includeZero = false): Domain => numExtent(values, includeZero)

export type PlotOptions = {
  height: number
  padTop?: number
  padBottom?: number
  /** 格是带（柱）还是点（折线）：带的 x 在带中心，点的 x 头尾贴边。 */
  band?: boolean
  tickCount?: number
  /** 不做 nice：直接用给的区间（小图、横带图要贴着数据）。 */
  exact?: boolean
}

export type Plot = {
  count: number
  domain: Domain
  xAt: (index: number) => number
  yAt: (value: number) => number
  /** 每格宽度（band 用）。 */
  step: number
  ticks: readonly { value: number; y: number }[]
}

export function makePlot(count: number, range: Domain, options: PlotOptions): Plot {
  const { height, padTop = 8, padBottom = 8, band = false, tickCount = 4, exact = false } = options
  const nice = exact ? { domain: range, ticks: [] as number[] } : niceTicks(range[0], range[1], tickCount)
  const [lo, hi] = nice.domain
  const top = padTop
  const bottom = height - padBottom
  const span = hi - lo || 1
  const yAt = (value: number) => bottom - ((value - lo) / span) * (bottom - top)
  const step = count > 0 ? PLOT_W / count : PLOT_W
  const xAt = (index: number) =>
    band ? (index + 0.5) * step : count <= 1 ? PLOT_W / 2 : (index / (count - 1)) * PLOT_W
  return { count, domain: nice.domain, xAt, yAt, step, ticks: nice.ticks.map((value) => ({ value, y: yAt(value) })) }
}

const fix = (n: number) => n.toFixed(2)

/**
 * 缺数据的画法（#283，图表契约「缺数据」）：序列里的值可以是 `null`。
 * `'break'` 断开（默认，不画假数据）；`'connect'` 连过去；`{ maxGap: n }` 连续缺的点数不超过 n 才连，更长的缺口断开。
 * 开头与结尾的缺口不画。柱不受影响（柱缺一根就是少一根）。
 */
export type GapMode = 'break' | 'connect' | { readonly maxGap: number }

/** 一个序列值：`null` 是缺数据。 */
export type SeriesValue = number | null

/** 缺口最长连多少个点：break 是 0，connect 不设限，maxGap 取整（负数与 NaN 当 0）。 */
export function gapLimit(gaps: GapMode): number {
  if (gaps === 'connect') return Infinity
  if (gaps === 'break') return 0
  return Number.isNaN(gaps.maxGap) ? 0 : Math.max(0, Math.floor(gaps.maxGap))
}

/**
 * 折线路径。`null` 与非有限数是缺口，按 gaps 画（默认 'break'：断成几段，不连过去）；开头与结尾的缺口不画。
 * 不带 null 的旧调用输出的字符串与改动前逐字相同（series.test 对拍旧实现）。
 */
export function linePath(values: readonly SeriesValue[], plot: Plot, gaps: GapMode = 'break'): string {
  const limit = gapLimit(gaps)
  let d = ''
  let missing = 0
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      missing++
      return
    }
    d += `${d !== '' && missing <= limit ? 'L' : 'M'}${fix(plot.xAt(index))},${fix(plot.yAt(value))}`
    missing = 0
  })
  return d
}

/**
 * 折线下面到 baseline 的面积（baseline 是数值，通常 0 或区间下沿）。
 * `null` 是缺口，按 gaps 画（默认 'break'：每段各自闭合成一块；connect 连成一块；maxGap 缺口不长于它才连）；开头与结尾的缺口不画；不足两个点的一段不画。
 * 其余非有限数（NaN）沿用旧行为：跳过、剩下的点连成一块（不带 null 的旧调用输出不变）。
 */
export function areaPath(
  values: readonly SeriesValue[],
  plot: Plot,
  baseline: number,
  gaps: GapMode = 'break',
): string {
  const limit = gapLimit(gaps)
  const segments: (readonly [number, number])[][] = []
  let current: (readonly [number, number])[] = []
  let missing = 0
  values.forEach((value, index) => {
    if (value === null) {
      missing++
      return
    }
    if (!Number.isFinite(value)) return
    if (current.length > 0 && missing > limit) {
      segments.push(current)
      current = []
    }
    current.push([index, value] as const)
    missing = 0
  })
  segments.push(current)
  const y0 = fix(plot.yAt(baseline))
  return segments
    .filter((segment) => segment.length >= 2)
    .map((segment) => {
      const line = segment.map(
        ([index, value], i) => `${i === 0 ? 'M' : 'L'}${fix(plot.xAt(index))},${fix(plot.yAt(value))}`,
      )
      const first = fix(plot.xAt(segment[0]![0]))
      const last = fix(plot.xAt(segment[segment.length - 1]![0]))
      return `${line.join('')}L${last},${y0}L${first},${y0}Z`
    })
    .join('')
}

/**
 * 被缺口隔成单个点的有数点（前后都没有连着它的点）：折线路径对它只有一个 M，什么也画不出来，调用方用它补一个圆点，免得有数的点看不见。
 * 画法与 linePath 一样：null 与非有限数是缺口，按 gaps 判断连不连；connect 时只有整条序列只剩一个有数点才会有。
 */
export function isolatedPoints(values: readonly SeriesValue[], gaps: GapMode = 'break'): number[] {
  const limit = gapLimit(gaps)
  const out: number[] = []
  let run: number[] = []
  let missing = 0
  const flush = () => {
    if (run.length === 1) out.push(run[0]!)
    run = []
  }
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      missing++
      return
    }
    if (run.length > 0 && missing > limit) flush()
    run.push(index)
    missing = 0
  })
  flush()
  return out
}

/** 单个点的圆点：长度为 0 的一段路径（M x,y h0），配 stroke-linecap="round" 画成一个圆；与线同一个比例尺。 */
export function lonePath(values: readonly SeriesValue[], plot: Plot, gaps: GapMode = 'break'): string {
  return isolatedPoints(values, gaps)
    .map((index) => `M${fix(plot.xAt(index))},${fix(plot.yAt(values[index] as number))}h0`)
    .join('')
}

/** 位置占整宽的百分比，给 HTML 叠层用。 */
export const pct = (x: number) => share(x, PLOT_W)

/**
 * 纵轴单位（#288，图表契约「纵轴单位」）：一张图最多两种单位，第一种在左轴、第二种在右轴，第三种起不画（开发时 console.warn）。
 * 单位按序列出现的次序认；没写单位的序列算同一种（''）。两种以上单位并看是双纵轴，dataviz.md §1 写了「不做双 Y 轴」，契约表（#281）定了最多两种，
 * 冲突待用户定，所以只在调用方真给了第二种单位时才出右轴，老调用（都不写单位）一个像素都不变。
 */
export type UnitAxes = {
  /** 左轴的单位（第一种）；没有序列是 null。 */
  left: string | null
  /** 右轴的单位（第二种）；只有一种是 null。 */
  right: string | null
  /** 每条画出来的序列落在哪一边。 */
  side: ReadonlyMap<string, 'left' | 'right'>
  /** 第三种单位起的序列键：不画。 */
  dropped: readonly string[]
}

export function unitAxes(series: readonly { key: string; unit?: string }[]): UnitAxes {
  const units: string[] = []
  const side = new Map<string, 'left' | 'right'>()
  const dropped: string[] = []
  for (const line of series) {
    const unit = line.unit ?? ''
    if (!units.includes(unit)) units.push(unit)
    const at = units.indexOf(unit)
    if (at === 0) side.set(line.key, 'left')
    else if (at === 1) side.set(line.key, 'right')
    else dropped.push(line.key)
  }
  return { left: units[0] ?? null, right: units[1] ?? null, side, dropped }
}

const warnedUnits = new Set<string>()

/** 开发时报一次警告：第三种单位起的序列没画。同一组被丢的键只报一次（每次渲染都报会刷屏）；生产构建里什么都不做。 */
export function warnDroppedUnits(where: string, dropped: readonly string[]): void {
  if (dropped.length === 0 || !(import.meta.env as { DEV?: boolean } | undefined)?.DEV) return
  const id = `${where}\u0000${dropped.join(',')}`
  if (warnedUnits.has(id)) return
  warnedUnits.add(id)
  console.warn(
    `[${where}] 一张图最多两种纵轴单位（左、右各一）；这些序列的单位是第三种起，没有画：${dropped.join(', ')}`,
  )
}
