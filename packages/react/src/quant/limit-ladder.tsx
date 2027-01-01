// SPDX-License-Identifier: MIT
import { useId, useRef, type KeyboardEvent } from 'react'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartErrorInfo } from '../lib/chart/chart-kit/chart-status.ts'
import { cn } from '../lib/cn.ts'
import { useEmphasis } from '../layout/emphasis.tsx'
import { useEnterMarks, useFlipList, useStatusFlash, useValueFlash } from '../lib/live.ts'
import { RollingText } from '../katana/rolling-text.tsx'
import { RowActions, RowContextMenu, type RowAction } from '../quotes/row-actions.tsx'
import { SymbolMark } from '../quotes/symbol-mark.tsx'
import { ChangeText } from '../quotes/change-text.tsx'
import { CompactValue } from '../quotes/cell-type.tsx'
import { historyPercentile } from '../lib/sentiment-levels.ts'
import { ladderBreadth, ladderDownSummary, type LadderDownSummary } from './limit-ladder-model.ts'

// 连板天梯（#12）：顶上一行汇总读数，下面按板位从高到低分层，层头写板位、只数与晋级率，层里列个股；炸板、跌停、没涨停的票文字淡显、状态胶囊保持全亮。
// 画法参照 KATANAview 的「涨停梯队」（分组列表 + 晋级条 + 状态标签，用户在看板截图里看过），只取结构与版式，实现在这里重写。
// v2（用户看过 v1 后改）：表格手感取 TradingView 的列表（无衬线加 tabular-nums、右对齐、紧凑行、品种徽标，只看只量），
// 汇总读数与分组头取 Arc UI（uiarc.dev，2026-11-14 读：Revenue explorer、Metric explorer 的块），实现原创。
// 包里不带语言、不认任何数据集：层号单位、晋级率文字、状态名、列名都由调用方传；数字、涨跌幅的格式在件里。
// 刷新动效全走共用层 lib/live.ts（皮肤在 theme/live.css）：涨幅、封单额变了闪涨跌色，汇总读数滚动；封板→炸板整行警示琥珀闪，炸板→回封闪涨色；
// 升板时整行 FLIP 移到新层并闪涨色；新晋的票用蓝色强调线高亮。数据不变就一动不动，首次渲染也不闪。
// 封单额（#92）：按 locale 缩写（zh-CN 是 万 / 亿，en-US 是 K / M / B）；中文缩写自带量级，不再挂币种（用户 2026-11-18 定），
// 只有非中文时才把 labels.sealUnit 写成次要色小字（跟 DataGrid 的单位同一份，quotes/cell-type.tsx）；行高照旧 30。

export type LadderDirection = 'up' | 'down'
type BoardStatus = 'sealed' | 'broken' | 'down' | 'none'
export type LadderStatus = BoardStatus | 'priedOpen' | 'stopped'

/** 不含今天，各项独立取有效样本。晋级率为百分数，完整度直接传 ladderBreadth 的比例。 */
export type LadderHistory = {
  highest?: readonly number[]
  twoPlus?: readonly number[]
  promoteRate?: readonly number[]
  firstBoard?: readonly (number | null)[]
  completeness?: readonly (number | null)[]
}

export type LadderItem = {
  code: string
  name: string
  /** 涨跌幅，已经是百分数（10 就是 +10%）；没有就传 NaN，画横线。 */
  change: number
  /** 首次封板的时刻，调用方写好（「09:31」）；没封过不给。 */
  firstSeal?: string
  /** 封单额（元）。 */
  sealAmount?: number
  /** 开板次数。 */
  opens?: number
  industry?: string
  /** 品种徽标的图片地址；不给就画字母圆标。 */
  logo?: string
  /** 名称后面的短注（「4 天 3 板」「竞价」），次要色；调用方写好。 */
  note?: string
  status: LadderStatus
}

