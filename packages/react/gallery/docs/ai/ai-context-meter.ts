// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2290,
  id: 'ai-context-meter',
  group: 'ai',
  cardHeight: 220,
  title: 'AiContextMeter 上下文用量',
  summary:
    '上下文窗口用掉了多少：一个小环加「已用/总量」；越过 80% 变琥珀、越过 95% 变红，几何不变只换色相。悬停、聚焦或点按弹出分项（什么在占窗口）。改自 SmoothUI。',
  exports: ['AiContextMeter'],
  propParts: [{ part: 'AiContextMeter', note: 'label 必传（读屏名，如「上下文已用 62%」）；有 breakdown 才可展开。' }],
  states: ['常态：环与读数。', '越过 warningAt：环变琥珀；越过 dangerAt：变红。', '有分项：悬停、聚焦或点按弹出。'],
  donts: ['越线不要放大环：放大读成「进展不错」。', '没有分项数据就别给 breakdown，按钮会保持禁用。'],
  composition: 'AiContextMeter\n  button（环 + 读数）\n  div（分项，弹出时）',
  keys: [
    ['Tab', '聚焦，键盘聚焦时弹出分项'],
    ['Enter / Space', '切换分项'],
  ],
} satisfies DocPage
