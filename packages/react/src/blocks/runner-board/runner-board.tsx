// SPDX-License-Identifier: MIT
// 策略运行板（#376 HUD 组件族 B）：日常 HUD「终末地左线终端」里一屏看清谁在跑——一行一个策略：编号、名、灯 + 固定词（+ 原因）、迷你线、盈亏与百分比、行底容量条。
// 语法取自方向样张 direction-previews/dir-1（右栏「策略 · 5 个 · 容量条在行底」），只借语法，颜色用我们的 token：
//   强调色 --accent 只表焦点（焦点行左边 2px 条）；越限行左侧另有一道 2px 危险色标记（在焦点条右边 4px，两者同时在也都看得见）。
//   状态 = 灯 + 固定词（运行 / 暂停 / 越限 / 待命，词由 labels 给），越限带原因；只有越限的词上色（危险色），其余词用正文色，颜色在灯上。
//   涨跌色只上盈亏数字；迷你线是中性前景色（越限行是危险色），所有行同一条时间轴 n 个点：开得晚的策略线短，不被拉满。
// 行高固定 ROW_H（四种状态一样高，原因一行截断），所以一万行可以按行高直接虚拟：给 height 就只画视口里的行（几何不变量见 browser/state-geometry）。
// 迷你线没用 quotes/Sparkline：它把每条序列拉满宽、按涨跌着色；这里要同一时间轴、中性色，所以直接用 Sparkline 与 SmallMultiples 共用的 lib/chart/series-geometry。
import { useId, useRef, useState, type KeyboardEvent, type UIEvent } from 'react'
import { cn } from '../../lib/cn.ts'
import { formatPercentChange, formatPrice, toneOf } from '../../lib/chart/format/index.ts'
import { linePath, lonePath, makePlot, PLOT_W, extent } from '../../lib/chart/series-geometry.ts'
import type { SeverityExt } from '../../lib/severity.ts'
import { Led } from '../../katana/led.tsx'
import { SidenoteRef } from '../sidenotes/sidenotes.tsx'

/** 行高（px）：四种状态一样高；虚拟滚动按它算位置。改了要同步截图。 */
export const RUNNER_ROW_HEIGHT = 56
/** 迷你线高（px）。 */
const SPARK_H = 24
/** 虚拟滚动时视口上下多画几行。 */
const OVERSCAN = 6

export type RunnerState = 'run' | 'pause' | 'breach' | 'standby'
export const RUNNER_STATES: readonly RunnerState[] = ['run', 'pause', 'breach', 'standby']

const LED: Record<RunnerState, { tone: SeverityExt; hollow?: boolean }> = {
  run: { tone: 'ok' },
  pause: { tone: 'off' },
  breach: { tone: 'danger' },
  standby: { tone: 'off', hollow: true },
}

export type RunnerRow = {
  /** Stable key. 稳定的键。 */
  id: string
  /** Short code in small monospace, such as S-01. 编号（等宽小字），如 S-01。 */
  code: string
  /** Strategy name. 策略名。 */
  name: string
  /** run, pause, breach or standby. 状态。 */
  state: RunnerState
  /**
   * Why, after the state word: the breach reason, or when a standby strategy starts.
   * 词后面的原因：越限原因、待命的启动时间等（一行，放不下截断，全文在 title）。
   */
  reason?: string
  /**
   * Values from the session start, oldest first, on the board's shared time axis; null breaks the line. Omitted or empty: labels.noSeries.
   * 从开盘起的值（旧到新，跟整板同一时间轴）；null 断开。不给或空：显示 labels.noSeries。
   */
  series?: readonly (number | null)[] | null
  /** Profit or loss; null or omitted writes a dash. 盈亏；没有写「—」。 */
  pnl?: number | null
  /** Change in percent (1.5 is 1.5%); null or omitted writes a dash. 百分比；没有写「—」。 */
  pct?: number | null
  /**
   * Capacity used, 0–100; drawn as a 2px bar along the row bottom (danger color when breached). Omitted: no bar.
   * 容量占用 0–100：行底 2px 条（越限时危险色）。不给不画。
   */
  capacity?: number | null
  /** Superscript linking to a Sidenote. 链到旁注的上标。 */
  note?: { id: string; mark: string }
}

export type RunnerBoardLabels = {
  /** One fixed word per state. 每种状态一个固定词，如「运行」「暂停」「越限」「待命」。 */
  states: Readonly<Record<RunnerState, string>>
  /** Shown in the line slot of a row without a series. 没有序列的行在迷你线位置写的字，如「尚未开始」。 */
  noSeries: string
  /** Shown when there are no rows. 没有行时的一行字。 */
  empty: string
  /** Accessible text of the capacity bar, given the percent. 容量条的读屏文字，如 (p) => `容量 ${p}%`。 */
  capacity: (percent: number) => string
}