export type LadderLevel = {
  /** 涨停方向为板位，跌停方向为调用方给的连续跌停天数。 */
  board: number
  /** 晋级 [已晋级只数, 候选只数]：昨天低一档的票里今天封到这一档的。不给就不画晋级率。 */
  promoted?: [number, number]
  items: readonly LadderItem[]
}

export type LimitLadderLabels = {
  /** 层号旁的单位（「板」）。 */
  board: string
  /** 层头的晋级率文字，例「晋级 1/3」。 */
  promoted: (done: number, total: number) => string
  /** 层头的只数文字，例「3 只」。 */
  count: (n: number) => string
  status: Record<BoardStatus, string> & Partial<Record<'priedOpen' | 'stopped', string>>
  columns: { name: string; change: string; firstSeal: string; sealAmount: string; opens: string; industry: string }
  /** 封单额后的单位小字（「CNY」）；locale 是中文（万 / 亿）时不写，中文缩写自带量级。省略不写单位。 */
  sealUnit?: string
  /**
   * 顶部汇总读数的名字：涨停只数、最高板、整体晋级率；#433 加的三项给了名字才画：首板宽度（firstBoard）、2 板以上（twoPlus）、梯队完整度（completeness）。
   */
  summary: {
    sealed: string
    highest: string
    promoteRate: string
    firstBoard?: string
    twoPlus?: string
    completeness?: string
  }
  /** 历史分位标记的字，例 p => `P${p}`（#433）；省略用「P87」这种写法。 */
  percentile?: (p: number) => string
  /** 分位标记的悬停说明，例 (p, n) => `近 ${n} 日分位 P${p}`；省略写「P87 / 60」。 */
  percentileTitle?: (p: number, samples: number) => string
  /** 整张天梯的读屏名。 */
  list: string
  empty: string
  /** 行快捷操作按钮条与右键菜单的读屏名；省略时用英文。 */
  rowActions?: string
  rowMenu?: string
}

export type DownLadderLabels = Omit<LimitLadderLabels, 'summary' | 'promoted' | 'status'> & {
  status: Record<LadderStatus, string>
  summary: Record<keyof LadderDownSummary, string>
  /** 首跌的层头文字。不给就按数字与 board 单位显示。 */
  firstDown?: string
}

export type LimitLadderProps = (
  | { direction?: 'up'; labels: LimitLadderLabels }
  | { direction: 'down'; labels: DownLadderLabels }
) & {
  levels: readonly LadderLevel[]
  /** 选中的个股代码。 */
  selected?: string | null
  onSelect?: (item: LadderItem) => void
  /** 封单额缩写用哪种语言（zh-CN 是 万 / 亿，en-US 是 K / M / B）；省略是 en-US。 */
  locale?: string
  /** 行快捷操作（#23，一般传 symbolMenu(...)）：悬停或键盘落到这一行时右端浮出前几颗带图标的按钮，右键（菜单键、Shift+F10）出整份菜单；不传就没有。 */
  rowActions?: (item: LadderItem) => readonly RowAction[]
  /**
   * Loading: the list area shows a small loading marker after 200ms instead of rows (chart contract); the root gets aria-busy.
   * 加载中：列表的位置换成 160px 高的框，200ms 后出加载标记（图表契约「三种状态」）。
   */
  loading?: boolean
  /**
   * 涨停五项各满 20 个往日有效值才显示分位，含并列（≤ 今天）。完整度用 0–1，晋级率用 0–100。
   */
  history?: LadderHistory
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
  className?: string
}

const DASH = '—'
const zhLocale = (locale: string | undefined) => locale?.toLowerCase().startsWith('zh') ?? false

