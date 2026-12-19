// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3290,
  id: 'magnetic-field',
  group: 'motion',
  cardHeight: 222,
  title: 'MagneticField 磁场',
  summary:
    '指针靠近时，区域里的元素按弹簧被吸、被推或绕着转，离得越近越强；传 items 时件自己把每个元素放进弹簧容器，也可以给子元素加 data-magnetic。只在有精细指针的设备上启用。适合首页的板块标签云；不进有点击目标的操作区（会让人点不准）。',
  exports: ['MagneticField'],
  propParts: [{ part: 'MagneticField' }],
  states: [
    '指针在 radius 内：元素偏移，距离越近偏得越多。',
    '指针离开：弹簧回位。',
    '触屏或 paused：不启用，元素原位。',
  ],
  donts: ['不要用在按钮、输入框上：它们会跑开，点不到。', '不要给太多元素：每帧要为每个元素算一次。'],
  composition: 'MagneticField\n  items 的每一项 motion.div > element\n  或 children（带 data-magnetic 的子元素）',
  keys: [],
  guidance: {
    aliases: ['magnetic-field', 'Magnetic effect', 'Gravity tags'],
    use: [
      '首页的板块标签云：指针靠近时被吸、被推或绕着转。',
      '三种：attract、repel、orbit。',
      '传 items 时由组件排版：横排换行、间距 12px（gap-3），className 可改；传 children 时排版归调用方。',
    ],
    avoid: ['不要用在按钮、输入框上：它们会跑开，点不到。'],
    a11y: ['只在有精细指针的设备上启用；元素本身仍是普通 DOM，键盘与读屏照常。'],
  },
} satisfies DocPage
