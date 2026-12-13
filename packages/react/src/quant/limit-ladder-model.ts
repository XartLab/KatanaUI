// SPDX-License-Identifier: MIT
// 连板天梯的汇总读数（纯函数，#433「梯队五项」）：最高板、首板宽度、2 板以上宽度、晋级率、梯队完整度。
// 口径照 tick-stock-panel 的 backend/app/services/market_phase.py（MIT，读于提交 f7d48054）：只算封住的票（status sealed）；
// 首板宽度 = 1 板封住的只数；2 板以上 = 2 板及以上封住的只数；梯队完整度 = 2 板到最高板之间有封住的票的档数 /（最高板 − 1）。
// 跟它不同的一处：最高板不到 3 时它写 0，这里写 null（「—」，不适用），免得把「只有首板」读成「梯队断了」。

/** 一层：板位与这一层每只票的状态。 */
export type LadderTier = { board: number; items: readonly { status: string }[] }

export type LadderStats = {
  /** 封住的只数。 */
  sealed: number
  /** 有票的最高板位；没有层是 null。 */
  highest: number | null
  /** 1 板封住的只数。 */
  firstBoard: number
  /** 2 板及以上封住的只数。 */
  ge2: number
  /** 晋级率（0 到 100 的整数）：各层晋级只数之和 / 候选只数之和；没有候选是 null。 */
  promoteRate: number | null
  /** 梯队完整度（0 到 1）：2 板到封住的最高板之间，有封住的票的档数 / (最高板 − 1)；最高板不到 3 是 null。 */
  completeness: number | null
}

export function ladderStats(
  tiers: readonly (LadderTier & { promoted?: readonly [number, number] | [number, number] })[],
): LadderStats {
  const sealedAt = (tier: LadderTier) => tier.items.filter((item) => item.status === 'sealed').length
  let sealed = 0
  let firstBoard = 0
  let ge2 = 0
  let done = 0
  let total = 0
  let top = 0
  const filled = new Set<number>()
  for (const tier of tiers) {
    const n = sealedAt(tier)
    sealed += n
    if (tier.board === 1) firstBoard += n
    if (tier.board >= 2) ge2 += n
    if (n > 0 && tier.board >= 2) filled.add(tier.board)
    if (n > 0) top = Math.max(top, tier.board)
    done += tier.promoted?.[0] ?? 0
    total += tier.promoted?.[1] ?? 0
  }
  const highest = tiers.length === 0 ? null : Math.max(...tiers.map((tier) => tier.board))
  const completeness = top >= 3 ? [...filled].filter((b) => b <= top).length / (top - 1) : null
  return {
    sealed,
    highest,
    firstBoard,
    ge2,
    promoteRate: total > 0 ? Math.round((done / total) * 100) : null,
    completeness,
  }
}
