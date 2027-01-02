// SPDX-License-Identifier: MIT
// 斜率图：每项一条线连「前」「后」两列，看再平衡前后的权重、因子排名的变化。线与点是中性墨色、涨跌色只上变化后的数字（跟 data-updown 走），
// 两侧写名字与数，标签互相不重叠；rank 模式不看数值、只看名次的升降。悬停或聚焦一条，其余变暗，读数行写整句；上下键在条间走，Enter 选中。
// 功能参照 Arc Slope chart（uiarc.dev，2026-11-14 读，页面只写了这个名字），实现原创；用在 RebalanceDesk 的差额。文字全由 props 传。
// 契约接入 1（#288）：三种状态（没有项时给了 emptyText 才盖空态；盖在一块 160px 高的框上，同没有项时图的最小高）。
// 不接：图例（两侧直接写名字）、提示框模式（没有提示窗，读数行写整句）、变矮三档（图按宽度等比缩放，没有定高的外框）、
// 缺数据（只有前后两个值，少一个就画不出斜线：调用方不传这一项）、十字线联动（没有时间轴）。
import type { ReactNode } from 'react'
import type { ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import type { ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { fontFor, measureText } from '../lib/text-measure.ts'
import { InteractiveSvgChart, SvgRovingGroup, useVerticalChartRoving } from './interactive-svg-chart.tsx'
import { truncateMiddle } from './label-fit.ts'
import { slopeLayout, type SlopeItem, type SlopeMode } from './slope-model.ts'

const W = 560
const PAD = 16
const TOP = 28
const LABEL = 150
/** 标签行距（viewBox 单位）：一行字 11px 的行高 16，留 2 的空隙。 */
const GAP = 18

export type SlopeChartProps = ChartViewProps &
  ChartStatusProps & {
    items: readonly SlopeItem[]
    /** 整张图的读屏名。 */
    label: string
    /** 两列的列头，如「调整前」「调整后」。 */
    columns: { before: string; after: string }
    /** 一条的整句（读屏名与读数行）。 */
    describe: (item: SlopeItem, change: number) => string
    /** value：纵轴是数值；rank：纵轴是名次（第 1 名在上），线的涨跌看名次升降。 */
    mode?: SlopeMode
    /** 数值怎么写（两侧标签）；rank 模式写名次，传「第 n 名」这类。 */
    formatValue?: (value: number) => string
    /** 图高（viewBox 单位）；默认按条数每条 GAP 高、至少 160。 */
    height?: number
    onSelect?: (item: SlopeItem) => void
    idle?: ReactNode
    className?: string
  }

export function SlopeChart({
  items,
  label,
  columns,
  describe,
  mode = 'value',
  formatValue = String,
  height,
  onSelect,
  idle,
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
}: SlopeChartProps) {
  const H = height ?? Math.max(160, TOP + items.length * GAP + PAD)
  const rows = slopeLayout(items, { mode, top: TOP, bottom: H - PAD, labelGap: GAP })
  const order = rows
    .map((row, index) => ({ index, y: row.y0 }))
    .sort((a, b) => a.y - b.y || a.index - b.index)
    .map((entry) => entry.index)
  const roving = useVerticalChartRoving(items, order)
  const x0 = PAD + LABEL
  const x1 = W - PAD - LABEL

  const marks = (i: number) => {
    const row = rows[i]!
    const item = items[i]!
    // SVG 里的字没有 text-overflow：名字只能写在两侧 LABEL 宽的栏里，扣掉数字与空格后放不下就截尾加省略号，全文留在 <title>。
    const font = fontFor(400, 11, '--font-sans-small')
    const space = measureText(' ', font)
    const room = (value: number) => LABEL - 10 - measureText(formatValue(value), font) - space
    // 中间截断：名字常只在末尾不同（#288 最坏情况）。
    const before = truncateMiddle(item.label, font, room(item.before))
    const after = truncateMiddle(item.label, font, room(item.after))
    return (
      <>
        <line className="k-slope-line" x1={x0} y1={row.y0} x2={x1} y2={row.y1} />
        <circle className="k-slope-dot" cx={x0} cy={row.y0} r={3.5} />
        <circle className="k-slope-dot" cx={x1} cy={row.y1} r={3.5} />
        <text className="k-slope-text" x={x0 - 10} y={row.label0} dy="0.35em" textAnchor="end">
          {before} {formatValue(item.before)}
          {before !== item.label && <title>{item.label}</title>}
        </text>
        <text className="k-slope-text" x={x1 + 10} y={row.label1} dy="0.35em" textAnchor="start">
          <tspan className="k-slope-num">{formatValue(item.after)}</tspan> {after}
          {after !== item.label && <title>{item.label}</title>}
        </text>
      </>
    )
  }

  return (
    <InteractiveSvgChart
      config={{
        hasData: items.length > 0,
        figureClass: 'k-slope',
        className,
        slot: 'slope-chart',
        label,
        tableSlot: 'slope-table',
        tableNumeric: [1, 2],
        tableRows: items.map((item, i) => ({
          key: item.id,
          cells: [item.label, formatValue(item.before), formatValue(item.after), describe(item, rows[i]!.change)],
        })),
        svgClass: 'k-slope-svg',
        viewBox: `0 0 ${W} ${H}`,
        onKeyDown: roving.onKey,
        onMouseLeave: () => roving.setHover(null),
        readoutClass: 'k-slope-readout',
        readout: roving.active === null ? idle : describe(items[roving.active]!, rows[roving.active]!.change),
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
      }}
    >
      <text className="k-slope-head" x={x0} y={14} textAnchor="middle">
        {columns.before}
      </text>
      <text className="k-slope-head" x={x1} y={14} textAnchor="middle">
        {columns.after}
      </text>
      {rows.map((row, i) => {
        const item = items[i]!
        return (
          <SvgRovingGroup
            key={item.id}
            roving={roving}
            index={i}
            id={item.id}
            className={`k-slope-item${onSelect ? ' is-link' : ''}`}
            tone={row.tone}
            label={describe(item, row.change)}
            onSelect={onSelect ? () => onSelect(item) : undefined}
          >
            <line className="k-slope-hit" x1={x0} y1={row.y0} x2={x1} y2={row.y1} />
            {marks(i)}
          </SvgRovingGroup>
        )
      })}
      {/* 当前这条再画一遍在最上面（SVG 没有 z-index，挪动原节点会丢焦点与悬停），不收指针也不进读屏。 */}
      {roving.active !== null && (
        <g className="k-slope-item k-slope-over" data-tone={rows[roving.active]!.tone} aria-hidden="true">
          {marks(roving.active)}
        </g>
      )}
    </InteractiveSvgChart>
  )
}
