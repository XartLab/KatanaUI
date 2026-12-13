// SPDX-License-Identifier: MIT
// 涨停瀑布图（LimitUpWaterfall，#434）的纯函数：封板 / 炸板事件按分钟归桶，逐桶累计「在板家数」，每桶一根浮柱（从上一桶的在板数起，封板往上加、炸板往下落）。
// 功能取自复盘吧看盘工作台的「涨停瀑布图」（只看功能：按分钟累计涨停家数、含炸板回落），画法与口径是我们的。
// 口径：每只票是一个状态机（不在板 → 封板 → 炸板 → 回封 …），重复的封板（已在板又报封板）与没封过的炸板不计，所以在板数永远 ≥ 0、≤ 票数。
// 时间：09:30 前（集合竞价、竞价封板的一字）并进 09:30 那一桶；午休里的时刻并进 11:30；早于 09:15、晚于 15:00、写不对的丢掉并计数。
// 跟 LimitUpTimeline 联动：两边都用 waterfallBucketOf 把时刻换成桶，同一个桶就是同一处高亮。

import { intradayX } from './intraday-series-model.ts'
import { formatClock, parseClock } from './session.ts'

export type LimitUpEventKind = 'seal' | 'break'

/** 一个事件：哪只票、几点、封板还是炸板（回封也写 seal）。 */
export type LimitUpEvent = { code: string; time: string; kind: LimitUpEventKind }

export type WaterfallBucket = {
  /** 「10:14」，也是桶的 key。 */
  key: string
  /** 桶的分钟数（自 0 点起，整数）。 */
  minutes: number
  /** 在 09:30–15:00 轴上的位置，0 到 1（午休压成缝，同 IntradaySeries）。 */
  x: number
  /** 这一分钟新封板（含回封）几只。 */
  sealed: number
  /** 这一分钟炸板几只。 */
  broken: number
  /** 桶前在板几只。 */
  before: number
  /** 桶后在板几只 = before + sealed − broken。 */
  after: number
  /** 浮柱顶：before + sealed（先封后炸的画法）。 */
  top: number
}

export type Waterfall = {
  buckets: WaterfallBucket[]
  /** 收尾时在板几只。 */
  total: number
  /** 一天里浮柱最高处（纵轴的上界）。 */
  peak: number
  /** 计入的封板次数与炸板次数。 */
  sealed: number
  broken: number
  /** 丢掉的事件：时刻写不对或不在交易时间内。 */
  dropped: number
  /** 不计的事件：重复封板、没封过的炸板。 */
  ignored: number
}

const OPEN = 9 * 60 + 30
const MORNING_END = 11 * 60 + 30
const AFTERNOON = 13 * 60
const CLOSE = 15 * 60
const AUCTION_FROM = 9 * 60 + 15

/** 时刻（分钟数）归到哪一桶：09:15–09:30 → 09:30；午休 → 11:30；09:30–15:00 取整分钟；其余 null。纯函数。 */
export function waterfallBucketOf(minutes: number | null): number | null {
  if (minutes === null || !Number.isFinite(minutes)) return null
  if (minutes < AUCTION_FROM || minutes > CLOSE) return null
  if (minutes < OPEN) return OPEN
  if (minutes > MORNING_END && minutes < AFTERNOON) return MORNING_END
  return Math.floor(minutes)
}

/** 把事件排成瀑布。同一时刻的事件照传进来的次序处理。纯函数。 */
export function limitUpWaterfall(events: readonly LimitUpEvent[] | null | undefined): Waterfall {
  const list: { at: number; bucket: number; index: number; event: LimitUpEvent }[] = []
  let dropped = 0
  ;(events ?? []).forEach((event, index) => {
    const at = parseClock(event.time)
    const bucket = waterfallBucketOf(at)
    if (at === null || bucket === null || (event.kind !== 'seal' && event.kind !== 'break')) {
      dropped++
      return
    }
    list.push({ at, bucket, index, event })
  })
  list.sort((a, b) => a.at - b.at || a.index - b.index)
  const onBoard = new Set<string>()
  const byBucket = new Map<number, { sealed: number; broken: number }>()
  let ignored = 0
  let sealed = 0
  let broken = 0
  for (const { bucket, event } of list) {
    const slot = byBucket.get(bucket) ?? { sealed: 0, broken: 0 }
    if (event.kind === 'seal') {
      if (onBoard.has(event.code)) {
        ignored++
        continue
      }
      onBoard.add(event.code)
      slot.sealed++
      sealed++
    } else {
      if (!onBoard.has(event.code)) {
        ignored++
        continue
      }
      onBoard.delete(event.code)
      slot.broken++
      broken++
    }
    byBucket.set(bucket, slot)
  }
  let level = 0
  let peak = 0
  const buckets: WaterfallBucket[] = [...byBucket.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([minutes, slot]) => {
      const before = level
      const top = before + slot.sealed
      const after = top - slot.broken
      level = after
      peak = Math.max(peak, top)
      return {
        key: formatClock(minutes),
        minutes,
        x: intradayX(minutes)!,
        sealed: slot.sealed,
        broken: slot.broken,
        before,
        after,
        top,
      }
    })
  return { buckets, total: level, peak, sealed, broken, dropped, ignored }
}

/** 在板数的台阶线（viewBox 坐标）：每桶后的在板数一直保持到下一桶，最后一桶保持到 xEnd（现在或收盘）。纯函数。 */
export function waterfallLevelPath(
  buckets: readonly WaterfallBucket[],
  x: (ratio: number) => number,
  y: (count: number) => number,
  xEnd = 1,
): string {
  if (buckets.length === 0) return ''
  const f = (n: number) => n.toFixed(2)
  let d = `M${f(x(buckets[0]!.x))} ${f(y(buckets[0]!.after))}`
  for (let i = 1; i < buckets.length; i++) d += `H${f(x(buckets[i]!.x))}V${f(y(buckets[i]!.after))}`
  const last = buckets[buckets.length - 1]!
  return `${d}H${f(x(Math.max(last.x, xEnd)))}`
}

/** 指针横坐标（0 到 1）最近的桶；没有桶 null。纯函数。 */
export function nearestBucket(buckets: readonly WaterfallBucket[], ratio: number): number | null {
  if (buckets.length === 0) return null
  let best = 0
  for (let i = 1; i < buckets.length; i++) {
    if (Math.abs(buckets[i]!.x - ratio) < Math.abs(buckets[best]!.x - ratio)) best = i
  }
  return best
}
