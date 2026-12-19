// SPDX-License-Identifier: MIT
// 预测成交读数（TurnoverForecast，#434）的纯函数：两市成交额今天对昨天同一时刻的比，外推全天。
// 功能取自复盘吧看盘工作台首屏的「两市成交额 / 预测成交」（只看功能，它没写口径），口径是我们定的、写在文档页：
//   同时刻比法（有昨日数时）：预测 = 昨日全天 × 今日已成交 ÷ 昨日同一时刻已成交。日内成交是 U 形，按昨天同一时刻比，早盘不会被线性外推放大。
//   时间比法（没有昨日数时退到这里）：预测 = 今日已成交 ÷ 已走过的交易分钟占全天的比例；早盘偏高，件上标出用的是哪一种。
// 09:30 前没有预测；15:00 起预测就是今日已成交（收盘了，不再外推）。午休按上午收盘时刻算。

import { cnTradingMinutesBetween, parseClock } from './session.ts'

export type ForecastMethod = 'sameTime' | 'elapsed' | 'closed'

export type TurnoverForecastInput = {
  /**
   * Turnover of both markets so far today, in yuan.
   * 今日到现在的成交额（元）。
   */
  today: number | null | undefined
  /**
   * Turnover of both markets at the same time yesterday, in yuan.
   * 昨日同一时刻的成交额（元）。
   */
  yesterdaySameTime?: number | null
  /**
   * Turnover of both markets for the whole of yesterday, in yuan.
   * 昨日全天成交额（元）。
   */
  yesterdayTotal?: number | null
  /**
   * The current time ("10:42"); without it only the same-time ratio can be used.
   * 现在的时刻（「10:42」）；不给按 15:00 前的未知时刻算，只能用同时刻比法。
   */
  time?: string | null
  /**
   * Trading minutes that must have passed before any projection (same-time or elapsed) is given; 5 by default.
   * 至少要走过几个交易分钟才出预测（两种算法都算）；默认 5，太早的外推没有意义。
   */
  minElapsed?: number
}

export type TurnoverForecastResult = {
  /** 预测全天成交额（元）；算不出是 null。 */
  forecast: number | null
  /** 今日 ÷ 昨日同一时刻；算不出是 null。 */
  ratio: number | null
  /** 今日 − 昨日同一时刻（元，带正负）；算不出是 null。 */
  diff: number | null
  /** 用的哪种算法；算不出是 null。 */
  method: ForecastMethod | null
  /** 已走过的交易时间占全天的比例（0 到 1）；时刻不给或不在交易时间内是 null。 */
  progress: number | null
}

const DAY_MINUTES = 240
const OPEN = 9 * 60 + 30
const CLOSE = 15 * 60

const positive = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

/** 某时刻已走过的交易时间占全天的比例：09:30 前 0，15:00 起 1，午休停在 0.5。时刻写不对是 null。纯函数。 */
export function sessionProgress(time: string | null | undefined): number | null {
  const at = parseClock(time ?? undefined)
  if (at === null) return null
  if (at <= OPEN) return 0
  if (at >= CLOSE) return 1
  const lunchStart = 11 * 60 + 30
  const clamped = at > lunchStart && at < 13 * 60 ? lunchStart : at
  const elapsed = cnTradingMinutesBetween(OPEN, clamped)
  return elapsed === null ? null : Math.min(1, Math.max(0, elapsed / DAY_MINUTES))
}

export function turnoverComparison(
  today: TurnoverForecastInput['today'],
  yesterdaySameTime: TurnoverForecastInput['yesterdaySameTime'],
) {
  return {
    ratio: finite(today) && positive(yesterdaySameTime) ? today / yesterdaySameTime : null,
    diff: finite(today) && finite(yesterdaySameTime) ? today - yesterdaySameTime : null,
  }
}

/** 算预测。今日成交额取不到就全是 null。纯函数。 */
export function turnoverForecast(input: TurnoverForecastInput): TurnoverForecastResult {
  const { today, yesterdaySameTime, yesterdayTotal, time, minElapsed = 5 } = input
  const progress = sessionProgress(time)
  const none: TurnoverForecastResult = { forecast: null, ratio: null, diff: null, method: null, progress }
  if (!finite(today)) return none
  const { ratio, diff } = turnoverComparison(today, yesterdaySameTime)
  if (progress === 0) return { ...none, ratio, diff }
  if (progress === 1) return { forecast: today, ratio, diff, method: 'closed', progress }
  // 开盘头几分钟成交太少，两种算法都会把噪声放大：不到 minElapsed 分钟一律不出预测。
  // 门槛只在知道时刻时能判。不给时刻（progress 为 null）时照 `time` 的约定退回同时刻比法，
  // 不判门槛：调用方没给时刻，开盘头几分钟由它自己挡（#455，#452 把这条路误挡成了空预测）。
  if (progress !== null && progress * DAY_MINUTES < minElapsed) return { ...none, ratio, diff }
  if (ratio !== null && positive(yesterdayTotal)) {
    // 昨日同一时刻比全天还大是数据错了：不外推。
    if (yesterdaySameTime! > yesterdayTotal) return { ...none, ratio, diff }
    return { forecast: yesterdayTotal * ratio, ratio, diff, method: 'sameTime', progress }
  }
  // 时间比法要用进度，没有时刻算不出。
  if (progress === null) return { ...none, ratio, diff }
  return { forecast: today / progress, ratio, diff, method: 'elapsed', progress }
}
