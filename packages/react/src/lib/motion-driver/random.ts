// SPDX-License-Identifier: MIT
// 统一随机源（#589 A1）：全库组件不再直接调 Math.random()，测试与截图可通过 seedRandom 定住随机序列。

/** 确定性伪随机（Mulberry32），返回 [0, 1) 区间浮点数。 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let active: (() => number) | null = null

/** 读一个 [0, 1) 随机数；未设种子时透传 Math.random()，测试里 seedRandom 后可完全复现。 */
export function clockRandom(): number {
  return active ? active() : Math.random()
}

/** 安装确定性随机种子（传 null 恢复 Math.random()）；返回还原到之前状态的函数。 */
export function seedRandom(seed: number | null): () => void {
  const previous = active
  active = seed === null ? null : createRandom(seed)
  return () => {
    active = previous
  }
}

/** 恢复系统 Math.random()。 */
export function resetRandom(): void {
  active = null
}
