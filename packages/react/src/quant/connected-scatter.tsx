// SPDX-License-Identifier: MIT
// 连线散点图：每个点是一个时刻的 (x, y)，按时间顺序连成轨迹，看一个对象在两个量之间怎么走（如策略的波动 vs 收益按月的路径，风格漂移）。
// 时间方向三路表达，不靠颜色：起点是空心圈、终点是实心圈加箭头，中间点沿时间变色。多条轨迹按次序取 series-1..7，第 8 条起是 series-other（dataviz §2：
//   固定顺序、永不循环，KatanaUI #165），悬停或聚焦一个点其余轨迹变暗。
// 功能参照 Arc Connected scatter（uiarc.dev，2026-11-14 读，范例是 CAC vs LTV 随时间的路径），实现原创。文字全由 props 传。
// 图表契约（#281，接入 2 #289）：三种状态盖在绘图区上（chart-state）；给了 legend 用共用图例（点一条隐去、Alt 加点或长按只看它、超过 7 条折进「其他」可点开），
// 隐去的轨迹不画、不进键盘次序，轴按剩下的重算，颜色仍按完整列表分配；悬停或聚焦一个点出 LcdTooltip（轨迹名、两根轴的值）；
// height='fill' 时外框定高，按 use-chart-tier 分三档（< 160 不画图例与右上角按钮，< 50 只画点与线），SVG 按像素画（chart-frame）。
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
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
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import {
  arrowHead,
  moveScatter,
  scatterLayout,
  type ScatterFrame,
  type ScatterSeries,
} from '../lib/chart/scatter-model.ts'

const FRAME: ScatterFrame = { width: 640, height: 360, left: 52, top: 14, right: 18, bottom: 40 }
const colorOf = (color: string | undefined): CSSProperties => ({ '--k-scatter-color': color }) as CSSProperties

export type ConnectedScatterProps = ChartViewProps &
  ChartStatusProps & {
    series: readonly ScatterSeries[]
    /** 整张图的读屏名。 */
    label: string
    /** 两根轴的名字（画在轴旁）。 */
    axes: { x: string; y: string }
    formatX?: (value: number) => string
    formatY?: (value: number) => string
    /** 轴范围；不给取全体数据放宽 5%。 */
    xDomain?: readonly [number, number]
    yDomain?: readonly [number, number]
    /** 没有悬停也没有聚焦时读数行写什么。 */
    idle?: ReactNode
    /** Title of the empty state (no series with a point). Without it an empty chart shows only the grid. 空状态的标题。 */
    emptyText?: string
    /**
     * Opt in to the shared interactive legend (click hides a path, Alt plus click or a long press shows only one, more than seven fold into an expandable "Other").
     * Without it the path names are listed statically as before. 给了就用共用图例；不给照旧是一排静态的名字。
     */
    legend?: ChartLegendLabels
    /** Where the shared legend goes: auto (default) right when wide, below when narrow. 图例位置。 */
    legendPosition?: ChartLegendPosition
    /** Paths hidden at first (uncontrolled). 一开始隐去的轨迹。 */
    defaultHidden?: readonly string[]
    /** 'fill' takes the height of the container (give it a definite height) and drops parts as it gets short; default keeps the 16:9 frame. 填满外框。 */
    height?: 'fill'
    className?: string
  }

