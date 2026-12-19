// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3030,
  id: 'shockwave-ring',
  group: 'motion',
  cardHeight: 220,
  title: 'ShockwaveRing 冲击波环',
  summary:
    '点击处（或 trigger 变化时的 origin）放出一道或几道圆环：半径走 hover 曲线（先快后缓），单环时长读 --dur-settle；厚度 w = w0·√(r0/r)、强度 I = √(r0/r)，环面积 2πrw 乘强度恒为 π·w0²（能量守恒），最后 15% 整体淡出。多重环相邻错开 0.22、能量按 1/(i+1) 递减。可选折射：环经过时内容按 feDisplacementMap 扭动，位移 14px × 当前最强一环的强度。灵感：vibedesign.tips 冲击波光环。',
  exports: ['ShockwaveRing'],
  propParts: [{ part: 'ShockwaveRing' }],
  states: [
    '静止：不画环。',
    '播放（data-active）：环从半径 w0 的实心点长出，到 maxRadius（默认到最远角）时淡完。',
    '折射（refract）：只在有环时给内容挂滤镜，关掉时内容不经滤镜。',
    '减少动态效果或标签页隐藏：不放环，onWave 照常回调。',
  ],
  donts: [
    '不要拿它当点击的唯一反馈：减少动态效果时没有环，按钮自己的按下态要在。',
    '不要在会滚动的长列表每一行上挂：每道波都是一个 SVG 重绘循环。',
  ],
  composition: 'ShockwaveRing\n  div（内容层，折射时挂滤镜）\n  svg（aria-hidden，环）',
  keys: [],
} satisfies DocPage
