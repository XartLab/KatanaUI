// SPDX-License-Identifier: MIT
// 小图阵列（small multiples）：自选、组合里多个品种并排各一张小折线（series-1，不按涨跌着色；涨跌色只给标题行的数字），末点强调色，悬停出 LCD 窗，同一个十字线：指针在任一张上移动，所有张的竖线与读数一起走。
// 功能参照 Arc 的 Small multiples（同步十字线的小图阵列，uiarc.dev/components/charts，2026-11-14 读，只取功能），实现原创。
// 扫读用 useScrubber（受控，位置存在这里，所有张共用）；比例尺与路径用 quant 的 series-geometry。
// 右上三件（dataviz §4，KatanaUI #165）：给了 actionLabels、tableLabel、tableXHead 才画；表格一行一个横轴位置、一列一张小图，同 QuantileLayers 的表。
//   单独用时要给（表格视图是无障碍兜底）；不给是留给嵌在别的积木里的用法（SentimentCycle 底下那排指标），由外层管工具条。
// 图表契约接入（#291）：同步十字线改走 use-chart-crosshair（阵列里各张仍共用一个选中格，手感同以前；给了 linkGroup 与 times 还能跟同组的别的图联动：
// 别的图在走时每张画线、标题行的数值换成那一刻的，不出浮窗）；三种状态盖在整个阵列上；值可以是 null（按 gaps 画，孤点补圆点）；每张可带阈值。
// 每张小图只有一条线，不设图例与提示框模式；小图是定高的，不设 fill，变矮三档不适用；小图太矮（默认 56px），不挂标注轨道。
import { useState } from 'react'
import { cn } from '../lib/cn.ts'
import { quoteTone } from '../quotes/quote-tone.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { splitLabel } from '../lib/chart/chart-kit/chart-legend-model.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { SeriesChartTable, type SeriesTableViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { ChartThresholdLabels, ChartThresholdMarks } from '../lib/chart/chart-kit/chart-threshold.tsx'
import { layoutThresholds, type ChartThresholdSpec } from '../lib/chart/chart-kit/chart-threshold-model.ts'
import { EndMarker } from '../lib/chart/chart-kit/end-marker.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import { extent, linePath, lonePath, makePlot, pct, PLOT_W, type GapMode } from '../lib/chart/series-geometry.ts'

/** 小图至少这么高（px）才出浮窗：两行的 LcdTooltip 约 40px。SentimentCycle 底下那排 32px 的小线图不出。待定。 */
const TIP_MIN_HEIGHT = 48

/** 名字中间截断时末尾留几个字（小图比图例窄，比图例的 8 个少一些）。待定。 */
const NAME_TAIL = 4

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

export type SmallMultiple = {
  key: string
  label: string
  /** 从旧到新；null 是这一格没数（按 gaps 画，默认断开）。 */
  values: readonly (number | null)[]
  /** Threshold lines or bands of this cell (lib/severity colors). 这一张的阈值。 */
  thresholds?: readonly ChartThresholdSpec[]
  /** Per-item value text, overriding formatValue (series with different units in one grid). 这一张自己的写法（同一阵列里单位不同，如只数与百分比），盖掉 formatValue。 */
  format?: (value: number) => string
}

export type SmallMultiplesProps = Partial<SeriesTableViewProps> &
  ChartStatusProps & {
    items: readonly SmallMultiple[]
    /** 整个阵列的读屏名。 */
    label: string
    /** 一个值写成什么字（每张小图标题行右边）。 */
    formatValue: (value: number) => string
    /** 第几个点写成什么（读数行）；不给没有读数行。 */
    formatX?: (index: number) => string
    /** each：每张小图各用自己的上下范围（看形状）；shared：所有张同一把（可比）。 */
    yScale?: 'each' | 'shared'
    /**
     * One vertical axis and one time axis for all cells (Tufte small multiples): the same value sits at the same height in every cell, and a shorter series stops early instead of being stretched. The range includes baseline. Overrides yScale.
     * 同一纵轴（#376，Tufte 小多图）：所有张一把上下范围（含 baseline）、同一条时间轴（点数取最长的一张），同值同高、短的序列画到一半就停，不拉满。盖掉 yScale。
     */
    sharedY?: boolean
    /**
     * Reference value drawn as a dashed line in every cell (e.g. the opening NAV 100); included in the vertical range.
     * 基准值：每张画一条虚线（如开盘净值 100），上下范围包含它。
     */
    baseline?: number
    /** 每张小图的最小宽（px），一行放几张由容器宽决定。 */
    minWidth?: number
    /** 折线区的高（px）。 */
    height?: number
    /** 给了标题可点（带键盘焦点），点了拿到这一张的 key。 */
    onSelect?: (key: string) => void
    /** How missing values (null) are drawn: 'break' (default), 'connect' or { maxGap: n }. 缺值的画法。 */
    gaps?: GapMode
    /**
     * Link group (lib/link-group): the grid shares the crosshair time with other charts of the group. Needs times. Without it the cells still share one crosshair.
     * 联动组：要配 times；不给时阵列里各张照旧共用一个十字线。
     */
    linkGroup?: string | null
    /** One time (ms) per point, ascending; needed for linkGroup. 每个点的毫秒时刻。 */
    times?: readonly number[]
    className?: string
  }

export function SmallMultiples({
  items,
  label,
  formatValue,
  formatX,
  yScale = 'each',
  sharedY = false,
  baseline,
  minWidth = 160,
  height = 56,
  onSelect,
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
}: SmallMultiplesProps) {
  const count = items.reduce((n, item) => Math.max(n, item.values.length), 0)
  const [index, setIndex] = useState<number | null>(null)
  const [tableView, setTableView] = useState(false)
  // 指针在哪一张上：只有那一张出浮窗，别的张画线、标题行换成那一刻的数（#291：以前每张都出浮窗，窄格里互相压住、出界）。键盘扫读时没有这一张，浮窗在第一张。
  const [under, setUnder] = useState<string | null>(null)
  const linkTimes = times !== undefined && times.length === count ? times : null
  // 阵列里各张共用一个选中格（受控，存在这里）；给了 linkGroup 与 times 再写进联动组。
  const { scrub, linked, linkedIndex } = useChartCrosshair({
    group: linkTimes ? linkGroup : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
    index,
    onIndexChange: setIndex,
  })
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    items.some((item) => item.values.some(finite)),
  )
  const ready = status.ready || status.bare
  const active = ready ? scrub.index : null
  // 联动的一方：画线、标题行的数换成那一刻的，不出浮窗。
  const shownAt = active ?? (ready && linked ? linkedIndex : null)
  const base = finite(baseline) ? [baseline] : []
  const sharedRange = extent([...items.flatMap((item) => item.values.filter(finite)), ...base])
  const view = actionLabels && tableLabel !== undefined && tableXHead !== undefined
  const table = view && tableView

  return (
    <figure
      className={cn('k-sm', className)}
      data-slot="small-multiples"
      data-state={status.covered ? (status.state ?? undefined) : undefined}
      aria-label={label}
      aria-busy={loading || undefined}
    >
      {view && (
        <div className="k-dist-bar">
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
          />
        </div>
      )}
      {table && (
        <SeriesChartTable
          slot="small-multiples-table"
          label={tableLabel}
          xHead={tableXHead}
          formatX={formatX}
          columns={items.map((item) => ({
            key: item.key,
            label: item.label,
            values: item.values.map((value) => (finite(value) ? value : Number.NaN)),
            format: item.format ?? formatValue,
          }))}
        />
      )}
      {!ready && (
        <div className="k-sm-frame" data-slot="small-multiples-frame" style={{ minHeight: height + 40 }}>
          <ChartState state={status.covered ? status.state : null} tier="full" {...status.overlay} />
        </div>
      )}
      <div
        className="k-sm-grid"
        role="group"
        aria-label={label}
        hidden={table || !ready}
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))` }}
        {...scrub.keys}
      >
        {items.map((item, index) => {
          const range = sharedY || yScale === 'shared' ? sharedRange : extent([...item.values.filter(finite), ...base])
          // 平线（全是同一个数，比如全 0）放在中间，不贴着底边。sharedY 时横轴也共用：点数取最长的一张。
          const plot = makePlot(
            sharedY ? count : item.values.length,
            range[1] > range[0] ? range : [range[0] - 1, range[1] + 1],
            {
              height,
              padTop: 4,
              padBottom: 4,
              exact: true,
            },
          )
          const first = item.values.find(finite)
          // js/copying-array-methods：findLast 从后往前找，等价于原来的「复制 + reverse + find」，且不复制。
          const last = item.values.findLast(finite)
          const tone = quoteTone(first === undefined || last === undefined ? null : last - first)
          const at = shownAt === null ? item.values.length - 1 : Math.min(shownAt, item.values.length - 1)
          const value = item.values[at]
          const write = item.format ?? formatValue
          const marks = item.thresholds?.length ? layoutThresholds(item.thresholds, plot, height) : []
          const lone = lonePath(item.values, plot, gaps)
          // 小图矮于 TIP_MIN_HEIGHT 不出浮窗（浮窗比图还高，会压住邻格、出界）：标题行的数与下面的读数行就是读数。
          const tipHere =
            active !== null && height >= TIP_MIN_HEIGHT && (under === null ? index === 0 : under === item.key)
          // 名字中间截断（同共用图例）：同一阵列里的名字常只在末尾不同（「…股份有限公司 A」「…B」），末尾截断会截成一样。
          const name = splitLabel(item.label, NAME_TAIL)
          const title = (
            <>
              <span className="k-sm-label" title={item.label}>
                <span className="k-sm-label-head">{name.head}</span>
                {name.tail === '' ? null : <span className="k-sm-label-tail">{name.tail}</span>}
              </span>
              <span className="k-sm-value" data-slot="small-multiple-value" data-tone={tone}>
                {finite(value) ? write(value) : '—'}
              </span>
            </>
          )
          return (
            <div key={item.key} className="k-sm-cell" data-slot="small-multiple" data-key={item.key} data-tone={tone}>
              {onSelect ? (
                <button type="button" className="k-sm-head k-press-flat" onClick={() => onSelect(item.key)}>
                  {title}
                </button>
              ) : (
                <div className="k-sm-head">{title}</div>
              )}
              <div
                className="k-sm-plot"
                style={{ height }}
                {...scrub.pointer}
                onPointerEnter={() => setUnder(item.key)}
                onPointerLeave={() => {
                  setUnder(null)
                  scrub.pointer.onPointerLeave()
                }}
              >
                <svg viewBox={`0 0 ${PLOT_W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
                  {marks.length > 0 && <ChartThresholdMarks items={marks} />}
                  {finite(baseline) && (
                    <line
                      className="k-sm-baseline"
                      data-slot="small-multiple-baseline"
                      x1={0}
                      x2={PLOT_W}
                      y1={plot.yAt(baseline)}
                      y2={plot.yAt(baseline)}
                    />
                  )}
                  <path className="k-sm-line" data-slot="small-multiple-line" d={linePath(item.values, plot, gaps)} />
                  {lone && (
                    <path className="k-sm-line" data-slot="small-multiple-lone" d={lone} strokeLinecap="round" />
                  )}
                </svg>
                {marks.length > 0 && <ChartThresholdLabels items={marks} />}
                {finite(value) && <EndMarker x={plot.xAt(at)} y={plot.yAt(value)} />}
                {shownAt !== null && !tipHere && shownAt < item.values.length && (
                  <span
                    className="k-plot-cross"
                    data-slot="small-multiple-cross"
                    data-linked=""
                    style={{ left: pct(plot.xAt(shownAt)) }}
                  />
                )}
                {tipHere && active !== null && active < item.values.length && finite(item.values[active]) && (
                  <>
                    <span
                      className="k-plot-cross"
                      data-slot="small-multiple-cross"
                      style={{ left: pct(plot.xAt(active)) }}
                    />
                    <LcdTooltip
                      style={{ left: pct(plot.xAt(active)), top: 0 }}
                      side={active > (item.values.length - 1) / 2 ? 'left' : 'right'}
                      title={formatX?.(active)}
                      rows={[{ key: 'v', label: item.label, value: write(item.values[active]!) }]}
                    />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {formatX && (
        <div className="k-plot-readout" data-slot="small-multiples-readout" aria-live="polite" hidden={table}>
          {shownAt !== null ? formatX(shownAt) : null}
        </div>
      )}
      {source === undefined ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
