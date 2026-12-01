// SPDX-License-Identifier: MIT
/**
 * DerivativesBoard: the 「交易数据」 board, a grid of up to six derivatives cards (OKX perpetual page, XartLab/KatanaUI#245).
 * 交易数据看板：六张卡的网格（持仓量及成交量、资金费率、主动买卖量、多空账户比、精英多空趋向、合约基差），每张自己的周期按钮。
 * 数据按卡给：缺哪张就显示那张的空态，不画假数。一行放几张由容器宽决定（每张最窄 minCardWidth）。
 * 图表契约接入（#291）：六张卡默认互相联动，但只在同一周期时（组名是「看板的组 + 周期」，切了周期的那张自动退出）；linkGroup 给 null 关掉，
 * 给字符串就用它当看板的组（再接别的图时，那些图按 `${linkGroup}:${周期}` 入组）。加载、出错、阈值按卡给。
 */
import { useId, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import type { ChartErrorInfo } from '../../lib/chart/chart-kit/chart-status.ts'
import type { ChartThresholdSpec } from '../../lib/chart/chart-kit/chart-threshold-model.ts'
import { DerivativesCard, type DerivativesCardCommon } from './derivatives-card.tsx'
import { DERIVATIVES_KINDS, type DerivativesData, type DerivativesKind } from './derivatives-model.ts'

export type DerivativesBoardProps = Omit<
  DerivativesCardCommon,
  'periods' | 'period' | 'defaultPeriod' | 'loading' | 'error' | 'thresholds' | 'linkGroup'
> & {
  /** Loading: true for every card, or by kind. 加载：全部或按卡。 */
  loading?: boolean | Partial<Record<DerivativesKind, boolean>>
  /** Error of a card, by kind. 按卡的出错。 */
  error?: Partial<Record<DerivativesKind, ChartErrorInfo>>
  /** Thresholds of a card, by kind (e.g. extreme funding rates). 按卡的阈值。 */
  thresholds?: Partial<Record<DerivativesKind, readonly ChartThresholdSpec[]>>
  /**
   * Base link group: cards showing the same period link to each other through `${linkGroup}:${period}`. Defaults to a group of its own; null turns linking off.
   * 看板的联动组：同一周期的卡互相联动；默认自带一个组，null 关掉。
   */
  linkGroup?: string | null
  /** The series of each card; a card with no entry (or an empty one) shows its own empty state. */
  data?: { [K in DerivativesKind]?: DerivativesData[K] | null }
  /** Which cards to draw and in what order; all six by default. */
  kinds?: readonly DerivativesKind[]
  /** Period ids each card offers, by kind; the defaults of the card where a kind is missing. */
  periods?: Partial<Record<DerivativesKind, readonly string[]>>
  /** Selected period of each card (controlled), by kind; a kind left out is uncontrolled. */
  period?: Partial<Record<DerivativesKind, string>>
  /** Initial period of each card when uncontrolled, by kind. */
  defaultPeriod?: Partial<Record<DerivativesKind, string>>
  /** Narrowest a card gets before the grid drops a column, in px; 360 by default. */
  minCardWidth?: number
}

export function DerivativesBoard({
  data = {},
  kinds = DERIVATIVES_KINDS,
  periods,
  period,
  defaultPeriod,
  minCardWidth = 360,
  loading,
  error,
  thresholds,
  linkGroup,
  labels,
  className,
  ...common
}: DerivativesBoardProps) {
  const own = useId()
  const base = linkGroup === undefined ? `derivatives${own}` : linkGroup
  const groupOf = base === null ? null : (period: string | null) => (period === null ? null : `${base}:${period}`)
  return (
    <section
      className={cn('k-deriv', className)}
      data-slot="derivatives-board"
      aria-label={labels.region}
      style={{ '--k-deriv-min': `${minCardWidth}px` } as CSSProperties}
    >
      {kinds.map((kind) => (
        <DerivativesCard
          key={kind}
          {...({
            ...common,
            kind,
            data: data[kind],
            labels,
            periods: periods?.[kind],
            period: period?.[kind],
            defaultPeriod: defaultPeriod?.[kind],
            loading: typeof loading === 'boolean' ? loading : loading?.[kind],
            error: error?.[kind],
            thresholds: thresholds?.[kind],
            linkGroup: groupOf,
          } as Parameters<typeof DerivativesCard>[0])}
        />
      ))}
    </section>
  )
}
