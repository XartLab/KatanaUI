// SPDX-License-Identifier: MIT
// 图例（图表契约「图例」，XartLab/KatanaUI#281 模块 A）：一个共用件，各图不再各写一份。
// - 位置 auto / right / bottom（ChartLegendLayout）：auto 在容器够宽时放右侧，窄了移到下方；纯 CSS 容器查询，没有 JS 量宽，所以拖宽拖窄不抖。右侧最多占容器宽的 25%（Dynatrace 的默认图例占比，TimeseriesChart 页 2026-12-02 读）。
// - 每项是带 aria-pressed 的按钮，Tab 可达，Enter / 空格操作；点一项显隐，Alt 加点（键盘上 Alt 加 Enter 同效）只看这一项，再 Alt 加点一次全部回来。
// - 隐去后其余序列不重新上色：颜色由调用方按完整列表分配（series-colors.assignSeries），图例只收 color。
// - 超过 7 条折进「其他」（chart-legend-model.foldLegend）；折叠项也是按钮，管着被折的全部序列，悬停给它们的名字。调用方没给「其他」的文字就不折。
// - 名字过长中间截断，真被截断时悬停与聚焦出全文（用 lib/truncation-title 的 isTruncated 判断，不依赖应用装全局监听）；按钮的读屏名始终是全名。
// 文字（组名、「其他」、操作提示）全由调用方传，包里不带语言。样式在 theme/chart-legend.css。
import { useId, type ReactNode } from 'react'
import { cn } from '../../cn.ts'
import { isTruncated } from '../../truncation-title.ts'
import {
  entryState,
  foldLegend,
  LEGEND_MAX_ITEMS,
  soloEntry,
  splitLabel,
  toggleEntry,
  type LegendEntry,
  type LegendItem,
} from './chart-legend-model.ts'

export type { LegendItem } from './chart-legend-model.ts'

export type ChartLegendPosition = 'auto' | 'right' | 'bottom'

export type ChartLegendLabels = {
  /** 这一组开关的读屏名（role=group）。 */
  group: string
  /** 折叠项的名字，参数是被折的序列条数，如「其他（13）」；不给就不折叠。 */
  other?: (count: number) => string
  /** 操作提示，如「Alt 加点只看这一项」；给了就挂在每个按钮的读屏描述上。 */
  hint?: string
}

export type ChartLegendProps = {
  /** 全部序列，次序就是图上的次序（含已隐去的）。 */
  items: readonly LegendItem[]
  /** 已隐去的序列的键。受控：改它要在 onHiddenChange 里自己存。 */
  hidden: readonly string[]
  /** 点或 Alt 加点以后新的 hidden（按 items 的次序）。调用方可以拒绝，比如「至少留一条」就不存。 */
  onHiddenChange: (hidden: string[]) => void
  labels: ChartLegendLabels
  /** 最多几项有名字，超过的折进「其他」。默认 7。 */
  maxItems?: number
  /** 色块的形状：line 是 12×2 的线段（折线图），square 是 8×8 的方块（面、柱）。默认 line。 */
  swatch?: 'line' | 'square'
  className?: string
}

/** 悬停或聚焦时才量：名字真被截断才补 title，放得下就不补（同 truncation-title）。 */
function titleIfTruncated(button: HTMLButtonElement, full: string) {
  const head = button.querySelector<HTMLElement>('[data-part="head"]')
  const tail = button.querySelector<HTMLElement>('[data-part="tail"]')
  const clipped =
    (head !== null &&
      isTruncated({ textOverflow: 'ellipsis', scrollWidth: head.scrollWidth, clientWidth: head.clientWidth })) ||
    // 尾巴不收缩；连尾巴都放不下（整个按钮比它窄）时 scrollWidth 超过按钮宽。
    (tail !== null && tail.offsetLeft + tail.offsetWidth > button.clientWidth + 1)
  if (clipped) button.title = full
  else button.removeAttribute('title')
}

