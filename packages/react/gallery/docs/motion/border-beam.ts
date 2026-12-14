// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3240,
  id: 'border-beam',
  group: 'motion',
  cardHeight: 142,
  title: 'BorderBeam 边框光束',
  summary:
    '沿元素边框跑一圈带拖尾的彗星光，SVG 描边实现；可多束、反向、悬停暂停、屏外暂停，圆角可用像素或连续圆角。适用「等你处理」的卡片：AI 建议待审批、风控告警未确认；处理完关掉（active=false）。',
  exports: ['BorderBeam'],
  propParts: [{ part: 'BorderBeam' }],
  states: [
    '运行：一圈约 6 秒，beams 束均匀错开。',
    'active=false：光束隐去，只剩一圈细边。',
    '悬停（pauseOnHover）：精细指针下暂停。',
  ],
  donts: [
    '不要同时让几张卡都在跑：谁都在喊就没有谁在被看见。',
    '不要用它代替状态文字：它只提示「有待办」，内容要自己写清。',
  ],
  composition: 'BorderBeam\n  svg（aria-hidden，描边与彗星）\n  children',
  keys: [],
  guidance: {
    aliases: ['border-beam', 'Magic border', 'Animated border', 'Shine border'],
    use: [
      '「等你处理」的卡片：AI 建议待审批、风控告警未确认；处理完设 active=false。',
      '圆角要跟卡片一致：radius 传像素，或 squircle。',
    ],
    avoid: ['不要同时让多张卡在跑。', '不要用它代替状态文字。'],
    a11y: ['SVG aria-hidden，不挡指针；光束不传达信息，信息要写在内容里。'],
  },
} satisfies DocPage
