// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2730,
  id: 'tilt-card',
  group: 'motion',
  cardHeight: 150,
  title: 'TiltCard 倾斜卡',
  summary:
    '指针在卡上移动时，卡跟着转（最多 12 度），一道高光跟着走，可选让带 data-tilt-depth 的子元素按深度错位出视差。装饰件：适用首页、营销页的功能卡；行情与下单区要稳，不进交易主界面。',
  exports: ['TiltCard'],
  propParts: [{ part: 'TiltCard' }],
  states: [
    '静止：平放。',
    '悬停（精细指针）：倾斜加放大，高光跟着指针。',
    '键盘聚焦：固定的小倾斜。',
    '触屏：不倾斜。',
  ],
  donts: ['不要放进交易主界面。', '不要在要读的长文字卡上用：转动时文字会糊。'],
  composition: 'TiltCard\n  div（透视）\n    motion.div（倾斜）\n      内容\n      div（高光）',
  keys: [],
  guidance: {
    aliases: ['3D card', 'Parallax card', 'Hover tilt'],
    use: ['首页、营销页的功能卡。'],
    avoid: ['交易主界面：行情与下单区要稳。', '长文字卡：转动时文字会糊。'],
    a11y: ['倾斜只在精细指针设备上出现；键盘聚焦给固定的小倾斜。', '高光是装饰，aria-hidden。'],
  },
} satisfies DocPage