export function ChartLegend({
  items,
  hidden,
  onHiddenChange,
  labels,
  maxItems = LEGEND_MAX_ITEMS,
  swatch = 'line',
  className,
}: ChartLegendProps) {
  const hintId = useId()
  const all = items.map((item) => item.key)
  const entries = foldLegend(items, maxItems, labels.other)
  const toggle = (entry: LegendEntry) => onHiddenChange(toggleEntry(all, hidden, entry.keys))
  const solo = (entry: LegendEntry) => onHiddenChange(soloEntry(all, hidden, entry.keys))

  return (
    <div
      className={cn('k-clegend', className)}
      role="group"
      aria-label={labels.group}
      data-slot="chart-legend"
      data-swatch={swatch}
    >
      {entries.map((entry) => {
        const state = entryState(entry, hidden)
        const { head, tail } = splitLabel(entry.label)
        const full = entry.members ? `${entry.label}: ${entry.members.join(', ')}` : entry.label
        return (
          <button
            key={entry.id}
            type="button"
            className="k-clegend-item"
            aria-pressed={state === 'on' ? true : state === 'off' ? false : 'mixed'}
            aria-label={entry.label}
            aria-describedby={labels.hint === undefined ? undefined : hintId}
            data-slot="chart-legend-item"
            data-key={entry.id}
            data-kind={entry.kind}
            data-state={state}
            data-emphasis={entry.emphasis ? '' : undefined}
            // 折叠项的 title 永远给（里面有被折的名字）；普通项真被截断才给。
            title={entry.members ? full : undefined}
            onClick={(event) => (event.altKey ? solo(entry) : toggle(entry))}
            // Alt 加 Enter：Chromium 里 Alt 加 Enter 不会激活按钮（不发 click），所以自己接一次，等于 Alt 加点。
            onKeyDown={(event) => {
              if (event.altKey && event.key === 'Enter') {
                event.preventDefault()
                solo(entry)
              }
            }}
            onPointerEnter={entry.members ? undefined : (event) => titleIfTruncated(event.currentTarget, full)}
            onFocus={entry.members ? undefined : (event) => titleIfTruncated(event.currentTarget, full)}
          >
            <i
              className="k-clegend-swatch"
              style={state === 'off' ? undefined : { background: entry.color }}
              aria-hidden="true"
            />
            <span className="k-clegend-name" aria-hidden="true">
              <span className="k-clegend-head" data-part="head">
                {head}
              </span>
              {tail === '' ? null : (
                <span className="k-clegend-tail" data-part="tail">
                  {tail}
                </span>
              )}
            </span>
          </button>
        )
      })}
      {labels.hint === undefined ? null : (
        <span id={hintId} className="k-clegend-hint">
          {labels.hint}
        </span>
      )}
    </div>
  )
}

export type ChartLegendLayoutProps = {
  /** 图例放哪：auto（默认）容器够宽放右侧、窄了移到下方；也可以指定 right / bottom。 */
  position?: ChartLegendPosition
  /** 图例元素；不给（比如图太矮不画图例）就只剩 children，布局不留空位。 */
  legend?: ReactNode
  /** 图本身（绘图区与轴）。 */
  children: ReactNode
  /** 外框定高、图要填满它时给（图的 height='fill'）：布局盒与图那一格都吃满高度。 */
  fill?: boolean
  className?: string
}

/**
 * 图与图例的排布。DOM 次序是图在前、图例在后（键盘先走到图再走到图例）；右侧时并排，下方时上下叠。
 * 它自己是容器查询的容器（只看宽度；排布写在里面一层，容器查询改不了容器自己），所以放在谁里面都按它自己的宽度定位置，不看整页。
 */
export function ChartLegendLayout({ position = 'auto', legend, children, fill, className }: ChartLegendLayoutProps) {
  return (
    <div
      className={cn('k-clegend-layout', className)}
      data-slot="chart-legend-layout"
      data-position={position}
      data-fill={fill ? '' : undefined}
    >
      <div className="k-clegend-box">
        <div className="k-clegend-plot">{children}</div>
        {legend}
      </div>
    </div>
  )
}
