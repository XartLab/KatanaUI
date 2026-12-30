// SPDX-License-Identifier: MIT
// 分档分布柱 DistributionBars（#109，KATANAview #1988 F04）：把一批品种按涨跌幅分成 9 或 11 档（跌停…涨停），每档一根柱，柱顶标家数，
// 底部一行汇总（涨 x / 平 y / 跌 z）。档的边界、档名与汇总的名字都由调用方传，件只按家数画柱、按色调汇总。
// 结构照 metric-card 一族：数据与文字全由调用方传，没有数据就是空态，不画样本；颜色只用语义色调（up / down / muted / accent）映到 token，不收色值。
// 图是 HTML 柱不是 SVG：柱顶的家数是文字，要跟柱一起按列对齐。
// 图表契约（#281，接入 2 #289）：三种状态盖在柱区上（chart-state；加载与出错时档名照写、柱不画）；height='fill' 时外框定高，按 use-chart-tier 分三档：
// < 160 不画汇总行，< 50 只画柱（不写家数与档名）。柱只有一种色调的意思（涨跌平），没有可开关的类别，不用图例；柱顶已写家数，不另加提示框。
// 窄柱下的家数（#512）：按实测列宽与最宽家数的实测宽分三档（distributionCountLayout）——放得下一行照旧；隔一列放得下就奇偶档错开上下两行
// （家数那一行 16 → 32px；定高时件整体高 16px、柱满高不减，height='fill' 时从柱区里扣、扣完不到 36px 就不写家数；柱仍从同一条基线起，家数照旧跟柱顶走）；再窄柱顶不写，每列的悬停与读屏名写「档名 家数」，汇总行照旧。
import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { scrubKey } from '../lib/use-scrubber.ts'
import { fillVar } from '../lib/fill.ts'
import { cn } from '../lib/cn.ts'
import { labelSpans, labelsFit, type LabelSpan } from '../lib/room.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import type { GaugeTone } from '../quotes/gauge-bar.tsx'

export type DistributionTone = GaugeTone

export type DistributionBin = {
  key: string
  /**
   * The bin name under the bar (e.g. "-3%"), written by the caller.
   * 档名（柱下面的字，如「-3%」「涨停」），由调用方写。
   * 窄柱放不下时自动换行（#260）：字符串档名带区间符（`~` `～` `–` `—` `至`）的，在区间符后断成上下两行，放得下就留在一行；最多两行，不再被省略号截成「-...」。
   */
  label: ReactNode
  /**
   * Two stacked lines instead of label, e.g. the upper and lower edge of an interval; always two lines, however wide the bar.
   * 区间上下叠的两行档名（如上界、下界）：给了就总是两行，不看柱宽；label 仍是整句，给读屏与默认悬停用。
   */
  lines?: readonly [ReactNode, ReactNode]
  /**
   * Full bin name in the hover (title); defaults to label when it is a string, else the two lines joined.
   * 悬停（title）里的完整档名；不给就取字符串的 label，label 不是字符串时取 lines 两行拼起来。
   */
  title?: string
  /**
   * The count in this bin; null means no number (no bar, a dash above).
   * 这一档的家数；null 是没有数（不画柱，柱顶写「—」）。
   */
  count: number | null
  /**
   * Semantic tone of the bar; the totals line groups by it.
   * 柱的色调；汇总按它分组。
   */
  /** Bottom-up composition, normalized within the bin. Supply the breakdown in title. */
  segments?: readonly { value: number; color: string }[]
  tone: DistributionTone
}

/** 汇总行里涨 / 平 / 跌各叫什么（由调用方写）；没写的那一项不出现。数是各档按色调（up / muted / down）加起来的家数。 */
export type DistributionTotals = Partial<Record<'up' | 'muted' | 'down', ReactNode>>

