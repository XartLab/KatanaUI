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
} satisfies DocPage
