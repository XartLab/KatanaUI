// SPDX-License-Identifier: MIT
// HoloDepth 文档页的模拟盘口（只给 gallery 用，不进包）：生成逻辑照 XartLab/design-pipeline examples/computed-sheets-kit/build/holo-depth.cjs，
// 同一个 Lehmer 随机数（种子 43）、同一个公式：10 档，每档基量 40 + 22k + 18·sin(t/5 + k)，买侧 ×1.15，卖六档从第 15 刻起放大 3 倍（墙）；
// 中间价是步长 ±0.125 的随机游走。原件的 mid 是 0 附近的偏移，这里加在 403.21 上并缩到 0.04 一步，读数像个价格。
import type { HoloDepthSnapshot } from '../src/index.ts'

export const HOLO_LEVELS = 10
export const HOLO_SNAPSHOTS = 46
const BASE_MID = 403.21

/** 原件的 Lehmer 生成器（common.cjs 的 rng）：种子相同，序列相同。 */
export function lehmer(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export type HoloSim = { t: number; walk: number; rng: () => number; snapshots: HoloDepthSnapshot[] }

function step(sim: HoloSim): HoloDepthSnapshot {
  const { t, rng } = sim
  sim.walk += (rng() - 0.5) * 0.25
  const bid: number[] = []
  const ask: number[] = []
  for (let k = 1; k <= HOLO_LEVELS; k += 1) {
    const b = 40 + 22 * k + 18 * Math.sin(t / 5 + k)
    bid.push(b * (0.7 + 0.6 * rng()) * 1.15)
    ask.push(b * (0.7 + 0.6 * rng()) * (k === 6 && t > 14 ? 3 : 1))
  }
  sim.t += 1
  return { mid: Math.round((BASE_MID + sim.walk * 0.16) * 100) / 100, bid, ask }
}

/**
 * 固定种子的一串快照（新的在后）。原件把 t=0 画在最前（最亮、离相机最近），卖墙在 t>14 的后半段；
 * 件约定新的在后、画在最前，所以开场这一窗按原件的顺序倒过来放，构图与原图一致。之后每走一步都接着原件的公式往下生成（t 从 46 起，墙一直在）。
 */
export function startHoloSim(seed = 43, count = HOLO_SNAPSHOTS): HoloSim {
  const sim: HoloSim = { t: 0, walk: 0, rng: lehmer(seed), snapshots: [] }
  for (let i = 0; i < count; i += 1) sim.snapshots.push(step(sim))
  sim.snapshots.reverse()
  return sim
}

/** 走一步：追加一个新快照、丢掉最旧的（窗口长度不变）。 */
export function advanceHoloSim(sim: HoloSim): HoloSim {
  const next: HoloSim = { ...sim }
  const snap = step(next)
  next.snapshots = [...sim.snapshots.slice(1), snap]
  return next
}

/**
 * 最坏情况：8 位小数的币价、50 档、单侧全 0、负数与 NaN、极大量（1e12）、一刻停牌（mid 是 NaN，被丢掉）、超长带 *ST 的名字。
 * 件要照常画出能画的部分，不崩、不出 NaN 路径。
 */
export function worstHoloSnapshots(): HoloDepthSnapshot[] {
  const rng = lehmer(7)
  return Array.from({ length: 80 }, (_, t) => {
    const bid = Array.from({ length: 50 }, (_, k) => (k % 7 === 3 ? Number.NaN : k % 11 === 5 ? -500 : rng() * 1e12))
    const ask = Array.from({ length: 50 }, () => (t % 2 ? 0 : rng() * 3))
    return { mid: t === 40 ? Number.NaN : 0.00001234 + t * 1e-8, bid, ask }
  })
}
