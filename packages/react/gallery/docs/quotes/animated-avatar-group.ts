// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2780,
  id: 'animated-avatar-group',
  group: 'quotes',
  cardHeight: 150,
  title: 'AnimatedAvatarGroup 品种徽标堆',
  summary:
    '重叠的 SymbolMark 堆：ETF 前几大持仓、板块成分、相关品种一行放得下；悬停时拉开、略放大，超出的折成「+n」。外圈用底色描边把相邻两枚隔开。只有有鼠标的设备才展开。与 Avatar / AvatarGroup 的分工：那是人的头像，这是品种徽标。',
  exports: ['AnimatedAvatarGroup'],
  propParts: [{ part: 'AnimatedAvatarGroup', note: '每枚的 name 是读屏名与悬停提示；label 是整组的读屏名。' }],
  states: [
    '收拢：按 overlap 比例重叠，层级前高后低。',
    '悬停（有鼠标）：拉开 4px 间隔、放大 1.05，依次错开 30ms。',
    '超出 maxVisible：末尾一个「+n」圆。',
  ],
  donts: ['不要用它放要点击的品种：徽标是装饰性的堆，要点的用 Watchlist。', '不要超过 6 枚可见：再多就读不出谁是谁。'],
  composition: 'AnimatedAvatarGroup\n  div（role=group）\n    motion.span\n      SymbolMark\n    motion.span（+n）',
  keys: [],
  guidance: {
    aliases: ['Avatar stack', 'Symbol stack', 'Face pile', 'Overlapping marks'],
    use: ['ETF 前几大持仓、板块成分、相关品种一行放下。', '想悬停时看清每一枚。'],
    avoid: ['人的头像用 avatar-group。', '要点击某个品种用 watchlist。'],
    a11y: ['整组 role=group，每枚的名字取 name。', '悬停展开只是视觉，读屏顺序不变。'],
  },
} satisfies DocPage
