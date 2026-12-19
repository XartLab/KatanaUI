// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3280,
  id: 'holographic-foil',
  group: 'motion',
  cardHeight: 204,
  title: 'HolographicFoil 全息箔卡片',
  summary:
    '一张带全息箔的卡：条纹箔层随指针（或设备倾斜）漂移、色相偏转，上面掠过一道柔光，整张卡轻微 3D 倾斜；四种箔（prism、aurora、gold、oil），颜色全由 token 混出。适合年度最佳策略、里程碑这类奖牌卡；不进盯盘界面。',
  exports: ['HolographicFoil'],
  propParts: [{ part: 'HolographicFoil' }],
  states: [
    '无精细指针：箔层静止，只有一道缓慢的掠光。',
    '有精细指针：箔、柔光与卡面按指针偏移，卡倾斜最多 9 度。',
    'useDeviceOrientation：触屏设备按陀螺仪倾斜；iOS 要点 orientationLabel 那个按钮授权。',
  ],
  donts: [
    '不要在卡里放要读的小字而不给底色：箔在内容下面也会透出来。',
    '不要整页铺：每张卡都是一堆混合层，列表里放几十张会掉帧。',
  ],
  composition:
    'HolographicFoil\n  motion.div（卡面，倾斜）\n    div（箔层）\n    div（children）\n    div（掠光、柔光）\n    button（orientationLabel，可选）',
  keys: [],
  guidance: {
    aliases: ['holographic-foil', 'Holo card', 'Foil card', 'Shiny card'],
    use: ['年度最佳策略、里程碑这类奖牌卡。', '四种箔：prism、aurora、gold、oil；颜色全由 token 混出，跟主题走。'],
    avoid: ['卡里的小字要有底色，箔会从下面透出来。', '列表里不要放几十张。'],
    a11y: [
      '箔层与柔光 aria-hidden；卡内容是普通 DOM，读屏照读。',
      'orientationLabel（授权按钮的文字）由调用方传，不传就没有按钮。',
    ],
  },
} satisfies DocPage
