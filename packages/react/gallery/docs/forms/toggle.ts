// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1910,
  id: 'toggle',
  group: 'forms',
  cardHeight: 66,
  title: 'Toggle 开关按钮',
  summary:
    '单个按下即开的按钮（aria-pressed）：外形是 Button，开时换分段选中的底与字；按下跟 Button 一样下沉 2px、顶边高光消失。改自 SmoothUI（MIT）。',
  exports: ['Toggle'],
  propParts: [{ part: 'Toggle', note: '其余属性透传给 UI SDK Toggle。' }],
  states: ['关、开、禁用关、禁用开。', 'md（默认）30 高，sm 是 26 高，icon 是 28 见方；旧名 size="default" 等于 md。'],
  donts: ['互斥的几项用 ToggleGroup。', '设置页里的开关用 Switch。'],
  composition: 'Toggle',
  keys: [
    ['Tab', '聚焦'],
    ['Space / Enter', '翻转'],
  ],
  guidance: {
    aliases: ['Toggle button (Radix)', 'Pressed button', 'Toggle (Salt)', '开关按钮'],
    use: ['图表工具条里「显示均线」「跟随最新」这类单个开关。', '带图标的单个开关（icon 尺寸）。'],
    avoid: ['互斥的几项用 ToggleGroup。', '设置页里的开关用 Switch。', '一次性动作用 Button。'],
    a11y: [
      '原生 button，状态在 aria-pressed，读屏读「已按下 / 未按下」。',
      '纯图标必须传 aria-label，名字不随状态变。',
    ],
  },
} satisfies DocPage
