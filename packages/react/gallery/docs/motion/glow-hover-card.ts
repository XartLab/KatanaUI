// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2700,
  id: 'glow-hover-card',
  group: 'motion',
  cardHeight: 130,
  title: 'GlowHoverCard 悬停辉光卡',
  summary:
    '指针在卡上移动时，一团强调色的光斑跟着它，边线在光斑处亮起来。装饰件：适用首页的功能入口卡；不进交易主界面。光斑不跨卡（与原件的差别）。',
  exports: ['GlowHoverCard'],
  propParts: [{ part: 'GlowHoverCard' }],
  states: ['静止：没有光斑。', '悬停：光斑与边线亮起，渐入。', '离开：光斑渐出。'],
  donts: ['不要放进交易主界面。', '不要把 color 写成会和涨跌色混淆的红绿。'],
  composition: 'GlowHoverCard\n  div\n    span（光斑）\n    div（内容）',
  keys: [],
  guidance: {
    aliases: ['Spotlight card', 'Hover glow'],
    use: ['首页的功能入口卡、营销页并排卡片。'],
    avoid: ['交易主界面。'],
    a11y: ['光斑只是装饰，aria-hidden；信息不能只靠亮起的边线传达。'],
  },
} satisfies DocPage