export type DistributionBarsProps = Omit<ChartStatusProps, 'emptyText'> & {
  /**
   * The bins in display order (9 or 11 are typical); edges and names are the caller's.
   * 各档，按显示次序（常见 9 或 11 档）；边界与档名由调用方定。
   */
  bins:
    | readonly DistributionBin[]
    | {
        items: readonly DistributionBin[]
        /** Show counts above each bar or use a shared axis and inspect on hover or focus. */
        countPosition?: 'top' | 'axis'
        /** Bind useDistributionBrush for pointer and keyboard range selection. */
        brush?: (index: number) => HTMLAttributes<HTMLDivElement>
      }
  /**
   * Screen-reader name of the whole chart (a full sentence).
   * 整张图的读屏名（整句）。
   */
  label: string
  /**
   * Names for the totals line (up / muted / down); the numbers are the counts summed by tone. A missing name leaves that item out.
   * 汇总行里涨 / 平 / 跌各叫什么，数是按色调加起来的家数；没写的那一项不出现。
   */
  totals?: DistributionTotals
  /**
   * How a count is written; thousands separators by default.
   * 家数写成什么；默认千分位。
   */
  formatCount?: (count: number) => string
  /**
   * Text shown when there is no data; a dash by default.
   * 没有数据时写的字；默认「—」。
   */
  empty?: ReactNode
  /**
   * Height of the bar area in px, including the count row; 96 by default. 'fill' takes the height of the container (give it a definite height) and drops parts as it gets short.
   * 柱区的高（px，含柱顶的家数那一行）；默认 96。'fill' 填满外框，变矮按档让位。
   */
  height?: number | 'fill'
  /** Extra class names on the root. */
  className?: string
}

const COUNT_ROW = 16
/** 柱区里列与列之间的空（px），跟样式 .k-dist-plot 的 gap 一致。 */
const COLUMN_GAP = 4
/** 同一行相邻两个家数之间至少留的空（px）：再近就读成一个数（#512 的「130200」）。 */
const COUNT_SPACE = 2
/**
 * 窄档换回宽档要多出的宽（px），防抖（#512）。两种防抖二选一，这里用滞回，不用「按最宽可能的数位占位」：
 * 后者要拿全部家数之和的位数去占位（任何一档都可能装下全部），A 股五千多只时三位数的家数也被当成「5,xxx」，
 * 210px 的格子里本来错开两行放得下，却被打到不写家数那一档。滞回只看眼前最宽的那个家数：往窄档走照实算，一个 px 都不迁就；
 * 往宽档回要多空出 8px（等宽数字在 caption 字号下一位约 7px，再加取整），所以家数在 999 与 1,000 之间来回、或外框拖到阈值附近，都不会来回换。
 */
const COUNT_LAYOUT_HYSTERESIS = 8

/**
 * 柱顶家数怎么摆（#512）：row 一行（每列放得下最宽的家数）；stagger 奇偶档错开上下两行（隔一列放得下）；
 * title 柱顶不写，每列的悬停与读屏名写「档名 家数」。
 */
export type DistributionCountLayout = 'row' | 'stagger' | 'title'

const COUNT_LAYOUT_RANK: Record<DistributionCountLayout, number> = { title: 0, stagger: 1, row: 2 }

/**
 * 柱区宽 width、columns 列、最宽的家数宽 label（都是 px）时家数怎么摆。纯函数。
 * 还没量到（宽或标签宽不是正数）当 row，跟服务端渲染一致，免得第一帧闪一下别的档。
 */
export function distributionCountLayout(width: number, columns: number, label: number): DistributionCountLayout {
  if (!(width > 0) || !(label > 0) || columns < 1) return 'row'
  const fit = (rows: 1 | 2) => labelsFit({ width, columns, gap: COLUMN_GAP, label, rows, space: COUNT_SPACE })
  if (fit(1)) return 'row'
  if (fit(2)) return 'stagger'
  return 'title'
}

/**
 * 在上一档 previous 的基础上换到哪一档：往窄档走照 distributionCountLayout；往宽档回要按标签宽多加 COUNT_LAYOUT_HYSTERESIS 再判一次，够不着就留在原档。纯函数。
 * 静止时（previous 与眼前算出的一致）结果等于 distributionCountLayout。
 */
