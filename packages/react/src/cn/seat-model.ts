// SPDX-License-Identifier: MIT
// 龙虎榜席位（SeatTable，#110）的纯函数：取前几名、算净额、算合计。金额单位是元，取不到是 null，不写 0。

import { toneOf } from '../lib/chart/format/change.ts'

export type Seat = {
  /**
   * Stable record ID shared across rankings. Without it, only identical objects are merged.
   * 跨榜重复展示同一份记录时传相同 ID。省略时只合并同一对象，显示名不标识席位。
   */
  id?: string
  /** Seat name (a brokerage branch or the institutional seat). */
  name: string
  /**
   * Hot-money tag of the seat, written by the caller; leave it out for unknown seats.
   * 游资标签，由调用方给；不认识的席位不给。
   */
  tag?: string
  /** Amount bought in yuan; null when unavailable. */
  buy?: number | null
  /** Amount sold in yuan; null when unavailable. */
  sell?: number | null
}

export type SeatSide = 'buy' | 'sell'

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/**
 * 取某一侧金额最大的前 limit 个席位（默认 5）：买入侧按买入额从大到小，卖出侧按卖出额从大到小；
 * 该侧金额取不到的席位排在最后（不丢，不当 0）；同额保持传入次序。
 */
export function rankSeats(seats: readonly Seat[], side: SeatSide, limit = 5): Seat[] {
  const size = Math.max(0, Math.floor(limit))
  return seats
    .map((seat, index) => ({ seat, index, amount: seat[side] }))
    .sort((a, b) => {
      const known = Number(finite(b.amount)) - Number(finite(a.amount))
      if (known !== 0) return known
      if (finite(a.amount) && finite(b.amount) && a.amount !== b.amount) return b.amount - a.amount
      return a.index - b.index
    })
    .slice(0, size)
    .map((entry) => entry.seat)
}

/** 一个席位的净额 = 买入 − 卖出；任一方取不到就是 null（不拿 0 凑）。 */
export function seatNet(seat: Seat): number | null {
  return finite(seat.buy) && finite(seat.sell) ? seat.buy - seat.sell : null
}

/** 一侧席位某一列的合计：全部取不到是 null，部分取不到只加有的。 */
export function seatTotal(seats: readonly Seat[], field: SeatSide | 'net'): number | null {
  const values = seats.map((seat) => (field === 'net' ? seatNet(seat) : seat[field])).filter(finite)
  return values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0)
}

/** 席位类别：游资、机构专用、北向（沪股通 / 深股通）、量化、其他。 */
export type SeatTagKind = 'hot-money' | 'institution' | 'northbound' | 'quant' | 'other'

/** 席位标签：显示的字（游资昵称、「机构专用」等）与类别。 */
export type SeatTag = { label: string; kind: SeatTagKind }

/**
 * 席位标签表：键是席位名（跟 Seat.name 全等），由调用方维护（游资昵称表是用户自己的配置，2026-11-30）。
 * 件不内置任何昵称。
 */
export type SeatTagTable = Readonly<Record<string, SeatTag>>

export const SEAT_TAG_KINDS: readonly SeatTagKind[] = ['hot-money', 'institution', 'northbound', 'quant', 'other']

/** 一个席位的标签：表里有就用表里的；没有而席位自带 tag 字符串的，当游资标签（旧写法，#110）；都没有是 null。 */
export function seatTagOf(seat: Seat, table?: SeatTagTable): SeatTag | null {
  const fromTable = table && Object.hasOwn(table, seat.name) ? table[seat.name] : undefined
  if (fromTable && fromTable.label.trim() !== '') return fromTable
  if (seat.tag && seat.tag.trim() !== '') return { label: seat.tag, kind: 'hot-money' }
  return null
}

/** 两侧席位里出现过的类别与席位数，按 SEAT_TAG_KINDS 的固定次序；同一席位在两侧都上榜只算一次。 */
export function seatTagKinds(seats: readonly Seat[], table?: SeatTagTable): { kind: SeatTagKind; count: number }[] {
  const byKind = new Map<SeatTagKind, Set<string | Seat>>()
  for (const seat of seats) {
    const tag = seatTagOf(seat, table)
    if (!tag) continue
    let ids = byKind.get(tag.kind)
    if (!ids) {
      ids = new Set()
      byKind.set(tag.kind, ids)
    }
    ids.add(seat.id ?? seat)
  }
  return SEAT_TAG_KINDS.filter((kind) => byKind.has(kind)).map((kind) => ({ kind, count: byKind.get(kind)!.size }))
}

/**
 * 某一类席位的净额：相同 ID（未传时为同一对象）只取第一条，各自买入 − 卖出再相加；
 * 没有该类席位、或该类席位净额全取不到，是 null。
 */
export function seatKindNet(seats: readonly Seat[], kind: SeatTagKind, table?: SeatTagTable): number | null {
  const seen = new Set<string | Seat>()
  let total: number | null = null
  for (const seat of seats) {
    const id = seat.id ?? seat
    if (seen.has(id) || seatTagOf(seat, table)?.kind !== kind) continue
    seen.add(id)
    const net = seatNet(seat)
    if (net !== null) total = (total ?? 0) + net
  }
  return total
}

/** 金额的方向：按两位小数舍入之后正涨、负跌，零（含浮点累加出的 −2.78e-17）或取不到是 flat；跟 formatCnAmount 写出来的号一致。 */
export const amountTone = (value: number | null): 'up' | 'down' | 'flat' => toneOf(value, 2)
