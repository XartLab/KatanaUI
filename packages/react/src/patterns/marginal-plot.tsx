// SPDX-License-Identifier: MIT
// 边缘投影图（XartLab/KatanaUI#460 M2）：二维格（热力格或等高线）加顶部、左侧两条沿轴聚合的一维投影，十字准线在三块里联动。
// 版式取自二维谱图页的语法（主图二维、边上各挂一条投影，NSH UI 与工业档案页参考，只学语法）；实现原创。
// 三块的位置都由 marginalLayout 算，准线由 crosshairGeometry 一份算出（顶部投影与主图同左同宽，左侧投影与主图同上同高）。
// 格子画在画布上（一格一像素的 ImageData 放大），等高线每条等级一条 path（lib/contour-math），格多时按 bin 聚合到不超过主图像素数。
// 准线高频刷新不加动效；视图切换两层交叉淡入（--dur-gentle / --ease-gentle）。文字与格式化全由调用方传。样式在 theme/marginal-plot.css。
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { cn } from '../lib/cn.ts'
import { focusRing } from '../lib/focus.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { useElementWidth } from '../lib/chart/chart-kit/use-element-width.ts'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'
import { barsPath, contourPaths, paintRaster, resolvePalette, type Palette } from './marginal-plot-draw.ts'
import {
  binGrid,
  cellAt,
  cellValues,
  crosshairGeometry,
  finiteRange,
  marginalLayout,
  moveCell,
  peakCell,
  projections,
  stripScale,
  tickCells,
  type Cell,
  type MarginalData,
  type MarginalReduce,
  type MarginalSize,
  type MarginalView,
  type Rect,
} from './marginal-plot-model.ts'

export type { MarginalData, MarginalReduce, MarginalSize, MarginalView } from './marginal-plot-model.ts'

export type MarginalPlotLabels = {
  /** Accessible name of the plot. 主图的读屏名。 */
  plot: string
  /** Axis names. 横轴、纵轴的名字。 */
  x: string
  y: string
  /** Name of the cell value. 格值的名字。 */
  value: string
  /** Names of the top (along x) and left (along y) projections. 顶部、左侧投影的名字。 */
  xProjection: string
  yProjection: string
  /** View toggle: group name and the two items. 视图切换：组的读屏名与两个钮的字。 */
  view: string
  raster: string
  contour: string
  /** Text for a missing value. 缺值写什么。 */
  missing: string
  formatX?: (value: number) => string
  formatY?: (value: number) => string
  formatValue?: (value: number) => string
}

export type MarginalPlotProps = {
  /** Row-major grid z[row][col] with optional axis ticks; NaN marks a missing cell. 行主序的格与可选的轴刻度；NaN 是缺值。 */
  data: MarginalData
  /** Initial view: raster cells or contour lines; the toggle switches it in place. 起始视图：格子或等高线，件里的开关就地切换。 */
  view?: MarginalView
  /** How the projections aggregate along each axis. 投影沿轴怎么聚合。 */
  reduce?: MarginalReduce
  /** Plot height and strip thickness. 主图高与投影厚三档。 */
  size?: MarginalSize
  /** Contour levels: a count spread evenly, or explicit values. 等高线：条数（均匀分布）或具体的值。 */
  levels?: number | readonly number[]
  /** All text and number formatting. 文字与格式化。 */
  labels: MarginalPlotLabels
  /** Loading, empty and error states of the chart contract. 图表契约的三种状态。 */
  status?: ChartStatusProps
  /** Extra class name on the root. */
  className?: string
}

const SSR_WIDTH = 480
const X_TICK_GAP = 72
const Y_TICK_GAP = 28
/** 等高线描边：按等级份额取 --k-heat-2…5（share 0..1 → 档 0..3）。写成字面量数组，主题检查才数得出完整的变量名。 */
const HEAT_STROKES = ['var(--k-heat-2)', 'var(--k-heat-3)', 'var(--k-heat-4)', 'var(--k-heat-5)'] as const
/** 横轴刻度离右端不到这么多 px 就右对齐，不伸出外框。 */
const X_EDGE = 24
const auto = (v: number) => String(Number(v.toPrecision(4)))
const box = (r: Rect): CSSProperties => ({ left: r.left, top: r.top, width: r.width, height: r.height })
const r1 = (n: number) => Math.round(n * 10) / 10

