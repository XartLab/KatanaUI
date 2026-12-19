// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 210,
  id: 'dot-matrix',
  group: 'readouts',
  cardHeight: 104,
  title: 'DotMatrix 点阵纹理',
  summary: '4px 实、2px 空的方点，铺满一个面：本系统图表的签名，回撤面用它而不用实色。',
  exports: ['DotMatrix', 'DOT_PITCH', 'DOT_SIZE'],
  propParts: [
    { part: 'DotMatrix', note: '返回一个 SVG pattern，放进 <svg><defs>，用 fill="url(#id)" 引用。' },
    {
      part: 'DOT_SIZE / DOT_PITCH',
      symbol: 'DOT_SIZE',
      note: '点的边长 4 与点距 6（像素），给要自己算对齐的图表用。',
    },
  ],
  states: [
    '静态纹理：4px 实、2px 空；颜色默认 --k-heat-3（数据浓度的中间档），可传 token。',
    '每张图一个 id：同页两张图共用一个 id 时后一张会读到前一张的颜色。',
  ],
  donts: [
    '不要用它代替需要读数的实色块；它只给面（回撤面等）。',
    '不要传写死的颜色值：传 var(--token)，换主题才跟着换。',
    '不要改点的大小与点距：4 / 6 是点阵签名，跟 MatrixOrb、Loading 骨架是同一套。',
  ],
  composition: 'svg\n  defs\n    DotMatrix\n  rect (fill="url(#id)")',
  keys: [],
  guidance: {
    aliases: ['Pattern fill', 'Dotted pattern', 'Hatch'],
    use: ['图表里回撤、区间等「面」的填充。', '想给一块面一点材质又不抢数据色时。'],
    avoid: ['要读数的色块用实色。', '需要叠文字的面，先看对比度再用。'],
    a11y: ['纯装饰的 SVG 纹理，不带信息，读屏不应依赖它。', '纹理静止，没有动效。'],
  },
} satisfies DocPage
