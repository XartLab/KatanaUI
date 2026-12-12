// SPDX-License-Identifier: MIT
// 图的三种状态（图表契约「三种状态」，XartLab/KatanaUI#281 模块 A）：加载、空、出错。盖在绘图区上（absolute inset 0），不改图的外框尺寸。
// - 加载：轴与网格照画、数据区不画假数据（这是调用方的事：loading 时不传序列）；超过 200ms 才显示加载标记（lib/delayed-flag），数据 200ms 内到了就从不出现，不闪。
//   出现以后至少留 PENDING_MIN_MS（kubai 017，同 Button 的转圈），免得一闪而过。标记是一个小胶囊，不挡数据、不接指针。
// - 空：一行标题加一行说明，文字由调用方给。
// - 出错：标题、说明、重试钮（给了 onRetry 才有），可带原始错误（detail，最多两行，悬停出全文，可选中复制）。
// lib 层不能引 blocks 的 EmptyState，样式自己写在 theme/chart-state.css；文字（title、description、retryLabel）全由调用方传，包里不带语言。
// 变矮（tier，use-chart-tier）：compact 档不写说明与原始错误；minimal 档（< 50px）只留一行标题，出错时标题旁留一个重试钮。
// 小图（size="mini"，#294）：迷你折线、KPI 瓦片里 24–80px 高的走势，盖层按它的尺寸做——不画胶囊与内容框：加载只是一个 8px 的转圈（字只给读屏），
// 空是一行弱色小字，出错是一个图标加一行小字，重试钮只有图标（读屏名是 retryLabel），说明与原始错误收进悬停提示（title）。
// 读屏：空与加载是 role=status，出错是 role=alert。加载标记 200ms 后才出现，所以调用方在 loading 时就要给图的根设 aria-busy。
import { CircleAlertIcon, RotateCwIcon } from 'lucide-react'
import { cn } from '../../cn.ts'
import { PENDING_MIN_MS, useDelayedFlag } from '../../delayed-flag.ts'
import type { ChartTier } from './use-chart-tier.ts'

/** 加载超过这么久（毫秒）才显示加载标记。图表契约（#281）定的 200ms。 */
export const CHART_LOADING_DELAY_MS = 200
/** 加载标记出现以后至少留这么久（毫秒），取 delayed-flag 的通用值（kubai 017：出现了的至少留 500ms）。 */
export const CHART_LOADING_MIN_MS = PENDING_MIN_MS

export type ChartStateKind = 'loading' | 'empty' | 'error'

export type ChartStateProps = {
  /** 现在是哪种状态；不给（或 null）就什么也不画（数据正常时照样挂着它，不用条件渲染，加载标记的延迟才算得对）。 */
  state?: ChartStateKind | null
  /** 加载：标记旁的字（如「加载中」）；空 / 出错：那一行标题。 */
  title: string
  /** 空 / 出错的说明那一行。 */
  description?: string
  /** 出错时的原始错误文字（如 HTTP 状态、异常信息）。 */
  detail?: string
  /** 重试钮的字（也是它的读屏名）。要 onRetry 与它两个都给才画钮。 */
  retryLabel?: string
  onRetry?: () => void
  /** 图现在的高度档（use-chart-tier）；矮了少写几样。默认 full。 */
  tier?: ChartTier
  /** 盖层的尺寸：normal（默认）是图的盖层；mini 给 24–80px 高的小图（迷你折线、瓦片），只占一行、不画框（见文件头）。 */
  size?: 'normal' | 'mini'
  className?: string
}

export function ChartState({
  state,
  title,
  description,
  detail,
  retryLabel,
  onRetry,
  tier = 'full',
  size = 'normal',
  className,
}: ChartStateProps) {
  const loading = useDelayedFlag(state === 'loading', CHART_LOADING_DELAY_MS, CHART_LOADING_MIN_MS)
  // 数据已经到了（state 没了）而标记还在留够时间：照样画，不让它在半路消失。
  const kind: ChartStateKind | null = state === 'empty' || state === 'error' ? state : loading ? 'loading' : null
  if (kind === null) return null

  const retry = kind === 'error' && onRetry !== undefined && retryLabel !== undefined
  if (size === 'mini') {
    const more = [description, detail].filter(Boolean).join('\n')
    return (
      <div
        className={cn('k-cstate', className)}
        role={kind === 'error' ? 'alert' : 'status'}
        data-slot="chart-state"
        data-state={kind}
        data-size="mini"
        title={more === '' ? undefined : `${title}\n${more}`}
      >
        {kind === 'loading' ? (
          <span className="k-cstate-mini" data-slot="chart-state-marker">
            <i className="k-cstate-spin" aria-hidden="true" />
            <span className="sr-only">{title}</span>
          </span>
        ) : (
          <span className="k-cstate-mini">
            {kind === 'error' ? <CircleAlertIcon className="k-cstate-icon" size={12} aria-hidden="true" /> : null}
            <span className="k-cstate-title">{title}</span>
            {more === '' ? null : <span className="sr-only">{more}</span>}
            {retry ? (
              <button
                type="button"
                className="k-cstate-retry k-press"
                data-slot="chart-state-retry"
                aria-label={retryLabel}
                title={retryLabel}
                onClick={onRetry}
              >
                <RotateCwIcon size={12} aria-hidden="true" />
              </button>
            ) : null}
          </span>
        )}
      </div>
    )
  }
  return (
    <div
      className={cn('k-cstate', className)}
      role={kind === 'error' ? 'alert' : 'status'}
      data-slot="chart-state"
      data-state={kind}
      data-tier={tier}
    >
      {kind === 'loading' ? (
        <span className="k-cstate-marker" data-slot="chart-state-marker">
          <i className="k-cstate-spin" aria-hidden="true" />
          <span className="k-cstate-title">{title}</span>
        </span>
      ) : (
        <div className="k-cstate-box">
          <div className="k-cstate-head">
            {kind === 'error' ? <CircleAlertIcon className="k-cstate-icon" size={14} aria-hidden="true" /> : null}
            <span className="k-cstate-title" title={title}>
              {title}
            </span>
            {retry && tier === 'minimal' ? (
              <button type="button" className="k-cstate-retry k-press" data-slot="chart-state-retry" onClick={onRetry}>
                <RotateCwIcon size={12} aria-hidden="true" />
                <span>{retryLabel}</span>
              </button>
            ) : null}
          </div>
          {description === undefined || tier === 'minimal' ? null : <p className="k-cstate-desc">{description}</p>}
          {detail === undefined || tier !== 'full' ? null : (
            <code className="k-cstate-detail" title={detail}>
              {detail}
            </code>
          )}
          {retry && tier !== 'minimal' ? (
            <button type="button" className="k-cstate-retry k-press" data-slot="chart-state-retry" onClick={onRetry}>
              <RotateCwIcon size={12} aria-hidden="true" />
              <span>{retryLabel}</span>
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
