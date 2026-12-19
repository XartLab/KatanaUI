// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1640,
  id: 'uptime-bars',
  group: 'readouts',
  cardHeight: 184,
  title: 'UptimeBars 逐格可用条',
  summary:
    '一格一天或一小时的可用条，用于数据源与连接健康：颜色加高度一起表达状态（绿满格可用、琥珀半高降级、红满格中断、虚线底无数据）；悬停或聚焦一格，条下的读数行写那一格的整句（如断流次数）。功能参照 Arc Uptime status，实现原创。',
  exports: ['UptimeBars', 'uptimeShare'],
  props: [
    {
      part: 'UptimeBars',
      note: '文字全由 props 传：每一格的整句在 cell.label 里，包里没有文案。组是一个 role=group，每格一个带名字的 role=img。',
      rows: [
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
        },
        {
          name: 'cells',
          type: 'UptimeCell[]',
          desc: '从旧到新；{ id, status: up | degraded | down | none, label }。',
        },
        { name: 'label', type: 'string', desc: '这一条的读屏名（整句）。' },
        { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么，常是可用率。' },
        { name: 'onSelect', type: '(cell) => void', desc: '给了格子才可点（Enter / Space 也触发）。' },
        { name: 'className', type: 'string', desc: '加在最外层。' },
      ],
    },
    {
      part: 'uptimeShare(cells)',
      note: '可用格（up）占有数据的格的比例；degraded 与 down 都不算可用，不另给权重；none 不进分母；全是 none 返回 null。',
      rows: [],
    },
  ],
  states: [
    '图表契约（#291）三种状态：条换成同高（28px）的虚线框，盖层是一行的矮档；不给 emptyText 时没格照旧画空条。超过 150 格时格子之间不留缝、不设最窄宽（一千格按 2px 加 2px 缝要 4000px，会撑出容器）。',
    '不接：联动与标注轨道（格没有时刻字段）、提示框（条下的读数行就是提示）、阈值（没有数值轴）、变矮三档（条固定高）。缺数据早就有（none：虚线底，不进可用率分母）。',
    'up 满格绿、degraded 六成高琥珀、down 满格红、none 一条细虚底；状态靠颜色与高度两路表达。',
    '悬停或聚焦一格：加描边，读数行换成那一格的整句；离开后回到 idle。',
    '只有一格在 Tab 序里（默认最新一格），左右键在格间走。',
  ],
  donts: ['不要用它画连续的数值（延迟、用量）：它只有四种离散状态。', '不要省掉每格的 label：悬停读数与读屏都靠它。'],
  composition: 'UptimeBars\n  div role=group\n    span role=img（一格，带 data-status）\n  output（读数行）',
  keys: [
    ['← / →', '焦点在格间移动，到头不绕回'],
    ['Home / End', '跳到最早 / 最新一格'],
    ['Enter / Space', '给了 onSelect 时选中当前格'],
  ],
  guidance: {
    aliases: ['Status history', 'Uptime bar', 'Heartbeat', 'Availability chart'],
    use: [
      '数据源、连接按天或按小时的健康历史。',
      '一眼看哪天断过流。',
      '新进来的格子高亮 1200ms（按格子的 id 认新旧）。',
    ],
    avoid: ['连续数值（延迟、用量）用 spark-tile 或 sparkline。', '当前状态一个点用 led。'],
    a11y: ['整条是 role=group，每格 role=img，读屏名取该格的 label。', '状态用颜色加高度两路表达，不靠颜色单独传意。'],
  },
} satisfies DocPage
