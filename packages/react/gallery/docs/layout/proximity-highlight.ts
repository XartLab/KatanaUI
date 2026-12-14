// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1150,
  id: 'proximity-highlight',
  group: 'layout',
  cardHeight: 220,
  title: 'useProximityHighlight 接近度悬停',
  summary:
    '一块高亮底色在列表或菜单的行间平滑滑动，而不是逐行亮灭；指针划过行间的缝与容器内边时底色不灭，快速划过不抖（取最近的行，带 2px 迟滞）。没有指针时跟当前行（键盘高亮）。位置写在元素 style 上，不走 React 状态。万能框用它，菜单与列表也能用。',
  exports: ['useProximityHighlight', 'nearestRow'],
  propParts: [
    {
      part: 'useProximityHighlight(containerRef, options)',
      symbol: 'useProximityHighlight',
      note: '返回 highlightRef：把它挂在容器里第一个子元素（className="k-proximity-highlight"、aria-hidden）上；容器要 position: relative，行要 position: relative 盖在它上面。',
    },
    {
      part: 'nearestRow(rects, y, options?)',
      symbol: 'nearestRow',
      note: '指针 y 落在哪一行的纯函数：行里就是它，缝里取最近的，离得超过 reach 算没有；current 离上下沿不超过 hysteresis 时不换。',
    },
  ],
  states: [
    '指针在容器里：底色在最近的行上，换行时滑过去；第一次出现直接落在行上，不从别处滑来。',
    '指针离开：回到当前行（activeSelector 给的，比如 cmdk 的 aria-selected 行），没有就收起。',
    '指针在行间的缝里：底色回到当前行，不停在「最近的行」上，免得高亮的行与回车选中的行不是同一行；禁用的行不亮。',
  ],
  donts: [
    '不要再给行写悬停底色：行自己的悬停与选中底色要改成透明，不然两层叠在一起。',
    '不要把它放进 role=listbox 以外又没有 aria-hidden 的位置：底色元素是纯装饰，要带 aria-hidden（listbox 里再加 role="presentation"）。',
  ],
  composition:
    'container（position: relative）\n  div.k-proximity-highlight（highlightRef，aria-hidden）\n  行 × N（position: relative）',
  keys: [],
} satisfies DocPage
