// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3190,
  id: 'aurora-curtain',
  group: 'motion',
  cardHeight: 260,
  title: 'AuroraCurtain 极光背景',
  summary:
    'WebGL2 着色器在内容后面画几条缓缓飘动的光带，可调条数、柔度、亮度、方向与胶片颗粒。适用工作台的空状态、登录页、加载页的底；只当底，不承载数据，内容在它上面。屏外与标签页隐藏时停，WebGL2 不可用时退回 CSS 渐变。',
  exports: ['AuroraCurtain'],
  propParts: [{ part: 'AuroraCurtain' }],
  states: [
    '运行：屏内且标签页可见时每帧画；DPR 封顶 2。',
    '暂停（paused）或屏外：停在当前帧。',
    'WebGL2 不可用：CSS 径向渐变，不动。',
  ],
  donts: [
    '不要在它上面放要读的小字而不加底色：光带亮处对比不够。',
    '不要拿它承载数据或状态：颜色只是氛围，状态用 Led、Badge。',
    '不要在一屏里放很多个：每个占一个 WebGL 上下文。',
  ],
  composition: 'AuroraCurtain\n  div（aria-hidden）\n    canvas\n  div（children）',
  keys: [],
  guidance: {
    aliases: ['aurora-curtain', 'Aurora background', 'Northern lights'],
    use: [
      '工作台的空状态、登录页、加载页的底：给空白一点氛围。',
      '内容放 children，永远在光带上面；对比不够就给内容加底色。',
      '颜色默认取绿、蓝、强调色；换主题自动跟。',
    ],
    avoid: ['不要拿它承载数据或状态（状态用 Led、Badge）。', '一屏不要放多个。'],
    a11y: [
      '整层 aria-hidden，不进读屏。',
      '屏外与标签页隐藏时停；paused 让它停在当前帧。',
      '没有跟随系统的「减少动态效果」（产品底线）。',
    ],
  },
} satisfies DocPage
