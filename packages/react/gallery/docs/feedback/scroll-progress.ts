// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2930,
  id: 'scroll-progress',
  group: 'feedback',
  cardHeight: 380,
  title: 'ScrollProgress 滚动进度',
  summary:
    '读长文（研报、新闻正文、策略报告）时指示读到哪了：条、环、数字、分段四种；值经弹簧平滑，不跟着滚轮的颗粒抖。自己读滚动位置（窗口，或 container 指定的滚动容器），不用传值。与 Progress 的分工：Progress 是受控的任务进度，这个读滚动。',
  exports: ['ScrollProgress'],
  propParts: [
    {
      part: 'ScrollProgress',
      note: 'role=progressbar，aria-valuenow 是百分比；label 必填。position=top 或 bottom 时是 sticky，钉在滚动容器的边上。',
    },
  ],
  states: [
    'bar：顶边一条，前端带亮头。',
    'ring：圆环，showValue 时中间写百分比。',
    'number：只有大数字。',
    'segments：一排胶囊依次填满。',
  ],
  donts: ['不要用它表示任务进度：那是 Progress 的事。', '不要在内容短到不滚动的页面放：它永远是 0。'],
  composition: 'ScrollProgress\n  div（role=progressbar）\n    motion.div / svg / span / 胶囊',
  keys: [],
  guidance: {
    aliases: ['Reading progress', 'Scroll indicator', 'Progress bar', 'Scroll spy'],
    use: ['研报、新闻正文、策略报告这类长文里指示读到哪。', '想把进度放进自己顶栏时用 position=inline。'],
    avoid: ['任务做了多少用 progress。', '内容不滚动的页面不要放。'],
    a11y: ['role=progressbar，aria-valuenow 是 0 到 100。', '值经弹簧平滑，读屏取的是整数百分比。'],
  },
} satisfies DocPage