export function nextDistributionCountLayout(
  previous: DistributionCountLayout,
  width: number,
  columns: number,
  label: number,
): DistributionCountLayout {
  const exact = distributionCountLayout(width, columns, label)
  if (COUNT_LAYOUT_RANK[exact] <= COUNT_LAYOUT_RANK[previous]) return exact
  // 还没量到时 exact 是 row（见上），不迁就：直接回 row。
  if (!(width > 0) || !(label > 0)) return exact
  const padded = distributionCountLayout(width, columns, label + COUNT_LAYOUT_HYSTERESIS)
  return COUNT_LAYOUT_RANK[padded] > COUNT_LAYOUT_RANK[previous] ? padded : previous
}

/** 错开两行时一档家数的位置：抬升（跟 --fill 同一单位）与它排在近行还是远行。 */
export type StaggerSlot = { lift: number; row: 'near' | 'far' }

/**
 * 错开两行时各档家数的位置（#512）。抬升跟 --fill 同一单位（占柱满高 room 的比例）：样式按 (1 − 抬升) × 柱满高往下平移家数那一格；
 * 家数那一行 32px，近行的字在下半格、远行的在上半格。错开时家数比列宽，横向会伸到左右两档的柱上，所以不能只贴本档柱顶：
 * - 有柱的偶数档（近行）：字底贴在它横跨到的那几根柱里最高的柱顶，抬升 = 那几档 fill 的最大值。不压在别档的柱上。
 * - 有柱的奇数档（远行）：字底贴在它横跨到的近行家数的顶上、并且不低于它横跨到的柱顶减一行字：
 *   抬升 = max(那几个近行家数的抬升, 那几档 fill − 一行字高 / 柱满高)。所以柱高差正好一行字时也不跟邻档撞上。
 * - 没有柱的档（quiet：取不到写「—」、家数 0）不管奇偶都排近行、贴基线，按它自己的宽摆；
 *   只有真跟已摆好的家数相撞时才往上挪到撞到的那个字的顶上，挪到不撞为止。它不参与别档的抬升，不会把邻档顶高。
 * 横向覆盖按各档自己写出来的实测宽 widths 算（#513 审查：「1万家」与「9999」这类字数与宽度不一致的写法）；没给的档按 spans 里的标签宽。
 * 最高的柱顶离柱区顶 32px，近行家数最高到 16px、远行到 0，不会顶出柱区。spans 来自 labelSpans（rows = 2）。纯函数。
 */
