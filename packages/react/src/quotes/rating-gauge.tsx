// SPDX-License-Identifier: MIT
// 评级仪表：半圆分五段（强烈卖出、卖出、中性、买入、强烈买入），一根指针按分数转到那一段，圆心下面写档位词。
// 功能参照 TradingView 小组件 Technical Analysis（tradingview.com/widget-docs/widgets/symbol-details/technical-analysis，2026-11-14 读：
// 「便于查看的评级」，一个仪表盘，另有一个显示信号个数的统计视图；页面没写交互）。我们做的：五段颜色走涨跌 token，指针用 gentle 弹簧
//（CSS 的 --ease-gentle）转过去；档位词与三类个数由调用方传（children），所以评级从哪来（均线、振荡指标、分析师）是调用方的事。不嵌、不抄其代码与样式。
import type { CSSProperties, ReactNode } from 'react'
import { ratingAngle, ratingZone, zoneArc, GAUGE_CX, GAUGE_CY, RATING_ZONES } from './rating-gauge-model.ts'

export type RatingGaugeProps = {
  /**
   * From -1 (strong sell) to +1 (strong buy), split into five equal zones; out of range is clamped and a non-finite number counts as 0.
   * −1（强烈卖出）到 +1（强烈买入）。
   */
  score: number | null
  /**
   * Names of the five zones from sell to buy; the level word is taken from here too.
   * 五段的名字，从卖到买；也是档位词的来源。
   */
  zones: readonly [string, string, string, string, string]
  /**
   * Accessible name, required, for example "Technical rating".
   * 读屏名（如「技术面评级」）。
   */
  label: string
  /**
   * Extra content under the level word (the counts of sell, neutral and buy).
   * 圆心下面再写点什么（卖出 / 中性 / 买入各几个）。
   */
  children?: ReactNode
  /**
   * Text where the level word goes when there is no score (null) or while loading; default a dash. No zone is lit and the needle is not drawn.
   * 没有分数（null）或加载中时档位词的位置写什么，默认「—」；这时五段都淡显、不画指针（不把没有数画成「中性」）。
   */
  emptyText?: string
  /**
   * Loading: drawn like no score, and aria-busy is set.
   * 加载中：画法同没有分数，并设 aria-busy。
   */
  loading?: boolean
  /** Extra class name on the root. */
  className?: string
}

export function RatingGauge({
  score,
  zones,
  label,
  children,
  emptyText = '—',
  loading = false,
  className,
}: RatingGaugeProps) {
  // 没有分数（#294）：null 或加载中不亮哪一段、不画指针，档位词写 emptyText。NaN 照旧当 0（中性，老行为，见 registry），要「没有」请传 null。
  const missing = loading || score === null
  const active = missing ? -1 : ratingZone(score)
  const word = missing ? emptyText : zones[active]
  return (
    <figure
      className={`k-rating${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={`${label}: ${word}`}
      aria-busy={loading || undefined}
      data-zone={missing ? undefined : active}
      data-missing={missing ? '' : undefined}
    >
      <svg viewBox="0 0 200 112" aria-hidden="true">
        {Array.from({ length: RATING_ZONES }, (_, i) => (
          <path key={i} className={`k-rating-zone is-z${i}${i === active ? ' is-active' : ''}`} d={zoneArc(i)} />
        ))}
        {missing ? null : (
          <g
            className="k-rating-needle"
            style={{ transform: `rotate(${ratingAngle(score)}deg)` } as CSSProperties}
            data-angle={ratingAngle(score)}
          >
            <path d={`M ${GAUGE_CX} ${GAUGE_CY - 70} L ${GAUGE_CX + 4} ${GAUGE_CY} L ${GAUGE_CX - 4} ${GAUGE_CY} Z`} />
          </g>
        )}
        {missing ? null : <circle className="k-rating-hub" cx={GAUGE_CX} cy={GAUGE_CY} r={6} />}
      </svg>
      <figcaption className="k-rating-word">{word}</figcaption>
      {children && <div className="k-rating-extra">{children}</div>}
    </figure>
  )
}
