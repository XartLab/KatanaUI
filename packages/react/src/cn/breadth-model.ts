// SPDX-License-Identifier: MIT
// 上涨占比表盘（BreadthDial，#434）的几何：上涨、平盘、下跌三段首尾相接铺满一圈（半圆或整环），上涨从起点开始。纯函数，件与性质测试共用。
// 功能取自复盘吧看盘工作台首屏的上涨占比表盘（只看功能），画法是我们的：段与段之间留一道缝，缝从段里扣，不挪段的起止。

import { DASH, readCnValue, type CnValue } from './value.ts'

export type BreadthKey = 'rising' | 'flat' | 'falling'

/** 上涨、平盘、下跌家数；各自是数或 { value, reason }。 */
export type BreadthCounts = Record<BreadthKey, CnValue>

/** 一段：占整圈的比例区间 [from, to)，0 到 1。 */
export type BreadthSegment = { key: BreadthKey; count: number; from: number; to: number }

export type BreadthShape = 'half' | 'ring'

/** 段的次序：上涨从起点（半圆的左端、整环的正上方）开始，接平盘，再接下跌。 */
export const BREADTH_ORDER: readonly BreadthKey[] = ['rising', 'flat', 'falling']

/**
 * 三段的比例区间与上涨占比。任何一个家数取不到、是负数，或总数不是正数：segments 为空、share 为 null（不猜，不当 0）。
 * 段首尾相接：第一段从 0 起，最后一段止于 1；家数为 0 的段长度为 0（照样在列表里，画的时候跳过）。
 */
export function breadthSegments(counts: BreadthCounts): {
  share: number | null
  total: number
  segments: BreadthSegment[]
} {
  const values = BREADTH_ORDER.map((key) => readCnValue(counts[key]).value)
  if (values.some((value) => value === null || value < 0)) return { share: null, total: 0, segments: [] }
  const total = values.reduce<number>((sum, value) => sum + value!, 0)
  if (!(total > 0)) return { share: null, total: 0, segments: [] }
  let at = 0
  const segments = BREADTH_ORDER.map((key, index) => {
    const count = values[index]!
    const from = at
    // 最后一段直接止于 1，免得浮点累加差一点点不闭合。
    const to = index === BREADTH_ORDER.length - 1 ? 1 : Math.min(1, at + count / total)
    at = to
    return { key, count, from, to }
  })
  return { share: values[0]! / total, total, segments }
}

/** 段间缝（两头各扣的一半）与最短可见段长，占整圈的比例：半圆 1° 缝、整环 1° 缝，最短段 1.5°。 */
const ARC_GAP: Record<BreadthShape, number> = { half: 0.5 / 180, ring: 0.5 / 360 }
const ARC_MIN: Record<BreadthShape, number> = { half: 1.5 / 180, ring: 1.5 / 360 }

/**
 * 画出来的弧段：非零家数的段长度一定大于 0。段间的缝从两头各扣一半；占比小到扣完没剩的段（<0.56%）至少画一个最短段长（1.5°），不足的部分从最长的那段借。
 * 只有一段非零时不留缝。家数为 0 的段不画。返回的 from / to 已扣过缝，直接给 breadthArc（gap 0）。纯函数。
 */
export function breadthDrawn(
  segments: readonly BreadthSegment[],
  shape: BreadthShape,
): { key: BreadthKey; from: number; to: number }[] {
  const live = segments.filter((segment) => segment.to - segment.from > 0)
  if (live.length === 0) return []
  const gap = live.length > 1 ? ARC_GAP[shape] : 0
  const min = ARC_MIN[shape]
  const lengths = live.map((segment) => segment.to - segment.from - 2 * gap)
  let borrowed = 0
  lengths.forEach((length, index) => {
    if (length < min) {
      borrowed += min - length
      lengths[index] = min
    }
  })
  if (borrowed > 0) {
    const largest = lengths.indexOf(Math.max(...lengths))
    lengths[largest] = Math.max(min, lengths[largest]! - borrowed)
  }
  let cursor = 0
  return live.map((segment, index) => {
    const from = cursor + gap
    const to = from + lengths[index]!
    cursor = to + gap
    return { key: segment.key, from, to }
  })
}

/** 占比写成百分数：一位小数；null 写「—」。 */
export const breadthPercent = (share: number | null): string => (share === null ? DASH : `${(share * 100).toFixed(1)}%`)

/** 画法常量（viewBox 单位）：半圆 100×54，整环 100×100；半径 40。 */
export const BREADTH_R = 40
export const BREADTH_VIEW: Record<BreadthShape, { width: number; height: number; cx: number; cy: number }> = {
  half: { width: 100, height: 54, cx: 50, cy: 50 },
  ring: { width: 100, height: 100, cx: 50, cy: 50 },
}

/** 比例 t（0 到 1）在弧上的点。半圆：从左端（t=0）经正上方到右端（t=1）；整环：从正上方顺时针一圈。 */
export function breadthPoint(t: number, shape: BreadthShape): { x: number; y: number } {
  const { cx, cy } = BREADTH_VIEW[shape]
  const angle = shape === 'half' ? Math.PI * (1 - t) : Math.PI / 2 - 2 * Math.PI * t
  return { x: cx + BREADTH_R * Math.cos(angle), y: cy - BREADTH_R * Math.sin(angle) }
}

/**
 * 一段弧的 path。gap 是段两头各扣掉的比例（缝的一半）；扣完不剩就返回空串（不画）。
 * 整环一段占满（≥ 0.9999）时拆成两个半弧，SVG 的 A 命令画不了起止重合的整圆。
 */
export function breadthArc(from: number, to: number, shape: BreadthShape, gap = 0): string {
  const a = from + gap
  const b = to - gap
  if (!(b - a > 1e-6)) return ''
  const p = (t: number) => breadthPoint(t, shape)
  const f = (n: number) => n.toFixed(2)
  const sweep = shape === 'half' ? (b - a) * 180 : (b - a) * 360
  if (shape === 'ring' && b - a >= 0.9999) {
    const s = p(0)
    const m = p(0.5)
    return `M ${f(s.x)} ${f(s.y)} A ${BREADTH_R} ${BREADTH_R} 0 1 1 ${f(m.x)} ${f(m.y)} A ${BREADTH_R} ${BREADTH_R} 0 1 1 ${f(s.x)} ${f(s.y)}`
  }
  const s = p(a)
  const e = p(b)
  return `M ${f(s.x)} ${f(s.y)} A ${BREADTH_R} ${BREADTH_R} 0 ${sweep > 180 ? 1 : 0} 1 ${f(e.x)} ${f(e.y)}`
}
