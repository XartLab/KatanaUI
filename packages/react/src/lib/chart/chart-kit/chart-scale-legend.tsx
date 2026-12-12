// SPDX-License-Identifier: MIT
// 色标图例（图表契约「图例」的连续色一支，XartLab/KatanaUI#289）：热力图、矩阵、按值着色的散点读颜色用的那根色条。以 MarketHeatmap 原来自带的一份（market-heatmap-legend.tsx）为底抽出来，
// 四个热力 / 矩阵件与参数散点都用它，不再各画一份。类别色（哪条序列）用 ChartLegend，不用它。
// - 两种色：sequential（顺序，大小：--k-heat-* 或单色灰阶，暗到亮）与 diverging（发散，正负：div-neg / div-mid / div-pos，中点是 0）。颜色由调用方给（渐变或逐档的色），这里只排版。
// - 两种条：gradient 连续渐变一根；steps 分档色块一排（日历的五档、市场热力图的七档）。
// - 数值：两端与中点三处一定写（ticks.min / mid / max；发散的中点就是 0）；两端是同一个数（单个格）时只在中间写一次。给了 stepLabels（每档一个数）时每档下面各写一个，容器窄于 STEP_LABELS_MIN_WIDTH 只留两端与中点三个。
// - 两端的词（少 / 多、跌 / 涨）可选，写在色条左右；指标名（title）写在最前。
// - 分档的可以交互（给了 onToggle）：每档是 aria-pressed 的按钮，点了隐去这一档的格子；悬停或聚焦预览（onPreview，其余格变暗）。不加动效：高频的数据面（AGENTS.md「界面技能」）。
// 数字不截断（break-ui：要比的数不省略）：刻度行与色条在同一个网格里，数长了色条跟着变宽，而不是字叠在一起。文字全由调用方传，包里不带语言。样式在 theme/chart-scale-legend.css。
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../cn.ts'

/** 容器（色标图例自己）窄于这么多 px 时，分档的逐档数字只留两端与中点：240px 的面板里七个「+2.5%」挤成一串（文档站 240 / 360 宽实看，2026-12-02）。 */
export const STEP_LABELS_MIN_WIDTH = 360

export type ChartScaleKind = 'sequential' | 'diverging'

export type ChartScaleStep = {
  /** 档的键，写进 data-step（调用方的样式可以按它上色）。 */
  key: string
  /** 这一档的 CSS 颜色（token）。不给时由调用方的样式表按 data-step 上色（件自己的变量，如 MarketHeatmap 的 --mheat-*，TSX 里只许读 token）。 */
  color?: string
  /** 这一档的值域写成字（「-2.5% ~ -1.5%」），给悬停提示与读屏。 */
  range?: string
  /** 这一档的格子被隐去了（受控，交互时用）。 */
  hidden?: boolean
}

export type ChartScaleLegendProps = {
  /** 顺序色还是发散色：只影响读屏与 data-kind（发散的中点是 0，调用方写进 ticks.mid）。 */
  kind: ChartScaleKind
  /** 连续色条的 CSS 渐变（linear-gradient(90deg, …)）；给了 steps 就不用它。 */
  gradient?: string
  /** 分档的色块，从低到高。 */
  steps?: readonly ChartScaleStep[]
  /** 两端与中点的数，写好的字。发散色的 mid 一般是 0。 */
  ticks: { min: ReactNode; mid?: ReactNode; max: ReactNode }
  /** 每档一个数（分档时），够宽时逐档写；窄了只留两端与中点（取 ticks）。 */
  stepLabels?: readonly ReactNode[]
  /** 指标名，写在最前（如「夏普」「涨跌幅」）。 */
  title?: ReactNode
  /** 色条两端的词（少 / 多、跌 / 涨）。 */
  ends?: { low: ReactNode; high: ReactNode }
  /** 「没有数」的格子的色块与字；给了就在色条后面多一格。 */
  missing?: { label: ReactNode; color: string }
  /** 整个图例的读屏名；不给时整个图例对读屏隐藏（纯装饰，读数在格子的读屏名里）。 */
  label?: string
  /** 分档可点：点一档隐去 / 显出这一档的格子。给了它每档才是按钮。 */
  onToggle?: (key: string) => void
  /** 悬停或聚焦一档时调（离开时 null），用来让别的格变暗。 */
  onPreview?: (key: string | null) => void
  /** 按钮的读屏名（参数是这一档）；不给用 range。 */
  stepLabel?: (step: ChartScaleStep) => string
  /** 色条宽：fill 吃满可用宽（市场热力图那种整行色标），默认 200px（再窄数会撑宽它）。 */
  width?: 'fill' | number
  /** data-slot 的名字，给仍按旧名找元素的调用方（如 MarketHeatmap 的 heatmap-legend / heatmap-segment / heatmap-swatch）。 */
  slots?: { root?: string; step?: string; swatch?: string }
  className?: string
}

