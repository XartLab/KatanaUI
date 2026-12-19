// SPDX-License-Identifier: MIT
/**
 * Order-flow gauges in one row: signed pressure bars, depth columns and a divergence LED matrix.
 * 体检 §2：从 src/quant 挪到 blocks（G6）；件只画算好的数，不放算法。
 */
// 组件卡 FlowGauges（design/katana-console/project/components/FlowGauges，#1929）：订单流四个仪表排成一行。
// 口径照卡里引的 ATAS 8.0.12 Widgets 帮助页（Market Pressure、Price Change、DOM Pressure、Delta Divergence；只看它们读什么、给什么范围，2026-11-14 读卡内的引用，页面本身待核对）。
// 这个包只收算好的数与区间，怎么算（窗口、逐笔方向、档位）不在这里：算法在应用的 Worker 里，包里不放。
// 压力不是盈亏：零轴居中的条用 series-1（正）/ series-2（负），不用涨跌色；方向同时靠左右位置与带符号的数字，不只靠颜色。
// 窗口不足就是 N/A，不填零（value 传 null、或矩阵那一行给 null）；无逐笔方向的估算值标「估算」，且灰显。不做声音、不做闪烁：这是读数，不是告警。
// 图表契约接入（#291）：加载与出错盖在整行仪表上（每格只留标题，不画数，不画假数）；没有仪表时给了 emptyText 盖空态。
// 缺数据早就有：value 为 null 或矩阵行为 null 写 N/A，不填零。四个仪表是当下的读数，没有时间轴：不接十字线联动、标注轨道；
// 每格写了标题、不另画图例、不出提示框（数就写在格里）；一行固定高（84px），变矮三档不适用；量程 −100…+100 是零轴居中的条，不设阈值线。
import type { ReactNode } from 'react'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../../lib/chart/chart-kit/chart-status.ts'
import { spanVar } from '../../lib/fill.ts'
import { depthHeights, signedSpan } from './flow-gauges-model.ts'
import { ariaNumber } from '../../lib/aria-number.ts'

/** 零轴居中的两个量：Market Pressure 与 Price Change，−100…+100。 */
export type FlowSignedGauge = {
  kind: 'pressure' | 'priceChange'
  id: string
  /** 点阵小标题（含周期，如 MARKET PRESSURE · 1m）。 */
  title: string
  /** −100 到 +100；窗口不足传 null（显示 N/A，条不画）。 */
  value: number | null
  /** 已格式化的数（如 +62、−18）。 */
  valueText: string
  /** 一行说明（口径、窗口）。 */
  note?: ReactNode
  /** 无逐笔方向、数是估出来的：灰显并标估算。 */
  estimated?: boolean
}

/** 前 N 档挂单：从最优价往外，每档的量。 */
export type FlowDomGauge = {
  kind: 'dom'
  id: string
  title: string
  /** 买盘各档的量；两边都空就是 N/A。 */
  bids: readonly number[]
  asks: readonly number[]
  /** 读屏用的整句（如「买盘 71%，卖盘 29%」）：柱子本身对读屏是空的。 */
  summary: string
  note?: ReactNode
}

export type FlowCellState = 'off' | 'on' | 'ok' | 'warn'

/** 多周期 Delta 与价格背离：每行一个周期，一行若干格 LED；cells 为 null 是 N/A（数据不足）。 */
export type FlowDivergenceGauge = {
  kind: 'divergence'
  id: string
  title: string
  rows: readonly {
    /** 周期（5s、1m……）。 */
    window: string
    cells: readonly FlowCellState[] | null
    /** 读屏与悬停用的整句（这一行各格是什么意思，由调用方写）。 */
    summary: string
  }[]
  note?: ReactNode
}

export type FlowGaugeData = FlowSignedGauge | FlowDomGauge | FlowDivergenceGauge

/** Texts of FlowGauges. */
export type FlowGaugesLabels = {
  /** 没有数的位置写什么，默认 N/A。 */
  na?: string
  /** 估算标记的字，默认 est.。 */
  estimate?: string
}

