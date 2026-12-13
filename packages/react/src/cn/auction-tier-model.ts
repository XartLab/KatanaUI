// SPDX-License-Identifier: MIT
// 竞价评分分档（AuctionTierFilter，#434）的纯函数：分数按调用方给的下限分进几档（常见五档），数每档几只、按档筛。
// 功能取自复盘吧「竞价牛」的信号分档（只看功能：它分四档、可按最低分筛），档名、下限与分数都由调用方给，包里不带评分算法。

/** 一档：key、名字、下限（分数 ≥ min 落进这一档）。从高到低排；最后一档的下限可以写 -Infinity 兜底。 */
export type AuctionTier = { key: string; label: string; min: number }

/**
 * 分数落在哪一档：从高到低找第一个 min ≤ score 的；分数取不到（null、NaN）或比最低一档还低，返回 null（不硬塞进最低档）。
 * tiers 不必排好序，这里按 min 从高到低看。纯函数。
 */
export function auctionTierOf(score: number | null | undefined, tiers: readonly AuctionTier[]): string | null {
  if (typeof score !== 'number' || Number.isNaN(score)) return null
  const sorted = tiers.toSorted((a, b) => b.min - a.min)
  return sorted.find((tier) => score >= tier.min)?.key ?? null
}

/** 没落进任何一档的行（tierOf 返回 null）在筛选里用的档名，对应 AuctionTierFilter 的 none 药丸。 */
export const AUCTION_TIER_NONE = 'none'

/** 每档几只（按 tiers 的次序），外加没落进任何一档的只数。调用方已给档位的行用 tierOf 取，不给就按分数分。纯函数。 */
export function auctionTierCounts<Row>(
  rows: readonly Row[],
  tiers: readonly AuctionTier[],
  tierOf: (row: Row) => string | null,
): { counts: Record<string, number>; none: number } {
  const counts: Record<string, number> = Object.fromEntries(tiers.map((tier) => [tier.key, 0]))
  let none = 0
  for (const row of rows) {
    const key = tierOf(row)
    if (key !== null && Object.hasOwn(counts, key)) counts[key]!++
    else none++
  }
  return { counts, none }
}

/** 按选中的档筛：一个都没选是全部；选了 none（AUCTION_TIER_NONE）就含没落档的行（tierOf 返回 null）。保持原次序。纯函数。 */
export function filterByTier<Row>(
  rows: readonly Row[],
  picked: readonly string[],
  tierOf: (row: Row) => string | null,
): Row[] {
  if (picked.length === 0) return [...rows]
  const set = new Set(picked)
  return rows.filter((row) => {
    const key = tierOf(row)
    return set.has(key ?? AUCTION_TIER_NONE)
  })
}

/** 第几档的强度（1 到 n，最高档是 n），给档位药丸前面的强度格用；找不到是 0。纯函数。 */
export function auctionTierLevel(key: string | null, tiers: readonly AuctionTier[]): number {
  if (key === null) return 0
  const sorted = tiers.toSorted((a, b) => b.min - a.min)
  const index = sorted.findIndex((tier) => tier.key === key)
  return index < 0 ? 0 : sorted.length - index
}
