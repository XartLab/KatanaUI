// SPDX-License-Identifier: MIT
// 因子分层累计收益（卡 QuantileLayers，2026-11-14 读）：相邻层可能落在同一色档，线型也要跟着图例一起变。
// 每层一条 2px 线，多空差（最高层 − 最低层）是点阵纹理面垫在下面加一条 ink-100 细线，不单独上色；0 线 line-200；线尾直接标最高层与最低层的名字，最高层末点橙。
// 悬停一层其余变 40%，点击锁定（下面一排按钮也能键盘操作）；图上扫读出 LCD 提示列各层的值；底部一行结论：单调性（灯加词）、各项统计、来源。
// 图右上三件（表格视图必有）。分层多于 10 不画线，只给表格（卡写改热力图，热力图待做）。文字全由 props 传。
// 契约接入 1（#288）：三种状态盖在绘图区上（没有任何有数的点时给了 emptyText 才盖空态）；提示框两种模式（tooltipMode，默认 shared 列各层与多空差；nearest 只给离指针最近的那条）；
// 缺数据（points / longShort 里的 null 按 gaps 画，单个点补圆点）；height='fill' 时按外框高度三档让位（矮档不画层按钮、右上按钮与结论行，最矮只画线）；
// 十字线联动（linkGroup + times，联动的一方在左上角写各层的读数）。不接共用图例：分层是序数（色阶），图例按模式页的规矩不给序数用，层按钮留着管悬停与锁定。
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { splitLabel } from '../lib/chart/chart-kit/chart-legend-model.ts'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { tooltipRows, type TooltipMode, type TooltipSeries } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import { ChartActions, type ChartActionsLabels } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartValue, type ChartValueText } from '../lib/chart/chart-kit/chart-value.tsx'
import { DotFill, useDotId } from '../lib/chart/chart-kit/dot-fill.tsx'
import { EndMarker } from '../lib/chart/chart-kit/end-marker.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { seqColor } from '../lib/chart/chart-kit/series-colors.ts'
import {
  isMonotonic,
  layerLevel,
  lastFinite,
  MAX_LINE_LAYERS,
  quantileRange,
  sortLayers,
  type QuantileLayer,
} from './quantile-model.ts'
import { areaPath, linePath, lonePath, makePlot, pct, PLOT_W, type GapMode } from '../lib/chart/series-geometry.ts'

function layerStyle(index: number, count: number) {
  const level = layerLevel(index, count)
  const repeated = index > 0 && level === layerLevel(index - 1, count)
  return { stroke: seqColor(level), strokeDasharray: repeated ? '4 3' : undefined }
}

export type QuantileStat = { key: string; label: string; value: string }

export type QuantileLayersLabels = {
  /** 整张图的读屏名。 */
  chart: string
  actions: ChartActionsLabels
  /** 表格第一列（横轴）的表头。 */
  x: string
  /** 层按钮那一排的读屏名。 */
  layers: string
  /** 表格视图的读屏名。 */
  table: string
  /** 单调性结论：通过与不通过各一个词（状态永不单靠颜色）。 */
  monotonicPass: string
  monotonicFail: string
  /** 「单调性」这个项目的名字。 */
  monotonic: string
  /** 分层太多不画线时写什么。 */
  tooMany: string
}

export type QuantileLayersProps = ChartStatusProps & {
  layers: readonly QuantileLayer[]
  /** 多空差序列（最高层减最低层的累计收益）；null 是缺数据。 */
  longShort: readonly (number | null)[]
  longShortLabel: string
  labels: QuantileLayersLabels
  /** 数值怎么写（纵轴、提示、表格）。 */
  /** 返回字符串原样写；返回 { value, unit } 时单位用次一级墨色渲染（§2.2）。 */
  formatValue: (value: number) => ChartValueText
  /** 第几格写成什么（提示标题、表格行头）。 */
  formatX: (index: number) => string
  /** 不给就按期末累计收益是否随层号严格递增算。 */
  monotonic?: boolean
  /** 结论行的统计：多空年化、换手、样本……文字与数字都由调用方按口径写好。 */
  stats: readonly QuantileStat[]
  /** 来源一行（precision-instrument §2.2：每个数字能回答从哪来、什么时候）。 */
  source?: ReactNode
  /** 图标题（卡：因子名 · 分层数 · 口径）。 */
  title?: ReactNode
  /** 绘图区高度（px），默认 240；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
  height?: number | 'fill'
  /** 提示窗：shared（默认）列各层与多空差；nearest 只给离指针最近的一条。 */
  tooltipMode?: TooltipMode
  /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
  gaps?: GapMode
  /** 联动组：同组的图共用十字线时刻。要 times。 */
  linkGroup?: string | null
  /** 每一格的时刻（毫秒，升序，长度等于横轴格数）；联动要它。 */
  times?: readonly number[]
  onExport?: () => void
  onFullscreen?: () => void
  /** Copy-image handler (camera button; also give labels.actions.copyImage); receives this chart's figure for copyImage. */
  onCopyImage?: (chart: HTMLElement) => void
  className?: string
}

