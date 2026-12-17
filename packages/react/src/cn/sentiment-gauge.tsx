// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'
import { useEmphasis } from '../layout/emphasis.tsx'
import { cn } from '../lib/cn.ts'
import { cnLabelsZh, type SentimentLabels } from './labels.ts'
import { deltaTone, sentimentLevel } from './sentiment-levels.ts'
import { DASH, isWrittenZero, readCnValue, unsignedZero, writeCount, type CnValue } from './value.ts'

export { sentimentLevel }

// 情绪温度（#110，信息结构取自复盘吧的情绪温度，样子是 Graphite 的）：0–100 的读数加五档色带（冰点 / 低迷 / 中性 / 升温 / 高潮，各占 20 分），
// 读数落在哪一档那一档全亮、其余淡一些；色带下面是调用方写的口径说明（例如「规则评分 · 未历史校准」）；再下面是今昨对比两列（涨停、跌停、封率、开板）。
// 评分怎么算、口径、历史校准都不在包里：分数与说明由调用方给。涨跌色只用语义色调（冰点 = 跌色，高潮 = 涨色，跟 data-updown），文字走 labels。取不到写「—」。
// A 股分析格子模式页补的三样，都是给了才有：history 在色带上方画往日刻度（一天一根细刻度，越早越淡，看出这几天从哪儿走到今天）；
// readouts 在色带下面一排小读数（大面、大肉、压力高度这类，字号比大读数小两档）；framed={false} 去掉自己的底色与描边（放进 PanelFrame 时不套卡）。
// 读数层级跟 EmphasisProvider 走：hero 时大读数用 --text-display-dense（36px），standard 照旧 28px。

/** 今日或昨日的四项统计：涨停、跌停、开板是家数，封率是百分数（62.5 就是 62.5%）。 */
export type SentimentStats = {
  /** Limit-up count. */
  limitUp?: CnValue
  /** Limit-down count. */
  limitDown?: CnValue
  /** Seal rate as a percentage (62.5 means 62.5%). */
  sealRate?: CnValue
  /** Count of stocks that touched the limit and opened. */
  broken?: CnValue
}

/** 往日的一天：刻度的悬停提示写 label（「12-04」），分数 0 到 100，null 是那天没算出来（不画）。 */
export type SentimentPastDay = {
  /** Date text shown on hover. 悬停写的日期。 */
  label: string
  /** Score from 0 to 100; null draws no tick. 分数，null 不画。 */
  score: number | null
}

/** 色带下面的一个小读数：名字、写好的数、单位小字；tone 给涨跌色（跟 data-updown），不给是主文字色。 */
export type SentimentReadout = {
  /** Stable id. */
  id: string
  /** Name above the figure. 名字。 */
  label: string
  /** The figure, already written. 写好的数。 */
  value: ReactNode
  /** Small unit after the figure. 单位小字。 */
  unit?: string
  /** Up or down colour (follows data-updown); primary text colour when omitted. 涨跌色。 */
  tone?: 'up' | 'down'
  /**
   * Yesterday's figure at the same moment, already written (the caller decides the basis); drawn small under the figure.
   * 昨日同一时刻口径的数（调用方写好，口径由调用方定），写在数下面一行小字。
   */
  previous?: ReactNode
  /**
   * Change against yesterday: the signed number (colours it up or down) and its text, e.g. from signedChange and deltaText.
   * 比昨日的变化量：带号的数（定涨跌色）与写好的字，可用 signedChange、deltaText 算。
   */
  change?: { value: number | null; text: string }
}

export type SentimentGaugeProps = {
  /**
   * The score from 0 to 100; null or missing writes a dash.
   * 评分 0 到 100；空写「—」。
   */
  score: number | null | undefined
  /**
   * Why the score is unavailable (shown on hover).
   * 评分取不到的原因（悬停）。
   */
  reason?: string
  /**
   * A caller-written line about how the score is made, such as its basis and whether it is calibrated.
   * 评分口径的说明，由调用方写（评分怎么算、有没有历史校准）。
   */
  basis?: ReactNode
  /**
   * Today's figures for the comparison; leave both sides out to draw no comparison.
   * 今日的数，用于今昨对比；两边都不给就不画对比。
   */
  today?: SentimentStats
  /**
   * Yesterday's figures for the comparison.
   * 昨日的数。
   */
  yesterday?: SentimentStats
  /**
   * Past days, oldest first (today excluded), drawn as thin ticks above the band; older ticks are fainter.
   * 往日的分数，从旧到新（不含今天），画成色带上方的细刻度，越早越淡。
   */
  history?: readonly SentimentPastDay[]
  /**
   * Accessible sentence of the past ticks, written by the caller; give it together with history.
   * 往日刻度的读屏句（调用方写，如「近 5 日 31、38、45、52、57」）；给了 history 要给。
   */
  historyLabel?: string
  /**
   * A row of small readouts under the band (counts such as big losers, big winners, pressure height).
   * 色带下面一排小读数（大面、大肉、压力高度这类）。
   */
  readouts?: readonly SentimentReadout[]
  /**
   * Draw its own background and border (default true); false when it sits inside a panel.
   * 画自己的底色与描边（默认画）；放进面板时传 false，不套卡。
   */
  framed?: boolean
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: SentimentLabels
  /** Extra class names. */
  className?: string
}

