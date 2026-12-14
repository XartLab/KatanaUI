// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3210,
  id: 'liquid-metal',
  group: 'motion',
  cardHeight: 262,
  title: 'LiquidMetal 液态金属',
  summary:
    'WebGL2 着色器画一块流动的金属面（铬、金、水银、油膜四种），指针推动流场；maskText 时把材质裁进字形。金属的明、暗、色调三色由 token 混出，跟主题走。适用会员、高级功能的徽标与标题；不进行情与下单区。',
  exports: ['LiquidMetal'],
  propParts: [{ part: 'LiquidMetal' }],
  states: [
    '面：WebGL2 着色器，屏外停。',
    'maskText：CSS 渐变裁进字形，横向缓扫。',
    'WebGL2 不可用：CSS 圆锥渐变，不动。',
  ],
  donts: [
    '不要拿 maskText 的字当唯一的信息：字形里是渐变，浅色主题下对比不稳。',
    '不要在行情区用：金属反光会抢走涨跌色的注意力。',
  ],
  composition: 'LiquidMetal\n  div（aria-hidden）\n    canvas\n  div（children）',
  keys: [],
} satisfies DocPage
