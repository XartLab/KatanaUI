// SPDX-License-Identifier: MIT
// IntradayChart / CandleChart 演示数据（#536）：闭式公式编出来的，不是行情，每次打开都一样。
import type { CandleBar, IntradayMinute } from '../../src/cn/index.ts'

const pad = (value: number) => String(value).padStart(2, '0')
const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => clock(from + i))

/** 一天的分钟时刻（每根写结束时刻）：上午 09:31–11:30、下午 13:01–15:00；auction 为真时前面加 09:15–09:25 的竞价点。 */
export function dayClocks(auction = false): string[] {
  return [
    ...(auction ? range(9 * 60 + 15, 9 * 60 + 25) : []),
    ...range(9 * 60 + 31, 11 * 60 + 30),
    ...range(13 * 60 + 1, 15 * 60),
  ]
}

const round = (value: number, digits: number) => Math.round(value * 10 ** digits) / 10 ** digits

/**
 * 一天的分时：价 = 昨收 ×（1 + 趋势 + 两个正弦），均价按「价 × 量」累计（演示用，真数据是成交额 ÷ 成交量），量开盘、尾盘大中午小。
 * until 给了只到那一分钟（盘中）；missing 里的时刻价写 null（停牌、缺值）。
 */
export function demoMinutes({
  base,
  drift = 0.018,
  swing = 0.006,
  seed = 1,
  digits = 2,
  auction = false,
  until,
  missing = [],
}: {
  base: number
  drift?: number
  swing?: number
  seed?: number
  digits?: number
  auction?: boolean
  until?: string
  missing?: readonly string[]
}): IntradayMinute[] {
  const skip = new Set(missing)
  const clocks = dayClocks(auction).filter((time) => until === undefined || time <= until)
  let amount = 0
  let volume = 0
  return clocks.map((time, i) => {
    const t = i / 250
    const wave = Math.sin(i / 19 + seed) * 0.6 + Math.sin(i / 6.1 + seed * 2.3) * 0.4
    const close = round(base * (1 + drift * Math.sin(t * Math.PI * 0.9) + swing * wave), digits)
    const minuteVolume = Math.round(
      1200 + 3800 * Math.abs(Math.cos(t * Math.PI)) + 700 * Math.abs(Math.sin(i * 1.7 + seed)),
    )
    if (skip.has(time))
      return { time, close: null, avg: volume > 0 ? round(amount / volume, digits + 1) : null, volume: null }
    amount += close * minuteVolume
    volume += minuteVolume
    return { time, close, avg: round(amount / volume, digits + 1), volume: minuteVolume }
  })
}

/** 涨停一字板：竞价就封在涨停价，全天不开板；量开盘大、之后很小。 */
export function limitBoardMinutes(base: number, up: number): IntradayMinute[] {
  return dayClocks(true).map((time, i) => ({
    time,
    close: up,
    avg: up,
    volume: i < 12 ? 20_000 - i * 1200 : 300 + (i % 7) * 40,
  }))
}

/** 跌停：开盘就往下走，10:40 前后跌到跌停价后封住。 */
export function limitDownMinutes(base: number, down: number): IntradayMinute[] {
  let amount = 0
  let volume = 0
  return dayClocks().map((time, i) => {
    const close = round(Math.max(down, base * (1 - 0.02 - i * 0.0012 + Math.sin(i / 4) * 0.003)), 2)
    const v = close === down ? 600 + (i % 5) * 50 : 4000 + (i % 9) * 300
    amount += close * v
    volume += v
    return { time, close, avg: round(amount / volume, 3), volume: v }
  })
}

/** 秒级的一万个点（压力演示）：09:30:00 起每秒一点，跑到 13:46 左右。 */
export function tenThousandTicks(base: number): IntradayMinute[] {
  const out: IntradayMinute[] = []
  let at = 9 * 3600 + 30 * 60
  let amount = 0
  let volume = 0
  for (let i = 0; i < 10_000; i++) {
    at += 1
    if (at === 11 * 3600 + 30 * 60 + 1) at = 13 * 3600 + 1
    const time = `${pad(Math.floor(at / 3600))}:${pad(Math.floor(at / 60) % 60)}:${pad(at % 60)}`
    const close = round(base * (1 + 0.01 * Math.sin(i / 1400) + 0.003 * Math.sin(i / 260)), 2)
    const v = 20 + (i % 13) * 5
    amount += close * v
    volume += v
    out.push({ time, close, avg: round(amount / volume, 3), volume: v })
  }
  return out
}

const DAY = 86_400_000

/** 交易日的日期（跳过周六周日），从 2026-01-05 起 count 个。 */
export function tradingDates(count: number, from = Date.UTC(2026, 0, 5)): string[] {
  const out: string[] = []
  for (let t = from; out.length < count; t += DAY) {
    const day = new Date(t).getUTCDay()
    if (day !== 0 && day !== 6) out.push(new Date(t).toISOString().slice(0, 10))
  }
  return out
}

/** count 根日 K：收盘走一条正弦叠趋势，开盘贴着前收，影线长短交替；量随振幅。 */
export function demoCandles({
  count,
  start = 12,
  seed = 1,
  digits = 2,
  amplitude = 0.18,
}: {
  count: number
  start?: number
  seed?: number
  digits?: number
  amplitude?: number
}): CandleBar[] {
  const dates = tradingDates(count)
  const closeAt = (i: number) =>
    round(start * (1 + amplitude * Math.sin(i / 23 + seed) + 0.04 * Math.sin(i / 3.7 + seed * 2)), digits)
  let previous = closeAt(-1)
  return dates.map((time, i) => {
    const close = closeAt(i)
    const open = round(previous * (1 + 0.006 * Math.sin(i * 2.1 + seed)), digits)
    const body = Math.abs(close - open)
    const high = round(Math.max(open, close) + body * 0.4 + Math.abs(start) * 0.004 * (1 + (i % 3)), digits)
    const low = round(Math.min(open, close) - body * 0.3 - Math.abs(start) * 0.004 * (1 + ((i + 1) % 3)), digits)
    previous = close
    return {
      time,
      open,
      high,
      low,
      close,
      volume: Math.round(80_000 + 40_000 * Math.abs(Math.sin(i / 5 + seed)) + body * 1e5),
    }
  })
}

/** 连续一字涨停（开 = 高 = 低 = 收，每天 +10%）接两根跌停一字，再一根放量开板。 */
export function limitBoardCandles(): CandleBar[] {
  const dates = tradingDates(26)
  const out: CandleBar[] = []
  let close = 8
  dates.forEach((time, i) => {
    if (i < 16) {
      const next = round(close * (1 + 0.01 * Math.sin(i)), 2)
      out.push({
        time,
        open: close,
        high: round(Math.max(close, next) + 0.08, 2),
        low: round(Math.min(close, next) - 0.08, 2),
        close: next,
        volume: 60_000,
      })
      close = next
    } else if (i < 22) {
      const next = round(close * 1.1, 2)
      out.push({ time, open: next, high: next, low: next, close: next, volume: 3_000 })
      close = next
    } else if (i < 24) {
      const next = round(close * 0.9, 2)
      out.push({ time, open: next, high: next, low: next, close: next, volume: 2_000 })
      close = next
    } else {
      const next = round(close * 1.04, 2)
      out.push({
        time,
        open: round(close * 0.95, 2),
        high: round(close * 1.06, 2),
        low: round(close * 0.93, 2),
        close: next,
        volume: 260_000,
      })
      close = next
    }
  })
  return out
}