/** 一行个股：数值、状态的刷新动效挂在这里；换层时这一行会在新的层容器里重新挂载，所以「刚升板」由外面按 代码@板位 判断后传进来（moved）。 */
function LadderRow({
  item,
  labels,
  selected,
  tabbable,
  onSelect,
  rowActions,
  entering,
  moved,
  locale,
  lead,
}: {
  item: LadderItem
  labels: LimitLadderLabels | DownLadderLabels
  locale?: string
  lead: 'code' | 'name'
  selected: boolean
  tabbable: boolean
  onSelect?: (item: LadderItem) => void
  rowActions?: (item: LadderItem) => readonly RowAction[]
  entering: boolean
  moved: boolean
}) {
  const seal = useValueFlash(item.sealAmount)
  const status = useStatusFlash(item.status)
  // 封板→炸板与跌停是要人去看的事：整行警示闪（跌停用跌红）；回封与升板是好消息：整行闪涨色。
  const alert = status.flash && (item.status === 'broken' || item.status === 'down')
  const good = (status.flash && item.status === 'sealed') || moved
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={tabbable ? 0 : -1}
      className={cn(
        'k-ladder-row',
        selected && 'is-selected',
        entering && 'k-live-enter',
        alert && 'k-live-alert',
        good && !alert && 'k-live-flash',
      )}
      data-flash={good && !alert ? 'up' : undefined}
      data-tone={alert && item.status === 'down' ? 'negative' : undefined}
      data-slot="ladder-row"
      data-code={item.code}
      data-live-id={item.code}
      data-status={item.status}
      onClick={() => onSelect?.(item)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect?.(item)
        }
      }}
    >
      <span className="k-ladder-name">
        <SymbolMark symbol={item.code} name={item.name} src={item.logo} size="sm" />
        <span className="k-ladder-symbol" title={lead === 'name' ? `${item.name} ${item.code}` : undefined}>
          {lead === 'name' ? item.name : item.code}
        </span>
        <span
          className="k-ladder-sub"
          data-sub={lead === 'name' && !item.note ? 'code' : undefined}
          title={lead === 'name' ? item.code : item.name}
        >
          {lead === 'name' ? (item.note ?? item.code.replace(/\.[A-Z]+$/i, '')) : item.name}
        </span>
        {lead === 'code' && item.note && <span className="k-ladder-sub">{item.note}</span>}
      </span>
      {/* 那一刻没有涨幅（回看历史时刻）传 NaN：写横线，不写「NaN%」。 */}
      {Number.isFinite(item.change) ? (
        <ChangeText className="k-ladder-num" value={item.change} flash />
      ) : (
        <span className="k-ladder-num">{DASH}</span>
      )}
      <span className="k-ladder-num">{item.firstSeal ?? DASH}</span>
      <span
        key={`seal-${seal.key}`}
        className="k-ladder-num k-live-flash"
        data-flash={seal.flash ?? undefined}
        data-slot="ladder-seal"
      >
        {!item.sealAmount ? (
          DASH
        ) : (
          <CompactValue value={item.sealAmount} locale={locale} unit={zhLocale(locale) ? undefined : labels.sealUnit} />
        )}
      </span>
      <span className="k-ladder-num">{item.opens ?? DASH}</span>
      <span className="k-ladder-industry">{item.industry ?? DASH}</span>
      <span className="k-ladder-status" data-status={item.status}>
        {labels.status[item.status] ?? DASH}
      </span>
      {rowActions && <RowActions items={rowActions(item)} label={labels.rowActions ?? 'Row actions'} pointerOnly />}
    </div>
  )
}

/** 层头的晋级率：已晋级只数涨了，文字闪一下涨色。 */
function PromoteText({ done, total, labels }: { done: number; total: number; labels: LimitLadderLabels }) {
  const flash = useValueFlash(done)
  return (
    <span className="k-ladder-promote" data-slot="ladder-promote">
      <span
        key={`promote-${flash.key}`}
        className="k-ladder-promote-text k-live-flash"
        data-flash={flash.flash ?? undefined}
      >
        {labels.promoted(done, total)}
      </span>
      <span className="k-ladder-promote-bar" aria-hidden="true">
        <i style={{ width: `${total > 0 ? Math.min(100, (done / total) * 100) : 0}%` }} />
      </span>
    </span>
  )
}

