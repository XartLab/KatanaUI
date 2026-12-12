// SPDX-License-Identifier: MIT
// 场景库的底层规则：带种子的随机数、价格用整数「最小变动价位」记、A 股涨跌停价、上海时区的时间、交易日。
// 价格全程用整数跳动单位算，最后才换成数：不做浮点累加，涨跌停价不会因为 0.1 + 0.2 这类误差差一分。

export type Rng = () => number

/** mulberry32：32 位种子，同一个种子永远同一串（与文档站 live-sim 同一个算法）。 */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** [lo, hi] 里的随机整数。 */
export const randInt = (rng: Rng, lo: number, hi: number): number => lo + Math.floor(rng() * (hi - lo + 1))

/** 近似正态的随机数（三个均匀数相加，够用、不调 log）：均值 0，大约在 ±3 之间。 */
export const normalish = (rng: Rng): number => (rng() + rng() + rng() - 1.5) * 2

/** 整数跳动单位换成价格：按小数位四舍五入，避免 0.30000000000000004。 */
export const fromTicks = (ticks: number, decimals: number): number => Number((ticks / 10 ** decimals).toFixed(decimals))

/** 价格换回整数跳动单位。 */
export const toTicks = (price: number, decimals: number): number => Math.round(price * 10 ** decimals)

/**
 * A 股涨跌停价（以「分」这类整数单位算）：前收盘 × (1 ± 幅度) 四舍五入到最小变动价位。
 * 用整数算：prev × (100 ± pct) / 100，加 50 再整除，就是四舍五入，不经浮点。
 */
export function limitBand(prevClose: number, pct: number): readonly [down: number, up: number] {
  const up = Math.floor((prevClose * (100 + pct) + 50) / 100)
  const down = Math.floor((prevClose * (100 - pct) + 50) / 100)
  return [down, up] as const
}

/** 上海时间（UTC+8，不过夏令时）的日期加时分，换成 Unix 秒。 */
export function shanghai(day: string, hh: number, mm: number): number {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number]
  return Date.UTC(y, m - 1, d, hh - 8, mm) / 1000
}

/** 日历日期往后数 n 天（不管周末）。 */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

const weekday = (day: string): number => new Date(`${day}T00:00:00Z`).getUTCDay()

/** 从 start 起（含）的 n 个交易日；只跳周末，不排节假日（场景用得着的是「隔了几天」，不是真日历）。 */
export function tradingDays(start: string, n: number): string[] {
  const days: string[] = []
  for (let day = start; days.length < n; day = addDays(day, 1)) {
    const w = weekday(day)
    if (w !== 0 && w !== 6) days.push(day)
  }
  return days
}

/** day 之后的下一个交易日。 */
export const nextTradingDay = (day: string): string => tradingDays(addDays(day, 1), 1)[0]!

/** A 股连续竞价的分钟（09:30–11:30、13:00–15:00，共 240 根 1 分钟线）。 */
export function cnSessionMinutes(day: string): number[] {
  const out: number[] = []
  for (let t = shanghai(day, 9, 30); t < shanghai(day, 11, 30); t += 60) out.push(t)
  for (let t = shanghai(day, 13, 0); t < shanghai(day, 15, 0); t += 60) out.push(t)
  return out
}
