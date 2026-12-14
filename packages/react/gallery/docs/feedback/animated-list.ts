// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2740,
  id: 'animated-list',
  group: 'feedback',
  cardHeight: 420,
  title: 'AnimatedList 信息流进场',
  summary:
    '新闻快讯、成交回报这类往上顶的信息流：新条目从上方弹性插入并带蓝线高亮，旧条目被挤着下移，超出 maxVisible 的从底部淡出。鼠标停在列表上时新条目先攒着、不往下挤，移开后一次进来，攒了几条可提示。递减（越旧越淡）默认关，信息流要让每一条都读得清。',
  exports: ['AnimatedList'],
  propParts: [
    {
      part: 'AnimatedList',
      note: '条目按显示顺序从上到下给，id 稳定；列表自己比较前后两次的 id 决定谁进谁出。放进 NewsFeed 的列表前面做「新到」区，或给成交回报、炸板提醒这类短流用。',
    },
  ],
  states: [
    '新条目：从上方 14px 处缩放弹入（弹簧 0.25s），带 k-live-enter 的蓝线高亮；一次来几条依次落下。',
    '被挤下移：layout 动画，位置平滑过渡。',
    '悬停：新条目攒着，pendingLabel 给了就出「n 条新快讯」；移开后一起进来。',
    '超出 maxVisible：最老的从底部淡出。',
  ],
  donts: [
    '不要拿它画上千行的表格：每行是一个 layout 动画，行多了用 DataGrid 或 NewsFeed 的虚拟滚动。',
    '不要在信息流上开 recede 再叠高亮：越旧越淡会让人漏读。',
    'onItemClick 开着时每条要给 label。',
  ],
  composition:
    'AnimatedList\n  div\n    span（pendingLabel，role=status）\n    ul（aria-live=polite）\n      motion.li（一条）',
  keys: [
    ['Tab', 'onItemClick 开着时在每条按钮间走'],
    ['Enter / Space', '点中当前条'],
  ],
  guidance: {
    aliases: ['Feed', 'Activity feed', 'Live list', 'Stream'],
    use: [
      '新闻快讯、成交回报、炸板提醒这类往上顶的信息流。',
      '条目有稳定 id、会增删的列表。',
      '读的人可能停在某条上：悬停时新条目先攒着。',
    ],
    avoid: ['上千行的流用 news-feed 的虚拟滚动。', '不会变的列表不需要它。', '要给每一条打分排序的用 data-grid。'],
    a11y: [
      'ul 带读屏名，aria-live=polite，新条目被礼貌播报。',
      'onItemClick 开着时每条是按钮，读屏名取 label。',
      '攒着的条数提示是 role=status。',
    ],
  },
} satisfies DocPage
