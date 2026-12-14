// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1950,
  id: 'morph-toggle',
  group: 'forms',
  cardHeight: 150,
  title: 'MorphToggle 变形开关',
  summary:
    '带仪式感的单个开关：圆钮滑动时形状跟着变（方块变圆），或钮里两个图标转着换。底座是 UI SDK Switch，尺寸与颜色同 Switch。改自 SmoothUI（MIT）。',
  exports: ['MorphToggle'],
  propParts: [{ part: 'MorphToggle', note: '其余属性透传给 UI SDK Switch。' }],
  states: [
    'plain、morph、icon 三种变体 × 关、开。',
    'md（默认，与 Switch 同大）；lg 尺寸给带图标的圆钮；旧名 size="default" 等于 md。',
    '禁用降到 45%。',
  ],
  donts: ['设置页里成排的开关用 Switch，别都换成它。', 'icon 变体的两个图标要一眼分得清开与关。'],
  composition: 'MorphToggle\n  span（轨道）\n    motion.span（圆钮）\n      图标（icon 变体）',
  keys: [
    ['Tab', '聚焦'],
    ['Space / Enter', '翻转'],
  ],
} satisfies DocPage
