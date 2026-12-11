// SPDX-License-Identifier: MIT
/**
 * Board strength ranking: a DataGrid of boards ranked by the caller's strength, with rank moves and an inline strength line.
 * 板块强度排名（#11，开盘啦「板块强度」对照）：DataGrid 一行一个板块，按调用方给的强度从高到低：名次、名次变化（▲ 升 / ▼ 降 / 新上榜）、
 * 板块名、强度数值与一根行内强度线（Sparkline，line 画法，不交互，颜色按头尾涨跌）、涨停只数、板块涨跌幅。
 * 强度的口径（权重表现、涨停数怎么合成）不在件里，调用方算好传；件只排名次、画。文字、数字写法也由调用方传。
 * 表格手感照 TradingView 的列表；名次变化不只靠颜色：文字带 ▲ / ▼ 与步数，涨跌色走 --k-tone-*（跟 data-updown）。
 * A 股分析格子模式页（KatanaUI patterns/ashare-analysis-tile）补的两样，都是给了才有、不给跟以前一样：
 * trend="heat" 把走势列换成行内热力条（HeatStrip，近 N 日一格一天，计数类强度比迷你线好读：哪几天是零、今天在哪）；
 * renderDetail 给每行一个可展开的明细（当日成员这类）：点行或 → 展开、再点或 ← 收起，名次前一个 ▸ 转 90° 指示（放在名次格里，不另占一列：空表头读屏念不出东西）；
 * 展开与收起走 snappy 弹簧（高度 0 ↔ 内容高，DataGrid 子行随高度重排），收起先播完再拆子行，所以收起也是连续的。
 */
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { snappy } from '../../lib/motion.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { formatPercentChange } from '../../lib/chart/format/index.ts'
import { ChangeText } from '../../quotes/change-text.tsx'
import { HeatStrip } from '../../quotes/heat-strip.tsx'
import { Sparkline } from '../../quotes/sparkline.tsx'
import { DataGrid } from '../data-grid/data-grid.tsx'
import type { GridColumn } from '../data-grid/columns.ts'
import type { GridColumnLayout } from '../data-grid/data-grid-props.ts'
import { rankBoards, type BoardStrength, type RankedBoard } from './board-strength-model.ts'

export type { BoardStrength, RankedBoard } from './board-strength-model.ts'

/** Texts of BoardStrengthRank (the package ships no text). */
export type BoardStrengthRankLabels = {
  /** Accessible name of the table. 表的读屏名。 */
  list: string
  /** Column headers. 列头。 */
  columns: { rank: string; name: string; strength: string; trend: string; limitUps: string; change: string }
  /** Rank move text: climbed n (「▲2」), fell n, or new. 名次变化的字。 */
  move: { up: (n: number) => string; down: (n: number) => string; same: string; new: string }
  /** Accessible sentence of a strength line (「机器人 强度走势」). 强度线的读屏名。 */
  trend: (board: RankedBoard) => string
  /** Text when there are no boards. 没有板块时的字。 */
  empty: string
  /** Tooltip of one heat cell (trend="heat"): value and how many periods back (0 is today). 热力条一格的悬停提示。 */
  heatCell?: (value: number | null, back: number) => string
}

export type BoardStrengthRankProps = {
  /** Boards in any order; ranked by strength here. 板块，次序随意，件按强度排。 */
  boards: readonly BoardStrength[]
  /** Texts. */
  labels: BoardStrengthRankLabels
  /** How a strength value is written; defaults to one decimal. 强度的写法，默认一位小数。 */
  formatStrength?: (value: number) => string
  /** Show only the top n; all when omitted. 只显示前几名。 */
  limit?: number
  /** Open a board (click or Enter). 点一行。 */
  onSelect?: (board: RankedBoard) => void
  /** The board currently open (accent stripe on its left). 正开着的板块 id。 */
  selected?: string | null
  /**
   * How the strength history is drawn: a line (default) or a heat strip, one cell per period (counts such as limit-ups per day).
   * 走势列画法：迷你线（默认）或行内热力条（一期一格，适合每天涨停数这类计数）。
   */
  trend?: 'line' | 'heat'
  /** Top of the heat scale shared by all rows (so rows compare); the largest value across rows when omitted. 热力条共用的刻度上限（行与行可比）；不给取所有行的最大。 */
  heatMax?: number
  /**
   * Expandable detail of a row (today's members, say); return null for a row without one. Clicking a row or → expands it, clicking again or ← collapses.
   * 每行可展开的明细（当日成员这类）；返回 null 是这行没有。点行或 → 展开，再点或 ← 收起。
   */
  renderDetail?: (board: RankedBoard) => ReactNode
  /** Extra class name on the root. */
  className?: string
}

