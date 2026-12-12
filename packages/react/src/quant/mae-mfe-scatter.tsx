// SPDX-License-Identifier: MIT
// MAE / MFE 散点（#120，对照 MultiCharts 的 Strategy Performance Report）：每笔交易一个点，横轴是持仓期间的最大浮亏（MAE）或最大浮盈（MFE），
// 纵轴是这笔最终盈亏，赢亏两色并且两种形状（赢是圆、亏是方，不只靠颜色）。看 MAE：赢单从来没亏过多深、亏单一路亏穿，止损就能收紧；
// 看 MFE：亏单曾经浮盈很多，说明止盈或移动止损放得太远。横轴与金额 / 百分比两个开关都在件里切，数据（每笔的 MAE、MFE 两套单位）由调用方给，件不算。
// 键盘：Tab 进图，←→ 沿横轴走点，Home / End 到两端，Esc 取消；指针悬停取最近的点。包里不带语言。纯逻辑在 mae-mfe-model.ts。
// 图表契约（#281，接入 2 #289）：三种状态盖在绘图区上；给了 legend 时赢 / 亏两类用共用图例（点一类隐去、Alt 加点或长按只看它，色块也是圆与方），
// 不给照旧在头里写两个色例；悬停或键盘选中一笔出 LcdTooltip（单号、盈亏、横轴值）；height='fill' 时按 use-chart-tier 分三档（< 160 不画图例、开关与右上角按钮，< 50 只画点）。
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { frameAxisTitles, frameTicks, tierFrame } from '../lib/chart/chart-kit/chart-frame.ts'
import {
  ChartLegend,
  ChartLegendLayout,
  type ChartLegendLabels,
  type ChartLegendPosition,
} from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { extent } from '../lib/num.ts'
import { linearScale, niceTicks } from '../lib/chart/chart-scale.ts'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'
import {
  excursionPoints,
  nearestPoint,
  outwardDomain,
  stepPoint,
  summarizeExcursions,
  type ExcursionAxis,
  type ExcursionTrade,
  type ExcursionUnit,
} from './mae-mfe-model.ts'

export type MaeMfeScatterLabels = {
  axisGroup: string
  mae: string
  mfe: string
  unitGroup: string
  amount: string
  percent: string
  /** 纵轴名：最终盈亏。 */
  pnl: string
  win: string
  loss: string
  /** 汇总行：赢单 / 亏单的平均偏移，如「赢单平均」「亏单平均」。 */
  meanWin: string
  meanLoss: string
  /** 没选点时读数区写什么。 */
  idle: string
  /** Title of the empty state (no trades). 没有交易时的标题；不给时空图只有网格。 */
  empty?: string
}

export type MaeMfeScatterProps = ChartViewProps &
  Omit<ChartStatusProps, 'emptyText'> & {
    trades: readonly ExcursionTrade[]
    /** 整张图的读屏名。 */
    label: string
    /** 横轴看 MAE 还是 MFE；不给用内部状态（默认 mae）。 */
    axis?: ExcursionAxis
    onAxisChange?: (axis: ExcursionAxis) => void
    /** 金额还是百分比；不给用内部状态（默认 percent）。 */
    unit?: ExcursionUnit
    onUnitChange?: (unit: ExcursionUnit) => void
    /** 金额与百分比的写法（带币种、带正负号由调用方定）。参数是带符号的值；横轴传的是绝对值。 */
    formatAmount: (value: number) => string
    formatPercent: (value: number) => string
    labels: MaeMfeScatterLabels
    /** Opt in to the shared legend for wins and losses (click hides one kind, Alt plus click or a long press shows only it). 给了就用共用图例。 */
    legend?: ChartLegendLabels
    /** Where the shared legend goes. 图例位置。 */
    legendPosition?: ChartLegendPosition
    /** 'fill' takes the height of the container and drops parts as it gets short. 填满外框。 */
    height?: 'fill'
    className?: string
  }

const FRAME = { width: 640, height: 340, left: 56, top: 30, right: 18, bottom: 40 }
const RADIUS = 4
const PICK_RADIUS = 16

