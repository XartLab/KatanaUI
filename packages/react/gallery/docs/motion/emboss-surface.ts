// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3270,
  id: 'emboss-surface',
  group: 'motion',
  cardHeight: 176,
  title: 'EmbossSurface 浮雕面',
  summary:
    '用多层 box-shadow 与 text-shadow 做出压凸、压凹、石膏、金属压印四种浮雕，深度、柔度与光源角度可调，interactive 时光源跟着指针转。适合会员徽章、奖牌卡的面；盘面上的控件用扁平的 token，不要浮雕。',
  exports: ['EmbossSurface'],
  propParts: [{ part: 'EmbossSurface' }],
  states: [
    '静态：光源在 lightAngle，阴影一次算好。',
    'interactive 且有精细指针：光源跟指针转，过渡走 --dur-snappy。',
    '石膏（plaster）：多一层 SVG 高光滤镜。',
  ],
  donts: [
    '不要在行情区用：浮雕让单元格像按钮。',
    '不要用 color 传半透明色：高光与阴影是往里混白、混黑，半透明会发灰。',
  ],
  composition: 'EmbossSurface\n  svg（plaster 才有，aria-hidden，高光滤镜）\n  as（默认 div）',
  keys: [],
  guidance: {
    aliases: ['emboss-surface', 'Neumorphism', 'Letterpress', 'Deboss'],
    use: ['会员徽章、奖牌卡的面：压凸、压凹、石膏、金属压印四种。', 'interactive 让光源跟指针转。'],
    avoid: ['盘面上的控件用扁平的 token，不要浮雕。'],
    a11y: ['浮雕只是阴影，文字对比仍按文字色与底色算；石膏的 SVG 滤镜 aria-hidden。'],
  },
} satisfies DocPage