export type FlowGaugesProps = ChartStatusProps & {
  gauges: readonly FlowGaugeData[]
  /** 整行的读屏名。 */
  label: string
  labels?: FlowGaugesLabels
  /** @deprecated Use `labels.na`; kept for one version. */
  naText?: string
  /** @deprecated Use `labels.estimate`; kept for one version. */
  estimateText?: string
  className?: string
}

function Signed({ gauge, naText, estimateText }: { gauge: FlowSignedGauge; naText: string; estimateText: string }) {
  const span = signedSpan(gauge.value)
  const negative = gauge.value !== null && gauge.value < 0
  return (
    <>
      <span className={`k-flow-value${span ? '' : ' is-na'}`}>
        {span ? gauge.valueText : naText}
        {span && gauge.estimated ? <small className="k-flow-est">{estimateText}</small> : null}
      </span>
      <span
        className="k-flow-zero"
        role={span ? 'meter' : 'img'}
        aria-label={span ? gauge.title : `${gauge.title} ${naText}`}
        aria-valuemin={ariaNumber(span ? -100 : undefined)}
        aria-valuemax={ariaNumber(span ? 100 : undefined)}
        aria-valuenow={ariaNumber(span ? (gauge.value as number) : undefined)}
        aria-valuetext={span ? gauge.valueText : undefined}
      >
        {span && (
          <i
            className={negative ? 'is-neg' : 'is-pos'}
            style={spanVar(span.left / 100, span.width / 100)}
            aria-hidden="true"
          />
        )}
      </span>
    </>
  )
}

function Dom({ gauge, naText }: { gauge: FlowDomGauge; naText: string }) {
  const heights = depthHeights(gauge.bids, gauge.asks)
  if (!heights) return <span className="k-flow-value is-na">{naText}</span>
  return (
    <span className="k-flow-depth" role="img" aria-label={gauge.summary}>
      {heights.bids.map((h, i) => (
        <i key={`b${i}`} className="is-bid" style={{ height: `${h}%` }} />
      ))}
      {heights.asks.map((h, i) => (
        <i key={`a${i}`} className="is-ask" style={{ height: `${h}%` }} />
      ))}
    </span>
  )
}

function Divergence({ gauge, naText }: { gauge: FlowDivergenceGauge; naText: string }) {
  return (
    <span className="k-flow-matrix">
      {gauge.rows.map((row) => (
        <span className="k-flow-matrix-row" key={row.window} role="img" aria-label={`${row.window}: ${row.summary}`}>
          <span className="k-flow-window">{row.window}</span>
          {row.cells === null ? (
            <span className="k-flow-na">{naText}</span>
          ) : (
            row.cells.map((cell, i) => <i key={i} className={`k-flow-led is-${cell}`} />)
          )}
        </span>
      ))}
    </span>
  )
}

export function FlowGauges({
  gauges,
  label,
  labels,
  naText = labels?.na ?? 'N/A',
  estimateText = labels?.estimate ?? 'est.',
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  className,
}: FlowGaugesProps) {
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, gauges.length > 0)
  const ready = status.ready || status.bare
  return (
    <div
      className={`k-flow${className ? ` ${className}` : ''}`}
      role="group"
      aria-label={label}
      data-state={status.covered ? (status.state ?? undefined) : undefined}
      aria-busy={loading || undefined}
    >
      {gauges.length === 0 && status.covered && <section className="k-flow-cell-box" aria-hidden="true" />}
      {gauges.map((gauge) => (
        <section
          className="k-flow-cell-box"
          key={gauge.id}
          data-kind={gauge.kind}
          data-estimated={
            gauge.kind === 'pressure' || gauge.kind === 'priceChange' ? gauge.estimated || undefined : undefined
          }
          aria-label={gauge.title}
        >
          <span className="k-flow-title">{gauge.title}</span>
          {!ready ? null : gauge.kind === 'dom' ? (
            <Dom gauge={gauge} naText={naText} />
          ) : gauge.kind === 'divergence' ? (
            <Divergence gauge={gauge} naText={naText} />
          ) : (
            <Signed gauge={gauge} naText={naText} estimateText={estimateText} />
          )}
          {ready && gauge.note ? <span className="k-flow-note">{gauge.note}</span> : null}
        </section>
      ))}
      <ChartState state={status.covered ? status.state : null} tier="compact" {...status.overlay} />
    </div>
  )
}
