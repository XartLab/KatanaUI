// SPDX-License-Identifier: MIT
// 雷达图：N 根轴（至少 3 根）、0 到 max 的刻度环、一条读数多边形，可叠一条对照多边形（如昨日、N 日均值）。悬停或聚焦一根轴：
// 那根轴、它的顶点与轴名加亮，读数行写整句；←→ / ↑↓ 在轴间走。中心插槽放调用方的内容（如总分与档位）。
// 窄格（容器窄于 240px）或轴少于 3 根时不画雷达，改成一排条形读数（同一份数，同一个中心内容放在上面）。
// 画法参照 tick-stock-panel 的 EmotionRadar（frontend/src/components/dashboard/widgets.tsx，MIT，2026-12-05 读），实现原创。
// 缺数的轴：轴线画虚线、读数写 missingText，多边形在它两边断开、不填色（radar-model.ts）。高频刷新的面，不加装饰动效。
// 契约接入（#288）：三种状态（loading / error / emptyText，盖在同样大小的框上）、表格视图（给了 actionLabels 才有）。
// 档位（#433 情绪雷达，功能取自 tick-stock-panel 的市场环境分维度，样子是我们的）：给了 levels（档名，0 到 max 等分），刻度环落在档界上，
// 每根轴的读数与顶点按它所在的档着色（跟 SentimentGauge 色带同一套：冷端跌色、热端涨色，lib/level-band.ts），读数行与读屏句后面写档名。
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { cn } from '../lib/cn.ts'
import { fontFor } from '../lib/text-measure.ts'
import { bandLevel, levelBounds, levelColor } from '../lib/level-band.ts'
import { truncateMiddle } from './label-fit.ts'
import {
  radarHasValue,
  radarLabelAnchor,
  radarAngle,
  radarPoint,
  radarRatio,
  radarShape,
  ringPoints,
  toPoints,
  type RadarAxis,
} from './radar-model.ts'

/** viewBox：宽 360、高 300，圆心偏下 2 让上下两头的轴名留得一样多；半径 96，轴名离外环 12。 */
const W = 360
const H = 300
const CX = 180
const CY = 152
const R = 96
const LABEL_GAP = 12
/** 轴名两行（名字 11px、读数 12px）的块高。 */
const BLOCK = 28
/** 中心插槽底下那块半透明（60%）的圆的半径：放得下两行字（28px 的分数加一行档位），又尽量少盖住低分的顶点与连线。 */
const CENTER_R = 30

export type RadarTone = 'accent' | 'up' | 'down' | 'flat' | 'warn'

export type RadarChartProps = ChartStatusProps &
  Partial<ChartViewProps> & {
    /** 轴，按顺序从正上方顺时针排；value 是 null 表示缺数。 */
    axes: readonly RadarAxis[]
    /** 整张图的读屏名。 */
    label: string
    /** 刻度的上限，默认 100。 */
    max?: number
    /** 画几圈刻度环（值），默认 max 的 25%、50%、75%、100%。 */
    rings?: readonly number[]
    /** 主多边形叫什么（图例与读数行，如「今日」）；给了 compare 才显示图例。 */
    seriesLabel?: string
    /** 对照多边形：按轴的 key 取值，缺的轴不画点。 */
    compare?: { label: string; values: Readonly<Record<string, number | null | undefined>> }
    /** 读数怎么写，默认取整。 */
    formatValue?: (value: number) => string
    /** 缺数的轴写什么，默认「—」。 */
    missingText?: string
    /** 一根轴的整句（读屏名与读数行）；默认「轴名 读数」。 */
    describe?: (axis: RadarAxis, compare: number | null) => string
    /**
     * Level names over [0, max] in equal bands (the SentimentGauge set: five bands of 20). Rings sit on the band edges, each axis value and vertex takes its level colour, and the readout adds the level name.
     * 档名（0 到 max 等分，如情绪温度的五档）：刻度环落在档界，轴读数与顶点按档着色，读数行与读屏句写档名。不给照旧。
     */
    levels?: readonly string[]
    /** 中心插槽（如总分与档位）；窄格时放在条形读数上面。 */
    center?: ReactNode
    /** 多边形的颜色，默认 accent（图的强调色）。 */
    tone?: RadarTone
    /** 没有悬停也没有聚焦时读数行写什么；不给不留读数行。 */
    idle?: ReactNode
    /** 图下的一句说明（如为什么没有叠对照）。 */
    note?: ReactNode
    className?: string
  }

