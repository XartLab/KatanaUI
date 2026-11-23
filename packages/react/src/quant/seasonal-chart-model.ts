// SPDX-License-Identifier: MIT
// SeasonalChart 的纯逻辑：各年同期叠画。横轴是一年里的位置，用 366 格的日历（1 月 1 日是 0，2 月 29 日是 59，12 月 31 日是 365；
// 平年没有第 59 格），同一个日期在每一年落在同一格，闰年 3 月以后不会错开一天。纵轴是相对年初基准的涨跌幅（百分数，1.5 就是 1.5%）。
// 年初基准默认是这一年第一个点；splitByYear 从一串收盘价切年时用上一年最后一个收盘价（年初至今的通常算法），没有上一年才用这一年第一个点。

/** 一年的格数（含 2 月 29 日）。 */
export const SEASON_DAYS = 366

/** 每月 1 日落在第几格（366 格日历，1 月是 0）。 */
export const MONTH_START: readonly number[] = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335]

export type SeasonalPoint = {
  /** Slot on the 366-day calendar: 0 is 1 January, 59 is 29 February, 365 is 31 December. */
  day: number
  /** Price or level on that day; the chart turns it into a change from the year's base. */
  value: number
}

export type SeasonalYear = {
  /** Stable key: legend state, colors and `current` refer to it. */
  key: string
  /** Text in the legend, the readout and the table head, for example "2026". */
  label: string
  /** Points of the year, in any order; non-finite ones are dropped, the last one wins on a repeated day. */
  points: readonly SeasonalPoint[]
  /** Base the change is measured from (for example the previous year's last close); the first point when omitted. */
  base?: number
}

/** 整理好的一年：点按格从早到晚，每点带相对基准的涨跌幅。 */
export type SeasonLine = {
  key: string
  label: string
  base: number
  points: readonly { day: number; value: number; change: number }[]
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** 月（0 起）与日（1 起）落在 366 格日历的第几格；越界的月贴边，日不检查是否存在。 */
export function calendarDay(month: number, date: number): number {
  const m = Math.min(11, Math.max(0, Math.trunc(month)))
  return Math.min(SEASON_DAYS - 1, Math.max(0, MONTH_START[m]! + Math.trunc(date) - 1))
}

/** calendarDay 的反过来：第几格是几月几日（月 0 起，日 1 起），给调用方写读数标题。 */
export function slotDate(day: number): { month: number; date: number } {
  const d = Math.min(SEASON_DAYS - 1, Math.max(0, Math.trunc(day)))
  let month = 0
  while (month < 11 && MONTH_START[month + 1]! <= d) month++
  return { month, date: d - MONTH_START[month]! + 1 }
}

/**
 * 整理：每年的点丢掉非有限数与越界的格、按格排、同一格留最后给的那个；算每点相对基准的涨跌幅。
 * 基准取 year.base（要是正的有限数），否则取第一个点；基准不是正数（算不出百分比）或没有点的年份不要。保留给的先后（从旧到新）。
 */
export function seasonLines(years: readonly SeasonalYear[]): SeasonLine[] {
  const lines: SeasonLine[] = []
  for (const year of years) {
    const byDay = new Map<number, number>()
    for (const point of year.points)
      if (finite(point.day) && finite(point.value) && point.day >= 0 && point.day < SEASON_DAYS)
        byDay.set(Math.trunc(point.day), point.value)
    if (byDay.size === 0) continue
    const sorted = [...byDay].sort((a, b) => a[0] - b[0])
    const base = finite(year.base) && year.base > 0 ? year.base : sorted[0]![1]
    if (!(base > 0)) continue
    lines.push({
      key: year.key,
      label: year.label,
      base,
      points: sorted.map(([day, value]) => ({ day, value, change: (value / base - 1) * 100 })),
    })
  }
  return lines
}

/**
 * 某一格的涨跌幅：取不晚于这一格的最后一个点。早于第一个点是 null；晚于最后一个点时，carry 为真就沿用最后一个点
 * （往年最后一个交易日之后到年底），为假是 null（今年还没到的日子）。
 */
export function changeAt(line: SeasonLine, day: number, carry = true): number | null {
  const points = line.points
  if (points.length === 0 || day < points[0]!.day) return null
  const last = points[points.length - 1]!
  if (day > last.day) return carry ? last.change : null
  let lo = 0
  let hi = points.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (points[mid]!.day <= day) lo = mid
    else hi = mid - 1
  }
  return points[lo]!.change
}

