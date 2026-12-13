// SPDX-License-Identifier: MIT
/**
 * Sentiment cycle stage bar: the stages in cycle order on one row, the current stage lit with its day count, and where past runs of it went next.
 * 情绪周期阶段条（#433，功能取自 tick-stock-panel 的「当前阶段 · 第 N 天 · 历史去向」，frontend/src/custom/market-regime/Page.tsx，MIT，读于 f7d48054；样子是我们的）：
 * 阶段按周期次序横排成一条（冰点 → 启动 → 主升 → 高潮 → 退潮 → 修复，由调用方给），每段顶上 4px 色条读阶段语气色（--k-status-*，同 SentimentCycle），
 * 当前阶段色条全亮、名字主文字色加粗、下面写「第 N 天」，其余 35%；给了 transitions，各去向阶段下面写占比（「→ 42%」）。
 * 阶段怎么判、第几天、去向都由调用方算（stageStreak、stageTransitions 在 sentiment-model.ts）；件只画。数据面，不加动效。
 */
import type { CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import { statusColor } from '../../lib/severity.ts'
import type { SentimentStage, StageTransition } from './sentiment-model.ts'

/** Texts of SentimentStageBar (the package ships no text). */
export type SentimentStageBarLabels = {
  /** Accessible name of the bar. 读屏名。 */
  title: string
  /** Day count under the current stage (n => `第 ${n} 天`). 当前阶段下的天数。 */
  day: (days: number) => string
  /** Accessible sentence of a transition (「之后进入主升 42%」). 一个去向的读屏句。 */
  next: (stage: string, percent: number) => string
  /** Text when there are no stages. 没有阶段时的字。 */
  empty: string
}

export type SentimentStageBarProps = {
  /** Stages in cycle order. 阶段，按周期次序。 */
  stages: readonly SentimentStage[]
  /** Id of today's stage; null when today has none. 今天所在阶段；没有是 null。 */
  current: string | null
  /** How many days the current stage has lasted. 当前阶段第几天。 */
  days?: number | null
  /** Where past runs of the current stage went next (stageTransitions). 当前阶段的历史去向。 */
  transitions?: readonly StageTransition[]
  /** Texts. 文字。 */
  labels: SentimentStageBarLabels
  /** Extra class names. */
  className?: string
}

export function SentimentStageBar({ stages, current, days, transitions, labels, className }: SentimentStageBarProps) {
  if (stages.length === 0)
    return (
      <section className={cn('k-stagebar', className)} data-slot="sentiment-stage-bar" aria-label={labels.title}>
        <p className="k-stagebar-empty" role="status">
          {labels.empty}
        </p>
      </section>
    )
  const nextOf = new Map(transitions?.map((t) => [t.stage, t]))
  return (
    <section className={cn('k-stagebar', className)} data-slot="sentiment-stage-bar" aria-label={labels.title}>
      <ol className="k-stagebar-track" style={{ '--k-stagebar-n': stages.length } as CSSProperties}>
        {stages.map((stage) => {
          const on = stage.id === current
          const next = nextOf.get(stage.id)
          return (
            <li
              key={stage.id}
              className="k-stagebar-step"
              data-stage={stage.id}
              data-current={on ? 'true' : undefined}
              aria-current={on ? 'step' : undefined}
              style={{ '--k-stagebar-color': statusColor(stage.tone) } as CSSProperties}
            >
              <i className="k-stagebar-bar" aria-hidden="true" />
              <span className="k-stagebar-name" title={stage.name}>
                {stage.name}
              </span>
              {on && days != null && days > 0 && (
                <span className="k-stagebar-day" data-slot="stage-bar-day">
                  {labels.day(days)}
                </span>
              )}
              {!on && next && (
                <span
                  className="k-stagebar-next"
                  data-slot="stage-bar-next"
                  aria-label={labels.next(stage.name, next.percent)}
                >
                  → {next.percent}%
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
