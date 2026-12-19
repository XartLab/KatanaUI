// SPDX-License-Identifier: MIT
import { cn } from '../lib/cn.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartErrorInfo } from '../lib/chart/chart-kit/chart-status.ts'
import { useRovingRows } from '../lib/roving-rows.ts'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../primitives/hover-card.tsx'
import { cnLabelsZh, type LimitUpSealChartLabels } from './labels.ts'
import { CN_SESSIONS, parseClock } from './session.ts'
import { StreakBadge } from './streak-badge.tsx'
import { memberDetail, type ThemeMember } from './theme-card.tsx'

export type LimitUpSealRow = Omit<ThemeMember, 'spark'> & {
  /** Seal status at the cutoff time, or null if unknown. */
  status: 'sealed' | 'broken' | null
  /** Theme shown in the stock details. */
  theme?: string
}

export type LimitUpSealChartProps = {
  /** One entry per stock in display order, with first and last seal times. */
  rows: readonly LimitUpSealRow[]
  /** Cutoff time in HH:mm format. Defaults to the closing bell. */
  now?: string
  /** Text pack. Defaults to Simplified Chinese. */
  labels?: LimitUpSealChartLabels
  /**
   * Loading: the body shows a loading marker after 200ms (chart contract); the root gets aria-busy.
   * 加载中：主体换成 160px 的框，200ms 后出加载标记（图表契约「三种状态」）。
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
  /** Extra class names. */
  className?: string
}

// 复盘吧 Z90 的轴从集合竞价结束起算，保留开盘前五分钟，只扣午休。
const start = CN_SESSIONS[0]!.to
const noon = CN_SESSIONS[1]!.to
const { from: resume, to: close } = CN_SESSIONS[2]!
function position(at: number) {
  return `${(100 * (Math.min(noon, at) - start + Math.max(0, at - resume))) / (noon - start + close - resume)}%`
}

function sealTime(time?: string | null) {
  const at = parseClock(time)
  return at !== null && at >= start && at <= close && (at <= noon || at >= resume) ? at : null
}

export function sealSpan(row: LimitUpSealRow, end: number | null) {
  const first = sealTime(row.time)
  const last = sealTime(row.lastSeal)
  if (first === null || end === null || first > end) return { state: 'missing', first: null, solid: null } as const
  if (row.status === 'broken') return { state: 'broken', first, solid: null } as const
  const count = row.openCount
  if (row.status === 'sealed') {
    if (count === 0 && (row.lastSeal == null || last === first))
      return { state: 'sealed', first, solid: first } as const
    if (count != null && Number.isInteger(count) && count > 0 && last !== null && last >= first && last <= end) {
      return { state: 'reopened', first, solid: last } as const
    }
  }
  return { state: 'missing', first, solid: null } as const
}

export function LimitUpSealChart({
  rows,
  now,
  labels = cnLabelsZh.limitUpSealChart,
  loading,
  loadingText,
  error,
  className,
}: LimitUpSealChartProps) {
  const at = now === undefined ? close : parseClock(now)
  const end = at === null || at < start ? null : Math.min(at, close)
  const roving = useRovingRows(rows.map((row) => row.code))
  const status = chartStatus({ loading, loadingText, error }, true)
  return (
    <section
      className={cn('k-seals', className)}
      data-slot="limit-up-seal-chart"
      aria-label={labels.region}
      aria-busy={loading || undefined}
    >
      <header>
        <strong>{labels.region}</strong>
        {now && <time>{now}</time>}
      </header>
      {status.covered ? (
        <div className="k-chart-frame">
          <ChartState state={status.state} {...status.overlay} />
        </div>
      ) : rows.length === 0 ? (
        <p>{labels.empty}</p>
      ) : (
        <div className="k-seals-rows" role="list" onKeyDown={roving.onKeyDown}>
          <div className="k-seals-axis" aria-hidden="true">
            <div>
              <span>09:25</span>
              <span style={{ left: position(noon) }}>11:30 / 13:00</span>
              <span>15:00</span>
            </div>
          </div>
          {rows.map((row) => {
            const { state, first, solid } = sealSpan(row, end)
            const last = sealTime(row.lastSeal)
            const detailRow = {
              ...row,
              time: first === null ? null : row.time,
              lastSeal:
                first !== null && last !== null && last >= first && end !== null && last <= end ? row.lastSeal : null,
            }
            const detail = `${row.code}${row.theme ? ` · ${row.theme}` : ''}\n${memberDetail(detailRow, labels.memberDetail)}`
            return (
              <HoverCard key={row.code} openDelay={300}>
                <HoverCardTrigger asChild>
                  <div
                    className="k-seals-row"
                    data-slot="seal-row"
                    data-code={row.code}
                    data-status={state}
                    role="listitem"
                    {...roving.rowProps(row.code)}
                    aria-label={`${row.name} · ${labels[state]}`}
                    aria-description={detail}
                  >
                    <div className="k-seals-name">
                      <span>{row.name}</span>
                      {row.streak != null && <StreakBadge streak={row.streak} labels={labels.streak} />}
                    </div>
                    <div className="k-seals-track" aria-hidden="true">
                      {end !== null && now && <i className="k-seals-now" style={{ left: position(end) }} />}
                      {first !== null && (
                        <>
                          {solid !== null && end !== null && (
                            <>
                              {state === 'reopened' && (
                                <i
                                  className="k-seals-gap"
                                  style={{ left: position(first), right: `calc(100% - ${position(solid)})` }}
                                />
                              )}
                              <i
                                className="k-seals-solid"
                                style={{ left: position(solid), right: `calc(100% - ${position(end)})` }}
                              />
                            </>
                          )}
                          <i className="k-seals-first" style={{ left: position(first) }} />
                        </>
                      )}
                    </div>
                    <span>{labels[state]}</span>
                  </div>
                </HoverCardTrigger>
                <HoverCardContent className="k-theme-detail" align="start">
                  <strong>
                    {row.name} · {labels[state]}
                  </strong>
                  {'\n'}
                  {detail}
                </HoverCardContent>
              </HoverCard>
            )
          })}
        </div>
      )}
    </section>
  )
}