/** 某月的月末涨跌幅：这个月里最后一个点；这个月没有点是 null（今年还没到的月份）。month 0 起。 */
export function monthClose(line: SeasonLine, month: number): number | null {
  const start = MONTH_START[month] ?? SEASON_DAYS
  const end = (MONTH_START[month + 1] ?? SEASON_DAYS) - 1
  let found: number | null = null
  for (const point of line.points) if (point.day >= start && point.day <= end) found = point.change
  return found
}

/** 纵向范围：这些年的全部涨跌幅，带上 0（零线总在图里）；一年也没有是 [0, 0]，由比例尺上下各留 1。 */
export function seasonExtent(lines: readonly SeasonLine[]): readonly [number, number] {
  let lo = 0
  let hi = 0
  for (const line of lines)
    for (const point of line.points) {
      lo = Math.min(lo, point.change)
      hi = Math.max(hi, point.change)
    }
  return [lo, hi]
}

/** 往前 / 往后跳到上一个 / 下一个月初（PageUp / PageDown）；前面没有月初到第 0 格，后面没有到最后一格。 */
export function monthStep(day: number, direction: -1 | 1): number {
  if (direction > 0) return MONTH_START.find((start) => start > day) ?? SEASON_DAYS - 1
  return MONTH_START.findLast((start) => start < day) ?? 0
}

export type SeasonalSample = {
  /** Time of the sample in milliseconds. */
  time: number
  /** Price or level at that time. */
  value: number
}

/** 一个时刻是哪一年的几月几日（月 0 起，日 1 起）。 */
export type SeasonDate = { year: number; month: number; date: number }

const utcDate = (time: number): SeasonDate => {
  const at = new Date(time)
  return { year: at.getUTCFullYear(), month: at.getUTCMonth(), date: at.getUTCDate() }
}

/**
 * 一串收盘价切成每年一条（从旧到新）：key 与 label 都是年份。dateOf 定一个时刻落在哪一天，默认按 UTC；
 * 行情的时间戳不是 UTC 零点（如北京时间零点是 UTC 前一天 16 点）时一定要传，不然元旦那天会算进上一年。
 * 基准是上一年最后一个收盘价（上一年在数据里时），否则是这一年第一个点。
 */
export function splitByYear(
  samples: readonly SeasonalSample[],
  dateOf: (time: number) => SeasonDate = utcDate,
): SeasonalYear[] {
  const byYear = new Map<number, { time: number; day: number; value: number }[]>()
  for (const sample of samples) {
    if (!finite(sample.time) || !finite(sample.value)) continue
    const at = dateOf(sample.time)
    const list = byYear.get(at.year) ?? []
    list.push({ time: sample.time, day: calendarDay(at.month, at.date), value: sample.value })
    byYear.set(at.year, list)
  }
  return [...byYear.keys()]
    .sort((a, b) => a - b)
    .map((year) => {
      const points = byYear.get(year)!.toSorted((a, b) => a.time - b.time)
      const previous = byYear.get(year - 1)
      const base = previous?.reduce((a, b) => (b.time >= a.time ? b : a)).value
      return {
        key: String(year),
        label: String(year),
        points: points.map(({ day, value }) => ({ day, value })),
        ...(base === undefined ? {} : { base }),
      }
    })
}
