// SPDX-License-Identifier: MIT
// 全页共用的帧时钟：所有点阵场挂在同一个 requestAnimationFrame 上，一屏几十个也只有一个循环；没人订阅时停掉。
export type FrameFn = (now: number) => void

const subscribers = new Set<FrameFn>()
let raf = 0

const loop = (now: number) => {
  for (const fn of subscribers) fn(now)
  raf = subscribers.size > 0 ? requestAnimationFrame(loop) : 0
}

export function subscribeFrame(fn: FrameFn): () => void {
  subscribers.add(fn)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0 && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

/** 当前挂在时钟上的点阵场个数（文档站「性能」页显示用）。 */
export const activeFieldCount = (): number => subscribers.size