export function staggerLifts(
  fills: readonly number[],
  spans: readonly LabelSpan[],
  room: number,
  widths: readonly number[] = [],
): StaggerSlot[] {
  // 字压柱：横向重叠要过半个 px 才算，贴边不算。
  const cross = (start: number, end: number, from: number, to: number) => start < to - 0.5 && from < end - 0.5
  // 字挨字：横向离得不到 COUNT_SPACE 也算挨上（同一高度的「9999」「1万家」贴在一起会读成一个数）。
  const near2 = (start: number, end: number, from: number, to: number) =>
    start < to + COUNT_SPACE && from < end + COUNT_SPACE
  const under = (start: number, end: number) =>
    spans.flatMap((col, k) => (cross(start, end, col.columnStart, col.columnEnd) ? [fills[k] ?? 0] : []))
  const R = room > 0 ? room : 1
  const line = COUNT_ROW / R
  const quiet = (index: number) => (fills[index] ?? 0) <= 0
  // 每档的字横向占哪一段：两头的档跟样式一样贴外框（第一档左对齐、最后一档右对齐），中间的居中。
  const boxes = spans.map((span, index) => {
    const width = widths[index] ?? span.labelEnd - span.labelStart
    const start =
      index === 0 && spans.length > 1
        ? span.columnStart
        : index === spans.length - 1 && spans.length > 1
          ? span.columnEnd - width
          : (span.columnStart + span.columnEnd) / 2 - width / 2
    return { start, end: start + width }
  })
  const near = boxes.map((box, index) =>
    index % 2 === 0 && !quiet(index) ? Math.max(fills[index] ?? 0, ...under(box.start, box.end)) : 0,
  )
  const slots: (StaggerSlot | undefined)[] = boxes.map((box, index) => {
    if (quiet(index)) return undefined
    if (index % 2 === 0) return { lift: near[index]!, row: 'near' }
    const below = boxes.flatMap((other, j) =>
      j % 2 === 0 && !quiet(j) && near2(box.start, box.end, other.start, other.end) ? [near[j]!] : [],
    )
    const lift = Math.max((fills[index] ?? 0) - line, ...under(box.start, box.end).map((f) => f - line), ...below)
    return { lift, row: 'far' }
  })
  // 字的横向位置与字底（柱区坐标，自上往下，px）：近行底 = 32 + (1 − 抬升) × R，远行底 = 16 + (1 − 抬升) × R。
  const placed: { start: number; end: number; bottom: number }[] = []
  for (const [index, slot] of slots.entries()) {
    if (!slot) continue
    placed.push({
      ...boxes[index]!,
      bottom: (slot.row === 'near' ? 2 * COUNT_ROW : COUNT_ROW) + (1 - slot.lift) * R,
    })
  }
  for (const [index, box] of boxes.entries()) {
    if (!quiet(index)) continue
    const { start, end } = box
    let bottom = Math.min(2 * COUNT_ROW + R, ...under(start, end).map((f) => 2 * COUNT_ROW + (1 - f) * R))
    for (let round = 0; round <= placed.length; round += 1) {
      const hit = placed.find(
        (other) =>
          near2(start, end, other.start, other.end) &&
          bottom - COUNT_ROW < other.bottom &&
          other.bottom - COUNT_ROW < bottom,
      )
      if (!hit) break
      bottom = hit.bottom - COUNT_ROW
    }
    bottom = Math.max(COUNT_ROW, bottom)
    placed.push({ start, end, bottom })
    slots[index] = { lift: 1 - (bottom - 2 * COUNT_ROW) / R, row: 'near' }
  }
  return slots.map((slot) => slot!)
}

/** 一档在悬停与读屏里的整句：「档名 家数」，没有数写「—」。纯函数。 */
export function binCountTitle(bin: DistributionBin, formatCount: (count: number) => string): string {
  const count = bin.count === null ? '—' : formatCount(bin.count)
  const name = binTitle(bin)
  return name === undefined ? count : `${name} ${count}`
}
const TOTAL_ORDER = ['up', 'muted', 'down'] as const

const RANGE_SEPARATOR = /^(.+?[~～–—至])(.+)$/

/**
 * 字符串档名在区间符后断成两段（区间符留在第一段）：「-5%~-3%」→「-5%~」「-3%」；没有区间符、区间符在开头或结尾、不是字符串返回 null。
 * 不拿 ASCII 连字符断：它多半是负号（「-3%」）。纯函数。
 */
export function splitRangeLabel(label: ReactNode): [string, string] | null {
  if (typeof label !== 'string') return null
  const hit = RANGE_SEPARATOR.exec(label.trim())
  return hit ? [hit[1]!, hit[2]!.trim()] : null
}

/** 悬停里的完整档名：显式 title，否则字符串 label，否则 lines 两行都是字符串时用「 ~ 」连起来；都没有返回 undefined。纯函数。 */
export function binTitle(bin: Pick<DistributionBin, 'label' | 'lines' | 'title'>): string | undefined {
  if (bin.title !== undefined) return bin.title
  if (typeof bin.label === 'string') return bin.label
  const [upper, lower] = bin.lines ?? []
  return typeof upper === 'string' && typeof lower === 'string' ? `${upper} ~ ${lower}` : undefined
}

/** 各色调的家数之和（没有数的档不算）。纯函数。 */
export function distributionTotals(bins: readonly DistributionBin[]): Record<'up' | 'muted' | 'down', number> {
  const sums = { up: 0, muted: 0, down: 0 }
  for (const bin of bins) {
    if (bin.count !== null && (bin.tone === 'up' || bin.tone === 'muted' || bin.tone === 'down')) {
      sums[bin.tone] += bin.count
    }
  }
  return sums
}

