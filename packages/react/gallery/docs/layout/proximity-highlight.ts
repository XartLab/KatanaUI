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
  guidance: {
    aliases: ['Hover indicator', 'Sliding highlight', 'Magic hover', '接近度悬停'],
    use: [
      '菜单、列表、命令面板里让悬停底色在行间滑动：容器 position: relative，highlightRef 挂在第一个子元素上，行 position: relative、自己不画悬停底色。',
      '目标行：没给 activeSelector 时指针在容器里取最近的行（缝里与上下内边 12px 内也算，2px 迟滞防交界抖动）；给了 activeSelector（列表自己有当前行）时只认指针底下那一行，缝里回到当前行，免得高亮与回车选中的不是同一行；键盘把当前行换走了就作废指针行；禁用行（aria-disabled / data-disabled）不亮；指针不在时取当前行；都没有就收起。',
      '位置写在元素 style 的 translate / height / width 上，用 rAF 合并，不触发 React 重渲染，快速划过也不抖。',
      '换色换圆角：容器上设 --k-proximity-background、--k-proximity-radius（默认 selectable-subtle 悬停底、8px）。',
    ],
    avoid: ['只有两三个按钮的工具条：直接用按钮自己的悬停态。', '触屏：钩子忽略 touch 指针。'],
    a11y: [
      '底色元素是纯装饰：带 aria-hidden；放进 role=listbox 时再加 role="presentation"，免得 axe 报 listbox 里有不允许的子元素。',
      '过渡无条件写：产品不跟系统的「减少动态效果」（theme/motion.css 头部）。',
      '它不管焦点与选中：键盘怎么走、读屏读什么仍由列表自己负责。',
    ],
  },
} satisfies DocPage
