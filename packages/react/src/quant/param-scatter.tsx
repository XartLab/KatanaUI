// SPDX-License-Identifier: MIT
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { frameAxisTitles, frameTicks, tierFrame } from '../lib/chart/chart-kit/chart-frame.ts'
import { ChartScaleLegend } from '../lib/chart/chart-kit/chart-scale-legend.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import {
  bestIndex,
  moveParam,
  paramLayout,
  rampColor,
  rampGradient,
  rampPosition,
  resolveRamp,
  valueRange,
  type ParamPoint,
  type ParamRamp,
} from './param-scatter-model.ts'
import type { ScatterFrame } from '../lib/chart/scatter-model.ts'

// 参数优化散点图（#35）：两个参数为横纵轴，每个点是一组参数，颜色是目标值（夏普、净利润……），点选看这组参数的读数，最优点加环标出。
// TradingView 没有这张图，照通用的参数扫描做法（热力散点）；颜色用单色灰阶或涨跌发散阶，不用橙与蓝（橙留给数据线）。纯逻辑在 param-scatter-model.ts。
// 点是一个 role=button 的圆，键盘：Tab 进图，方向键在点间走，Enter / 空格选中，Esc 取消；文字全由 props 传。
// 图表契约（#281，接入 2 #289）：三种状态盖在绘图区上；色条是共用的色标图例（chart-scale-legend：两端与中点的数，发散时中点是 0）；
// 悬停或聚焦一个点出 LcdTooltip（两个参数与目标值），选中点的完整读数仍在下面的读数区；height='fill' 时按 use-chart-tier 分三档（< 160 不画色条与右上角按钮，< 50 只画点）。

const FRAME: ScatterFrame = { width: 640, height: 360, left: 52, top: 14, right: 18, bottom: 40 }

export type ParamScatterProps = ChartViewProps &
  ChartStatusProps & {
    points: readonly ParamPoint[]
    /** 整张图的读屏名。 */
    label: string
    /** 两根参数轴的名字。 */
    axes: { x: string; y: string }
    /** 目标值叫什么（色条标题、读数）。 */
    valueName: string
    formatX?: (value: number) => string
    formatY?: (value: number) => string
    formatValue?: (value: number) => string
    /** 目标值越大越好还是越小越好，默认 max。 */
    goal?: 'max' | 'min'
    ramp?: ParamRamp
    /** 「最优」的字，读屏名与读数里用。 */
    bestLabel: string
    /** 「跳到最优」按钮的字。 */
    jumpLabel: string
    /** 没有结果的点（value 为 null）在读数里写什么。 */
    noValue: string
    /** 没选点时读数区写什么。 */
    idle: ReactNode
    /** 受控的选中点 id；不给用内部状态。 */
    selected?: string | null
    onSelect?: (id: string | null) => void
    /** 选中点的读数多加什么（该组参数的其他指标）。 */
    extra?: (point: ParamPoint) => ReactNode
    /** Title of the empty state (no points). 空状态的标题；不给时空图只有网格。 */
    emptyText?: string
    /** 'fill' takes the height of the container and drops parts as it gets short; default keeps the 16:9 frame. 填满外框。 */
    height?: 'fill'
    className?: string
  }

