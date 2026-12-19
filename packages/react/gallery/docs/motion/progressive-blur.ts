// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3310,
  id: 'progressive-blur',
  group: 'motion',
  cardHeight: 282,
  title: 'ProgressiveBlur 渐进模糊',
  summary:
    '叠几层带渐变遮罩的背景模糊，从一边向另一边（或由中心向外）模糊越来越重，盖在滚动列表的边缘，提示「下面还有」。模糊层不挡指针，也不进读屏。适用新闻流、日志、侧栏的边缘；表格要读的行不要被它盖住。',
  exports: ['ProgressiveBlur'],
  propParts: [{ part: 'ProgressiveBlur' }],
  states: ['挂载：整叠模糊淡入（fadeIn）。', 'direction 决定向哪一边变重；radial 由中心向外。'],
  donts: [
    '不要盖在需要点击的内容上：它不挡指针，用户看不清却点得到。',
    '层数不要超过 12：每层是一个 backdrop-filter。',
  ],
  composition:
    'ProgressiveBlur\n  div（aria-hidden）\n    div × layers（backdrop-filter 加渐变遮罩）\n  div（children，可选）',
  keys: [],
  guidance: {
    aliases: ['progressive-blur', 'Gradient blur', 'Edge blur', 'Scroll fade'],
    use: ['滚动列表的边缘渐渐虚掉，提示「下面还有」：新闻流、日志、侧栏。'],
    avoid: ['不要盖在需要点击的内容上：它不挡指针。', '表格里要读的行不要被它盖住。'],
    a11y: ['模糊层 aria-hidden，不挡指针；children 若有会保持可交互、可读。'],
  },
} satisfies DocPage
