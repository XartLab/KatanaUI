// SPDX-License-Identifier: MIT
// 行情新鲜度徽标（#316）：一盏小灯 + 一段读数（「3 秒前」），悬停或聚焦出详情（来源、刷新周期、最近成功、最近错误），点一下（或 Enter / Space）请调用方重新取数。
// 搬自 KATANAview #2722 的 src/ui/FreshnessBadge.tsx 与 ui.css 的 .kc-fresh*（同一作者，按 KatanaUI #316 以 MIT 收进来）；
// 收进来时改了：五种状态在件里定名（state），灯色由件按状态给；颜色改读 characteristics；文字全由调用方传，包里不带语言。
// 只管画：哪一路数据、离上次成功多久算延迟或停更（阈值）、读数怎么写，都由调用方算好传进来；每秒走一格用 lib/use-now.ts 的 useNow，放在调用方的小件里。
// 读数是高频刷新的面，不加装饰动效；只有可点时按下轻缩一下（--dur-hover）。皮肤在 ../theme/freshness-badge.css。
import type { SeverityExt } from '../lib/severity.ts'
import { cn } from '../lib/cn.ts'
import { EnsureTooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.tsx'
import { Led } from './led.tsx'

/** Freshness of a data source: live, delayed, stalled, closed (market closed, last data of the session) or waiting (nothing received yet). */
export type FreshnessState = 'live' | 'delayed' | 'stalled' | 'closed' | 'waiting'

/** All freshness states, from best to worst, then the two that are not judged (closed, waiting). */
export const FRESHNESS_STATES: readonly FreshnessState[] = ['live', 'delayed', 'stalled', 'closed', 'waiting']

const TONE: Readonly<Record<FreshnessState, SeverityExt>> = {
  live: 'ok',
  delayed: 'warn',
  stalled: 'danger',
  closed: 'off',
  waiting: 'off',
}

/** The light's tone for a state: live ok (green), delayed warn (yellow), stalled danger (red); closed and waiting are unlit. */
export const freshnessTone = (state: FreshnessState): SeverityExt => TONE[state]

/** One "name value" row in the hover card. */
export type FreshnessDetail = { label: string; value: string }

export type FreshnessBadgeProps = {
  /** Freshness state; the caller decides the thresholds (how old counts as delayed or stalled). */
  state: FreshnessState
  /** Text of the state (Live, Delayed, Stalled, Closed, Waiting for data); also the light's accessible name. */
  status: string
  /** The reading on the badge, e.g. "3s ago". Omit it (no data yet, or closed) and the badge shows the status text. */
  reading?: string
  /** Rows of the hover card: source, refresh period, last success, last error. */
  details?: readonly FreshnessDetail[]
  /** Click, Enter or Space asks the caller to fetch again. Omit for sources that cannot be refetched: the badge is then aria-disabled but still focusable, so the card can be read. */
  onReload?: () => void
  /** Hint shown at the bottom of the card and read after the state, e.g. "Click to refetch"; only used with onReload. */
  reloadHint?: string
  /** Accessible name of the badge; defaults to status, reading and reloadHint joined by ", ". */
  label?: string
  /** Extra classes for the root element. */
  className?: string
}

/** A freshness light plus a reading; hover or focus shows the details, click refetches. */
export function FreshnessBadge({
  state,
  status,
  reading,
  details = [],
  onReload,
  reloadHint,
  label,
  className,
}: FreshnessBadgeProps) {
  const tone = TONE[state]
  const hint = onReload ? reloadHint : undefined
  const name = label ?? [status, reading, hint].filter(Boolean).join(', ')
  return (
    <EnsureTooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-slot="freshness-badge"
            data-freshness={state}
            className={cn('k-fresh', className)}
            aria-label={name}
            aria-disabled={onReload ? undefined : true}
            onClick={onReload}
          >
            {/* 等待数据画空心灯（还什么都没收到），收盘数据画实心的灰点（皮肤里改）；两者都不用状态色，形状也不同。 */}
            <Led tone={tone} small hollow={state === 'waiting'} label={status} />
            <span className="k-fresh-text">{reading ?? status}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent className="k-fresh-card" side="bottom" align="start">
          <b className="k-fresh-card-status" data-freshness={state}>
            {status}
            {reading ? <span className="k-fresh-card-reading">{reading}</span> : null}
          </b>
          {details.length > 0 ? (
            <dl>
              {details.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {hint ? <span className="k-fresh-card-hint">{hint}</span> : null}
        </TooltipContent>
      </Tooltip>
    </EnsureTooltipProvider>
  )
}
