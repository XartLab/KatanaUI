// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2690,
  id: 'glass-card',
  group: 'motion',
  cardHeight: 170,
  title: 'GlassCard 玻璃卡',
  summary:
    '毛玻璃底、内沿高光、随指针的镜面高光，悬停轻轻抬起。装饰件：适用压在图片或渐变上的首页、营销页卡片；压在纯色底上没有意义，不进交易主界面。没有搬原件的 SVG 折射环。',
  exports: ['GlassCard'],
  propParts: [{ part: 'GlassCard' }],
  states: [
    '静止：毛玻璃与内沿高光。',
    '悬停（精细指针）：抬起 3px，镜面高光跟着指针。',
    '触屏：不抬起、没有镜面高光。',
  ],
  donts: ['不要放进交易主界面：背景模糊在大面积重绘时很贵。', '不要压在纯色底上：看不出玻璃。'],
  composition: 'GlassCard\n  motion.div\n    span（色散边）\n    span（镜面高光）\n    div（内容）',
  keys: [],
  guidance: {
    aliases: ['Frosted card', 'Liquid glass', 'Glassmorphism'],
    use: ['压在图片或渐变上的首页、营销页卡片。'],
    avoid: ['交易主界面：大面积背景模糊重绘很贵。', '压在纯色底上。'],
    a11y: ['卡里文字与玻璃底的对比度要自己核（底会随背景变），不低于 4.5:1。', '高光与色散边是装饰，aria-hidden。'],
  },
} satisfies DocPage
