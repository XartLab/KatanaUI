// SPDX-License-Identifier: MIT
// 图表契约的最坏情况数据（break-ui：真实会遇到的最坏值，不是随机乱码）：文档站的模式页与组件截图共用一份，
// 做成文档页示例加截图，不做开发开关。名字都是 40 个字、只在末尾几个字不同（中间截断才分得开）；序列用固定种子，每次一样。

/** 一条序列名的长度：策略名带上标的、因子、周期、版本，四十个字是实际会写出来的长度。 */
export const WORST_NAME_LENGTH = 40

const PREFIX = 'multi-factor-momentum-lowvol-csi300-'

/** 第 i 条（从 0 数）序列的名字：36 个字的公共前缀，加版本号与「月频」的 m，正好 40 个字，只有倒数第四到第二个字不同。 */
export const worstSeriesName = (index: number): string => `${PREFIX}v${String(index + 1).padStart(2, '0')}m`

/** 固定种子的伪随机（mulberry32），同一个 seed 每次一样。 */
function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** count 条序列、每条 points 个点的随机游走，从 0 起步。 */
export function worstSeriesValues(count: number, points: number, seed = 7): number[][] {
  return Array.from({ length: count }, (_, line) => {
    const next = random(seed + line * 101)
    let value = 0
    return Array.from({ length: points }, (_, i) => {
      if (i > 0) value += (next() - 0.47) * 2
      return +value.toFixed(3)
    })
  })
}

/** 季节性图的最坏情况：count 年，每年每 6 天一个点，相对年初的涨跌幅（%）。 */
export function worstSeasonalYears(count: number, firstYear = 2007) {
  return worstSeriesValues(count, 61, 11).map((values, i) => ({
    year: firstYear + i,
    points: values.map((pct, k) => ({ day: Math.min(364, k * 6), pct })),
  }))
}