export function MaeMfeScatter({
  trades,
  label,
  axis: axisProp,
  onAxisChange,
  unit: unitProp,
  onUnitChange,
  formatAmount,
  formatPercent,
  labels,
  actionLabels,
  tableLabel,
  tableHead,
  source,
  onExport,
  onFullscreen,
  onCopyImage,
  loading = false,
  loadingText,
  error,
  emptyDescription,
  legend: legendLabels,
  legendPosition = 'auto',
  height,
  className,
}: MaeMfeScatterProps) {
  const root = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const size = useElementSize(plotRef)
  const frame = tierFrame(FRAME, fill && size.width > 0 ? size : null, tier)
  const [hiddenKinds, setHiddenKinds] = useState<readonly string[]>([])
  const [axisState, setAxisState] = useState<ExcursionAxis>('mae')
  const [unitState, setUnitState] = useState<ExcursionUnit>('percent')
  const [tableView, setTableView] = useState(false)
  const [chosen, setChosen] = useState<number | null>(null)
  const axis = axisProp ?? axisState
  const unit = unitProp ?? unitState
  const format = unit === 'amount' ? formatAmount : formatPercent

  const all = excursionPoints(trades, axis, unit)
  const summary = summarizeExcursions(all)
  const state = chartStatus({ error, loading }, !(all.length === 0)).state
  const ready = state === null
  // 图例隐去的一类不画、不进键盘次序与最近点；持平的单没有图例项，总画。汇总（笔数、平均偏移）按全部算。
  const points = ready ? all.filter((p) => !(legendLabels && hiddenKinds.includes(p.kind))) : []
  // 横轴从 0 起（偏移的大小），纵轴把 0 与全部盈亏都包进去，0 线画实线。
  const [, maxX] = extent(
    points.map((p) => p.x),
    true,
  )
  const [minY, maxY] = extent(
    points.map((p) => p.y),
    true,
  )
  const ticks = fill ? frameTicks(frame) : { x: 5, y: 5 }
  const xTicks = niceTicks(0, maxX * 1.05, ticks.x)
  const xDomain: [number, number] = [0, Math.max(maxX * 1.05, xTicks.at(-1) ?? 0) || 1]
  // 纵轴向外取整，最高与最低的点都落在绘图区里，不压到轴标题。
  const { domain: yDomain, ticks: yTicks } = outwardDomain(minY, maxY, ticks.y)
  const bottom = frame.height - frame.bottom
  const sx = linearScale(xDomain, [frame.left, frame.width - frame.right])
  const sy = linearScale(yDomain, [bottom, frame.top])
  const xy = points.map((p) => ({ x: sx(p.x), y: sy(p.y) }))
  // 键盘顺序：横轴从小到大，同横坐标按纵轴。
  const order = points.map((_, i) => i).sort((a, b) => points[a]!.x - points[b]!.x || points[a]!.y - points[b]!.y)
  const active = chosen !== null && chosen < points.length ? chosen : null
  const trade = active === null ? null : trades[points[active]!.index]!
  const axisName = axis === 'mae' ? labels.mae : labels.mfe

  const locate = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!(box.width > 0)) return
    const scale = frame.width / box.width
    const found = nearestPoint(
      xy,
      { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale },
      PICK_RADIUS,
    )
    setChosen(found < 0 ? null : found)
  }
  const keys_ = (event: KeyboardEvent<SVGSVGElement>) => {
    if (event.key === 'Escape') return setChosen(null)
    const next = stepPoint(order, active ?? -1, event.key)
    if (next === null) return
    event.preventDefault()
    setChosen(next)
  }

  const activePoint = active === null ? null : points[active]!
  const tip =
    activePoint === null ? null : (
      <LcdTooltip
        style={{
          left: `${(xy[active!]!.x / frame.width) * 100}%`,
          top: `${(xy[active!]!.y / frame.height) * 100}%`,
        }}
        side={xy[active!]!.x > frame.width / 2 ? 'left' : 'right'}
        title={activePoint.id}
        rows={[
          { key: 'pnl', label: labels.pnl, value: format(activePoint.y) },
          { key: 'x', label: axisName, value: format(activePoint.x) },
        ]}
      />
    )
  const keys =
    legendLabels || !ready ? null : (
      <>
        <span className="k-mm-key" aria-hidden="true">
          <i className="k-mm-mark" data-kind="win" />
          {labels.win} {summary.wins}
        </span>
        <span className="k-mm-key" aria-hidden="true">
          <i className="k-mm-mark" data-kind="loss" />
          {labels.loss} {summary.losses}
        </span>
      </>
    )
  const legend =
    legendLabels && parts.legend && !tableView && ready ? (
      <ChartLegend
        items={[
          { key: 'win', label: `${labels.win} ${summary.wins}`, color: 'var(--div-pos-200)', swatch: 'dot' },
          { key: 'loss', label: `${labels.loss} ${summary.losses}`, color: 'var(--div-neg-200)', swatch: 'square' },
        ]}
        hidden={hiddenKinds}
        onHiddenChange={(next) => {
          // 至少留一类。
          if (next.length < 2) {
            setHiddenKinds(next)
            setChosen(null)
          }
        }}
        labels={legendLabels}
      />
    ) : null

  const plot = (
    <div
      ref={plotRef}
      className="k-mm-plot"
      data-slot="mae-mfe-plot"
      style={tableView ? { display: 'none' } : undefined}
    >
      <svg
        className="k-mm-svg"
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        role="group"
        aria-label={label}
        tabIndex={ready ? 0 : undefined}
        onPointerMove={locate}
        onPointerLeave={() => setChosen(null)}
        onKeyDown={keys_}
        onBlur={() => setChosen(null)}
      >
        {parts.axes &&
          yTicks.map((tick) => (
            <g key={`y${tick}`} className="k-scatter-tick" data-axis="y">
              <line x1={frame.left} x2={frame.width - frame.right} y1={sy(tick)} y2={sy(tick)} />
              {ready && (
                <text x={frame.left - 8} y={sy(tick)} dy="0.35em" textAnchor="end">
                  {format(tick)}
                </text>
              )}
            </g>
          ))}
        {parts.axes &&
          xTicks.map((tick) => (
            <g key={`x${tick}`} className="k-scatter-tick" data-axis="x">
              <line x1={sx(tick)} x2={sx(tick)} y1={frame.top} y2={bottom} />
              {ready && (
                <text x={sx(tick)} y={bottom + 16} textAnchor="middle">
                  {format(tick)}
                </text>
              )}
            </g>
          ))}
        {ready && <line className="k-mm-zero" x1={frame.left} x2={frame.width - frame.right} y1={sy(0)} y2={sy(0)} />}
        {frameAxisTitles(tier) && (
          <>
            <text
              className="k-scatter-axis"
              x={(frame.left + frame.width - frame.right) / 2}
              y={frame.height - 4}
              textAnchor="middle"
            >
              {axisName}
            </text>
            <text className="k-scatter-axis" x={frame.left} y={frame.top - 18} textAnchor="start">
              {labels.pnl}
            </text>
          </>
        )}
        {points.map((p, i) =>
          p.kind === 'loss' ? (
            <rect
              key={p.id}
              className="k-mm-dot"
              data-slot="mae-mfe-dot"
              data-kind="loss"
              data-active={i === active ? '' : undefined}
              x={xy[i]!.x - RADIUS}
              y={xy[i]!.y - RADIUS}
              width={RADIUS * 2}
              height={RADIUS * 2}
            />
          ) : (
            <circle
              key={p.id}
              className="k-mm-dot"
              data-slot="mae-mfe-dot"
              data-kind={p.kind}
              data-active={i === active ? '' : undefined}
              cx={xy[i]!.x}
              cy={xy[i]!.y}
              r={RADIUS}
            />
          ),
        )}
      </svg>
      {tip}
      <ChartState
        tier={tier}
        {...{
          state,
          ...chartStatus({ loading, error, loadingText, emptyText: labels.empty ?? '', emptyDescription }, false)
            .overlay,
        }}
      />
    </div>
  )

  return (
    <figure
      ref={root}
      className={cn('k-mm', className)}
      data-slot="mae-mfe-scatter"
      data-axis={axis}
      data-unit={unit}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {tier === 'full' && (
        <div className="k-mm-head">
          <ToggleGroup
            size="sm"
            aria-label={labels.axisGroup}
            value={axis}
            onValueChange={(next) => {
              if (next !== 'mae' && next !== 'mfe') return
              setAxisState(next)
              setChosen(null)
              onAxisChange?.(next)
            }}
          >
            <ToggleGroupItem value="mae">{labels.mae}</ToggleGroupItem>
            <ToggleGroupItem value="mfe">{labels.mfe}</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup
            size="sm"
            aria-label={labels.unitGroup}
            value={unit}
            onValueChange={(next) => {
              if (next !== 'amount' && next !== 'percent') return
              setUnitState(next)
              onUnitChange?.(next)
            }}
          >
            <ToggleGroupItem value="percent">{labels.percent}</ToggleGroupItem>
            <ToggleGroupItem value="amount">{labels.amount}</ToggleGroupItem>
          </ToggleGroup>
          {keys}
          <span className="k-mm-actions">
            <ChartActions
              labels={actionLabels}
              tableView={tableView}
              onTableView={setTableView}
              onExport={onExport}
              onFullscreen={onFullscreen}
              onCopyImage={onCopyImage}
            />
          </span>
        </div>
      )}
      {tableView && (
        <ChartTable
          slot="mae-mfe-table"
          numeric={[1, 2, 3]}
          label={tableLabel}
          head={tableHead}
          rows={all.map((p) => ({
            key: p.id,
            cells: [
              p.id,
              format(p.x),
              format(p.y),
              p.kind === 'win' ? labels.win : p.kind === 'loss' ? labels.loss : '–',
            ],
          }))}
        />
      )}
      {legendLabels ? (
        <ChartLegendLayout position={legendPosition} legend={legend} fill={fill}>
          {plot}
        </ChartLegendLayout>
      ) : (
        plot
      )}
      {tier !== 'minimal' && ready && (
        <div className="k-mm-foot" hidden={tableView}>
          <output className="k-mm-readout" data-slot="mae-mfe-readout">
            {trade === null ? (
              labels.idle
            ) : (
              <>
                <b>{trade.id}</b>
                <span>
                  {labels.pnl} {formatAmount(trade.pnl)} / {formatPercent(trade.pnlPct)}
                </span>
                <span>
                  {labels.mae} {formatAmount(trade.mae)} / {formatPercent(trade.maePct)}
                </span>
                <span>
                  {labels.mfe} {formatAmount(trade.mfe)} / {formatPercent(trade.mfePct)}
                </span>
              </>
            )}
          </output>
          <p className="k-mm-means" data-slot="mae-mfe-means">
            {summary.meanWinX !== null && (
              <span data-kind="win">
                {labels.meanWin} {format(summary.meanWinX)}
              </span>
            )}
            {summary.meanLossX !== null && (
              <span data-kind="loss">
                {labels.meanLoss} {format(summary.meanLossX)}
              </span>
            )}
          </p>
        </div>
      )}
      {source !== undefined && tier !== 'minimal' && <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
