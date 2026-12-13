// SPDX-License-Identifier: MIT
import { cn } from '../lib/cn.ts'
import { ChipGroup } from '../patterns/chip-group.tsx'
import { AUCTION_TIER_NONE, auctionTierLevel, type AuctionTier } from './auction-tier-model.ts'
import { cnLabelsZh, type AuctionTierLabels } from './labels.ts'

// 竞价评分分档药丸（#434）：一排可开关的药丸，一档一个（档名、只数），前面一个强度格（几格亮 = 第几档，最高档全亮）；多选，点了按档筛竞价表。
// 就是 ChipGroup（同一套按下态、方向键、超长截断），加了 lead 强度格。功能取自复盘吧「竞价牛」的信号分档（只看功能），档名、下限、分数与只数都由调用方给，包里不带评分。
// 竞价表「点行看这一只」的功能另参照 TSP 的 AuctionScanCard（tick-stock-panel，MIT，提交 f7d48054，2026-12-13 读，只取功能、没搬代码与样子，见 NOTICE 第 20 条）。
// 分档与计数用 auctionTierOf / auctionTierCounts / filterByTier（纯函数）；没落档的行（未评分）给了 none 就多一个药丸。

export type AuctionTierFilterProps = {
  /**
   * The tiers from high to low (usually five), with their minimum scores.
   * 档位，从高到低（常见五档），各带下限分。
   */
  tiers: readonly AuctionTier[]
  /**
   * Rows in each tier (by tier key), as auctionTierCounts returns.
   * 每档几只（按档位 key），auctionTierCounts 的结果。
   */
  counts: Readonly<Record<string, number>>
  /**
   * Rows that fall in no tier (no score); a chip keyed "none" is added when given.
   * 没落进任何一档的只数（未评分）；给了就多一个 key 为 none 的药丸。
   */
  none?: number
  /**
   * Picked tier keys (controlled); empty means all.
   * 选中的档（受控）；空是全部。
   */
  value: readonly string[]
  /**
   * Called with the new picked tier keys.
   * 选中的档变了的回调。
   */
  onValueChange: (value: string[]) => void
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: AuctionTierLabels
  /** Extra class names. */
  className?: string
}

export { AUCTION_TIER_NONE }

function LevelMeter({ level, of }: { level: number; of: number }) {
  return (
    <span className="k-cntier-meter" data-level={level}>
      {Array.from({ length: of }, (_, index) => (
        <i key={index} data-on={index < level ? '' : undefined} />
      ))}
    </span>
  )
}

export function AuctionTierFilter({
  tiers,
  counts,
  none,
  value,
  onValueChange,
  labels = cnLabelsZh.auctionTier,
  className,
}: AuctionTierFilterProps) {
  const ordered = tiers.toSorted((a, b) => b.min - a.min)
  const items = ordered.map((tier) => {
    const level = auctionTierLevel(tier.key, tiers)
    return {
      value: tier.key,
      label: tier.label,
      count: counts[tier.key] ?? 0,
      lead: <LevelMeter level={level} of={ordered.length} />,
    }
  })
  if (none !== undefined)
    items.push({
      value: AUCTION_TIER_NONE,
      label: labels.none,
      count: none,
      lead: <LevelMeter level={0} of={ordered.length} />,
    })
  return (
    <ChipGroup
      className={cn('k-cntier', className)}
      items={items}
      value={value}
      onValueChange={onValueChange}
      label={labels.group}
      labels={{ clear: labels.clear }}
    />
  )
}
