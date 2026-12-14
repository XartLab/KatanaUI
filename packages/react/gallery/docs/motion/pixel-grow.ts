// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3140,
  id: 'pixel-grow',
  group: 'motion',
  cardHeight: 240,
  title: 'PixelGrow 像素生长',
  summary:
    '一张字符画按算出来的顺序一格一格长出来：有色格当成 8 邻接的图，从种子格（from 指的那一边最靠外的格，默认底边）做广度优先，步数 = 到种子的最短格数，同一步从正上方顺时针排；不连通的块接着从离已长出部分最近的格长，步数接着数。第 i 格晚 i 个 --stagger × pace，从 0.6 倍弹到原大（--dur-snappy）。可选每格一声，五声音阶随步数升，默认关。灵感：Soumik 的 pixel daisy（designeer.xyz），原作手排编号，这里算出来。',
  exports: ['PixelGrow'],
  propParts: [
    { part: 'PixelGrow', note: 'palette 填颜色，建议用 token，比如 var(--accent)；字符画里的 . 和空格是空格子。' },
  ],
  states: [
    '生长：顺序单调，每格出场时旁边已有亮着的格（每块第一格除外）。',
    '长完：调 onGrown。',
    '定格（still）：只显示前 still 比例的格，不动。',
    '减少动态效果：令牌为 0，全部直接出现，不出声。',
  ],
  donts: ['不要用它显示数据：格子的先后只是生长顺序，不代表数值。', '格子别太多：一格一个元素，几百格以内。'],
  composition: 'PixelGrow（div[role=img]，aria-label=label）\n  span.k-pixel-grow-cell × 有色格（aria-hidden）',
  keys: [],
} satisfies DocPage
