// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3710,
  id: 'reel',
  group: 'layout-primitives',
  cardHeight: 140,
  title: 'Reel 横向滚动',
  summary:
    '一行横向滚动：子节点不缩、不换行，放不下就滚。滚动条照 KATANAview 已定的 4px、平时不可见，悬停或键盘聚焦时才显出来。自己是可聚焦的滚动区（方向键能滚），所以要用 aria-label 给它一个名字。什么时候用：一排题材卡、一排报价卡。预览里的框右下角能拖宽窄。',
  exports: ['Reel'],
  propParts: [{ part: 'Reel', note: '其余属性透传给渲染出的元素；tabIndex 默认 0。' }],
  states: [
    '放得下：不滚，没有滚动条。',
    '放不下：横向滚动，滚动条 4px，悬停或聚焦才显出。',
    '焦点：键盘聚焦时画焦点环，方向键滚动。',
  ],
  donts: ['不要给它写死高度去裁内容。', '不要嵌套横向滚动：里面再放一个 Reel 滚不动。'],
  composition: 'Reel\n  任意子节点（每个不缩）',
  keys: [
    ['Tab', '聚焦滚动区，画焦点环'],
    ['← →', '横向滚动'],
  ],
} satisfies DocPage