const DEFAULT_WIDTH = 200

export function ChartScaleLegend({
  kind,
  gradient,
  steps,
  ticks,
  stepLabels,
  title,
  ends,
  missing,
  label,
  onToggle,
  onPreview,
  stepLabel,
  width = DEFAULT_WIDTH,
  slots,
  className,
}: ChartScaleLegendProps) {
  const stepped = steps !== undefined && steps.length > 0
  const perStep = stepped && stepLabels !== undefined && stepLabels.length === steps.length
  const mid = stepped ? Math.floor((steps.length - 1) / 2) : 0
  const style = width === 'fill' ? undefined : ({ '--k-cscale-w': `${width}px` } as CSSProperties)

  // 只有一个值（单个格、全部相等）：两端与中点是同一个数，只在中间写一次，不写三遍。
  const single = typeof ticks.min === 'string' && ticks.min === ticks.max
  const tickRow = (
    <span className="k-cscale-ticks" data-part="ticks" aria-hidden="true">
      <span data-at="min">{single ? null : ticks.min}</span>
      <span data-at="mid">{single ? ticks.min : ticks.mid}</span>
      <span data-at="max">{single ? null : ticks.max}</span>
    </span>
  )

  const stepCell = (step: ChartScaleStep, index: number) => {
    const swatch = (
      <i
        className="k-cscale-swatch"
        data-slot={slots?.swatch ?? 'chart-scale-swatch'}
        data-step={step.key}
        data-off={step.hidden ? '' : undefined}
        style={step.color === undefined ? undefined : { background: step.color }}
      />
    )
    const text = perStep ? (
      <span
        className="k-cscale-steplabel"
        data-anchor={index === 0 ? 'min' : index === steps!.length - 1 ? 'max' : index === mid ? 'mid' : undefined}
      >
        {stepLabels![index]}
      </span>
    ) : null
    const common = {
      className: 'k-cscale-step',
      'data-slot': slots?.step ?? 'chart-scale-step',
      'data-step': step.key,
      title: step.range,
    }
    if (onToggle === undefined)
      return (
        <span key={step.key} {...common}>
          {swatch}
          {text}
        </span>
      )
    return (
      <button
        key={step.key}
        {...common}
        className={`${common.className} k-press-flat`}
        type="button"
        aria-pressed={step.hidden ?? false}
        aria-label={stepLabel?.(step) ?? step.range ?? step.key}
        onPointerEnter={onPreview ? () => onPreview(step.key) : undefined}
        onPointerLeave={onPreview ? () => onPreview(null) : undefined}
        onFocus={onPreview ? () => onPreview(step.key) : undefined}
        onBlur={onPreview ? () => onPreview(null) : undefined}
        onClick={() => onToggle(step.key)}
      >
        {swatch}
        {text}
      </button>
    )
  }

  return (
    <div
      className={cn('k-cscale', className)}
      data-slot={slots?.root ?? 'chart-scale-legend'}
      data-kind={kind}
      data-width={width === 'fill' ? 'fill' : undefined}
      data-per-step={perStep ? '' : undefined}
      role={label === undefined ? undefined : 'group'}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      style={style}
    >
      <div className="k-cscale-row">
        {title === undefined ? null : <span className="k-cscale-title">{title}</span>}
        {ends === undefined ? null : <span className="k-cscale-end">{ends.low}</span>}
        <span className="k-cscale-scale">
          {stepped ? (
            <span className="k-cscale-steps" data-part="steps">
              {steps.map(stepCell)}
            </span>
          ) : (
            <i className="k-cscale-bar" data-part="bar" style={{ backgroundImage: gradient }} />
          )}
          {tickRow}
        </span>
        {ends === undefined ? null : <span className="k-cscale-end">{ends.high}</span>}
        {missing === undefined ? null : (
          <span className="k-cscale-missing">
            <i className="k-cscale-swatch" style={{ background: missing.color }} />
            {missing.label}
          </span>
        )}
      </div>
    </div>
  )
}