/** 一行，连同调用方写法算好的字（列定义是模块级常量，字从行上读）。 */
type Line = RankedBoard & {
  strengthText: string
  moveText: string
  trendLabel: string
  trend: 'line' | 'heat'
  heatMax: number
  heatCell?: (value: number | null, back: number) => string
  /** null：这一张表没有明细列；否则这一行展开没有（没有明细的行是 false 且不画 ▸）。 */
  open: boolean | null
  hasDetail: boolean
}

const DASH = '—'

const COLUMNS: readonly GridColumn<Line>[] = [
  {
    id: 'rank',
    type: 'custom',
    text: (line) => `${line.rank} ${line.moveText}`,
    cell: (line) => (
      <span className="k-bsr-rank">
        {line.open !== null && (
          <span
            className="k-bsr-caret"
            data-slot={line.hasDetail ? 'board-caret' : undefined}
            data-open={line.open || undefined}
            data-none={line.hasDetail ? undefined : true}
            aria-hidden="true"
          />
        )}
        <span className="k-bsr-no">{line.rank}</span>
        <span
          className="k-bsr-move"
          data-slot="board-move"
          data-tone={line.move === null ? 'new' : line.move > 0 ? 'up' : line.move < 0 ? 'down' : 'flat'}
        >
          {line.moveText}
        </span>
      </span>
    ),
  },
  { id: 'name', type: 'text', rowHeader: true, value: (line) => line.name },
  // 窄时先收强度（读数口径因调用方而异），涨跌幅与走势留到最后（列优先级 #122：数大的先收）。
  {
    id: 'strength',
    type: 'custom',
    priority: 6,
    text: (line) => line.strengthText,
    cell: (line) => line.strengthText,
  },
  {
    id: 'trend',
    type: 'custom',
    text: () => '',
    cell: (line) =>
      line.trend === 'heat' && line.series && line.series.length > 0 ? (
        <HeatStrip
          className="k-bsr-heat"
          values={line.series}
          max={line.heatMax}
          cellWidth={5}
          height={12}
          label={line.trendLabel}
          cellTitle={
            line.heatCell ? (value, index) => line.heatCell!(value, line.series!.length - 1 - index) : undefined
          }
        />
      ) : line.series && line.series.length > 1 ? (
        <Sparkline
          className="k-bsr-spark"
          values={line.series}
          label={line.trendLabel}
          variant="line"
          showLast={false}
          width={96}
          height={20}
        />
      ) : (
        DASH
      ),
  },
  {
    id: 'limitUps',
    type: 'custom',
    text: (line) => (line.limitUps === undefined ? DASH : String(line.limitUps)),
    cell: (line) => (line.limitUps === undefined ? DASH : line.limitUps),
  },
  {
    id: 'change',
    type: 'custom',
    priority: 3,
    text: (line) => (line.change === undefined ? DASH : formatPercentChange(line.change)),
    cell: (line) => (line.change === undefined ? DASH : <ChangeText value={line.change} />),
  },
]

