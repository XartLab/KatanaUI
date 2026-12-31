// SPDX-License-Identifier: MIT
import { clamp, pad } from '../lib/num.ts'
import type { Handoff, HandoffAgent } from './agent-handoffs.tsx'

type Leg = {
  item: Handoff
  index: number
  from: number
  to: number
  start: number
  end: number
  at: number
  until: number
  density: number
}
export type HandoffTimeline = { legs: Leg[]; seconds: number; runtime: number; count: number }

const positive = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n > 0 ? n : 0)
export const handoffTime = (seconds: number) => {
  const whole = Math.floor(positive(seconds))
  const fraction = Math.floor((seconds - whole) * 1000 + 1e-8)
  return Math.floor(whole / 60) + ':' + pad(whole % 60) + (fraction > 0 ? '.' + pad(fraction, 3) : '')
}

// 真实时间和演示进度分开。耗时极短或同时发生的步骤仍能定位，不能为了能看清而给回报虚增秒数。
export function handoffTimeline(
  agents: readonly HandoffAgent[],
  handoffs: readonly Handoff[],
  duration?: number,
  speed?: number,
): HandoffTimeline {
  const order = new Map(agents.map((agent, i) => [agent.id, i]))
  const legs: Leg[] = []
  let seconds = 0
  let peak = 0
  handoffs.forEach((item, index) => {
    const from = order.get(item.from)
    const to = order.get(item.to)
    if (from === undefined || to === undefined || from === to) return
    const start = seconds
    seconds += positive(item.seconds)
    peak = Math.max(peak, positive(item.value))
    legs.push({ item, index, from, to, start, end: seconds, at: 0, until: 0, density: 0 })
  })
  const runtime = positive(duration) || seconds / (positive(speed) || 14) || legs.length
  const minimum = positive(duration) ? Math.min(0.45 / runtime, 0.45 / legs.length) : 0
  const weights = legs.map(({ start, end }) => Math.max(minimum, (end - start) / seconds || 0.01 / legs.length))
  const sum = weights.reduce((a, b) => a + b, 0)
  let cursor = 0
  legs.forEach((leg, index) => {
    leg.at = cursor / sum
    cursor += weights[index]
    leg.until = cursor / sum
    leg.density = peak ? Math.sqrt(positive(leg.item.value) / peak) : 0
  })
  return { legs, seconds, runtime, count: agents.length }
}

export function handoffAt(model: HandoffTimeline, position: number) {
  const progress = clamp(positive(position), 0, 1)
  const index = Math.max(
    0,
    model.legs.findLastIndex((step) => step.at <= progress),
  )
  const leg = model.legs[index]
  const phase = leg ? (progress - leg.at) / (leg.until - leg.at) : 0
  const time = leg ? leg.start + (leg.end - leg.start) * phase : 0
  return { progress, index, phase, time, leg }
}
export type HandoffCursor = ReturnType<typeof handoffAt>

export function handoffProgress(model: HandoffTimeline, seconds: number) {
  if (!(seconds > 0) || !model.seconds) return 0
  if (seconds >= model.seconds) return 1
  const leg = model.legs.find((row) => row.end > seconds)!
  return leg.at + ((seconds - leg.start) / (leg.end - leg.start)) * (leg.until - leg.at)
}

export function handoffKey(model: HandoffTimeline, cursor: HandoffCursor, key: string) {
  if (!cursor.leg) return
  if (key === 'Home') return 0
  if (key === 'End') return 1
  if (key === 'ArrowRight' || key === 'ArrowUp') return cursor.leg.until
  if (key === 'ArrowLeft' || key === 'ArrowDown')
    return cursor.phase > 0 ? cursor.leg.at : (model.legs[cursor.index - 1]?.at ?? 0)
}

// 刷新报价或追加回报时沿用当前这一步的相位。裁剪历史后找不到这一步才回退到原始时刻。
export function retainHandoff(model: HandoffTimeline, cursor: HandoffCursor) {
  const old = cursor.leg
  if (!old) return 0
  const leg =
    old.item.id === undefined ? model.legs[cursor.index] : model.legs.find((row) => row.item.id === old.item.id)
  return leg ? leg.at + (leg.until - leg.at) * cursor.phase : handoffProgress(model, cursor.time)
}
