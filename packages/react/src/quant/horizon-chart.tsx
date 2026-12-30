// SPDX-License-Identifier: MIT
// 地平线图：十几个品种的日内收益各叠成一条窄带，一屏看完。每一行把正负值折成几条叠起来的带（颜色越深值越大），正负用发散色 div-*（值最大的一档全饱和，其余 -200 按浓度递进）。
// 功能参照 Arc 的 Horizon chart（uiarc.dev/components/charts，2026-11-14 读，只取功能），实现原创。
// 交互：所有行共用一个扫读位置（指针在任一行上移动，或键盘 ←→），每行画同一根竖线，右边一列写这一格各行的值（不选中时写最新值）；
//   指针所在的那一行另出 LCD 窗（dataviz §4，KatanaUI #165）：只给这一行，十几行各出一个会叠在一起；键盘扫读时右边一列与读数行就是读数，不出窗。
// 右上三件（dataviz §4：表格视图是无障碍兜底，必须有）：表格一行一个横轴位置、一列一行序列，同 QuantileLayers 的表。
// 不画末点：带是把值折成几层叠的，一个值没有单独的纵坐标可点；最新值写在右边一列。
// 契约接入 1（#288）：三种状态盖在行区上（没有行时留三行高的框）；提示框两种模式（tooltipMode：nearest 默认，只给指针所在那一行，同以前；shared 给这一格全部行）；
// 缺数据（values 里的 null：那一段带断开，右边一列写「—」）；十字线联动（linkGroup + times）：联动的一方不出窗，每行画线、右边一列与读数行就是那一刻的读数。
// 2026-12-24（#552）：行序变了行滑到新位置（useFlipList）；值最小的一档以前几乎看不见，改成 -200 按 bandLevel 递进、值最大的一档全饱和；刻度、时段断点、受控扫读收在 HorizonAxis。
// 交互再读 Arc Horizon chart 页面（uiarc.dev/components/blocks/horizon-chart，Pro，2026-12-24，只看页面，没取代码）。图例是单独的 HorizonLegend。
// 不接共用图例（每行自己写名字）与变矮三档（高度由行数定，外框不定高）。
import { memo, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { splitLabel } from '../lib/chart/chart-kit/chart-legend-model.ts'
import { tooltipRows, type TooltipMode } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import { useFlipList } from '../lib/live.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { bandLevel, bandOpacity, horizonMax, HORIZON_BANDS } from './horizon-model.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { SeriesChartTable, type SeriesTableViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { areaPath, makePlot, pct, PLOT_W, type GapMode } from '../lib/chart/series-geometry.ts'

/** 一行：values 里的 null 是缺数据（那一段带断开）。 */
export type HorizonRow = {
  key: string
  label: string
  values: readonly (number | null)[]
  /** 选中的行：行底提亮、名字用主文字色；别的行不变。 */
  selected?: boolean
  /** 给了，行名就是按钮，点带也算。 */
  onSelect?: () => void
}

/** 横轴的细项（formatX 也可以只给一个函数，等于只给 format）。 */
export type HorizonAxis = {
  /** 第几个点写成什么（读数行、LCD 窗的标题）。 */
  format: (index: number) => string
  /** 刻度：哪几个点上写字。 */
  ticks?: readonly { index: number; label: string }[]
  /** 时段断点：在这几个点上画一根竖线（A 股午休）。 */
  breaks?: readonly number[]
  /** 最新的一格：没扫读时右边一列写它。盘中后面的格子还没到时给；不给就是最后一格。 */
  now?: number
  /** 受控的扫读格与回调：调用方要在图外写读数、或让游标自己走（重放）时用。 */
  index?: number | null
  onIndexChange?: (index: number | null) => void
  /** 读数行：below（默认）写在图下；hidden 只给读屏，调用方自己在图外写。 */
  readout?: 'below' | 'hidden'
}

export type HorizonChartProps = SeriesTableViewProps &
  ChartStatusProps & {
    rows: readonly HorizonRow[]
    /** 整张图的读屏名。 */
    label: string
    /** 一个值写成什么字（右边一列）；正负号由调用方定。 */
    formatValue: (value: number) => string
    /** 第几个点写成什么（读数行）；不给就没有读数行。要刻度、断点、受控扫读时给 HorizonAxis。 */
    formatX?: ((index: number) => string) | HorizonAxis
    /** 几条带。 */
    bands?: number
    /** shared：所有行同一把满刻度（行与行可比）；row：每行各用自己的最大值（看形状）。 */
    scale?: 'shared' | 'row'
    /** 固定满刻度（给了就不按数据算）。 */
    max?: number
    /** 一行的高（px）。 */
    rowHeight?: number
    /** 提示窗：nearest（默认）只给指针所在的那一行；shared 给这一格的全部行；none 不出窗（右边一列已经是全部行的读数）。 */
    tooltipMode?: TooltipMode | 'none'
    /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
    gaps?: GapMode
    /** 联动组：同组的图共用十字线时刻。要 times。 */
    linkGroup?: string | null
    /** 每一格的时刻（毫秒，升序，长度等于最长的一行）；联动要它。 */
    times?: readonly number[]
    className?: string
  }

/** 带的路径画在 0 到 100 的高里（svg 竖向拉伸到行高），行高变了路径不用重算。 */
const BAND_H = 100
/** 至少画几层：带数在 1 到 4 之间切换时层数不变，折叠展开才是同一批层在动。 */
const MIN_LAYERS = 4

/**
 * 一行一种符号的整块面积：满刻度正好顶到 BAND_H，不分带。分带是把同一块面积放大 bands 倍、第 k 层往下挪 k 个行高再裁（见 Bands），
 * 所以换带数只改 transform，换数据只改 d，两样都能连续过渡。每一格都写出来（0 也写），点数一样时 d 才能插值。
 */
const areaOf = (
  values: readonly (number | null)[],
  sign: 1 | -1,
  max: number,
  missing: readonly boolean[],
  gaps?: GapMode,
): string => {
  const heights = values.map((value) => (value === null || !(max > 0) ? 0 : Math.max(0, (value * sign) / max) || 0))
  // 只有一个点：这一格占满整行宽（同带的意思），画一块平的，不画成三角（#288 最坏情况里看到）。
  if (heights.length === 1) {
    const y = (BAND_H - heights[0]! * BAND_H).toFixed(2)
    return `M0,${y}L${PLOT_W},${y}L${PLOT_W},${BAND_H}L0,${BAND_H}Z`
  }
  if (heights.length === 0) return ''
  const plot = makePlot(heights.length, [0, 1], { height: BAND_H, exact: true, padTop: 0, padBottom: 0 })
  // 有缺数据的行走 areaPath（按 gaps 断开）。
  if (missing.some(Boolean))
    return areaPath(
      heights.map((h, i) => (missing[i] ? null : h)),
      plot,
      0,
      gaps,
    )
  const top = heights.map(
    (h, i) => `${i === 0 ? 'M' : 'L'}${plot.xAt(i).toFixed(2)},${(BAND_H - h * BAND_H).toFixed(2)}`,
  )
  return `${top.join('')}L${PLOT_W},${BAND_H}L0,${BAND_H}Z`
}

/** 一行的带。单独 memo：扫读时每动一格整张图重画，带的路径（行数 × 带数 × 点数）不用跟着重算。 */
const Bands = memo(function Bands({
  values,
  ceiling,
  bands,
  gaps,
}: {
  values: readonly (number | null)[]
  ceiling: number
  bands: number
  gaps?: GapMode
}) {
  // 路径只跟数据走，换带数时不重算（二十行、每行 241 格时那一下明显）。
  const areas = useMemo(() => {
    const missing = values.map((value) => value === null || !Number.isFinite(value))
    return ([1, -1] as const).map((sign) => ({ sign, d: areaOf(values, sign, ceiling, missing, gaps) }))
  }, [values, ceiling, gaps])
  const layers = Array.from({ length: Math.max(MIN_LAYERS, bands) }, (_, k) => k)
  return areas.flatMap(({ sign, d }) =>
    layers.map((k) => (
      <path
        key={`${sign}${k}`}
        className="k-hz-band"
        data-slot="horizon-band"
        data-sign={sign === 1 ? 'up' : 'down'}
        data-band={k}
        data-off={k >= bands ? '' : undefined}
        data-outer={k === bands - 1 && bands > 1 ? 'true' : undefined}
        style={{
          fillOpacity: k >= bands ? 0 : bandOpacity(k, bands),
          transform: `translateY(${k * BAND_H}px) scaleY(${bands})`,
        }}
        d={d}
      />
    )),
  )
})

/** 行名：能点就是按钮（键盘也点得到），不能点就是字。 */
function RowName({ row, children }: { row: HorizonRow; children: ReactNode }) {
  if (!row.onSelect)
    return (
      <span className="k-hz-label" title={row.label}>
        {children}
      </span>
    )
  return (
    <button
      type="button"
      className="k-hz-label k-press-flat"
      title={row.label}
      aria-pressed={row.selected === true}
      onClick={row.onSelect}
    >
      {children}
    </button>
  )
}

const NO_VALUES: readonly (number | null)[] = []

export function HorizonChart({
  rows,
  label,
  formatValue,
  formatX,
  bands = HORIZON_BANDS,
  scale = 'shared',
  max,
  rowHeight = 24,
  tooltipMode = 'nearest',
  gaps,
  linkGroup = null,
  times,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  actionLabels,
  tableLabel,
  tableXHead,
  source,
  onExport,
  onFullscreen,
  className,
}: HorizonChartProps) {
  const count = rows.reduce((n, row) => Math.max(n, row.values.length), 0)
  const axis: HorizonAxis | null = typeof formatX === 'function' ? { format: formatX } : (formatX ?? null)
  const [inner, setInner] = useState<number | null>(null)
  const index = axis?.index === undefined ? inner : axis.index
  const setIndex = (next: number | null) => {
    setInner(next)
    axis?.onIndexChange?.(next)
  }
  // 行序变了，行滑到新位置（同自选表）：一眼看得出谁上去了、谁下来了。
  const list = useRef<HTMLDivElement>(null)
  const reduced = useMotionReduced()
  useFlipList(
    list,
    rows.map((row) => row.key),
    rowHeight,
  )
  const [hoverRow, setHoverRow] = useState<string | null>(null)
  const [tableView, setTableView] = useState(false)
  const linkTimes = times !== undefined && times.length === count ? times : null
  const { scrub, linkedIndex } = useChartCrosshair({
    group: linkTimes ? linkGroup : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
    index,
    onIndexChange: setIndex,
  })
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    rows.some((row) => row.values.some((value) => value !== null && Number.isFinite(value))),
  )
  // 没数据又没给 emptyText（老调用）：照旧画一张空图，不盖状态、不返回 null。
  const ready = status.ready || status.bare
  const shared = max ?? horizonMax(rows.map((row) => row.values))
  const active = ready ? scrub.index : null
  // 读数的格：自己在走取自己的，别的图在走取联动的那一格（只画线与右边一列，不出窗）。
  const shown = active ?? (ready ? linkedIndex : null)
  const xOf = (i: number) => pct(makePlot(count, [0, 1], { height: 1, exact: true }).xAt(i))
  const crossX = shown === null ? '0' : xOf(shown)
  const valueText = (value: number | null | undefined) =>
    value === undefined || value === null || !Number.isFinite(value) ? '—' : formatValue(value)

  return (
    <figure
      className={cn('k-hz', className)}
      data-slot="horizon-chart"
      aria-label={label}
      data-state={status.state ?? undefined}
      aria-busy={loading || undefined}
    >
      <div className="k-dist-bar">
        {ready && (
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
          />
        )}
      </div>
      {tableView && ready && (
        <SeriesChartTable
          slot="horizon-table"
          label={tableLabel}
          xHead={tableXHead}
          formatX={axis?.format}
          columns={rows.map((row) => ({
            key: row.key,
            label: row.label,
            values: row.values.map((value) => value ?? Number.NaN),
            format: formatValue,
          }))}
        />
      )}
      <div
        ref={list}
        className="k-hz-rows"
        data-glide={reduced ? undefined : ''}
        role="group"
        aria-label={label}
        hidden={tableView && ready}
        data-empty={rows.length === 0 ? '' : undefined}
        style={rows.length === 0 ? { minHeight: Math.max(120, rowHeight * 3) } : undefined}
        {...(ready ? scrub.keys : {})}
      >
        {rows.map((row) => {
          const ceiling = scale === 'row' ? (max ?? horizonMax([row.values])) : shared
          const at = shown ?? axis?.now ?? row.values.length - 1
          const value = ready ? row.values[at] : undefined
          return (
            <div
              key={row.key}
              className="k-hz-row"
              data-slot="horizon-row"
              data-row={row.key}
              data-live-id={row.key}
              data-selected={row.selected ? '' : undefined}
              data-hover={hoverRow === row.key ? '' : undefined}
              data-pick={row.onSelect ? '' : undefined}
            >
              <RowName row={row}>
                {(() => {
                  // 中间截断（同共用图例）：名字常只在末尾不同（版本号、周期），保留末尾几个字。汉字宽一倍，留 3 个，不然尾巴比名字列还宽（#552）。
                  const { head, tail } = splitLabel(row.label, /\p{Script=Han}/u.test(row.label) ? 3 : undefined)
                  return (
                    <>
                      <span className="k-hz-label-head">{head}</span>
                      {tail === '' ? null : <span className="k-hz-label-tail">{tail}</span>}
                    </>
                  )
                })()}
              </RowName>
              <div
                className="k-hz-plot"
                style={{ height: rowHeight }}
                {...(ready ? scrub.pointer : {})}
                onPointerEnter={() => setHoverRow(row.key)}
                onClick={row.onSelect}
                onPointerLeave={() => {
                  scrub.pointer.onPointerLeave()
                  setHoverRow(null)
                }}
              >
                <svg viewBox={`0 0 ${PLOT_W} ${BAND_H}`} preserveAspectRatio="none" aria-hidden="true">
                  <Bands values={ready ? row.values : NO_VALUES} ceiling={ceiling} bands={bands} gaps={gaps} />
                </svg>
                {axis?.breaks?.map((i) => (
                  <span key={i} className="k-hz-break" data-slot="horizon-break" style={{ left: xOf(i) }} />
                ))}
                {shown !== null && count > 1 && (
                  <span
                    className="k-plot-cross"
                    data-slot="horizon-cross"
                    data-linked={active === null ? '' : undefined}
                    style={{ left: crossX }}
                  />
                )}
                {active !== null &&
                  tooltipMode !== 'none' &&
                  hoverRow === row.key &&
                  (tooltipMode === 'shared' || (value !== undefined && value !== null && Number.isFinite(value))) && (
                    <LcdTooltip
                      style={{ left: crossX, top: 0 }}
                      side={active > (count - 1) / 2 ? 'left' : 'right'}
                      title={axis?.format(active)}
                      rows={
                        tooltipMode === 'shared'
                          ? tooltipRows(
                              'shared',
                              rows.map((r) => ({ key: r.key, label: r.label, values: r.values })),
                              active,
                              0,
                              { format: formatValue, missing: '—' },
                            )
                          : [{ key: row.key, label: row.label, value: valueText(value) }]
                      }
                    />
                  )}
              </div>
              <span
                className="k-hz-value"
                data-slot="horizon-value"
                data-tone={
                  value === undefined || value === null || !Number.isFinite(value) || value === 0
                    ? 'flat'
                    : value > 0
                      ? 'up'
                      : 'down'
                }
              >
                {valueText(value)}
              </span>
            </div>
          )
        })}
        <ChartState state={status.covered ? status.state : null} {...status.overlay} />
      </div>
      {axis?.ticks && ready && !tableView && (
        <div className="k-hz-axis" data-slot="horizon-axis" aria-hidden="true">
          {axis.ticks.map((tick) => (
            <span
              key={tick.index}
              data-end={tick.index === 0 ? 'start' : tick.index === count - 1 ? 'end' : undefined}
              style={{ left: xOf(tick.index) }}
            >
              {tick.label}
            </span>
          ))}
        </div>
      )}
      {axis && (
        <div
          className={cn('k-plot-readout', axis.readout === 'hidden' && 'sr-only')}
          data-slot="horizon-readout"
          aria-live="polite"
          hidden={tableView && ready}
        >
          {shown !== null ? axis.format(shown) : null}
        </div>
      )}
      {source === undefined ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}

export type HorizonLegendProps = {
  /** 满刻度（同图的 max）。 */
  max: number
  bands?: number
  /** 两端的数写成什么字。 */
  formatValue: (value: number) => string
  labels: { negative: string; positive: string }
  className?: string
}

/** 地平线图的图例：左负右正，越往外越深；两端写满刻度。换带数时外框不变。 */
export function HorizonLegend({ max, bands = HORIZON_BANDS, formatValue, labels, className }: HorizonLegendProps) {
  const steps = Array.from({ length: Math.max(MIN_LAYERS, bands) }, (_, k) => k)
  const swatch = (sign: 'up' | 'down', k: number) => (
    <i
      key={`${sign}${k}`}
      data-sign={sign}
      data-off={k >= bands ? '' : undefined}
      data-outer={bands > 1 && k === bands - 1 ? 'true' : undefined}
      style={{ opacity: k >= bands ? 0 : bandLevel(k, bands) }}
    />
  )
  return (
    <div className={cn('k-hz-legend', className)} data-slot="horizon-legend">
      <span>
        {labels.negative} {formatValue(-max)}
      </span>
      <span className="k-hz-legend-ramp" aria-hidden="true">
        {steps.toReversed().map((k) => swatch('down', k))}
        <b />
        {steps.map((k) => swatch('up', k))}
      </span>
      <span>
        {labels.positive} {formatValue(max)}
      </span>
    </div>
  )
}
