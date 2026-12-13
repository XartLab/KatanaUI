// SPDX-License-Identifier: MIT
import { cn } from '../lib/cn.ts'
import { formatCnAmount } from './format.ts'
import { cnLabelsZh, type TurnoverForecastLabels } from './labels.ts'
import { turnoverForecast, type TurnoverForecastInput } from './turnover-forecast-model.ts'
import { DASH } from './value.ts'

// 预测成交读数（#434）：两市成交额今天对昨天同一时刻，外推全天。功能取自复盘吧看盘工作台首屏（只看功能），口径与样子是我们的（见 turnover-forecast-model.ts）。
// 一块读数：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面一行「较昨日同时刻 +12.3% · +1,234.56亿」（比昨天多涨色、少跌色）；
// 右边「预测全天」与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天的位置）；最下一行小字写用了哪种外推与截至时刻。取不到写「—」。
// 行情面高频刷新：不加动效。

export type TurnoverForecastProps = TurnoverForecastInput & {
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TurnoverForecastLabels
  /** Extra class names. */
  className?: string
}

const pct = (value: number) => `${value > 0 ? '+' : ''}${(value * 100).toFixed(1)}%`
const valid = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

export function TurnoverForecast({ labels = cnLabelsZh.turnoverForecast, className, ...input }: TurnoverForecastProps) {
  const result = turnoverForecast(input)
  const { today, yesterdayTotal, time } = input
  const change = result.ratio === null ? null : result.ratio - 1
  const tone = change === null || change === 0 ? undefined : change > 0 ? 'up' : 'down'
  const scale = Math.max(result.forecast ?? 0, valid(yesterdayTotal) ? yesterdayTotal : 0)
  const fill = scale > 0 && valid(today) ? Math.min(1, today / scale) : 0
  const mark = scale > 0 && valid(yesterdayTotal) ? yesterdayTotal / scale : null
  const done = result.forecast !== null && result.forecast > 0 && valid(today) ? today / result.forecast : null
  return (
    <section
      className={cn('k-cnturn', className)}
      data-slot="turnover-forecast"
      data-method={result.method ?? undefined}
      aria-label={labels.region}
    >
      <div className="k-cnturn-main">
        <span className="k-cnturn-cap">{labels.today}</span>
        <b className="k-cnturn-today" data-slot="turnover-today">
          {formatCnAmount(valid(today) ? today : null)}
        </b>
        <span className="k-cnturn-vs" data-slot="turnover-versus" data-tone={tone}>
          <span className="k-cnturn-cap">{labels.versus}</span>
          <span>{change === null ? DASH : pct(change)}</span>
          {result.diff !== null && <span>{formatCnAmount(result.diff, { signed: true })}</span>}
        </span>
      </div>
      <div className="k-cnturn-side">
        <span className="k-cnturn-cap">{labels.forecast}</span>
        <b
          className="k-cnturn-forecast"
          data-slot="turnover-forecast-value"
          title={result.forecast === null ? labels.unavailable : undefined}
        >
          {formatCnAmount(result.forecast)}
        </b>
        <span className="k-cnturn-cap">
          {labels.yesterdayTotal} {formatCnAmount(valid(yesterdayTotal) ? yesterdayTotal : null)}
        </span>
        <span
          className="k-cnturn-track"
          role="img"
          aria-label={labels.progress(done === null ? DASH : `${Math.round(done * 100)}%`)}
        >
          <span className="k-cnturn-fill" style={{ inlineSize: `${(fill * 100).toFixed(2)}%` }} />
          {mark !== null && <i className="k-cnturn-mark" style={{ insetInlineStart: `${(mark * 100).toFixed(2)}%` }} />}
        </span>
      </div>
      <p className="k-cnturn-foot" data-slot="turnover-method">
        {result.method === null ? labels.unavailable : labels.method[result.method]}
        {time ? ` · ${labels.asOf(time)}` : ''}
      </p>
    </section>
  )
}