/** 柱高（px）：家数占最大档的比例乘以柱区高度（扣掉柱顶那一行）；有家数的至少 1px，没有的 0。纯函数。 */
export function distributionBarHeight(count: number | null, max: number, height: number): number {
  if (count === null || count <= 0 || max <= 0) return 0
  return Math.max(1, Math.round((count / max) * (height - COUNT_ROW)))
}

/** 柱长占柱区的比例（柱区 = height − COUNT_ROW）：写成 --fill，柱用 scaleY 画，家数标签跟着柱顶走，都不重排。 */
export function distributionFill(count: number | null, max: number, height: number): number {
  const room = Math.max(1, height - COUNT_ROW)
  return distributionBarHeight(count, max, height) / room
}

/** 一档的档名：lines 总是上下两行；字符串区间在区间符后断开，一行放得下就一行；其余原样（最多两行，超出再省略）。 */
function BinLabel({ bin }: { bin: DistributionBin }) {
  const parts = bin.lines ?? splitRangeLabel(bin.label)
  return (
    <span
      className="k-dist-label"
      data-slot="distribution-label"
      data-lines={bin.lines ? '2' : undefined}
      data-wrap={!bin.lines && parts ? 'range' : undefined}
      title={binTitle(bin)}
    >
      {parts
        ? parts.map((item, i) => (
            <span key={i} className="k-dist-part">
              {item}
            </span>
          ))
        : bin.label}
    </span>
  )
}

const defaultFormat = (count: number) => count.toLocaleString('en-US')

/** 填满外框、还没量到柱区高度时先用的高度。 */
const FALLBACK_FILL_HEIGHT = 96

// 服务端渲染没有 layout effect，React 会报警；浏览器里要在绘制前定好家数的摆法，免得第一帧先画一行再错开。
const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

/**
 * 量影子里每种写法的宽（px），随 ResizeObserver 更新（字体载入后会变）；没有 ResizeObserver（服务端、单测）时是空表。
 * key 是全部写法拼起来的串，写法变了重新量。按值比较，宽都没变不重渲染。
 */
function useTextWidths(ref: RefObject<HTMLElement | null>, key: string): Record<string, number> {
  const [widths, setWidths] = useState<Record<string, number>>({})
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const read = () => {
      const next: Record<string, number> = {}
      for (const child of node.children)
        next[(child as HTMLElement).dataset.text ?? ''] =
          Number.parseFloat(getComputedStyle(child).width) || (child as HTMLElement).offsetWidth
      setWidths((previous) => {
        const keys = Object.keys(next)
        const same = keys.length === Object.keys(previous).length && keys.every((text) => previous[text] === next[text])
        return same ? previous : next
      })
    }
    read()
    const observer = new ResizeObserver(read)
    for (const child of node.children) observer.observe(child)
    return () => observer.disconnect()
  }, [ref, key])
  return widths
}

/** 家数那一行的高：一行 16px，错开两行 32px，不写 0。 */
const COUNT_ROWS: Record<DistributionCountLayout, number> = { row: COUNT_ROW, stagger: 2 * COUNT_ROW, title: 0 }
/** height='fill' 时错开两行后柱满高的下限（px）：再矮柱子之间分不出高低，让位成柱顶不写家数。 */
const STAGGER_FILL_MIN_ROOM = 36

