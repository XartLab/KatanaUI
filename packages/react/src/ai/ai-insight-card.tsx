// SPDX-License-Identifier: MIT
// UIArc AI insight card 的公开交互。给定说明可直接读，需要再解释时由宿主决定是否请求模型。
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SparklesIcon, SquareIcon, RotateCcwIcon } from 'lucide-react'
import { type DataLinkConfig, type DataPoint, useItemLink } from '../lib/data-link.ts'
import { Button } from '../primitives/button.tsx'
import { staggerDelay } from '../lib/motion.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { InsightPlot } from './insight-plot.tsx'

export type InsightMetric = {
  /** Include the account, period, filters and data revision. A change invalidates a pending answer. */
  id: string
  label: string
  period?: string
  value: string
  comparison?: { label: string; value: string; tone?: 'good' | 'bad' | 'neutral' }
  series: string
  reference?: string
  points: readonly { link?: DataPoint; label: string; value: number | null; reference?: number | null }[]
  format?: (value: number) => string
}
export type InsightDriver = {
  link?: DataPoint
  id: string
  label: string
  value: string
  amount: number
  point?: number
}
export type MetricInsight = { summary: string; drivers: readonly InsightDriver[]; source?: string }
export type AiInsightCardProps = {
  /** Share metric points and driver selections without triggering a new explanation. */
  dataLink?: DataLinkConfig
  /** Current metric with a stable data revision and optional comparison series. */
  metric: InsightMetric
  /** Localized action, progress, error and empty labels. */
  labels: { explain: string; stop: string; retry: string; error: string; loading: string; empty: string }
  /** Initial summary and ranked contributions for this revision. */
  insight?: MetricInsight
  /** Generate an explanation for the selected metric. Observe the abort signal on stop or data change. */
  explain?: (request: {
    metric: InsightMetric
    followUp?: string
    signal: AbortSignal
  }) => Promise<MetricInsight> | MetricInsight | AsyncIterable<MetricInsight>
  /** Additional questions passed to the explanation provider by id. */
  followUps?: readonly { id: string; label: string }[]
  /** Open the record behind a ranked contribution. */
  onSelect?: (driver: InsightDriver) => void
  /** Select a non-empty point by its position in the series. */
  onPoint?: (index: number) => void
  /** Additional class for the root element. */
  className?: string
}

export function AiInsightCard(props: AiInsightCardProps) {
  return <InsightSession key={props.metric.id} {...props} />
}
function InsightSession({
  dataLink,
  metric,
  labels,
  insight,
  followUps = [],
  explain,
  onSelect,
  onPoint,
  className,
}: AiInsightCardProps) {
  const [answer, setAnswer] = useState<MetricInsight>()
  const [partial, setPartial] = useState<MetricInsight>()
  const [status, setStatus] = useState<'idle' | 'running' | 'failed'>('idle')
  const [active, setActive] = useState<number | null>(null)
  const [question, setQuestion] = useState<string>()
  const pending = useRef<AbortController | null>(null)
  const reduce = useMotionReduced()
  const running = status === 'running'
  const failed = status === 'failed'
  const result = running ? partial : (answer ?? insight)
  const drivers = result?.drivers.filter((d) => Number.isFinite(d.amount)) ?? []
  const pointLink = useItemLink(dataLink, metric.points)
  const driverLink = useItemLink(dataLink, drivers)
  const linkedPoint = pointLink.selected ? metric.points.indexOf(pointLink.selected) : null
  const max = drivers.reduce((peak, d) => Math.max(peak, Math.abs(d.amount)), 0)
  useEffect(() => () => pending.current?.abort(), [])
  const stop = () => {
    pending.current?.abort()
    pending.current = null
    setStatus('idle')
  }
  async function ask(followUp?: string) {
    if (!explain) return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setQuestion(followUp)
    setPartial(undefined)
    setActive(null)
    setStatus('running')
    try {
      const response = await explain({ metric, followUp, signal: controller.signal })
      if (controller.signal.aborted) return
      let last: MetricInsight | undefined
      if (Symbol.asyncIterator in response) {
        for await (const update of response) {
          if (controller.signal.aborted) return
          setPartial(update)
          last = update
        }
      } else last = response
      if (controller.signal.aborted) return
      if (!last) {
        setStatus('failed')
        return
      }
      setAnswer(last)
      setStatus('idle')
    } catch {
      if (!controller.signal.aborted) setStatus('failed')
    } finally {
      if (pending.current === controller) pending.current = null
    }
  }
  const Icon = running ? SquareIcon : failed ? RotateCcwIcon : SparklesIcon
  return (
    <section
      data-slot="ai-insight-card"
      className={['k-insight', className].filter(Boolean).join(' ')}
      aria-label={metric.label}
      data-reduced={reduce || undefined}
    >
      <header>
        <div>
          <strong>{metric.label}</strong> <span>{metric.period}</span>
        </div>
        {explain && (
          <Button size="sm" onClick={() => (running ? stop() : void ask(failed ? question : undefined))}>
            <Icon aria-hidden="true" size={14} />
            {running ? labels.stop : failed ? labels.retry : labels.explain}
          </Button>
        )}
      </header>
      <div className="k-insight-value">
        <b>{metric.value}</b>
        {metric.comparison && (
          <>
            <em data-tone={metric.comparison.tone}>{metric.comparison.value}</em>
            <span>{metric.comparison.label}</span>
          </>
        )}
        <div className="k-insight-key">
          <span>{metric.series}</span>
          {metric.reference && <span>{metric.reference}</span>}
        </div>
      </div>
      <InsightPlot
        metric={metric}
        drivers={drivers}
        active={active}
        selectedPoint={linkedPoint ?? driverLink.selected?.point}
        empty={labels.empty}
        onPoint={
          pointLink.enabled
            ? (index) => {
                const item = metric.points[index]
                if (item) pointLink.pick(item)
                onPoint?.(index)
              }
            : onPoint
        }
      />
      <div className="k-insight-answer" aria-busy={running}>
        <div role="status" aria-live="polite">
          <SparklesIcon aria-hidden="true" size={15} />
          <span key={running ? question : result?.summary}>
            {failed ? labels.error : result?.summary || (running ? labels.loading : labels.empty)}
          </span>
        </div>
        {running && !drivers.length && (
          <div className="k-insight-pending" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        )}
        <ol>
          {drivers.map((driver, i) => {
            const scale = max ? Math.abs(driver.amount) / max : 0
            const contents = (
              <>
                <span aria-hidden="true">{i + 1}</span>
                <span title={driver.label}>{driver.label}</span>
                <i>
                  <i style={{ transform: 'scaleX(' + scale + ')' }} />
                </i>
                <b>{driver.value}</b>
              </>
            )
            return (
              <li
                key={driver.id}
                style={{ '--k-insight-delay': staggerDelay(i, reduce) + 's' } as CSSProperties}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                {onSelect || driverLink.enabled ? (
                  <button
                    type="button"
                    className="k-press"
                    aria-pressed={driverLink.enabled ? driverLink.selected === driver : undefined}
                    onClick={() => {
                      driverLink.pick(driver)
                      onSelect?.(driver)
                    }}
                  >
                    {contents}
                  </button>
                ) : (
                  <div>{contents}</div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
      {(result?.source || (explain && followUps.length > 0)) && (
        <footer>
          {explain &&
            followUps.map((q) => (
              <Button key={q.id} size="sm" aria-pressed={q.id === question} onClick={() => void ask(q.id)}>
                {q.label}
              </Button>
            ))}
          {result?.source && <span>{result.source}</span>}
        </footer>
      )}
    </section>
  )
}