export function RadarChart({
  axes,
  label,
  max = 100,
  rings,
  seriesLabel,
  compare,
  formatValue = (value) => String(Math.round(value)),
  missingText = '—',
  describe,
  center,
  levels,
  tone = 'accent',
  idle,
  note,
  className,
  actionLabels,
  tableLabel,
  tableHead,
  onExport,
  onFullscreen,
  onCopyImage,
  source,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
}: RadarChartProps) {
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    axes.some((axis) => radarHasValue(axis.value)),
  )
  const [tableView, setTableView] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [tab, setTab] = useState(0)
  const refs = useRef<(SVGGElement | null)[]>([])
  const n = axes.length
  const active = hover ?? focus
  const stop = tab < n ? tab : 0
  const compareOf = (axis: RadarAxis): number | null => {
    const value = compare?.values[axis.key]
    return radarHasValue(value) ? value : null
  }
  const valueText = (value: number | null) => (value === null ? missingText : formatValue(value))
  const levelOf = (value: number | null) =>
    levels && levels.length > 0 && value !== null ? bandLevel(value, levels.length, max) : null
  const levelStyle = (value: number | null) => {
    const level = levelOf(value)
    return level === null ? undefined : ({ '--radar-level': levelColor(level, levels!.length) } as CSSProperties)
  }
  const sentence = (axis: RadarAxis) => {
    if (describe) return describe(axis, compareOf(axis))
    const value = radarHasValue(axis.value) ? axis.value : null
    const level = levelOf(value)
    return `${axis.label} ${valueText(value)}${level === null ? '' : ` · ${levels![level]}`}${
      compare ? `（${compare.label} ${valueText(compareOf(axis))}）` : ''
    }`
  }
  const rootClass = cn('k-radar', className)
  const style = { '--radar-tone': TONE[tone] } as CSSProperties

  if (!status.ready && status.covered)
    return (
      <figure
        className={rootClass}
        style={style}
        data-slot="radar-chart"
        data-state={status.state ?? undefined}
        aria-busy={loading || undefined}
      >
        <div className="k-chart-frame k-radar-frame" aria-label={label} role="group">
          <ChartState state={status.state} {...status.overlay} />
        </div>
      </figure>
    )

  const onKey = (event: KeyboardEvent) => {
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? (stop + 1) % n
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? (stop - 1 + n) % n
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? n - 1
              : undefined
    if (next === undefined) return
    event.preventDefault()
    setTab(next)
    refs.current[next]?.focus()
  }

  const values = axes.map((axis) => (radarHasValue(axis.value) ? axis.value : null))
  const shape = radarShape(values, max, CX, CY, R)
  const compareShape = compare ? radarShape(axes.map(compareOf), max, CX, CY, R) : null
  const ringValues =
    rings ??
    (levels && levels.length > 1
      ? levelBounds(levels.length, max).slice(1)
      : [0.25, 0.5, 0.75, 1].map((ratio) => ratio * max))
  const nameFont = fontFor(400, 11, '--font-sans-small')
  const radar = n >= 3

  const legend =
    compare && seriesLabel ? (
      <ul className="k-radar-legend" data-slot="radar-legend">
        <li data-series="main">
          <i aria-hidden="true" />
          {seriesLabel}
        </li>
        <li data-series="compare">
          <i aria-hidden="true" />
          {compare.label}
        </li>
      </ul>
    ) : null

  const bars = (
    <ul className="k-radar-bars" data-slot="radar-bars" aria-label={label}>
      {axes.map((axis, i) => {
        const value = values[i]!
        const other = compare ? compareOf(axis) : null
        return (
          <li key={axis.key} data-key={axis.key} data-missing={value === null ? 'true' : undefined}>
            <span className="k-radar-bar-name" title={axis.label}>
              {axis.label}
            </span>
            <span className="k-radar-bar-track" aria-hidden="true">
              {value !== null && (
                <span
                  className="k-radar-bar-fill"
                  data-level={levelOf(value) ?? undefined}
                  style={{ width: `${radarRatio(value, max) * 100}%`, ...levelStyle(value) }}
                />
              )}
              {other !== null && (
                <span className="k-radar-bar-tick" style={{ left: `${radarRatio(other, max) * 100}%` }} />
              )}
            </span>
            <span className="k-radar-bar-value">{valueText(value)}</span>
            <span className="k-radar-sr">{sentence(axis)}</span>
          </li>
        )
      })}
    </ul>
  )

  const labelBlock = (i: number) => {
    const axis = axes[i]!
    const angle = radarAngle(i, n)
    const anchor = radarLabelAnchor(i, n)
    const lx = CX + Math.cos(angle) * (R + LABEL_GAP)
    const ly = CY + Math.sin(angle) * (R + LABEL_GAP)
    const sin = Math.sin(angle)
    // 上半的轴名块底边贴着 ly，下半的顶边贴着 ly，两侧的竖向居中。
    const top = sin < -0.3 ? ly - BLOCK : sin > 0.3 ? ly : ly - BLOCK / 2
    const room =
      anchor === 'start' ? W - lx - 4 : anchor === 'end' ? lx - 4 : Math.min(140, Math.min(lx, W - lx) * 2 - 8)
    const name = truncateMiddle(axis.label, nameFont, room)
    return (
      <text className="k-radar-label" x={lx} y={top} textAnchor={anchor}>
        <tspan className="k-radar-label-name" x={lx} dy="11">
          {name}
          {name !== axis.label && <title>{axis.label}</title>}
        </tspan>
        <tspan
          className="k-radar-label-value"
          x={lx}
          dy="15"
          data-level={levelOf(values[i]!) ?? undefined}
          style={levelStyle(values[i]!)}
        >
          {valueText(values[i]!)}
        </tspan>
      </text>
    )
  }

  const wedge = (i: number) => {
    // 命中区是这根轴两边各半格的扇形，一直到轴名外面：悬停轴名或轴附近都算。
    const half = Math.PI / n
    const angle = radarAngle(i, n)
    const reach = R + LABEL_GAP + BLOCK + 8
    const a = { x: CX + Math.cos(angle - half) * reach, y: CY + Math.sin(angle - half) * reach }
    const b = { x: CX + Math.cos(angle + half) * reach, y: CY + Math.sin(angle + half) * reach }
    return `M${CX},${CY} L${a.x.toFixed(2)},${a.y.toFixed(2)} A${reach},${reach} 0 0 1 ${b.x.toFixed(2)},${b.y.toFixed(2)} Z`
  }

  const readout = active !== null && axes[active] ? sentence(axes[active]) : idle

  return (
    <figure
      className={rootClass}
      style={style}
      data-slot="radar-chart"
      data-form={radar ? undefined : 'bars'}
      data-partial={shape.closed ? undefined : 'true'}
    >
      {(actionLabels || legend) && (
        <div className="k-radar-bar">
          {legend}
          {actionLabels && tableLabel && tableHead && (
            <ChartActions
              labels={actionLabels}
              tableView={tableView}
              onTableView={setTableView}
              onExport={onExport}
              onFullscreen={onFullscreen}
              onCopyImage={onCopyImage}
            />
          )}
        </div>
      )}
      {tableView && tableLabel && tableHead && (
        <ChartTable
          slot="radar-table"
          numeric={compare ? [1, 2] : [1]}
          label={tableLabel}
          head={tableHead}
          rows={axes.map((axis, i) => ({
            key: axis.key,
            cells: compare
              ? [axis.label, valueText(values[i]!), valueText(compareOf(axis))]
              : [axis.label, valueText(values[i]!)],
          }))}
        />
      )}
      <div className="k-radar-body" style={tableView ? { display: 'none' } : undefined}>
        {center !== undefined && (
          <div className="k-radar-center" data-slot="radar-center">
            {center}
          </div>
        )}
        {radar && (
          <svg
            className="k-radar-svg"
            viewBox={`0 0 ${W} ${H}`}
            role="group"
            aria-label={label}
            onKeyDown={onKey}
            onMouseLeave={() => setHover(null)}
          >
            {ringValues.map((value, k) => (
              <polygon
                key={value}
                className="k-radar-ring"
                data-outer={k === ringValues.length - 1 ? 'true' : undefined}
                points={toPoints(ringPoints(n, radarRatio(value, max), CX, CY, R))}
              />
            ))}
            {ringValues.map((value) => {
              // 刻度数写在第一、二根轴之间那条环边的中点：离轴名最远，不跟正上方的轴名与读数挤；被圆心底盖住的那几圈不写。
              const ratio = radarRatio(value, max)
              const a = radarPoint(0, n, ratio, CX, CY, R)
              const b = radarPoint(1, n, ratio, CX, CY, R)
              const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
              if (center !== undefined && Math.hypot(mid.x - CX, mid.y - CY) < CENTER_R + 6) return null
              return (
                <text key={`t${value}`} className="k-radar-tick" x={mid.x} y={mid.y} dx="2" dy="-2" aria-hidden="true">
                  {formatValue(value)}
                </text>
              )
            })}
            {axes.map((axis, i) => {
              const end = radarPoint(i, n, 1, CX, CY, R)
              return (
                <line
                  key={axis.key}
                  className="k-radar-spoke"
                  data-missing={values[i] === null ? 'true' : undefined}
                  data-active={active === i ? 'true' : undefined}
                  x1={CX}
                  y1={CY}
                  x2={end.x}
                  y2={end.y}
                />
              )
            })}
            {compareShape?.runs.map((run) =>
              compareShape.closed ? (
                <polygon key="c" className="k-radar-compare" points={toPoints(run.points)} />
              ) : run.points.length === 1 ? (
                // 两侧都缺数的孤点：单点折线画不出东西，画一个空心小圈（对照是虚线不填色，圈也不填色）。
                <circle
                  key={`c${run.indexes[0]}`}
                  className="k-radar-compare-dot"
                  cx={run.points[0]!.x}
                  cy={run.points[0]!.y}
                  r={2.75}
                />
              ) : (
                <polyline key={`c${run.indexes[0]}`} className="k-radar-compare" points={toPoints(run.points)} />
              ),
            )}
            {shape.runs.map((run) =>
              shape.closed ? (
                <polygon key="m" className="k-radar-area" points={toPoints(run.points)} />
              ) : (
                <polyline key={`m${run.indexes[0]}`} className="k-radar-line" points={toPoints(run.points)} />
              ),
            )}
            {center !== undefined && <circle className="k-radar-center-disc" cx={CX} cy={CY} r={CENTER_R} />}
            {shape.runs.flatMap((run) =>
              run.points.map((point, k) => (
                <circle
                  key={`d${run.indexes[k]}`}
                  className="k-radar-dot"
                  data-active={active === run.indexes[k] ? 'true' : undefined}
                  data-level={levelOf(values[run.indexes[k]!]!) ?? undefined}
                  style={levelStyle(values[run.indexes[k]!]!)}
                  cx={point.x}
                  cy={point.y}
                  r={active === run.indexes[k] ? 4 : 2.75}
                />
              )),
            )}
            {axes.map((axis, i) => (
              <g
                key={axis.key}
                ref={(node) => {
                  refs.current[i] = node
                }}
                className="k-radar-axis"
                data-key={axis.key}
                data-active={active === i ? 'true' : undefined}
                data-missing={values[i] === null ? 'true' : undefined}
                role="img"
                aria-label={sentence(axis)}
                tabIndex={i === stop ? 0 : -1}
                onMouseEnter={() => setHover(i)}
                onFocus={() => {
                  setFocus(i)
                  setTab(i)
                }}
                onBlur={() => setFocus(null)}
              >
                <path className="k-radar-hit" d={wedge(i)} />
                {labelBlock(i)}
              </g>
            ))}
          </svg>
        )}
        {bars}
      </div>
      {idle !== undefined && (
        <output className="k-radar-readout" data-slot="radar-readout" aria-live="polite">
          {readout}
        </output>
      )}
      {note !== undefined && <p className="k-radar-note">{note}</p>}
      {source !== undefined && <figcaption className="k-radar-source">{source}</figcaption>}
    </figure>
  )
}

const TONE: Record<RadarTone, string> = {
  accent: 'var(--k-chart-accent-foreground)',
  up: 'var(--pnl-up)',
  down: 'var(--pnl-down)',
  flat: 'var(--k-tone-flat-foreground)',
  warn: 'var(--k-status-warn-foreground)',
}