export function BoardStrengthRank({
  boards,
  labels,
  formatStrength = (value) => value.toFixed(1),
  limit,
  onSelect,
  selected = null,
  trend = 'line',
  heatMax,
  renderDetail,
  className,
}: BoardStrengthRankProps) {
  const ranked = rankBoards(boards).slice(0, limit)
  // 展开的行；closing 是正在收起的行：子行还挂着，等高度弹回 0 再从 expanded 里拿掉（收起也连续）。
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set())
  const [closing, setClosing] = useState<ReadonlySet<string>>(() => new Set())
  // 键盘（→ / ←、Enter 等）触发的展开收起不播动画：键盘动作一天成百次，动画只会拖慢（Emil Kowalski「键盘动作不动」）；点按才走弹簧。
  // DataGrid 的 onOpen 不带事件，输入来源在外层按捕获阶段记下（只在事件里写 ref，渲染里不读）：最后一次是按键还是指针。
  const [instant, setInstant] = useState(false)
  const byKey = useRef(false)
  const details = new Map(renderDetail ? ranked.map((board) => [board.id, renderDetail(board)] as const) : [])
  const hasDetail = (id: string) => {
    const node = details.get(id)
    return node !== undefined && node !== null && node !== false
  }
  const toggle = (id: string, next: boolean, fromKey: boolean) => {
    if (!hasDetail(id)) return
    if (instant !== fromKey) setInstant(fromKey)
    if (next) {
      setOpen(new Set(open).add(id))
      if (closing.has(id)) setClosing(without(closing, id))
    } else if (open.has(id)) {
      setOpen(without(open, id))
      setClosing(new Set(closing).add(id))
    }
  }
  const sharedMax =
    heatMax ??
    ranked.reduce((top, board) => Math.max(top, ...(board.series ?? []).filter((v) => Number.isFinite(v))), 0)
  const lines: Line[] = ranked.map((board) => ({
    ...board,
    strengthText: Number.isFinite(board.strength) ? formatStrength(board.strength) : DASH,
    moveText:
      board.move === null
        ? labels.move.new
        : board.move > 0
          ? labels.move.up(board.move)
          : board.move < 0
            ? labels.move.down(-board.move)
            : labels.move.same,
    trendLabel: labels.trend(board),
    trend,
    heatMax: sharedMax,
    heatCell: labels.heatCell,
    open: renderDetail ? open.has(board.id) : null,
    hasDetail: hasDetail(board.id),
  }))
  const layout: GridColumnLayout[] = [
    { id: 'rank', label: labels.columns.rank, width: renderDetail ? 76 : 64, visible: true },
    { id: 'name', label: labels.columns.name, width: trend === 'heat' ? 104 : 120, visible: true },
    { id: 'strength', label: labels.columns.strength, width: 64, visible: true, align: 'end' },
    { id: 'trend', label: labels.columns.trend, width: trend === 'heat' ? 124 : 110, visible: true },
    { id: 'limitUps', label: labels.columns.limitUps, width: 56, visible: true, align: 'end' },
    { id: 'change', label: labels.columns.change, width: 72, visible: true, align: 'end' },
  ]
  if (lines.length === 0)
    return (
      <div className={cn('k-bsr', className)} data-slot="board-strength-rank">
        <p className="k-bsr-empty" role="status">
          {labels.empty}
        </p>
      </div>
    )
  return (
    <div
      className={cn('k-bsr', className)}
      data-slot="board-strength-rank"
      data-instant={instant || undefined}
      onKeyDownCapture={() => {
        byKey.current = true
      }}
      onPointerDownCapture={() => {
        byKey.current = false
      }}
    >
      <DataGrid
        classNames={{ root: 'k-bsr-grid' }}
        columns={COLUMNS}
        layout={layout}
        rows={lines}
        rowId={(line) => line.id}
        label={labels.list}
        presorted
        rowProps={(line) => ({ 'data-board': line.id, 'data-rank': line.rank })}
        isOpened={(line) => line.id === selected}
        onOpen={(line) => {
          toggle(line.id, !open.has(line.id), byKey.current)
          onSelect?.(line)
        }}
        {...(renderDetail && {
          renderSubRow: (line: Line) =>
            hasDetail(line.id) ? (
              <DetailPanel
                open={open.has(line.id)}
                instant={instant}
                onClosed={() => setClosing((now) => without(now, line.id))}
              >
                {details.get(line.id)}
              </DetailPanel>
            ) : null,
          expanded: new Set([...open, ...closing]),
          onExpandedChange: (id: string, next: boolean) => toggle(id, next, true),
        })}
        density="relaxed"
        stretch
        fit
        maxHeight={560}
      />
    </div>
  )
}

const without = (set: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(set)
  next.delete(id)
  return next
}

/**
 * 明细子行的内容：高度 0 ↔ 内容高，snappy 弹簧（motion.tokens.json；展开是「状态指示」，一天几十次，所以用最快的那条、不过冲）。
 * DataGrid 的子行量自己的高度（ResizeObserver），下面的行跟着一帧帧挪；收起播完调 onClosed，再把子行拆掉。
 * 收起半路子行被卸载（虚拟滚动移出、这一行离开排名）时 onExitComplete 也会来：framer-motion 14.9 与 15.0 的 PresenceChild 在退出中的子件注销时调它
 * （dist/es/components/AnimatePresence/PresenceChild.mjs 第 50–53 行），closing 不会留残；browser/board-strength-rank-detail.browser.test.tsx 钉住这一点，升级 motion 时会先红。键盘触发与减少动态效果时高度直接到位。透明度只在前 60% 的高度里出来，免得字压在半开的缝里。
 */
function DetailPanel({
  open,
  instant,
  onClosed,
  children,
}: {
  open: boolean
  instant: boolean
  onClosed: () => void
  children: ReactNode
}) {
  // 减少动态效果时只留透明度（更少、更轻，不是全关）；键盘触发的直接到位。
  const reduce = useMotionReduced()
  const height = instant || reduce ? { duration: 0 } : snappy
  const opacity = instant ? { duration: 0 } : { ...snappy, restDelta: 0.001 }
  return (
    <AnimatePresence initial={true} onExitComplete={onClosed}>
      {open && (
        <motion.div
          key="detail"
          className="k-bsr-detail"
          data-slot="board-detail"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ height, opacity }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