export function QuantileLayers({
  layers,
  longShort,
  longShortLabel,
  labels,
  formatValue,
  formatX,
  monotonic,
  stats,
  source,
  title,
  height = 240,
  tooltipMode = 'shared',
  gaps,
  linkGroup = null,
  times,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  onExport,
  onFullscreen,
  onCopyImage,
  className,
}: QuantileLayersProps) {
  const sorted = sortLayers(layers)
  const count = Math.max(longShort.length, ...sorted.map((layer) => layer.points.length))
  const [tableView, setTableView] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [locked, setLocked] = useState<number | null>(null)
  const [pointerY, setPointerY] = useState(0)
  const root = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(plotRef)
  const H = fill ? (measured > 0 ? measured : 160) : height
  const linkTimes = times !== undefined && times.length === count ? times : null
  const { scrub, linked, linkedIndex } = useChartCrosshair({
    group: linkTimes ? linkGroup : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
  })
  const finite = (value: number | null | undefined): value is number =>
    value !== null && value !== undefined && Number.isFinite(value)
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    [...sorted.map((layer) => layer.points), longShort].some((values) => values.some(finite)),
  )
  // 没数据又没给 emptyText（老调用）：照旧画一张空图，不盖状态、不返回 null。
  const ready = status.ready || status.bare
  const fillId = useDotId('ql-fill')
  const drawn = sorted.length <= MAX_LINE_LAYERS
  const pad = parts.axes ? 12 : 2
  const plot = makePlot(count, ready ? quantileRange(sorted, longShort) : [0, 1], {
    height: H,
    padTop: pad,
    padBottom: pad,
    tickCount: fill ? chartTickCount(H) : 4,
  })
  const focus = hover ?? locked
  const pass = monotonic ?? isMonotonic(sorted)
  const top = sorted.length - 1
  const at = ready ? scrub.index : null
  const zeroY = plot.yAt(0)
  const cell = (value: number | null | undefined) => (finite(value) ? <ChartValue text={formatValue(value)} /> : '—')
  // 提示窗与联动读数的行：最高层在上（同以前），多空差最后。
  const tipSeries: TooltipSeries[] = [
    ...sorted.toReversed().map((layer) => ({
      key: String(layer.rank),
      label: layer.label,
      values: layer.points,
      swatch: layerStyle(sorted.indexOf(layer), sorted.length).stroke,
    })),
    { key: 'ls', label: longShortLabel, values: longShort },
  ]
  const rowsAt = (index: number, mode: TooltipMode) =>
    tooltipRows(mode, tipSeries, index, pointerY, {
      format: (value) => <ChartValue text={formatValue(value)} />,
      missing: '—',
      yOf: (_line, value) => plot.yAt(value),
    })
  // 线尾直接标「名字 数值」：最低层、最高层、多空差各一个；最高层的末点是强调色圆点（数值写在尾标里，不再另标一个）。
  // 三个尾标按 y 从上到下排，相邻不到一行（TAIL_ROW）就往下推，末值相同时不叠字（#288 最坏情况「单个点」里看到）；名字中间截断，全名在 title。
  const TAIL_ROW = 14
  const tailLabels = (
    ready && parts.axes
      ? [
          ...(sorted.length > 1 ? [sorted[0]!] : []),
          ...(sorted.length > 0 ? [sorted[top]!] : []),
          { rank: -1, label: longShortLabel, points: longShort },
        ]
      : []
  )
    .map((layer) => ({ rank: layer.rank, label: layer.label, end: lastFinite(layer.points) }))
    .filter((tail) => Number.isFinite(tail.end))
    .map((tail) => ({ ...tail, top: plot.yAt(tail.end) }))
    .toSorted((a, b) => a.top - b.top)
  for (let i = 1; i < tailLabels.length; i++)
    tailLabels[i]!.top = Math.max(tailLabels[i]!.top, tailLabels[i - 1]!.top + TAIL_ROW)

  return (
    <figure
      ref={root}
      className={cn('k-ql', className)}
      data-slot="quantile-layers"
      data-monotonic={pass ? 'true' : 'false'}
      data-state={status.state ?? undefined}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {parts.actions && (
        <div className="k-ql-head">
          {title === undefined ? null : <span className="k-ql-title">{title}</span>}
          {drawn && ready && (
            <div className="k-ql-legend" role="group" aria-label={labels.layers}>
              {sorted.map((layer, index) => {
                // 名字过长中间截断（同共用图例，保留末尾 8 个字形），全名在 title 与读屏名里（#294：40 个字的名字一个按钮占一整行）。
                const { head, tail } = splitLabel(layer.label)
                return (
                  <button
                    key={layer.rank}
                    type="button"
                    className="k-ql-layer k-press-flat"
                    data-rank={layer.rank}
                    aria-label={layer.label}
                    title={tail === '' ? undefined : layer.label}
                    aria-pressed={locked === layer.rank}
                    onPointerEnter={() => setHover(layer.rank)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(layer.rank)}
                    onBlur={() => setHover(null)}
                    onClick={() => setLocked(locked === layer.rank ? null : layer.rank)}
                  >
                    <svg className="k-ql-swatch" aria-hidden="true" style={layerStyle(index, sorted.length)}>
                      <path d="M0 1H12" strokeWidth="2" />
                    </svg>
                    <span className="k-ql-layer-name" aria-hidden="true">
                      <span className="k-ql-layer-head">{head}</span>
                      {tail === '' ? null : <span className="k-ql-layer-tail">{tail}</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
          {ready && (
            <ChartActions
              labels={labels.actions}
              tableView={tableView}
              onTableView={setTableView}
              onExport={onExport}
              onFullscreen={onFullscreen}
              onCopyImage={onCopyImage}
            />
          )}
        </div>
      )}
      {!drawn && <p className="k-ql-note">{labels.tooMany}</p>}
      {drawn && !(tableView && parts.actions) && (
        <div
          ref={plotRef}
          className="k-ql-plot"
          style={fill ? undefined : { height: H }}
          role="group"
          aria-label={labels.chart}
          data-parts={parts.axes ? undefined : 'data-only'}
          {...(ready
            ? {
                ...scrub.props,
                onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
                  if (tooltipMode === 'nearest')
                    setPointerY(event.clientY - event.currentTarget.getBoundingClientRect().top)
                  scrub.pointer.onPointerMove(event)
                },
              }
            : {})}
        >
          <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <DotFill id={fillId} color="var(--k-content-tertiary-foreground)" />
            </defs>
            {parts.axes && <PlotGrid plot={plot} />}
            {ready && (
              <>
                <path
                  className="k-ql-fill"
                  d={areaPath(longShort, plot, 0, gaps)}
                  style={{ fill: `url(#${fillId})` }}
                />
                <line className="k-ql-zero" x1={0} x2={PLOT_W} y1={zeroY} y2={zeroY} />
                <path className="k-ql-ls" data-slot="quantile-long-short" d={linePath(longShort, plot, gaps)} />
                {sorted.map((layer, index) => (
                  <g key={layer.rank}>
                    <path
                      className="k-ql-line"
                      data-slot="quantile-line"
                      data-rank={layer.rank}
                      data-dim={focus !== null && focus !== layer.rank ? 'true' : 'false'}
                      d={linePath(layer.points, plot, gaps)}
                      style={layerStyle(index, sorted.length)}
                    />
                    {lonePath(layer.points, plot, gaps) && (
                      <path
                        className="k-ql-line"
                        data-slot="quantile-lone"
                        data-dim={focus !== null && focus !== layer.rank ? 'true' : 'false'}
                        d={lonePath(layer.points, plot, gaps)}
                        strokeLinecap="round"
                        style={layerStyle(index, sorted.length)}
                      />
                    )}
                  </g>
                ))}
              </>
            )}
            {at !== null && (
              <line
                className="k-ql-cursor"
                x1={0}
                x2={0}
                y1={0}
                y2={H}
                style={{ transform: `translateX(${plot.xAt(at)}px)` }}
              />
            )}
            {at === null && linked && linkedIndex !== null && parts.axes && (
              <line
                className="k-ql-cursor"
                data-linked=""
                x1={plot.xAt(linkedIndex)}
                x2={plot.xAt(linkedIndex)}
                y1={0}
                y2={H}
              />
            )}
          </svg>
          {parts.axes && ready && <PlotYAxis plot={plot} format={formatValue} />}
          {at === null && linked && linkedIndex !== null && parts.axes && (
            <CrosshairReadout
              title={formatX(linkedIndex)}
              rows={rowsAt(linkedIndex, 'shared')}
              ticks={plot.ticks.map((tick) => tick.y)}
              plotHeight={H}
            />
          )}
          <ChartState state={status.covered ? status.state : null} tier={tier} {...status.overlay} />
          {/* 线尾直接标「名字 数值」：最低层、最高层、多空差各一个；最高层的末点是强调色圆点（数值写在尾标里，不再另标一个）。 */}
          {tailLabels.map((tail) => {
            const { head, tail: rest } = splitLabel(tail.label)
            return (
              <span
                key={tail.rank}
                className="k-ql-tail"
                data-slot="quantile-tail"
                style={{ left: '100%', top: tail.top }}
                title={tail.label}
              >
                <span className="k-ql-tail-name">
                  <span className="k-ql-tail-head">{head}</span>
                  {rest === '' ? null : <span className="k-ql-tail-rest">{rest}</span>}
                </span>
                <span className="k-ql-tail-value">
                  <ChartValue text={formatValue(tail.end)} />
                </span>
              </span>
            )
          })}
          {ready && sorted[top] && Number.isFinite(lastFinite(sorted[top].points)) && (
            <EndMarker
              x={plot.xAt(sorted[top].points.findLastIndex((value) => finite(value)))}
              y={plot.yAt(lastFinite(sorted[top].points))}
            />
          )}
          {at !== null && (
            <LcdTooltip
              title={formatX(at)}
              side="auto"
              style={{ left: pct(plot.xAt(at)), top: 8 }}
              rows={rowsAt(at, tooltipMode)}
            />
          )}
          {parts.axes && ready && (
            <div className="k-ql-xaxis" aria-hidden="true">
              <span>{formatX(0)}</span>
              <span>{formatX(count - 1)}</span>
            </div>
          )}
        </div>
      )}
      {((tableView && parts.actions) || !drawn) && ready && (
        <div
          className="k-sx-table k-ql-table"
          tabIndex={0}
          role="region"
          aria-label={labels.table}
          data-slot="quantile-table"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{labels.x}</th>
                {sorted.map((layer) => (
                  <th key={layer.rank} scope="col">
                    {layer.label}
                  </th>
                ))}
                <th scope="col">{longShortLabel}</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: count }, (_, i) => (
                <tr key={i}>
                  <th scope="row">{formatX(i)}</th>
                  {sorted.map((layer) => (
                    <td key={layer.rank}>{cell(layer.points[i])}</td>
                  ))}
                  <td>{cell(longShort[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {parts.legend && ready && (
        <p className="k-ql-summary" data-slot="quantile-summary">
          <span className="k-ql-verdict" data-ok={pass ? 'true' : 'false'}>
            <i className="k-ql-lamp" aria-hidden="true" />
            {labels.monotonic} {pass ? labels.monotonicPass : labels.monotonicFail}
          </span>
          {stats.map((stat) => (
            <span key={stat.key} className="k-ql-stat">
              <span className="k-ql-stat-label">{stat.label}</span>{' '}
              <span className="k-ql-stat-value">{stat.value}</span>
            </span>
          ))}
        </p>
      )}
      {source === undefined || tier === 'minimal' ? null : <p className="k-ql-source">{source}</p>}
    </figure>
  )
}
