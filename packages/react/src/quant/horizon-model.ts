// SPDX-License-Identifier: MIT
// 地平线图（horizon chart）的分带（纯函数）：把一列带正负的数折成几条叠起来的窄带。
// 满刻度 max 平分成 bands 份，每份 unit = max / bands；第 k 条带（从 0 数）装 |值| 落在 [k * unit, (k + 1) * unit) 里的那一截，高度占整行的 0 到 1，
// 超过 max 的按满高画（上限夹住，不外溢）。正的和负的各一套，画在同一条基线上、靠颜色区分。非有限数当 0。
// 带数默认 3：Heer、Kong、Agrawala《Sizing the Horizon》（CHI 2009）实验里比较了 2 到 4 带；具体哪一档最好，我们没读到原文，写「待核对」，所以带数留成属性。

export const HORIZON_BANDS = 3

export type HorizonBandHeights = {
  /** positive[k][i]：第 k 条带在第 i 个点上的高度（0 到 1）。 */
  positive: number[][]
  negative: number[][]
}

export function horizonBands(
  values: readonly (number | null)[],
  max: number,
  bands = HORIZON_BANDS,
): HorizonBandHeights {
  const unit = max > 0 ? max / bands : 0
  const make = (sign: 1 | -1) =>
    Array.from({ length: bands }, (_, k) =>
      values.map((value) => {
        if (value === null || !Number.isFinite(value) || unit === 0 || value * sign <= 0) return 0
        return Math.min(1, Math.max(0, (value * sign - k * unit) / unit))
      }),
    )
  return { positive: make(1), negative: make(-1) }
}

/** 一批行共用的满刻度：所有行 |值| 的最大值。 */
export function horizonMax(rows: readonly (readonly (number | null)[])[]): number {
  let max = 0
  for (const row of rows)
    for (const value of row) if (value !== null && Number.isFinite(value)) max = Math.max(max, Math.abs(value))
  return max
}

/** 值最小那一档的浓度。依据：2026-12-24 在 Graphite 底上看图定，再低就和底分不开（#552）。 */
const FAINTEST = 0.5

/**
 * 第 k 条带的浓度（0 到 1）。最里一档（值最大）用全饱和的发散色，面积小、一眼看得到；其余几档用 -200，从 FAINTEST 到 1 均匀递进。
 * 只有一档时用 -200 的实色。
 */
export function bandLevel(k: number, bands: number): number {
  // 用 -200 的有 bands − 1 档，最后一档到实色；最里一档总是实色。
  if (k >= bands - 1) return 1
  return bands <= 2 ? FAINTEST : FAINTEST + ((1 - FAINTEST) * k) / (bands - 2)
}

/** 第 k 条带自己画多浓：它底下已经垫着前 k 条，只补差的那一截，叠好正好是 bandLevel(k)。 */
export function bandOpacity(k: number, bands: number): number {
  const under = k === 0 ? 0 : bandLevel(k - 1, bands)
  return under >= 1 ? 1 : 1 - (1 - bandLevel(k, bands)) / (1 - under)
}
