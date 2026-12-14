// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 650,
  id: 'scroll-area',
  group: 'layout',
  cardHeight: 181,
  title: 'ScrollArea 滚动区',
  summary:
    'UI SDK ScrollArea 的自绘滚动条，4px 宽，平时不出现，指针到了这一块才出一条淡线（18% 墨色，指到滚动条上 32%）。调用方要给它一个确定的高。',
  exports: ['ScrollArea', 'ScrollBar'],
  propParts: [
    {
      part: 'ScrollArea',
      note: '其余属性透传给 UI SDK ScrollArea。给 Root 一个确定的高（或 max-height），内容比它高才滚。',
    },
    { part: 'ScrollBar', note: '自己拼时用；orientation 默认 vertical。' },
  ],
  states: ['平时没有滚动条；指到或滚动时出 4px 的线。', '悬停滚动条提亮；视口可键盘聚焦，方向键能滚。'],
  donts: [
    '不要给应用里已经靠全局原生滚动条的容器再套一层，两套并存会重复。',
    '不要隐藏视口的键盘聚焦。',
    '不要在需要原生滚动行为（回弹、系统设置）的地方用。',
  ],
  composition: 'ScrollArea\n  （内部：Viewport、ScrollBar 竖与横、Corner）',
  keys: [
    ['Tab', '聚焦滚动区'],
    ['↑ ↓ PageUp PageDown Home End', '滚动'],
  ],
  guidance: {
    aliases: ['Scroll view', 'Scrollable container', 'Overflow container', 'Custom scrollbar'],
    use: ['固定高度的面板、列表里，内容比框高要滚动。', '想要平时不占位、滚动时才出现的细滚动条。'],
    avoid: ['整页滚动，用浏览器自己的滚动。', '表格数据，用 data-grid。'],
    a11y: [
      '视口 tabIndex=0，没有可聚焦内容时也能用方向键滚。',
      '视口的焦点环保留，不要隐藏。',
      '滚动条本身只是视觉，读屏走原生滚动。',
    ],
  },
} satisfies DocPage