export function ParamScatter({
  points,
  label,
  axes,
  valueName,
  formatX = String,
  formatY = String,
  formatValue = String,
  goal = 'max',
  ramp = 'auto',
  bestLabel,
  jumpLabel,
  noValue,
  idle,
  selected,
  onSelect,
  extra,
  emptyText = '',
  emptyDescription,
  loading = false,
  loadingText,
  error,
  height,
  className,
  actionLabels,
  tableLabel,
  tableHead,
  onExport,
  onFullscreen,
  onCopyImage,
  source,
}: ParamScatterProps) {
  const root = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const size = useElementSize(plotRef)
  const frame = tierFrame(FRAME, fill && size.width > 0 ? size : null, tier)
  const state = chartStatus({ error, loading }, !(points.length === 0)).state
  const ready = state === null
  const drawn = ready ? points : []
  const [tableView, setTableView] = useState(false)
  const [inner, setInner] = useState<string | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [tab, setTab] = useState(0)
  const refs = useRef(new Map<number, SVGCircleElement>())
  const chosen = selected === undefined ? inner : selected
  const choose = (id: string | null) => {
    setInner(id)
    onSelect?.(id)
  }
  const layout = paramLayout(drawn, frame, { ticks: fill ? frameTicks(frame) : undefined })
  const range = valueRange(drawn)
  const mode = resolveRamp(ramp, range)
  const best = bestIndex(drawn, goal)
  const chosenIndex = drawn.findIndex((p) => p.id === chosen)
  const stop = tab < drawn.length ? tab : 0
  const bottom = frame.height - frame.bottom
  const radius = drawn.length > 400 ? 3 : 4.5
  const point = chosenIndex < 0 ? null : drawn[chosenIndex]!
  const hovered = hover !== null && hover < drawn.length ? hover : null

  const move = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return choose(null)
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const p = drawn[stop]
      if (p) choose(p.id)
      return
    }
    const next = moveParam(layout.xy, stop, event.key)
    if (next === null) return
    event.preventDefault()
    setTab(next)
    refs.current.get(next)?.focus()
  }
  const describe = (p: ParamPoint, index: number) =>
    `${axes.x} ${formatX(p.x)}, ${axes.y} ${formatY(p.y)}, ${valueName} ${
      p.value === null ? noValue : formatValue(p.value)
    }${index === best ? `, ${bestLabel}` : ''}`

  const tip = (() => {
    if (hovered === null) return null
    const p = drawn[hovered]!
    const at = layout.xy[hovered]!
    return (
      <LcdTooltip
        style={{ left: `${(at.x / frame.width) * 100}%`, top: `${(at.y / frame.height) * 100}%` }}
        side={at.x > frame.width / 2 ? 'left' : 'right'}
        title={hovered === best ? bestLabel : undefined}
        rows={[
          { key: 'x', label: axes.x, value: formatX(p.x) },
          { key: 'y', label: axes.y, value: formatY(p.y) },
          { key: 'v', label: valueName, value: p.value === null ? noValue : formatValue(p.value) },
        ]}
      />
    )
  })()

  return (
    <figure
      ref={root}
      className={cn('k-pscatter', className)}
      data-slot="param-scatter"
      data-ramp={mode}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {parts.actions && (
        <div className="k-dist-bar">
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
            onCopyImage={onCopyImage}
          />
        </div>
      )}
      {tableView && (
        <ChartTable
          slot="param-scatter-table"
          numeric={[1, 2, 3]}
          label={tableLabel}
          head={tableHead}
          rows={points.map((p, i) => ({
            key: p.id,
            cells: [
              i === best ? `${p.id} · ${bestLabel}` : p.id,
              formatX(p.x),
              formatY(p.y),
              p.value === null ? noValue : formatValue(p.value),
            ],
          }))}
        />
      )}
      <div
        ref={plotRef}
        className="k-pscatter-plot"
        data-slot="param-scatter-plot"
        style={tableView ? { display: 'none' } : undefined}
      >
        <svg
          className="k-pscatter-svg"
          viewBox={`0 0 ${frame.width} ${frame.height}`}
          role="group"
          aria-label={label}
          onKeyDown={move}
          onPointerLeave={() => setHover(null)}
        >
          {parts.axes &&
            layout.yTicks.map((tick) => (
              <g key={`y${tick.value}`} className="k-scatter-tick" data-axis="y">
                <line x1={frame.left} x2={frame.width - frame.right} y1={tick.at} y2={tick.at} />
                {ready && (
                  <text x={frame.left - 8} y={tick.at} dy="0.35em" textAnchor="end">
                    {formatY(tick.value)}
                  </text>
                )}
              </g>
            ))}
          {parts.axes &&
            layout.xTicks.map((tick) => (
              <g key={`x${tick.value}`} className="k-scatter-tick" data-axis="x">
                <line x1={tick.at} x2={tick.at} y1={frame.top} y2={bottom} />
                {ready && (
                  <text x={tick.at} y={bottom + 16} textAnchor="middle">
                    {formatX(tick.value)}
                  </text>
                )}
              </g>
            ))}
          {frameAxisTitles(tier) && (
            <>
              <text
                className="k-scatter-axis"
                x={(frame.left + frame.width - frame.right) / 2}
                y={frame.height - 4}
                textAnchor="middle"
              >
                {axes.x}
              </text>
              <text className="k-scatter-axis" x={frame.left} y={frame.top - 2} textAnchor="start">
                {axes.y}
              </text>
            </>
          )}
          {drawn.map((p, i) => {
            const at = layout.xy[i]!
            const color =
              p.value === null || range === null ? undefined : rampColor(rampPosition(p.value, range, mode), mode)
            return (
              <circle
                key={p.id}
                ref={(node) => {
                  if (node) refs.current.set(i, node)
                  else refs.current.delete(i)
                }}
                className="k-pscatter-dot"
                data-id={p.id}
                data-empty={p.value === null ? '' : undefined}
                data-best={i === best ? '' : undefined}
                data-selected={i === chosenIndex ? '' : undefined}
                cx={at.x}
                cy={at.y}
                r={i === chosenIndex || i === best ? radius + 1.5 : radius}
                style={color === undefined ? undefined : ({ '--k-dot': color } as CSSProperties)}
                role="button"
                aria-pressed={i === chosenIndex}
                aria-label={describe(p, i)}
                tabIndex={stop === i ? 0 : -1}
                onClick={() => choose(p.id)}
                onPointerEnter={() => setHover(i)}
                onFocus={() => {
                  setTab(i)
                  setHover(i)
                }}
                onBlur={() => setHover(null)}
              />
            )
          })}
        </svg>
        {tip}
        <ChartState
          tier={tier}
          {...{ state, ...chartStatus({ loading, error, loadingText, emptyText, emptyDescription }, false).overlay }}
        />
      </div>
      {range !== null && parts.legend && !tableView && (
        <ChartScaleLegend
          kind={mode}
          gradient={rampGradient(mode)}
          title={valueName}
          ticks={{
            min: formatValue(range.min),
            // 发散：0 恒在色条中间（rampPosition 两侧各自按到端点的距离取）；顺序：中点是两端的平均。
            mid: formatValue(mode === 'diverging' ? 0 : (range.min + range.max) / 2),
            max: formatValue(range.max),
          }}
          width={140}
          slots={{ root: 'param-scatter-legend' }}
        />
      )}
      {tier !== 'minimal' && ready && (
        <output className="k-pscatter-readout" data-slot="param-scatter-readout" hidden={tableView}>
          {point === null ? (
            idle
          ) : (
            <>
              <dl>
                <div>
                  <dt>{axes.x}</dt>
                  <dd>{formatX(point.x)}</dd>
                </div>
                <div>
                  <dt>{axes.y}</dt>
                  <dd>{formatY(point.y)}</dd>
                </div>
                <div>
                  <dt>{valueName}</dt>
                  <dd>{point.value === null ? noValue : formatValue(point.value)}</dd>
                </div>
              </dl>
              {chosenIndex === best ? <span className="k-pscatter-best">{bestLabel}</span> : null}
              {extra?.(point)}
            </>
          )}
        </output>
      )}
      {best >= 0 && best !== chosenIndex && parts.actions && (
        <button
          type="button"
          className="k-pscatter-jump k-press-flat"
          onClick={() => choose(drawn[best]!.id)}
          hidden={tableView}
        >
          {jumpLabel}
        </button>
      )}
      {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