type Reading = { key: string; name: string; text: string; value: number; samples?: readonly (number | null)[] }

function downReadings(levels: readonly LadderLevel[], labels: DownLadderLabels): Reading[] {
  const counts = ladderDownSummary(levels)
  return (Object.keys(counts) as (keyof LadderDownSummary)[]).map((key) => ({
    key,
    name: labels.summary[key],
    text: String(counts[key] ?? DASH),
    value: counts[key] ?? NaN,
  }))
}

function upReadings(sorted: readonly LadderLevel[], labels: LimitLadderLabels, history?: LadderHistory): Reading[] {
  const breadth = ladderBreadth(sorted)
  const sealed = breadth.firstBoard + breadth.twoPlus
  let candidates = 0
  let advanced = 0
  for (const { promoted } of sorted) {
    if (!promoted) continue
    advanced += promoted[0]
    candidates += promoted[1]
  }
  const values = {
    highest: sorted[0]?.board,
    promoteRate: candidates > 0 ? Math.round((advanced / candidates) * 100) : null,
    firstBoard: breadth.firstBoard,
    twoPlus: breadth.twoPlus,
    completeness: breadth.completeness,
  }
  const readings: Reading[] = [{ key: 'sealed', name: labels.summary.sealed, text: String(sealed), value: sealed }]
  for (const key of Object.keys(values) as (keyof LadderHistory)[]) {
    const name = labels.summary[key]
    if (name === undefined || (!name && key !== 'highest' && key !== 'promoteRate')) continue
    const value = values[key] ?? NaN
    let text = DASH
    if (Number.isFinite(value)) {
      text =
        key === 'completeness' ? `${Math.round(value * 100)}%` : key === 'promoteRate' ? `${value}%` : String(value)
    }
    readings.push({ key, name, text, value, samples: history?.[key] })
  }
  return readings
}

