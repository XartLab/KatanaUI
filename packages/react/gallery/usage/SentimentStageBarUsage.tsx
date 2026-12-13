// SPDX-License-Identifier: MIT
import {
  SentimentStageBar,
  stageStreak,
  stageTransitions,
  type SentimentStage,
  type SentimentStageBarLabels,
} from '../../src/blocks'

// 演示数据：六个阶段与 60 个交易日的阶段序列是编出来的（闭式公式），不是行情；阶段怎么判由调用方定。
export const CYCLE_STAGES: readonly SentimentStage[] = [
  { id: 'ice', name: '冰点', tone: 'neutral' },
  { id: 'ignite', name: '启动', tone: 'ok' },
  { id: 'rally', name: '主升', tone: 'ok' },
  { id: 'climax', name: '高潮', tone: 'danger' },
  { id: 'ebb', name: '退潮', tone: 'warn' },
  { id: 'repair', name: '修复', tone: 'neutral' },
]

const ORDER = CYCLE_STAGES.map((stage) => stage.id)
/** 60 天：每段 3 到 7 天，大多顺着周期走，偶尔从主升直接退潮。 */
export const CYCLE_DAYS: readonly string[] = (() => {
  const out: string[] = []
  let at = 0
  for (let run = 0; out.length < 60; run++) {
    const len = 3 + ((run * 5) % 5)
    for (let d = 0; d < len && out.length < 60; d++) out.push(ORDER[at]!)
    at = run % 4 === 2 && at === 2 ? 4 : (at + 1) % ORDER.length
  }
  return out
})()

export const STAGE_BAR_LABELS: SentimentStageBarLabels = {
  title: '情绪周期阶段（演示数据）',
  day: (n) => `第 ${n} 天`,
  next: (stage, percent) => `历史上之后进入${stage} ${percent}%`,
  empty: '没有阶段数据',
}

export function SentimentStageBarUsage() {
  const streak = stageStreak(CYCLE_DAYS)
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <SentimentStageBar
        stages={CYCLE_STAGES}
        current={streak?.stage ?? null}
        days={streak?.days}
        transitions={streak ? stageTransitions(CYCLE_DAYS, streak.stage) : undefined}
        labels={STAGE_BAR_LABELS}
      />
    </div>
  )
}
