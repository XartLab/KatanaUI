// SPDX-License-Identifier: MIT
// TimePicker 的纯逻辑：时刻与分钟互转、按步长列出可选时刻（支持跨零点的时段）、不在格上的值该落到哪一格。

export type TimeRange = {
  /** Earliest time, HH:mm. */
  min?: string
  /** Latest time, HH:mm; earlier than min means the range runs past midnight. */
  max?: string
  /** Minutes between the listed times; 15 by default. */
  step?: number
}

const DAY = 1440

/** HH:mm → 当天第几分钟；写法不对返回 null。 */
export function toMinutes(time: string | undefined): number | null {
  const hit = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time ?? '')
  return hit ? Number(hit[1]) * 60 + Number(hit[2]) : null
}

export function toTime(minutes: number): string {
  const at = ((minutes % DAY) + DAY) % DAY
  return `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`
}

function bounds(range: TimeRange) {
  const from = toMinutes(range.min) ?? 0
  const until = toMinutes(range.max) ?? DAY - 1
  return { from, until: until < from ? until + DAY : until }
}

/** 从 min 起每隔 step 分钟一格，到 max 为止；max 早于 min 就是跨零点的时段。 */
export function timeOptions(range: TimeRange = {}): string[] {
  const { from, until } = bounds(range)
  const step = Math.max(1, Math.floor(range.step ?? 15) || 1)
  const out: string[] = []
  for (let at = from; at <= until; at += step) out.push(toTime(at))
  return out
}

export function inRange(time: string, range: TimeRange = {}): boolean {
  const at = toMinutes(time)
  if (at === null) return false
  const { from, until } = bounds(range)
  return (at >= from && at <= until) || (at + DAY >= from && at + DAY <= until)
}

/** 打开列表时先停在哪一格：正好在格上就是它，时段内不在格上是它前面最近的一格，时段外落到更近的一端。 */
export function nearestOption(options: readonly string[], time: string | undefined): string | undefined {
  const at = toMinutes(time)
  if (at === null) return options[0]
  const first = toMinutes(options[0]) ?? 0
  const offset = (value: number) => (value - first + DAY) % DAY
  const target = offset(at)
  const last = offset(toMinutes(options.at(-1)) ?? 0)
  if (target > last) return DAY - target <= target - last ? options[0] : options.at(-1)
  return options.findLast((option) => offset(toMinutes(option) ?? 0) <= target) ?? options[0]
}
