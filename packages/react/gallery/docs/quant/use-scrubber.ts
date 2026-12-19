// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 800,
  id: 'use-scrubber',
  group: 'quant',
  cardHeight: 200,
  title: 'useScrubber 序列扫读',
  summary:
    '序列图共用的扫读钩子：指针在图上移动或键盘走，选中一格。←→ 一格，Shift+←→ 三格，Home / End 到头尾，Esc 清掉。可受控，几张图共用一个选中格。功能参照 Arc 的 Revenue explorer。',
  exports: ['useScrubber'],
  props: [
    {
      part: 'useScrubber(options)',
      note: '返回 { index, set, pointer, keys, props }：props 是 pointer 与 keys 的合并，整个摊在图的容器上；几张图共用时把 pointer 摊在每张上、keys 摊在外层。',
      rows: [
        { name: 'count', type: 'number', desc: '一共几格。格数变少时越界的选中格当作没选中。' },
        {
          name: 'mode',
          type: "'point' | 'band'",
          default: "'point'",
          desc: 'point：格是点（折线），指针落到最近的点；band：格是带（柱），落在哪条带里。',
        },
        { name: 'index', type: 'number | null', desc: '受控的选中格；不给就钩子自己管。' },
        { name: 'onIndexChange', type: '(index: number | null) => void', desc: '选中格变了（含清掉，null）。' },
      ],
    },
  ],
  states: [
    '没选中：index 为 null，图上不画十字线。',
    '没选中时按 ←→：先落到最新一格（最后一格）。',
    '指针离开或失焦：清掉。',
    'Esc：清掉；已经没选中时不拦截，Esc 照常往外冒（关对话框）。',
  ],
  donts: [
    '不要把 pointer 摊在比图大的元素上：横坐标按那个元素的宽换成格号。',
    '不要用它做一段区间的刷选：那是 BrushChart。',
    '组合键（Ctrl、Alt、Meta）不拦截，留给浏览器与应用快捷键。',
  ],
  composition: 'useScrubber\n  scrubKey（键位表，纯函数）\n  scrubIndexAt（横坐标到格号，纯函数）',
  keys: [
    ['← →', '选中格前后一格；没选中时先落到最新一格'],
    ['Shift + ← →', '一次三格（Arc Revenue explorer 页面写明 Shift+arrow 走三个月，2026-11-14 读）'],
    ['Home / End', '第一格 / 最后一格'],
    ['Esc', '清掉选中'],
  ],
  guidance: {
    aliases: ['Crosshair hook', 'Chart scrub', 'Tooltip tracking', 'Trace cursor'],
    use: ['自己写序列图时接上指针与键盘扫读。', '几张图共用一个选中格（受控）。'],
    avoid: ['选一段区间用 brush-chart。', '现成的图（equity-curve、horizon-chart）已内置，不用再接。'],
    a11y: [
      '给容器的键盘事件，←→ Home End Esc 与指针等价。',
      '不拦截 Ctrl、Alt、Meta 组合键；没选中时 Esc 照常往外冒。',
      '图上要配读数行（aria-live），选中格的值才有文字出口。',
    ],
  },
} satisfies DocPage