export type RunnerBoardProps = {
  /** Rows, one per strategy. 一行一个策略。 */
  rows: readonly RunnerRow[]
  /** Accessible name of the board (required). 整板的读屏名。 */
  label: string
  /** All texts: state words, empty and no-series text, capacity. 全部文字。 */
  labels: RunnerBoardLabels
  /**
   * Number of points on the shared time axis (e.g. minutes in the session); defaults to the longest series.
   * 共用时间轴的点数（如一个交易日的分钟数）；不给取最长的序列。
   */
  points?: number
  /** Reference value drawn as a dashed line in every mini line (e.g. the opening NAV 100). 每条迷你线的虚线基准（如开盘净值 100）。 */
  baseline?: number
  /** P&L text; defaults to a signed price with 2 decimals. 盈亏写法，默认带符号两位小数。 */
  formatPnl?: (value: number) => string
  /** Percent text; defaults to formatPercentChange. 百分比写法。 */
  formatPct?: (value: number) => string
  /** The focused row (2px accent bar on the left). 焦点行。 */
  focusedId?: string | null
  /**
   * Given: the board is a listbox (arrow keys, Home / End, click) and reports the focused row.
   * 给了就是 listbox：上下键、Home / End、点击换焦点行并回报。
   */
  onFocusChange?: (id: string) => void
  /**
   * Viewport height in px: rows outside it are not rendered (virtual list, for thousands of rows).
   * 视口高（px）：给了只画看得见的行（虚拟列表，上千行时用）。
   */
  height?: number
  /** Width of the mini line in px. 迷你线宽。 */
  sparkWidth?: number
  /**
   * Width of the P&L column in px; fixed so every row's columns line up (default fits -9,999,999.99 at 15px).
   * 盈亏列宽（px）：定宽，各行的列才对齐（默认放得下 15px 的 -9,999,999.99）。
   */
  numsWidth?: number
  /** Extra class on the root. 根上加的类。 */
  className?: string
}

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const signedPrice = (value: number) => `${toneOf(value, 2) === 'up' ? '+' : ''}${formatPrice(value, { precision: 2 })}`

