// SPDX-License-Identifier: MIT
// 图的三种状态在各图里的接法（#288，图表契约接入 1）：各图对外的 props 一样（loading / loadingText / emptyText / emptyDescription / error），
// 谁盖着绘图区也一样（出错 > 加载 > 没数据），这里写一份，件只调 chartStatus。盖层本身是 chart-state.tsx 的 ChartState（模块 A，不在这里改）。
// 没给 emptyText 的老调用：没数据时照旧什么都不画（返回 null 的那些图不变样），给了才盖空态。
import type { ChartStateKind, ChartStateProps } from './chart-state.tsx'

/** 出错时盖在绘图区上的内容：标题、说明、原始错误、重试钮（retryLabel 与 onRetry 都给才有）。 */
export type ChartErrorInfo = {
  title: string
  description?: string
  detail?: string
  retryLabel?: string
  onRetry?: () => void
}

/** 各图共用的状态 props（图表契约「三种状态」）。文字全由调用方给。 */
export type ChartStatusProps = {
  /**
   * Loading: axes and grid stay, no data is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it.
   * 加载：轴与网格照画、不画数据；超过 200ms 才出标记。图的根同时设 aria-busy。
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Title of the empty state; without it an empty chart draws nothing, as before. 空态的标题；不给就照旧什么都不画。 */
  emptyText?: string
  /** Second line of the empty state. 空态的说明。 */
  emptyDescription?: string
  /** Error: wins over loading and empty. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
}

export type ChartStatus = {
  /** 谁盖着绘图区；null 是正常画数据。 */
  state: ChartStateKind | null
  /** 传给 ChartState 的其余 props（不含 state 与 tier）。 */
  overlay: Omit<ChartStateProps, 'state' | 'tier' | 'className'>
  /** 有没有该画的盖层（state 非 null）；老调用没给 emptyText、又没数据时这个是 false 而 state 是 'empty'，件自己决定返回 null。 */
  covered: boolean
  /** 要不要画数据：state 为 null。 */
  ready: boolean
  /** 没数据又没给空态文字：照旧什么都不画（老行为）。 */
  bare: boolean
}

/** 出错 > 加载 > 没数据。hasData 由件按自己的数据定（有一个有限数就算有）。 */
export function chartStatus(props: ChartStatusProps, hasData: boolean): ChartStatus {
  const { loading = false, loadingText = '', emptyText, emptyDescription, error } = props
  const state: ChartStateKind | null = error ? 'error' : loading ? 'loading' : hasData ? null : 'empty'
  const overlay =
    state === 'error'
      ? { ...error!, title: error!.title }
      : state === 'loading'
        ? { title: loadingText }
        : { title: emptyText ?? '', description: emptyDescription }
  const bare = state === 'empty' && emptyText === undefined
  return { state, overlay, covered: state !== null && !bare, ready: state === null, bare }
}
