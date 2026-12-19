// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2760,
  id: 'dynamic-island',
  group: 'feedback',
  cardHeight: 280,
  title: 'DynamicIsland 通知岛',
  summary:
    '一个胶囊，内容换了它就弹着变成新内容的大小；旧内容模糊淡出、新内容从略小处模糊淡入。拿来放成交回报、炸板提醒、连接状态这类「一眼看到、过会儿退回」的通知。内容与切换时机都由调用方定，件只管那一下弹性变形。',
  exports: ['DynamicIsland'],
  propParts: [
    {
      part: 'DynamicIsland',
      note: 'view 是当前内容的键，换了才触发过渡；内容变了读屏礼貌播报（role=status、aria-live=polite）。',
    },
  ],
  states: [
    '内容换了：胶囊按 snappy 令牌曲线变到新内容的大小，内容模糊淡入。',
    '同一 view 内内容变了：只改内容，不触发过渡。',
  ],
  donts: [
    '不要同时放两座岛：一个窗口只有一个通知出口。',
    '不要用它承载要处理的事（确认、拒绝）：它会被下一条通知顶掉，要处理的用 Toast 或 Dialog。',
    '内容别比 360px 宽：胶囊拉太宽会盖住顶栏。',
  ],
  composition: 'DynamicIsland\n  div\n    motion.div（胶囊，role=status）\n      motion.div（内容，key=view）',
  keys: [],
  guidance: {
    aliases: ['Notch', 'Pill', 'Live activity', 'Island'],
    use: ['成交回报、炸板提醒、连接状态这类「看一眼就退」的通知。', '内容大小不同、切换时想要弹性变形的场合。'],
    avoid: ['要用户处理的事用 toast 或 dialog。', '一条持续显示的状态用 led 或 status-bar。'],
    a11y: ['胶囊是 role=status、aria-live=polite，读屏名由调用方传。', '内容换了会播报新内容。'],
  },
} satisfies DocPage