export function RunnerBoard({
  rows,
  label,
  labels,
  points,
  baseline,
  formatPnl = signedPrice,
  formatPct = formatPercentChange,
  focusedId = null,
  onFocusChange,
  height,
  sparkWidth = 96,
  numsWidth = 128,
  className,
}: RunnerBoardProps) {
  const uid = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const n = points ?? rows.reduce((max, row) => Math.max(max, row.series?.length ?? 0), 0)
  // 同一纵轴：整板一把范围（含基准），各行高低可比。
  const range = extent([
    ...rows.flatMap((row) => (row.series ?? []).filter(finite)),
    ...(finite(baseline) ? [baseline] : []),
  ])
  const plot = makePlot(Math.max(n, 2), range[1] > range[0] ? range : [range[0] - 1, range[1] + 1], {
    height: SPARK_H,
    padTop: 2,
    padBottom: 2,
    exact: true,
  })
  const interactive = onFocusChange !== undefined
  const virtual = height !== undefined
  const first = virtual ? Math.max(0, Math.floor(scrollTop / RUNNER_ROW_HEIGHT) - OVERSCAN) : 0
  const last = virtual
    ? Math.min(rows.length, Math.ceil((scrollTop + height) / RUNNER_ROW_HEIGHT) + OVERSCAN)
    : rows.length
  const optionId = (id: string) => `${uid}-row-${id}`

  const move = (index: number) => {
    const row = rows[Math.max(0, Math.min(rows.length - 1, index))]
    if (!row) return
    onFocusChange?.(row.id)
    const el = scroller.current
    if (el && virtual) {
      const top = rows.indexOf(row) * RUNNER_ROW_HEIGHT
      if (top < el.scrollTop) el.scrollTop = top
      else if (top + RUNNER_ROW_HEIGHT > el.scrollTop + el.clientHeight)
        el.scrollTop = top + RUNNER_ROW_HEIGHT - el.clientHeight
    }
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const at = rows.findIndex((row) => row.id === focusedId)
    const page = virtual ? Math.max(1, Math.floor(height / RUNNER_ROW_HEIGHT) - 1) : 10
    const to =
      event.key === 'ArrowDown'
        ? at + 1
        : event.key === 'ArrowUp'
          ? Math.max(0, at - 1)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? rows.length - 1
              : event.key === 'PageDown'
                ? at + page
                : event.key === 'PageUp'
                  ? Math.max(0, at - page)
                  : null
    if (to === null) return
    event.preventDefault()
    move(to)
  }

  if (rows.length === 0)
    return (
      <div className={cn('k-rb', className)} data-slot="runner-board" aria-label={label} role="group">
        <p className="k-rb-empty" data-slot="runner-board-empty">
          {labels.empty}
        </p>
      </div>
    )

  const focusedVisible = focusedId !== null && rows.some((row) => row.id === focusedId)
  return (
    <div
      ref={scroller}
      className={cn('k-rb', className)}
      data-slot="runner-board"
      data-virtual={virtual || undefined}
      role={interactive ? 'listbox' : 'list'}
      aria-label={label}
      tabIndex={interactive ? 0 : undefined}
      aria-activedescendant={interactive && focusedVisible ? optionId(focusedId) : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      onScroll={virtual ? (event: UIEvent<HTMLDivElement>) => setScrollTop(event.currentTarget.scrollTop) : undefined}
      style={{
        ['--k-rb-columns' as string]: `48px minmax(0, 1fr) ${sparkWidth}px ${numsWidth}px`,
        ['--k-rb-nums-width' as string]: `${numsWidth}px`,
        ...(virtual ? { height, overflowY: 'auto' } : null),
      }}
    >
      <div className="k-rb-track" style={virtual ? { height: rows.length * RUNNER_ROW_HEIGHT } : undefined}>
        {rows.slice(first, last).map((row, offset) => {
          const index = first + offset
          const focused = row.id === focusedId
          const series = row.series ?? []
          const hasSeries = series.some(finite)
          const word = labels.states[row.state]
          const capacity = finite(row.capacity) ? Math.max(0, Math.min(100, row.capacity)) : null
          const lone = hasSeries ? lonePath(series, plot) : ''
          return (
            <div
              key={row.id}
              id={optionId(row.id)}
              role={interactive ? 'option' : 'listitem'}
              aria-selected={interactive ? focused : undefined}
              aria-setsize={virtual ? rows.length : undefined}
              aria-posinset={virtual ? index + 1 : undefined}
              aria-describedby={interactive && row.note ? row.note.id : undefined}
              className="k-rb-row"
              data-slot="runner-row"
              data-state={row.state}
              data-focused={focused || undefined}
              onClick={interactive ? () => onFocusChange(row.id) : undefined}
              style={{
                height: RUNNER_ROW_HEIGHT,
                ...(virtual ? { position: 'absolute', insetInline: 0, top: index * RUNNER_ROW_HEIGHT } : null),
              }}
            >
              {row.state === 'breach' && <span className="k-rb-breach" aria-hidden="true" />}
              <span className="k-rb-code">{row.code}</span>
              <span className="k-rb-main">
                <span className="k-rb-name" title={row.name}>
                  <span className="k-rb-name-text">{row.name}</span>
                  {row.note && <SidenoteRef id={row.note.id} mark={row.note.mark} plain={interactive} />}
                </span>
                <span className="k-rb-status" title={row.reason === undefined ? undefined : `${word} · ${row.reason}`}>
                  <span aria-hidden="true" className="k-rb-led">
                    <Led tone={LED[row.state].tone} hollow={LED[row.state].hollow} small label={word} />
                  </span>
                  <span className="k-rb-word" data-slot="runner-word">
                    {word}
                  </span>
                  {row.reason === undefined ? null : <span className="k-rb-reason">{row.reason}</span>}
                </span>
              </span>
              <span className="k-rb-spark">
                {hasSeries ? (
                  <svg viewBox={`0 0 ${PLOT_W} ${SPARK_H}`} preserveAspectRatio="none" aria-hidden="true">
                    {finite(baseline) && (
                      <line
                        className="k-rb-baseline"
                        x1={0}
                        x2={PLOT_W}
                        y1={plot.yAt(baseline)}
                        y2={plot.yAt(baseline)}
                      />
                    )}
                    <path className="k-rb-line" d={linePath(series, plot)} />
                    {lone && <path className="k-rb-line" d={lone} strokeLinecap="round" />}
                  </svg>
                ) : (
                  <span className="k-rb-noseries">{labels.noSeries}</span>
                )}
              </span>
              <span className="k-rb-nums">
                <span className="k-rb-pnl" data-tone={finite(row.pnl) ? toneOf(row.pnl, 2) : 'flat'}>
                  {finite(row.pnl) ? formatPnl(row.pnl) : '—'}
                </span>
                <span className="k-rb-pct" data-tone={finite(row.pct) ? toneOf(row.pct, 2) : 'flat'}>
                  {finite(row.pct) ? formatPct(row.pct) : '—'}
                </span>
              </span>
              {capacity !== null && (
                <span
                  className="k-rb-cap"
                  data-slot="runner-capacity"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={capacity}
                  aria-label={labels.capacity(capacity)}
                  style={{ width: `${capacity}%` }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
