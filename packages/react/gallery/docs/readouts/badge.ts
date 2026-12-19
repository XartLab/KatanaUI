// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 230,
  id: 'badge',
  group: 'readouts',
  cardHeight: 110,
  title: 'BadgeGroup 上标徽标',
  summary: '品种名后的上标小字（板块、风险标记）：次要文字色，不抢品种名；悬停写全称。',
  exports: ['BadgeGroup'],
  propParts: [
    {
      part: 'BadgeGroup',
      note: '没有徽标时什么都不画。每个徽标是一个 Tag（sm 档）、role=img，名字是全称，读屏读「科创板：涨跌幅 20%」。风险标记给 tone（warn、danger）。',
    },
  ],
  states: [
    'Tag 的 sm 档：micro 小字、行高 1、一块 neutral 的浅底，贴在品种名右上；悬停写全称，指针是 help。',
    '风险标记：item.tone 给 warn 或 danger，字与底换成状态色。',
    '没有徽标：什么都不画（不留空位）。',
  ],
  donts: [
    '不要用它放必须读的信息：它在品种名旁边，是次要的。',
    '上标只放一个字：全称写在 text 里（读屏名与悬停）。',
    '不要自己再画一种徽标：行内标记用 Tag，品种名后的上标用 BadgeGroup。',
  ],
  composition: 'BadgeGroup\n  Tag（sm）× n',
  keys: [],
  guidance: {
    aliases: ['Superscript tag', 'Label', 'Marker'],
    use: ['品种名后标板块、风险（ST、科创板）。', '一个名字后挂几个小标记；风险标记给 tone。'],
    avoid: [
      '需要点击或带数字的用 chip-group 或 notification-bell。',
      '必须读到的警告用 alert。',
      '行内（不是上标）的小标签用 tag。',
    ],
    a11y: ['每个徽标是 role=img，读屏名取全称而不是单字。', '悬停的 title 也是全称。'],
  },
} satisfies DocPage
