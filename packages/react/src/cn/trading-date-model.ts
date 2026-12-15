// SPDX-License-Identifier: MIT
// 交易日选择（TradingDatePicker，#110）的纯函数。包里不带交易日历数据：哪天开市由调用方传，
// 可以是一组日期（Set 或数组，YYYY-MM-DD）或一个判定函数。日期都是 YYYY-MM-DD 字符串，日期运算用 UTC（不读时钟、不吃时区）。

/** 交易日历：一组开市日期，或判定函数（传入 YYYY-MM-DD，开市返回 true）。 */
export type TradingCalendar = ReadonlySet<string> | readonly string[] | ((date: string) => boolean)

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** YYYY-MM-DD → UTC 毫秒；写法不对或不是真有的日期（2026-02-30）返回 null。 */
export function dayMs(date: string): number | null {
  if (!DAY.test(date)) return null
  const ms = Date.parse(`${date}T00:00:00Z`)
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== date ? null : ms
}

/** 加减若干天。 */
export function addDays(date: string, days: number): string | null {
  const ms = dayMs(date)
  return ms === null ? null : new Date(ms + days * 86_400_000).toISOString().slice(0, 10)
}

/** 星期几，0 是周日；日期写不对返回 null。 */
export function weekdayOf(date: string): number | null {
  const ms = dayMs(date)
  return ms === null ? null : new Date(ms).getUTCDay()
}

/** 交易日历 → 判定函数；日期写不对一律不是交易日。 */
export function tradingDayTest(calendar: TradingCalendar): (date: string) => boolean {
  if (typeof calendar === 'function') return (date) => dayMs(date) !== null && calendar(date) === true
  const set = calendar instanceof Set ? (calendar as ReadonlySet<string>) : new Set(calendar as readonly string[])
  return (date) => set.has(date)
}

export type TradingRange = { min?: string; max?: string }

const within = (date: string, { min, max }: TradingRange) =>
  (min === undefined || date >= min) && (max === undefined || date <= max)

/**
 * 沿一个方向找下一个交易日（不含起点）：step 为 1 往后、-1 往前；超出 min / max 或扫了 maxScan 天（默认 40，比任何长假都长）没找到返回 null。
 * 起点已经在范围外、又是往范围那边走（晚于 max 往前、早于 min 往后）时，从范围的那一端开始找：跳到范围里离它最近的交易日（#499）。
 */
export function shiftTradingDay(
  date: string,
  calendar: TradingCalendar,
  step: 1 | -1,
  range: TradingRange = {},
  maxScan = 40,
): string | null {
  const isTrading = tradingDayTest(calendar)
  let cursor: string | null = date
  if (step === -1 && range.max !== undefined && date > range.max) cursor = addDays(range.max, 1)
  if (step === 1 && range.min !== undefined && date < range.min) cursor = addDays(range.min, -1)
  if (cursor === null) return null
  for (let i = 0; i < maxScan; i++) {
    cursor = addDays(cursor, step)
    if (cursor === null || !within(cursor, range)) return null
    if (isTrading(cursor)) return cursor
  }
  return null
}

/** 离 date 最近的、不晚于它的交易日（date 自己是交易日就是它）；往前找不到返回 null。 */
export function latestTradingDayOnOrBefore(
  date: string,
  calendar: TradingCalendar,
  range: TradingRange = {},
  maxScan = 40,
): string | null {
  if (!within(date, range)) return null
  return tradingDayTest(calendar)(date) ? date : shiftTradingDay(date, calendar, -1, range, maxScan)
}

/**
 * min 到 max 之间有没有交易日：min 晚于 max、或整段都休市时是 false。只给一端（或都不给）当有：往外总会有开市的日子。
 * 按天扫，范围十年也只是三千多次判定。
 */
export function hasTradingDay(calendar: TradingCalendar, { min, max }: TradingRange): boolean {
  if (min === undefined || max === undefined) return true
  const from = dayMs(min)
  const to = dayMs(max)
  if (from === null || to === null) return true
  if (from > to) return false
  const isTrading = tradingDayTest(calendar)
  for (let at = from; at <= to; at += 86_400_000) {
    if (isTrading(new Date(at).toISOString().slice(0, 10))) return true
  }
  return false
}
