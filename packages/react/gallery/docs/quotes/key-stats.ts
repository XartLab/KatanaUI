// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1490,
  id: 'key-stats',
  group: 'quotes',
  cardHeight: 300,
  title: 'KeyStats 关键数据',
  summary:
    '照 TradingView 品种页的 Key stats（2026-11-15 实测）：标题带「›」，三列网格，每项一个灰色小标签（带「›」，给了 onItem 就可点）、一个大号数值（带单位小字）、可选徽标（中性灰胶囊，不用 TV 的紫色）。数值与文字由调用方传。',
  exports: ['KeyStats'],
  props: [
    {
      part: 'KeyStats',
      rows: [
        { name: 'title', type: 'string', desc: '标题。' },
        {
          name: 'items',
          type: 'KeyStatItem[]',
          desc: '{ id（旧名 key）, label, value?, unit?, badge? }；没有值画「—」。',
        },
        {
          name: 'onTitle / onSelect',
          type: 'callbacks',
          desc: '给了标题与标签就变成按钮，带「›」（onSelect 旧名 onItem）。',
        },
        { name: 'columns', type: 'number', default: '3', desc: '列数。' },
      ],
    },
  ],
  states: ['没给 onSelect：标签是普通文字，没有「›」。', '没有值：数值位写「—」。', '数值变了：闪一次涨跌色。'],
  donts: ['不要在件里格式化数值；由调用方传。', '徽标不要用彩色。'],
  composition: 'KeyStats section\n  h3 标题（›）\n  dl 网格\n    div（dt 标签 › · dd 数值 · 单位 · 徽标）',
  keys: [['Tab / Enter', '给了回调时到标题、标签上、触发']],
  guidance: {
    aliases: ['Stat grid', 'Description list', 'Fundamentals', 'Key metrics'],
    use: [
      '品种页上市值、市盈率等一屏基本数据。',
      '指标要点开看详情时给 onSelect。',
      '数值是字符串或数字时，变了闪一下涨跌色。',
    ],
    avoid: ['单个重点指标用 metric-card 或 lcd。', '随时间变化的数用 sparkline 类件。'],
    a11y: ['用 dl 结构，标签是 dt，数值是 dd，读屏能成对读。', '「›」装饰符号对读屏隐藏。', '没有值读到「—」。'],
  },
} satisfies DocPage