export function ConnectedScatter({
  series,
  label,
  axes,
  formatX = String,
  formatY = String,
  xDomain,
  yDomain,
  idle,
  emptyText = '',
  emptyDescription,
  loading = false,
  loadingText,
  error,
  legend: legendLabels,
  legendPosition = 'auto',
  defaultHidden = [],
  height,
  className,
  actionLabels,
  tableLabel,
  tableHead,
  onExport,
  onFullscreen,
  onCopyImage,
  source,
}: ConnectedScatterProps) {
  const root = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const size = useElementSize(plotRef)
  const frame = tierFrame(FRAME, fill && size.width > 0 ? size : null, tier)
  const [tableView, setTableView] = useState(false)
  const [hidden, setHidden] = useState<readonly string[]>(defaultHidden)
  // 隐去的轨迹不画、不进键盘次序；颜色按完整列表分配，剩下的不换色。
  const shown = legendLabels ? series.filter((item) => !hidden.includes(item.id)) : series
  const hasData = shown.some((item) => item.points.length > 0)
  const state = chartStatus({ error, loading }, !!hasData).state
  const ready = state === null
  const drawn = ready ? shown : []
  const layout = scatterLayout(drawn, frame, {
    xDomain,
    yDomain,
    ticks: fill ? frameTicks(frame) : undefined,
  })
  const colors = assignSeries(series.map((item) => item.id))
  const counts = drawn.map((item) => item.points.length)
  const [hover, setHover] = useState<[number, number] | null>(null)
  const [focus, setFocus] = useState<[number, number] | null>(null)
  const [tab, setTab] = useState<[number, number]>([0, Math.max(0, (counts[0] ?? 1) - 1)])
  const refs = useRef(new Map<string, SVGCircleElement>())
  const stop: [number, number] = counts[tab[0]] !== undefined && tab[1] < counts[tab[0]]! ? tab : [0, 0]
  const raw = hover ?? focus
  const active = raw !== null && drawn[raw[0]]?.points[raw[1]] !== undefined ? raw : null
  const onKey = (event: KeyboardEvent) => {
    const next = moveScatter(stop, event.key, counts)
    if (next === null) return
    event.preventDefault()
    setTab(next)
    refs.current.get(`${next[0]}:${next[1]}`)?.focus()
  }
  const bottom = frame.height - frame.bottom
  const activeItem = active === null ? null : drawn[active[0]]!
  const activePoint = active === null ? null : activeItem!.points[active[1]]!
  const activeAt = active === null ? null : layout.series[active[0]]!.points[active[1]]!

  const legend =
    legendLabels && parts.legend && ready ? (
      <ChartLegend
        items={series.map((item) => ({ key: item.id, label: item.label, color: colors[item.id]! }))}
        hidden={hidden}
        onHiddenChange={(next) => {
          // 至少留一条轨迹：全隐去就成了「没数据」。
          if (next.length < series.length) setHidden(next)
        }}
        labels={legendLabels}
      />
    ) : null

  const plot = (
    <div
      ref={plotRef}
      className="k-scatter-plot"
      data-slot="scatter-plot"
      style={tableView ? { display: 'none' } : undefined}
    >
      <svg
        className="k-scatter-svg"
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        role="group"
        aria-label={label}
        onKeyDown={onKey}
        onMouseLeave={() => setHover(null)}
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
        {drawn.map((item, s) => {
          const mapped = layout.series[s]!
          const n = item.points.length
          return (
            <g
              key={item.id}
              className="k-scatter-series"
              data-id={item.id}
              data-dim={active !== null && active[0] !== s ? 'true' : 'false'}
              style={colorOf(colors[item.id])}
              role="group"
              aria-label={item.label}
            >
              <polyline
                className="k-scatter-path"
                points={mapped.points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')}
              />
              {n > 5 &&
                mapped.points.slice(1, -1).map((point, i) => {
                  const from = mapped.points[i]!
                  const dx = point.x - from.x
                  const dy = point.y - from.y
                  if (Math.hypot(dx, dy) < 20) return null
                  const arrow = arrowHead({ x: from.x + dx * 0.6, y: from.y + dy * 0.6 }, dx, dy, 7)
                  return arrow && <polygon key={i} className="k-scatter-arrow" points={arrow.join(' ')} />
                })}
              {mapped.arrow && (
                <polygon
                  className="k-scatter-arrow"
                  points={mapped.arrow.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ')}
                />
              )}
              {item.points.map((point, i) => (
                <circle
                  // 轨迹的点按时间排，下标就是它的身份。
                  key={i}
                  ref={(node) => {
                    if (node) refs.current.set(`${s}:${i}`, node)
                    else refs.current.delete(`${s}:${i}`)
                  }}
                  className="k-scatter-dot"
                  data-kind={i === 0 ? 'start' : i === n - 1 ? 'end' : 'mid'}
                  cx={mapped.points[i]!.x}
                  cy={mapped.points[i]!.y}
                  r={i === 0 || i === n - 1 ? 5 : 3.5}
                  style={{
                    ['--k-dot' as string]: `color-mix(in srgb, var(--k-content-primary-foreground) ${(75 * i) / Math.max(1, n - 1)}%, var(--series-2))`,
                  }}
                  role="img"
                  aria-label={point.label}
                  tabIndex={stop[0] === s && stop[1] === i ? 0 : -1}
                  onMouseEnter={() => setHover([s, i])}
                  onFocus={() => {
                    setFocus([s, i])
                    setTab([s, i])
                  }}
                  onBlur={() => setFocus(null)}
                />
              ))}
            </g>
          )
        })}
      </svg>
      {activeItem && activePoint && activeAt && (
        <LcdTooltip
          style={{
            left: `${(activeAt.x / frame.width) * 100}%`,
            top: `${(activeAt.y / frame.height) * 100}%`,
          }}
          side={activeAt.x > frame.width / 2 ? 'left' : 'right'}
          title={activeItem.label}
          rows={[
            { key: 'x', label: axes.x, value: formatX(activePoint.x) },
            { key: 'y', label: axes.y, value: formatY(activePoint.y) },
          ]}
        />
      )}
      <ChartState
        tier={tier}
        {...{
          state,
          ...chartStatus({ loading, error, loadingText, emptyText, emptyDescription }, false).overlay,
        }}
      />
    </div>
  )

  return (
    <figure
      ref={root}
      className={cn('k-scatter', className)}
      data-slot="connected-scatter"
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
          slot="scatter-table"
          numeric={[2, 3]}
          label={tableLabel}
          head={tableHead}
          rows={series.flatMap((item) =>
            item.points.map((point, i) => ({
              key: `${item.id}:${i}`,
              cells: [item.label, point.label, formatX(point.x), formatY(point.y)],
            })),
          )}
        />
      )}
      {legendLabels ? (
        <ChartLegendLayout position={legendPosition} legend={tableView ? null : legend} fill={fill}>
          {plot}
        </ChartLegendLayout>
      ) : (
        <>
          {plot}
          {parts.legend && ready && (
            <ul className="k-scatter-legend">
              {series.map((item) => (
                <li key={item.id} style={colorOf(colors[item.id])}>
                  {item.label}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {tier !== 'minimal' && ready && (
        <output className="k-scatter-readout" hidden={tableView}>
          {active === null ? idle : activePoint?.label}
        </output>
      )}
      {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
