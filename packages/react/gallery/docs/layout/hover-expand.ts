// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2790,
  id: 'hover-expand',
  group: 'layout',
  cardHeight: 230,
  title: 'HoverExpand 悬停展开面板',
  summary:
    '并排的一组面板，鼠标移到哪块哪块撑开（flex-grow 弹簧 4 比 1），其余收窄、标题竖排；键盘聚焦与方向键同样展开。拿来放板块概览、策略卡、情景对比这类「同时只看一块细节」的并列项。触屏没有悬停，点击展开。',
  exports: ['HoverExpand'],
  propParts: [{ part: 'HoverExpand', note: 'activeIndex 受控；面板是 aria-pressed 的按钮，children 只在展开时渲染。' }],
  states: ['展开：flex-grow 4，显示 children。', '收起：flex-grow 1，只剩竖排标题。', '聚焦：同悬停，立即展开。'],
  donts: [
    '展开区不要放可点击的控件：悬停到别的面板它就收起了；要交互的内容用 Tabs。',
    '不要超过 5 个面板：收起后标题挤不下。',
  ],
  composition: 'HoverExpand\n  div（role=group）\n    motion.button\n      motion.div（标题与内容）',
  keys: [
    ['← → / ↑ ↓', '横排 / 竖排时切到相邻面板'],
    ['Tab', '聚焦即展开'],
  ],
  guidance: {
    aliases: ['Accordion cards', 'Expanding panels', 'Image accordion', 'Hover cards'],
    use: ['板块概览、策略卡、情景对比这类同时只看一块细节的并列项。', '横排或竖排的 2 到 5 个面板。'],
    avoid: ['展开后要交互的用 tabs 或 accordion。', '超过 5 个面板不要用。'],
    a11y: ['整组 role=group，面板是 aria-pressed 的按钮。', '键盘聚焦即展开，方向键切换。'],
  },
} satisfies DocPage
