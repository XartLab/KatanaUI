// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2520,
  id: 'pagination',
  group: 'layout',
  cardHeight: 48,
  title: 'Pagination 分页',
  summary:
    '分页器：当前页的底块在页码之间用弹簧滑过去，页码错开 30ms 进场，页数多时首尾常驻、当前页两侧留 siblings 页、其余折成省略号。',
  exports: ['Pagination', 'buildPageRange'],
  propParts: [{ part: 'Pagination' }, { part: 'buildPageRange', note: '页码列表的算法，导出给单测与自定义渲染。' }],
  states: [
    '当前页：带底块，aria-current="page"。',
    '第一页时上一页禁用，最后一页时下一页禁用。',
    '总页数不超过 siblings*2+5：全部列出，没有省略号。',
  ],
  donts: ['不要用它翻无限流（行情、新闻流）：那是加载更多。', '不要把 siblings 设成 0：当前页与首尾页会连成一团。'],
  composition:
    'Pagination\n  nav\n    ul\n      li > Button（上一页）\n      li > Button（页码，当前页内含滑动底块）\n      li（省略号）\n      li > Button（下一页）',
  keys: [
    ['Tab', '在按钮间走'],
    ['Enter / Space', '翻到该页'],
  ],
  guidance: {
    aliases: ['Pager', 'Page navigation', 'Paging'],
    use: ['表格、报告这类按页取数、总页数已知的列表。'],
    avoid: ['行情、新闻这类无限流，用加载更多或虚拟滚动。'],
    a11y: ['nav 的名字、上一页 / 下一页、每个页码的名字都由 labels 传；当前页带 aria-current="page"；到头的按钮禁用。'],
  },
} satisfies DocPage
