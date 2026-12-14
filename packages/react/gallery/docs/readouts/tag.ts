// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 240,
  id: 'tag',
  group: 'readouts',
  cardHeight: 150,
  title: 'Tag 小标签',
  summary:
    '小标签的底座：语气（Severity：neutral、ok、warn、danger）× 尺寸（sm、md）× 填充或描边。BadgeGroup 的上标徽标、EstimateBadge 的估算标记都是它；颜色只读 --k-status-*。',
  exports: ['Tag'],
  propParts: [
    {
      part: 'Tag',
      note: '其余属性透传给 span。填充：字取 foreground、底取 background；outlined：底透明、1px 边取字色。sm 是 micro 字号、行高 1，md 是 caption 500。',
    },
  ],
  states: [
    'neutral（默认）、ok、warn、danger 四种语气。',
    '填充（默认）或描边（outlined）。',
    'sm：品种名后的上标；md：行内标记。',
  ],
  donts: [
    '不要只靠颜色说语气：字本身要说清（「估算」「停牌」）。',
    '不要拿它做按钮或可删的筛选项：它不可交互，可点的用 Button、可删的用 ChipGroup。',
    '不要写死颜色：只有四种语气，要别的颜色说明语气不对。',
  ],
  composition: 'Tag（span）',
  keys: [],
  guidance: {
    aliases: ['Pill', 'Label', 'Chip', 'Lozenge', 'Badge'],
    use: [
      '行内的一个小标记：延迟、估算、停牌、已成交。',
      '语气只有四种（Severity）：neutral、ok、warn、danger；要强调又不想用底色时用 outlined。',
      'sm 给品种名后的上标（BadgeGroup 就是它），md 给正文与表格里的标记。',
    ],
    avoid: [
      '可点或可删的选项用 chip-group。',
      '带未读数的用 count-badge 或 notification-bell。',
      '一整句提示用 alert。',
    ],
    a11y: [
      '只是 span，没有角色；读屏读它的字。只放单字时给 role=img 与 aria-label 写全称（BadgeGroup 的做法）。',
      '语气靠字说清，颜色只是重复；各语气的字色在自己的底上过 4.5:1。',
    ],
  },
} satisfies DocPage
