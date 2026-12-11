// SPDX-License-Identifier: MIT
// 图表的语义契约（实验，#396）：件知道自己画的数是什么意思，解释与本地学习才有对象。
// 只描述「量」本身，不带语言：单位、口径文字由调用方在 labels 里写。

/** 量的种类：水平（净值、价格）、变化（涨跌、盈亏）、比率（占比、胜率）、计数（家数、笔数）。 */
export type MeasureKind = 'level' | 'change' | 'ratio' | 'count'

/** 越高越好、越低越好，还是没有好坏（价格本身）。 */
export type Better = 'higher' | 'lower' | 'neutral'

export type ChartSemantics = {
  /** 图的类别键：同一类图共用一份本地学习（'equity-curve'、'limit-ladder' 这类）。 */
  kind: string
  measure: MeasureKind
  better?: Better
  /** 基准线（零轴、成本价、昨收）：越过它算一个事实。 */
  baseline?: number
  /** 正常区间：落在外面算一个事实。 */
  normal?: { from: number; to: number }
}

/** 一个数在这份语义下是好、坏还是中性。 */
export function sentimentOf(semantics: ChartSemantics, delta: number): Sentiment {
  if (!Number.isFinite(delta) || delta === 0) return 'neutral'
  const better = semantics.better ?? 'neutral'
  if (better === 'neutral') return 'neutral'
  return delta > 0 === (better === 'higher') ? 'good' : 'bad'
}

export type Sentiment = 'good' | 'bad' | 'neutral'
