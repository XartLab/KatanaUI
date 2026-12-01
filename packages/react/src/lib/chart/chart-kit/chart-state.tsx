// SPDX-License-Identifier: MIT
// 图的三种状态（图表契约「三种状态」，XartLab/KatanaUI#281 模块 A）：加载、空、出错。盖在绘图区上（absolute inset 0），不改图的外框尺寸。
// - 加载：轴与网格照画、数据区不画假数据（这是调用方的事：loading 时不传序列）；超过 200ms 才显示加载标记（lib/delayed-flag），数据 200ms 内到了就从不出现，不闪。
//   出现以后至少留 PENDING_MIN_MS（kubai 017，同 Button 的转圈），免得一闪而过。标记是一个小胶囊，不挡数据、不接指针。
// - 空：一行标题加一行说明，文字由调用方给。
// - 出错：标题、说明、重试钮（给了 onRetry 才有），可带原始错误（detail，最多两行，悬停出全文，可选中复制）。
// lib 层不能引 blocks 的 EmptyState，样式自己写在 theme/chart-state.css；文字（title、description、retryLabel）全由调用方传，包里不带语言。
// 变矮（tier，use-chart-tier）：compact 档不写说明与原始错误；minimal 档（< 50px）只留一行标题，出错时标题旁留一个重试钮。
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

/** 出错时调用方给的字与重试（各图的 error prop 都是这个形状，同 KpiChart）。 */
export type ChartError = {
  title: string
  description?: string
  /** 原始错误（HTTP 状态、异常信息）。 */
  detail?: string
  retryLabel?: string
  onRetry?: () => void
}

/**
 * 各图接三种状态时加的 props（只加不改：老调用不给就和以前一样）。空的标题沿用各图原有的空文字（emptyText、labels.empty），这里只加说明那一行。
 */
export type ChartStatusProps = {
  /**
   * Loading: axes and grid stay, no data is drawn; the marker shows only after 200ms so fast data never flashes it. The root gets aria-busy at once.
   * 加载：轴与网格照画、不画数据；超过 200ms 才出加载标记，根上立刻有 aria-busy。
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error: title, description, raw error and retry; wins over loading and empty. 出错：盖住加载与空。 */
  error?: ChartError
  /** Second line of the empty state. 空状态的说明那一行。 */
  emptyDescription?: string
}

/** 谁在盖着绘图区：出错 > 加载 > 没数据 > 无。 */
export function chartStateOf(status: { error?: ChartError; loading?: boolean; empty: boolean }): ChartStateKind | null {
  if (status.error) return 'error'
  if (status.loading) return 'loading'
  return status.empty ? 'empty' : null
}

/** 把一张图的状态与文字换成 ChartState 的 props（tier 由调用方补）。 */
export function chartStateProps(
  state: ChartStateKind | null,
  texts: { error?: ChartError; loadingText?: string; emptyText: string; emptyDescription?: string },
): ChartStateProps {
  if (state === 'error' && texts.error) return { state, ...texts.error }
  if (state === 'loading') return { state, title: texts.loadingText ?? '' }
  return { state, title: texts.emptyText, description: texts.emptyDescription }
}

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
  className,
}: ChartStateProps) {
  const loading = useDelayedFlag(state === 'loading', CHART_LOADING_DELAY_MS, CHART_LOADING_MIN_MS)
  // 数据已经到了（state 没了）而标记还在留够时间：照样画，不让它在半路消失。
  const kind: ChartStateKind | null = state === 'empty' || state === 'error' ? state : loading ? 'loading' : null
  if (kind === null) return null

  const retry = kind === 'error' && onRetry !== undefined && retryLabel !== undefined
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
              <button type="button" className="k-cstate-retry" data-slot="chart-state-retry" onClick={onRetry}>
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
            <button type="button" className="k-cstate-retry" data-slot="chart-state-retry" onClick={onRetry}>
              <RotateCwIcon size={12} aria-hidden="true" />
              <span>{retryLabel}</span>
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