function useThemeVersion() {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(() => setVersion((v) => v + 1))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
    return () => observer.disconnect()
  }, [])
  return version
}

const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

export function MarginalPlot({
  data,
  view: initialView = 'raster',
  reduce = 'sum',
  size = 'default',
  levels,
  labels,
  status,
  className,
}: MarginalPlotProps) {
  const rootRef = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const width = useElementWidth(rootRef, SSR_WIDTH)
  const frameWidth = width || SSR_WIDTH
  const layout = useMemo(() => marginalLayout(frameWidth, size), [frameWidth, size])
  const { plot, top, side } = layout
  const { width: plotW, height: plotH } = plot
  const topH = top.height
  const sideW = side.width

  const [view, setView] = useState<MarginalView>(initialView)
  const [contourSeen, setContourSeen] = useState(initialView === 'contour')
  const [cell, setCell] = useState<Cell | null>(null)
  const [pinned, setPinned] = useState(false)

  const grid = useMemo(() => binGrid(data, plotW, plotH), [data, plotW, plotH])
  const { cols, rows } = grid
  const values = useMemo(() => cellValues(grid, reduce), [grid, reduce])
  const proj = useMemo(() => projections(grid, reduce), [grid, reduce])
  const { x: projX, y: projY } = proj
  const range = useMemo(() => finiteRange(values), [values])
  const contours = useMemo(
    () => (contourSeen ? contourPaths(values, cols, rows, plotW, plotH, levels) : []),
    [contourSeen, values, cols, rows, plotW, plotH, levels],
  )
  const flat = contours.every((c) => c.d === '')
  const { state, overlay } = chartStatus(status ?? {}, range !== null)
  const ready = state === null

  const themeVersion = useThemeVersion()
  const [palette, setPalette] = useState<Palette | null>(null)
  useIsoLayoutEffect(() => {
    if (rootRef.current) setPalette(resolvePalette(rootRef.current))
  }, [themeVersion])
  useIsoLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !palette) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(plotW * dpr)
    canvas.height = Math.round(plotH * dpr)
    if (ready) paintRaster(canvas, values, cols, rows, range, palette)
    else canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
  }, [palette, values, cols, rows, range, plotW, plotH, ready])

  // 格数变了（换数据、换宽）：准线夹回格内。
  const shown =
    cell === null || !ready ? null : { col: Math.min(cell.col, cols - 1), row: Math.min(cell.row, rows - 1) }
  const geo = shown === null ? null : crosshairGeometry(layout, cols, rows, shown)
  const fmtX = labels.formatX ?? auto
  const fmtY = labels.formatY ?? auto
  const fmtV = labels.formatValue ?? auto
  const show = (v: number) => (Number.isFinite(v) ? fmtV(v) : labels.missing)
  const at = shown && {
    x: fmtX(grid.xs[shown.col]!),
    y: fmtY(grid.ys[shown.row]!),
    value: show(values[shown.row * cols + shown.col]!),
    px: show(projX[shown.col]!),
    py: show(projY[shown.row]!),
  }
  const spoken = at
    ? `${labels.x} ${at.x}, ${labels.y} ${at.y}, ${labels.value} ${at.value}, ${labels.xProjection} ${at.px}, ${labels.yProjection} ${at.py}`
    : ''

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pinned || !ready) return
    const rect = event.currentTarget.getBoundingClientRect()
    const next = cellAt(layout, cols, rows, event.clientX - rect.left, event.clientY - rect.top)
    if (next && (next.col !== cell?.col || next.row !== cell?.row)) setCell(next)
  }
  // 焦点还在组件里（主图或视图开关）就留着准线：切视图位置不丢（#464 Codex 审查）。
  const focusInside = (el: Element | null) => el !== null && rootRef.current?.contains(el) === true
  const onPointerLeave = () => {
    if (!pinned && !focusInside(document.activeElement)) setCell(null)
  }
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!ready) return
    const rect = event.currentTarget.getBoundingClientRect()
    const next = cellAt(layout, cols, rows, event.clientX - rect.left, event.clientY - rect.top)
    if (!next) return
    const same = pinned && shown?.col === next.col && shown.row === next.row
    setCell(next)
    setPinned(!same)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!ready || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      if (!pinned && shown === null) return
      event.preventDefault()
      if (pinned) setPinned(false)
      else setCell(null)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (shown) setPinned((p) => !p)
      return
    }
    const from = shown ?? peakCell(values, cols) ?? { col: 0, row: 0 }
    const next = moveCell(from, event.key, event.shiftKey, cols, rows)
    if (next === undefined) return
    event.preventDefault()
    setCell(next)
  }
  const onFocus = () => {
    if (ready && shown === null) setCell(peakCell(values, cols) ?? { col: 0, row: 0 })
  }
  // 挂在外框上（focusout 冒泡）：只有焦点真正离开组件才清未钉住的准线，从主图 Tab / 点到视图开关不算离开。
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!pinned && !focusInside(event.relatedTarget as Element | null)) setCell(null)
  }

  const xScale = useMemo(() => stripScale(projX), [projX])
  const yScale = useMemo(() => stripScale(projY), [projY])
  const bw = plotW / cols
  const bh = plotH / rows
  const topBars = useMemo(() => barsPath(projX, plotW, topH, 'top'), [projX, plotW, topH])
  const sideBars = useMemo(() => barsPath(projY, plotH, sideW, 'side'), [projY, plotH, sideW])

  const hiTop = shown && Number.isFinite(projX[shown.col]!) ? projX[shown.col]! : null
  const hiSide = shown && Number.isFinite(projY[shown.row]!) ? projY[shown.row]! : null
  const xTicks = tickCells(cols, plotW, X_TICK_GAP)
  const yTicks = tickCells(rows, plotH, Y_TICK_GAP)

  const contourLayer = useMemo(
    () => (
      <svg className="k-mplot-contour" data-slot="marginal-plot-contour" width={plotW} height={plotH}>
        {ready
          ? contours.map((c) => (
              <path key={c.level} d={c.d} style={{ stroke: HEAT_STROKES[Math.round(c.share * 3)] }} />
            ))
          : null}
      </svg>
    ),
    [ready, contours, plotW, plotH],
  )
  // 视图开关不随准线重渲：它的滑块（motion layoutId）每次重渲都要量一次版面，准线每移一格都付这笔就超了 8ms。
  const toggle = useMemo(
    () => (
      <ToggleGroup
        size="sm"
        aria-label={labels.view}
        value={view}
        onValueChange={(next: string) => {
          if (next !== 'raster' && next !== 'contour') return
          setView(next)
          if (next === 'contour') setContourSeen(true)
        }}
      >
        <ToggleGroupItem value="raster">{labels.raster}</ToggleGroupItem>
        <ToggleGroupItem value="contour">{labels.contour}</ToggleGroupItem>
      </ToggleGroup>
    ),
    [view, labels.view, labels.raster, labels.contour],
  )

  return (
    <figure
      ref={rootRef}
      className={cn('k-mplot', className)}
      data-slot="marginal-plot"
      data-size={size}
      data-view={view}
      data-reduce={reduce}
      aria-busy={state === 'loading' || undefined}
      onBlur={onBlur}
    >
      <div className="k-mplot-head">
        <div className="k-mplot-readout">
          {at ? (
            <CrosshairReadout
              title={`${labels.x} ${at.x} · ${labels.y} ${at.y}`}
              text={spoken}
              rows={[
                { key: 'value', label: labels.value, value: at.value },
                { key: 'x', label: labels.xProjection, value: at.px },
                { key: 'y', label: labels.yProjection, value: at.py },
              ]}
            />
          ) : null}
        </div>
        {toggle}
      </div>

      <div className="k-mplot-frame" style={{ width: layout.width, height: layout.height }}>
        <div className="k-mplot-corner" style={box(layout.corner)}>
          <span className="k-mplot-yname" title={labels.y}>
            {labels.y}
          </span>
        </div>

        <svg
          className="k-mplot-strip"
          data-slot="marginal-plot-top"
          style={box(top)}
          width={top.width}
          height={topH}
          aria-hidden="true"
        >
          {ready ? <path className="k-mplot-bars" d={topBars} /> : null}
          {geo && hiTop !== null ? (
            <rect
              className="k-mplot-bar-on"
              data-slot="marginal-plot-top-bar"
              x={r1(shown!.col * bw)}
              width={Math.max(1, r1(bw))}
              y={r1(topH * (1 - Math.max(xScale.at(hiTop), xScale.at(0))))}
              height={Math.max(1, r1(topH * Math.abs(xScale.at(hiTop) - xScale.at(0))))}
            />
          ) : null}
          {geo ? (
            <>
              <line
                className="k-mplot-cross"
                data-slot="marginal-plot-top-crosshair"
                x1={geo.top.x}
                x2={geo.top.x}
                y1={0}
                y2={topH}
              />
              <text
                className="k-mplot-strip-value"
                x={geo.top.x + (geo.top.x > top.width / 2 ? -4 : 4)}
                y={10}
                textAnchor={geo.top.x > top.width / 2 ? 'end' : 'start'}
              >
                {at!.px}
              </text>
            </>
          ) : null}
        </svg>

        <svg
          className="k-mplot-strip"
          data-slot="marginal-plot-side"
          style={box(side)}
          width={sideW}
          height={side.height}
          aria-hidden="true"
        >
          {ready ? <path className="k-mplot-bars" d={sideBars} /> : null}
          {geo && hiSide !== null ? (
            <rect
              className="k-mplot-bar-on"
              data-slot="marginal-plot-side-bar"
              y={r1(shown!.row * bh)}
              height={Math.max(1, r1(bh))}
              x={r1(sideW * (1 - Math.max(yScale.at(hiSide), yScale.at(0))))}
              width={Math.max(1, r1(sideW * Math.abs(yScale.at(hiSide) - yScale.at(0))))}
            />
          ) : null}
          {geo ? (
            <>
              <line
                className="k-mplot-cross"
                data-slot="marginal-plot-side-crosshair"
                x1={0}
                x2={sideW}
                y1={geo.side.y}
                y2={geo.side.y}
              />
              <text
                className="k-mplot-strip-value"
                x={2}
                y={geo.side.y > side.height / 2 ? geo.side.y - 4 : geo.side.y + 12}
              >
                {at!.py}
              </text>
            </>
          ) : null}
        </svg>

        <div className="k-mplot-axis" data-axis="y" style={box(layout.yAxis)} aria-hidden="true">
          {ready
            ? yTicks.map((r) => (
                <span key={r} style={{ top: Math.round((r + 0.5) * bh) }}>
                  {fmtY(grid.ys[r]!)}
                </span>
              ))
            : null}
        </div>

        <div
          ref={plotRef}
          className={cn('k-mplot-plot', focusRing)}
          data-slot="marginal-plot-plot"
          data-pinned={pinned ? '' : undefined}
          data-flat={flat ? '' : undefined}
          style={box(plot)}
          role="application"
          aria-label={labels.plot}
          tabIndex={ready ? 0 : -1}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onClick={onClick}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
        >
          <canvas ref={canvasRef} className="k-mplot-raster" data-slot="marginal-plot-raster" />
          {contourLayer}
          {geo ? (
            <svg className="k-mplot-overlay" width={plotW} height={plotH} aria-hidden="true">
              <rect
                className="k-mplot-cell"
                data-slot="marginal-plot-cell"
                x={r1(shown!.col * bw)}
                y={r1(shown!.row * bh)}
                width={Math.max(1, r1(bw))}
                height={Math.max(1, r1(bh))}
              />
              <line
                className="k-mplot-cross"
                data-slot="marginal-plot-crosshair-x"
                x1={geo.plot.x}
                x2={geo.plot.x}
                y1={0}
                y2={plotH}
              />
              <line
                className="k-mplot-cross"
                data-slot="marginal-plot-crosshair-y"
                x1={0}
                x2={plotW}
                y1={geo.plot.y}
                y2={geo.plot.y}
              />
            </svg>
          ) : null}
          <ChartState state={state} {...overlay} />
        </div>

        <div className="k-mplot-axis" data-axis="x" style={box(layout.xAxis)} aria-hidden="true">
          {ready
            ? xTicks.map((c) => (
                <span
                  key={c}
                  style={{ left: Math.round((c + 0.5) * bw) }}
                  data-edge={(c + 0.5) * bw > plotW - X_EDGE ? 'end' : undefined}
                >
                  {fmtX(grid.xs[c]!)}
                </span>
              ))
            : null}
        </div>
      </div>
      <figcaption className="k-mplot-xname" style={{ marginLeft: plot.left, width: plotW }} title={labels.x}>
        {labels.x}
      </figcaption>
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
    </figure>
  )
}
