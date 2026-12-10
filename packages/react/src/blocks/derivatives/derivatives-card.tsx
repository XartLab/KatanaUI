// SPDX-License-Identifier: MIT
/**
 * DerivativesCard: one card of the 「交易数据」 board (OKX perpetual page): title, info hint, its own period buttons and the plot of one `kind`.
 * 交易数据的一张卡：标题、信息提示、自己的周期按钮和一个 kind 的图。数据由调用方给（时间戳 + 数值的序列），没有数据显示这张卡自己的空态，不画假数。
 * 周期可受控（period + onPeriodChange）也可不受控（defaultPeriod）；切周期只回调，换数据是调用方的事。
 * 图表契约接入（#291）：三种状态盖在绘图区上（空态的字仍是 labels.empty，外框高同 chartHeight）；十字线联动（linkGroup 可以是函数，按当前周期给组名：
 * 看板就这样让同一周期的卡互相联动）；阈值、标注轨道、线的缺数据画法、共用图例（给了 labels.legend 才换）。卡的绘图区是固定高，不设 fill，变矮三档不适用。
 */
import { Info } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/cn.ts'
import type { AnnotationTrackProps } from '../../lib/chart/chart-kit/annotation-track.tsx'
import { ChartLegend } from '../../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import type { ChartErrorInfo } from '../../lib/chart/chart-kit/chart-status.ts'
import type { ChartThresholdSpec } from '../../lib/chart/chart-kit/chart-threshold-model.ts'
import type { GapMode } from '../../lib/chart/series-geometry.ts'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../primitives/tooltip.tsx'
import { ToggleGroup, ToggleGroupItem } from '../../primitives/toggle-group.tsx'
import type { DerivativesLabels } from './derivatives-labels.ts'
import {
  DEFAULT_PERIODS,
  defaultPeriodOf,
  formatClock,
  hasData,
  type DerivativesData,
  type DerivativesKind,
} from './derivatives-model.ts'
import {
  buildSpec,
  defaultFormats,
  PlotArea,
  PlotFrame,
  PlotLegend,
  type DerivativesFormats,
} from './derivatives-plots.tsx'

export type { DerivativesFormats } from './derivatives-plots.tsx'

/** Props every card shares, alone or inside the board. */
export type DerivativesCardCommon = {
  /** Period ids the buttons offer; defaults to 5m / 1h / 1d (7d / 14d for the funding rate). Words come from labels.periods. */
  periods?: readonly string[]
  /** Selected period (controlled). */
  period?: string
  /** Initial period when uncontrolled; the first of `periods` by default. */
  defaultPeriod?: string
  /** Called with the card's kind and the period just picked. */
  onPeriodChange?: (kind: DerivativesKind, period: string) => void
  /** Texts; required, the package carries no language. */
  labels: DerivativesLabels
  /** Volumes and open interest; defaults to an English compact number. */
  formatAmount?: DerivativesFormats['formatAmount']
  /** Prices and basis; defaults to thousands separators and at most two decimals. */
  formatPrice?: DerivativesFormats['formatPrice']
  /** A bucket time in milliseconds; defaults to UTC `MM-DD HH:mm`. */
  formatTime?: DerivativesFormats['formatTime']
  /** Height of the plot area in px; 168 by default. */
  chartHeight?: number
  /**
   * Loading: the grid stays, no data is drawn; the marker shows only after 200ms. 加载：网格照画、不画数据，超过 200ms 才出标记。
   * On the board, a boolean applies to every card, a record to the cards it names.
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error over the plot: title, description, raw error, retry. Wins over loading and empty. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
  /** Second line of the empty state (the title is labels.empty). 空态的说明。 */
  emptyDescription?: string
  /**
   * Link group (lib/link-group): cards and charts of one group share the crosshair time; the others draw the line and write the values in their top-left readout.
   * A function gets the selected period, so cards only link while they show the same period (the board does this). null: not linked.
   * 联动组；函数形式按当前周期给组名。
   */
  linkGroup?: string | null | ((period: string | null) => string | null)
  /** Thresholds on the first panel (e.g. extreme funding rates); colors follow lib/severity. 第一块面板上的阈值。 */
  thresholds?: readonly ChartThresholdSpec[]
  /** Event track under the plot; the domain follows the buckets. 图下的标注轨道。 */
  annotations?: Omit<AnnotationTrackProps, 'domain'>
  /** How missing values (null) of the lines are drawn; bars just leave the slot empty. 线的缺值怎么画。 */
  gaps?: GapMode
  /** Extra class name on the card. */
  className?: string
}

