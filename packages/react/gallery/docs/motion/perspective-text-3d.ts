// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2180,
  id: 'perspective-text-3d',
  group: 'motion',
  cardHeight: 300,
  title: 'PerspectiveText3D 景深文字',
  summary:
    '文字摆在一个 3D 平面上，词或行沿 Z 轴错开深度；整个平面随滚动进度、指针位置倾斜（driver），或固定一个角度。大标题的装饰。',
  exports: ['PerspectiveText3D', 'splitDepthSegments'],
  propParts: [
    { part: 'PerspectiveText3D', note: '整句放在 sr-only，各段是 aria-hidden；children 与 text 二选一。' },
    { part: 'splitDepthSegments', note: '纯函数 (内容, split)：按词或按换行切成要错开深度的段。' },
  ],
  states: [
    'static：固定倾斜 rotateX、rotateY。',
    'pointer：随指针在上面的位置倾斜，移开回正。',
    'scroll：随滚动进度在 ±rotate 之间倾斜。',
  ],
  donts: ['不要用在小字号或表格里：透视会让小字发虚。'],
  composition:
    'PerspectiveText3D\n  div（perspective）\n    span.sr-only\n    motion.div（preserve-3d，倾斜）\n      div（一段，translateZ，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['perspective-text-3d', '3D text', 'Depth text', 'Parallax text'],
    use: [
      '大标题的景深装饰，随指针或滚动倾斜。',
      '根默认按文字收宽（w-fit）：透视原点在文字中心，放进 flex / grid 也不会被拉宽；要铺满自己传 w-full。',
    ],
    avoid: ['小字号和表格里不要用，透视会让字发虚。'],
    a11y: ['整句在 sr-only，各段 aria-hidden。', '指针驱动没有键盘等价，它只是装饰。'],
  },
} satisfies DocPage