export function LimitLadder({
  direction,
  levels,
  labels,
  selected = null,
  onSelect,
  rowActions,
  locale,
  className,
  loading,
  loadingText,
  error,
  history,
}: LimitLadderProps) {
  // 分量 compact：不画上面那排读数，行高 24px，名称在前（后面跟 note，没有 note 跟不带交易所后缀的代码），给小格子用。
  const compact = useEmphasis() === 'compact'
  const uid = useId()
  const root = useRef<HTMLDivElement>(null)
  // js/copying-array-methods：toSorted 替代「展开复制再 sort」。
  const sorted = levels.toSorted((a, b) => b.board - a.board)

  // 上下键在行间走（roving）：焦点所在行 tabIndex=0，其余 -1；没有焦点行时选中行、再没有就第一行进 Tab 序。
  const rows = sorted.flatMap((level) => level.items)
  const codes = rows.map((item) => item.code)
  // 新来的票（代码第一次出现）与换层的票（代码@板位第一次出现，扣掉新来的）；升板的行在新层容器里重挂载，状态带不过去，所以在这一层按 id 判断。
  const entering = useEnterMarks(codes)
  const placed = sorted.flatMap((level) => level.items.map((item) => `${item.code}@${level.board}`))
  const tiered = useEnterMarks(placed)
  // 重排的判据带上板位：升板的票若恰好在代码顺序里原地不动（上一层末尾与下一层开头相接），位置仍然变了，也要换位。
  useFlipList(root, placed)
  const tabbable = rows.find((item) => item.code === selected)?.code ?? rows[0]?.code

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')]
    const at = all.indexOf(document.activeElement as HTMLElement)
    const next = all[Math.max(0, Math.min(all.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)))]
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  const actionsFor = rowActions
    ? (code: string) => {
        const item = rows.find((entry) => entry.code === code)
        return item ? rowActions(item) : []
      }
    : undefined

  // 三种状态（#294）：出错、加载时列表的位置换成一个 160px 的框盖状态层（同山脊图、斜率图没有定高时的框）；空照旧写 labels.empty。
  const status = chartStatus({ loading, loadingText, error }, true)
  if (status.covered) {
    return (
      <div className={cn('k-ladder', className)} data-slot="limit-ladder" aria-busy={loading || undefined}>
        <div className="k-chart-frame">
          <ChartState state={status.state} {...status.overlay} />
        </div>
      </div>
    )
  }

  if (sorted.length === 0) {
    return (
      <div className={cn('k-ladder', className)} data-slot="limit-ladder" role="status">
        <p className="k-ladder-empty">{labels.empty}</p>
      </div>
    )
  }

  const summary = direction === 'down' ? downReadings(sorted, labels) : upReadings(sorted, labels, history)

  return (
    <div
      ref={root}
      className={cn('k-ladder', className)}
      data-slot="limit-ladder"
      data-direction={direction ?? 'up'}
      data-emphasis={compact ? 'compact' : undefined}
    >
      {!compact && (
        <dl className="k-ladder-summary" data-slot="ladder-summary">
          {summary.map(({ key, name, text, value, samples }) => {
            const p = samples ? historyPercentile(value, samples) : null
            const n = samples?.filter(Number.isFinite).length ?? 0
            return (
              <div key={key} className="k-ladder-read" data-key={key}>
                <dt>{name}</dt>
                <dd>
                  <RollingText text={text} value={value} animate />
                  {p !== null && (
                    <small
                      className="k-ladder-pct"
                      data-slot="ladder-percentile"
                      data-high={p >= 80 || undefined}
                      data-low={p <= 20 || undefined}
                      title={labels.percentileTitle ? labels.percentileTitle(p, n) : `P${p} / ${n}`}
                    >
                      {labels.percentile ? labels.percentile(p) : `P${p}`}
                    </small>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
      )}
      <div className="k-ladder-columns" aria-hidden="true">
        <span>{labels.columns.name}</span>
        <span className="is-num">{labels.columns.change}</span>
        <span className="is-num">{labels.columns.firstSeal}</span>
        <span className="is-num">{labels.columns.sealAmount}</span>
        <span className="is-num">{labels.columns.opens}</span>
        <span>{labels.columns.industry}</span>
        <span />
      </div>
      <RowContextMenu actionsFor={actionsFor} label={labels.rowMenu ?? 'Row menu'}>
        <div className="k-ladder-list" role="listbox" aria-label={labels.list} onKeyDown={onKeyDown}>
          {sorted.map((level) => {
            const headId = `${uid}-${level.board}`
            const [done, total] = level.promoted ?? [0, 0]
            const firstDown = direction === 'down' && level.board === 1 && labels.firstDown
            return (
              <div
                key={level.board}
                role="group"
                aria-labelledby={headId}
                className="k-ladder-level"
                data-board={level.board}
              >
                <div className="k-ladder-head" id={headId} data-slot="ladder-head">
                  <span className="k-ladder-board" data-slot="ladder-board">
                    {firstDown || level.board}
                  </span>
                  {!firstDown && <span className="k-ladder-unit">{labels.board}</span>}
                  <span className="k-ladder-count">{labels.count(level.items.length)}</span>
                  {direction !== 'down' && level.promoted ? (
                    <PromoteText done={done} total={total} labels={labels} />
                  ) : null}
                </div>
                {level.items.map((item) => (
                  <LadderRow
                    key={item.code}
                    item={item}
                    labels={labels}
                    selected={item.code === selected}
                    tabbable={item.code === tabbable}
                    onSelect={onSelect}
                    rowActions={rowActions}
                    entering={entering.has(item.code)}
                    moved={
                      direction !== 'down' && !entering.has(item.code) && tiered.has(`${item.code}@${level.board}`)
                    }
                    locale={locale}
                    lead={compact ? 'name' : 'code'}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </RowContextMenu>
    </div>
  )
}
