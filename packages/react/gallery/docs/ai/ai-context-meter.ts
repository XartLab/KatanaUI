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
  guidance: {
    aliases: ['Token usage', 'Context window', 'Usage ring', 'Token counter'],
    use: ['放在输入框旁，随时看上下文用了多少。', '用量接近上限时提醒要压缩或换话题。'],
    avoid: ['任务进度用 progress。', '一次性的耗时用 ai-status 的 elapsed。'],
    a11y: ['按钮读屏名取 label，必传，写成「已用 62%，79k / 128k」。', '颜色之外读数本身也变化，不只靠色相。'],
  },
} satisfies DocPage