export function DistributionBars({
  bins: input,
  label,
  totals,
  formatCount = defaultFormat,
  empty = '—',
  height = 96,
  loading = false,
  loadingText,
  error,
  emptyDescription,
  className,
}: DistributionBarsProps) {
  const { items: bins, countPosition = 'top', brush } = 'items' in input ? input : { items: input }
  const root = useRef<HTMLDivElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const probeRef = useRef<HTMLSpanElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const plotSize = useElementSize(plotRef)
  // 各档写出来的字（取不到写「—」）逐个在真字体下量宽（#513 审查）：formatCount 写出「1万家」这类非等宽的字时，字数多的不一定更宽，
  // 所以不按字数挑一个去量，而是每种不同的写法都量，分档取最大值，错开时各档按自己的宽摆。
  const countTexts = bins.map((bin) => (bin.count === null ? '—' : formatCount(bin.count)))
  const distinctTexts = [...new Set(countTexts)]
  const textWidths = useTextWidths(probeRef, distinctTexts.join('\u0000'))
  const widths = countTexts.map((text) => textWidths[text] ?? 0)
  const labelWidth = widths.length === 0 ? 0 : Math.max(...widths)
  function navigate(e: KeyboardEvent<HTMLDivElement>, index: number) {
    const next = scrubKey(index, bins.length, e.key, false)
    if (next == null) return
    e.preventDefault()
    plotRef.current?.querySelectorAll<HTMLElement>('[data-slot=distribution-bin]')[next]?.focus()
  }
  const [focusBin, setFocusBin] = useState(0)
  const [countLayout, setCountLayout] = useState<DistributionCountLayout>('row')
  useIsomorphicLayoutEffect(() => {
    setCountLayout((previous) => nextDistributionCountLayout(previous, plotSize.width, bins.length, labelWidth))
  }, [plotSize.width, bins.length, labelWidth])
  const filled = bins.filter((bin) => bin.count !== null)
  const state = chartStatus({ error, loading }, !(filled.length === 0)).state
  // 老用法（没给 loading / error、空文字不是字符串）没有数据时照旧只写一行空文字。
  if (state === 'empty' && typeof empty !== 'string') {
    return (
      <div
        className={cn('k-dist', className)}
        data-slot="distribution-bars"
        data-empty="true"
        aria-label={label}
        role="group"
      >
        <p className="k-dist-empty">{empty}</p>
      </div>
    )
  }
  const measuredPlot = fill ? (plotSize.height > 0 ? plotSize.height : FALLBACK_FILL_HEIGHT) : height
  // 错开两行要多一行字（16px）。定高（height 是数）时这 16px 加在家数那一行上、柱满高不减：件整体高出 16px，
  // 这是有意的高度变化，只在列宽跨过阈值时发生（换档有滞回，见 nextDistributionCountLayout），家数位数变了不会来回跳。
  // 填满（'fill'）时外框的高由调用方定，只能从柱区里扣；扣完柱满高不到 STAGGER_FILL_MIN_ROOM 就让位成柱顶不写家数（悬停与读屏照旧有「档名 家数」）。
  const layout: DistributionCountLayout =
    countPosition === 'axis' ||
    (countLayout === 'stagger' && fill && measuredPlot - COUNT_ROWS.stagger < STAGGER_FILL_MIN_ROOM)
      ? 'title'
      : countLayout
  // minimal 档没有家数那一行，柱占满柱区；title 摆法柱顶不写家数，也不留那一行。
  const showCounts = parts.axes && layout !== 'title'
  const countRow = parts.axes ? COUNT_ROWS[layout] : 0
  const staggered = layout === 'stagger' && parts.axes
  const plotHeight = fill ? measuredPlot : height + (staggered ? COUNT_ROWS.stagger - COUNT_ROW : 0)
  const max = filled.length === 0 ? 0 : Math.max(...filled.map((bin) => bin.count!))
  const scale =
    countPosition === 'axis' && parts.axes && max > 0 ? (plotHeight < 100 ? [4, 2, 0] : [4, 3, 2, 1, 0]) : null
  const sums = distributionTotals(bins)
  const ready = state === null
  const room = Math.max(1, plotHeight - countRow)
  const last = bins.length - 1
  const fills = bins.map((bin) => distributionFill(bin.count, max, room + COUNT_ROW))
  const slots = staggered
    ? staggerLifts(
        fills,
        labelSpans({ width: plotSize.width, columns: bins.length, gap: COLUMN_GAP, label: labelWidth, rows: 2 }),
        room,
        widths,
      )
    : []
  return (
    <div
      ref={root}
      className={cn('k-dist', className)}
      data-slot="distribution-bars"
      data-empty={state === 'empty' ? 'true' : undefined}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      data-count-layout={parts.axes ? layout : undefined}
      data-scale={scale && ready ? 'axis' : undefined}
      role="group"
      aria-label={label}
      aria-busy={loading || undefined}
    >
      {scale && ready && (
        <div className="k-dist-scale" data-slot="distribution-scale" aria-hidden="true">
          {scale.map((tick) => (
            <span key={tick}>{formatCount((max * tick) / 4)}</span>
          ))}
        </div>
      )}
      <div
        ref={plotRef}
        className="k-dist-plot"
        style={{ ...(fill ? {} : { height: plotHeight }), '--k-dist-h': `${room}px` } as CSSProperties}
      >
        {/* 量家数宽用的影子：每种写法一个，不占格、不可见、读屏跳过。 */}
        <span ref={probeRef} className="k-dist-probe" aria-hidden="true">
          {distinctTexts.map((text) => (
            <span key={text} data-text={text}>
              {text}
            </span>
          ))}
        </span>
        {ready &&
          bins.map((bin, index) => {
            const slot = slots[index]
            // title 摆法：悬停与读屏都写「档名 家数」；另外两种家数就在柱顶，悬停照旧只写档名。
            const spoken = !showCounts || brush ? binCountTitle(bin, formatCount) : undefined
            return (
              <div
                key={bin.key}
                className="k-dist-col"
                data-slot="distribution-bin"
                data-key={bin.key}
                data-tone={bin.tone}
                title={brush || countPosition === 'axis' ? undefined : (spoken ?? binTitle(bin))}
                role={spoken ? 'group' : undefined}
                aria-label={spoken}
                tabIndex={spoken !== undefined ? (index === Math.min(focusBin, last) ? 0 : -1) : undefined}
                onFocus={spoken !== undefined ? () => setFocusBin(index) : undefined}
                onKeyDown={spoken !== undefined ? (e) => navigate(e, index) : undefined}
                {...brush?.(index)}
                style={{
                  ...fillVar(fills[index]!),
                  ...(slot ? ({ '--lift': Math.round(slot.lift * 10000) / 10000 } as CSSProperties) : {}),
                }}
                data-row={slot?.row}
                data-edge={index === 0 ? 'start' : index === last ? 'end' : undefined}
              >
                {showCounts && (
                  <span className="k-dist-count">{bin.count === null ? '—' : formatCount(bin.count)}</span>
                )}
                {spoken !== undefined && (
                  <span className="k-dist-sr" aria-hidden="true">
                    {spoken}
                  </span>
                )}
                <i className="k-dist-fill">
                  {bin.segments?.map(({ value, color }, i) =>
                    Number.isFinite(value) && value > 0 ? (
                      <span key={i} style={{ flexGrow: value, backgroundColor: color }} />
                    ) : null,
                  )}
                </i>
              </div>
            )
          })}
        <ChartState
          tier={tier}
          {...{
            state,
            ...chartStatus(
              { loading, error, loadingText, emptyText: typeof empty === 'string' ? empty : '', emptyDescription },
              false,
            ).overlay,
          }}
        />
      </div>
      {parts.axes && bins.length > 0 && (
        <div className="k-dist-axis" aria-hidden="true">
          {bins.map((bin) => (
            <BinLabel key={bin.key} bin={bin} />
          ))}
        </div>
      )}
      {ready && parts.legend && totals && TOTAL_ORDER.some((tone) => totals[tone] !== undefined) ? (
        <p className="k-dist-totals" data-slot="distribution-totals">
          {TOTAL_ORDER.map((tone) =>
            totals[tone] === undefined ? null : (
              <span key={tone} data-tone={tone}>
                {totals[tone]} <b>{formatCount(sums[tone])}</b>
              </span>
            ),
          )}
        </p>
      ) : null}
    </div>
  )
}