export type DerivativesCardProps = {
  [K in DerivativesKind]: DerivativesCardCommon & {
    /** Which card to draw; it decides the shape of `data`. */
    kind: K
    /** The series of this card, old to new; missing, empty or all-missing shows the empty state. */
    data?: DerivativesData[K] | null
  }
}[DerivativesKind]

export function DerivativesCard(props: DerivativesCardProps) {
  const {
    kind,
    periods = DEFAULT_PERIODS[kind],
    period: periodProp,
    defaultPeriod,
    onPeriodChange,
    labels,
    formatTime = formatClock,
    chartHeight = 168,
    loading = false,
    loadingText = '',
    error,
    emptyDescription,
    linkGroup = null,
    thresholds,
    annotations,
    gaps,
    className,
  } = props
  const formats = {
    ...defaultFormats(formatTime),
    ...(props.formatAmount && { formatAmount: props.formatAmount }),
    ...(props.formatPrice && { formatPrice: props.formatPrice }),
  }
  const [inner, setInner] = useState(defaultPeriod ?? defaultPeriodOf(periods))
  const period = periodProp ?? inner
  const [hidden, setHidden] = useState<string[]>([])
  const { title, info } = labels.cards[kind]
  const data = props.data ?? []
  const filled = hasData(kind, data)
  // 出错 > 加载 > 没数据（chart-status 的次序）；有盖层时不画数据。
  const state = error ? 'error' : loading ? 'loading' : filled ? null : 'empty'
  // 判别联合在解构后收窄不住；这里 kind 与 data 同源，直接断言。
  const spec =
    state === null
      ? buildSpec({ kind, data } as Parameters<typeof buildSpec>[0], labels, formats, chartHeight, gaps)
      : null
  const group = typeof linkGroup === 'function' ? linkGroup(period) : linkGroup
  const overlay =
    state === 'error'
      ? error!
      : state === 'loading'
        ? { title: loadingText }
        : { title: labels.empty, description: emptyDescription }

  return (
    <article
      className={cn('k-deriv-card', className)}
      data-slot="derivatives-card"
      data-kind={kind}
      data-empty={filled ? undefined : 'true'}
      data-state={state ?? undefined}
      aria-busy={loading || undefined}
    >
      <TooltipProvider>
        <header className="k-deriv-head">
          <h3 className="k-deriv-title">{title}</h3>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="k-deriv-info k-press-flat"
                data-slot="derivatives-info"
                aria-label={labels.infoButton(title)}
              >
                <Info size={14} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="k-deriv-info-tip">{info}</TooltipContent>
          </Tooltip>
          {periods.length > 0 && (
            <ToggleGroup
              size="sm"
              className="k-deriv-periods"
              data-slot="derivatives-periods"
              aria-label={labels.periodGroup(title)}
              value={period}
              onValueChange={(next) => {
                setInner(next)
                onPeriodChange?.(kind, next)
              }}
            >
              {periods.map((id) => (
                <ToggleGroupItem key={id} value={id}>
                  {labels.periods[id] ?? id}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        </header>
      </TooltipProvider>
      {spec ? (
        <>
          {labels.legend && spec.legend.length > 0 ? (
            <ChartLegend
              className="k-deriv-clegend"
              items={spec.legend.map((item) => ({ key: item.key, label: item.label, color: item.color }))}
              hidden={hidden}
              // 至少留一条量：全隐去就成了空图。
              onHiddenChange={(next) => {
                if (next.length < spec.legend.length) setHidden(next)
              }}
              labels={labels.legend}
              swatch="square"
            />
          ) : (
            <PlotLegend legend={spec.legend} />
          )}
          <PlotArea
            spec={spec}
            title={title}
            labels={labels}
            formatTime={formats.formatTime}
            group={group}
            thresholds={thresholds}
            annotations={annotations}
            hidden={labels.legend ? hidden : undefined}
          />
        </>
      ) : (
        <div className="k-deriv-empty" data-slot={state === 'empty' ? 'derivatives-empty' : 'derivatives-status'}>
          <PlotFrame height={chartHeight}>
            <ChartState state={state} tier="full" {...overlay} />
          </PlotFrame>
        </div>
      )}
    </article>
  )
}