const ROWS = ['limitUp', 'limitDown', 'sealRate', 'broken'] as const

const writeStat = (key: (typeof ROWS)[number], value: number | null) =>
  value === null ? DASH : key === 'sealRate' ? `${unsignedZero(value.toFixed(1))}%` : writeCount(value)

export function SentimentGauge({
  score,
  reason,
  basis,
  today,
  yesterday,
  history,
  historyLabel,
  readouts,
  framed = true,
  labels = cnLabelsZh.sentiment,
  className,
}: SentimentGaugeProps) {
  const emphasis = useEmphasis()
  const past = (history ?? []).flatMap((day, index) =>
    typeof day.score === 'number' && Number.isFinite(day.score)
      ? [{ ...day, at: Math.min(100, Math.max(0, day.score)), age: (history?.length ?? 0) - 1 - index }]
      : [],
  )
  // 档位、标记都跟写出来的整数分走：19.6 写「20」就落在低迷，不再一边写 20 一边说冰点（#501）。越界按边算（-12 写 0、150 写 100）。
  const shown = sentimentLevel(score) === null ? null : Math.round(Math.min(100, Math.max(0, score as number)))
  const level = sentimentLevel(shown)
  const levelName = level === null ? DASH : labels.levels[level]
  const scoreText = shown === null ? DASH : String(shown)
  return (
    <section
      className={cn('k-sentiment', className)}
      data-slot="sentiment-gauge"
      data-level={level ?? undefined}
      data-emphasis={emphasis}
      data-framed={framed ? undefined : 'false'}
      aria-label={labels.region}
    >
      <div className="k-sentiment-head">
        <b
          className="k-sentiment-score"
          data-slot="sentiment-score"
          role="img"
          aria-label={labels.scoreAria(scoreText, levelName)}
          title={shown === null ? (reason ?? labels.unavailable) : undefined}
        >
          {scoreText}
        </b>
        <span className="k-sentiment-caption">{labels.scoreCaption}</span>
        <span className="k-sentiment-level" data-slot="sentiment-level">
          {levelName}
        </span>
      </div>
      {past.length > 0 && (
        <div className="k-sentiment-ticks" data-slot="sentiment-history" role="img" aria-label={historyLabel}>
          {past.map((day) => (
            <i
              key={day.label}
              className="k-sentiment-tick"
              data-age={Math.min(day.age, 4)}
              style={{ left: `${day.at}%` }}
              title={`${day.label} ${Math.round(day.at)}`}
            />
          ))}
        </div>
      )}
      <div className="k-sentiment-band" data-slot="sentiment-band" aria-hidden="true">
        {labels.levels.map((name, index) => (
          <span
            key={name}
            className="k-sentiment-seg"
            data-seg={index}
            data-current={index === level ? 'true' : undefined}
          />
        ))}
        {shown !== null && <i className="k-sentiment-marker" style={{ left: `${shown}%` }} />}
      </div>
      <div className="k-sentiment-names" aria-hidden="true">
        {labels.levels.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {readouts && readouts.length > 0 && (
        <dl className="k-sentiment-readouts" data-slot="sentiment-readouts">
          {readouts.map((item) => (
            <div key={item.id} className="k-sentiment-readout" data-key={item.id}>
              <dt>{item.label}</dt>
              <dd data-tone={item.tone}>
                {item.value}
                {item.unit && <small>{item.unit}</small>}
              </dd>
              {(item.previous !== undefined || item.change !== undefined) && (
                <dd className="k-sentiment-prev" data-slot="sentiment-readout-previous">
                  {item.previous !== undefined && (
                    <span>
                      {labels.yesterday} {item.previous}
                    </span>
                  )}
                  {item.change !== undefined && (
                    <b
                      data-tone={isWrittenZero(item.change.text) ? undefined : deltaTone(item.change.value)}
                      data-slot="sentiment-readout-change"
                    >
                      {item.change.text}
                    </b>
                  )}
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
      {basis !== undefined && (
        <p className="k-sentiment-basis" data-slot="sentiment-basis">
          {basis}
        </p>
      )}
      {(today !== undefined || yesterday !== undefined) && (
        <table className="k-sentiment-compare" data-slot="sentiment-compare">
          <thead>
            <tr>
              <td />
              <th scope="col">{labels.today}</th>
              <th scope="col">{labels.yesterday}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((key) => (
              <tr key={key} data-key={key}>
                <th scope="row">{labels.rows[key]}</th>
                {([today, yesterday] as const).map((stats, column) => {
                  const { value, reason: why } = readCnValue(stats?.[key])
                  return (
                    <td
                      key={column}
                      data-col={column === 0 ? 'today' : 'yesterday'}
                      data-unavailable={value === null ? 'true' : undefined}
                      title={value === null ? (why ?? labels.unavailable) : undefined}
                    >
                      {writeStat(key, value)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
