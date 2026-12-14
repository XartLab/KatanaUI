// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1720,
  id: 'underwater-chart',
  group: 'quant',
  cardHeight: 760,
  title: 'UnderwaterChart 水下回撤图',
  summary:
    '权益距历史最高的回撤百分比随时间的面积图（点阵纹理，不用实色），标出最大回撤段（前高到恢复的一块底色）、谷底读数，顶上写深度、前高到谷底与恢复用时；到末点还没回到前高时写「尚未恢复」，这一段改琥珀底。横轴复用 EquityCurve 的 timeX 与默认刻度、同样的 xDomain / xTicks / formatTime 写法，左侧留白一致，叠着放时同一时刻落在同一列。EquityCurve 里已有镜像回撤，但没有最大回撤段与恢复时长，所以这里新做一件，不改它。数据由调用方给（drawdown 小数 ≤ 0）。',
  exports: ['UnderwaterChart', 'maxDrawdownSegment', 'underwaterShare'],
  props: [
    {
      part: 'UnderwaterChart',
      note: '文字与数值写法全由 props 传。与 EquityCurve 对齐：两边传同一对 xDomain、同一个 formatTime（和 xTicks）。',
      rows: [
        { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
        {
          name: 'gaps',
          type: "'break' | 'connect' | { maxGap }",
          default: "'break'",
          desc: 'drawdown 为 null 时怎么画。',
        },
        { name: 'height', type: "number | 'fill'", default: '120', desc: '绘图区高度；fill 按外框三档让位。' },
        { name: 'points', type: '{ time, drawdown }[]', desc: 'time 是毫秒时刻；drawdown 是小数，≤ 0，创新高时 0。' },
        { name: 'title / label', type: 'string', desc: '标题与整张图的读屏名。' },
        { name: 'xDomain', type: '[start, end]', desc: '横轴定义域（毫秒）；不给取 points 首末。落在外面的点不画。' },
        { name: 'xTicks', type: '(start, end) => { time, label }[]', desc: '同 EquityCurve；不给均分 5 个。' },
        {
          name: 'formatTime / formatPercent / formatDuration',
          type: 'function',
          desc: '横轴与读数、回撤百分比、时长的写法。',
        },
        {
          name: 'labels',
          type: 'UnderwaterChartLabels',
          desc: '回撤、最大回撤、前高到谷底、恢复、尚未恢复、没有回撤的文字。',
        },
        {
          name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
          type: 'ChartViewProps',
          desc: '同其他图。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧什么都不画。外框尺寸三种状态都不变。',
    '缺数据（#288）：drawdown 可为 null，按 gaps 画（break 断开、connect 连上、maxGap 限长）；最大回撤段只在有数的点里找。height="fill" 时按外框三档让位；联动的一方在左上角写那一刻的回撤。只有一条序列，不设提示框模式与图例。',
    '默认：点阵面加细线，最大回撤段淡底色，谷底标读数。',
    '悬停或聚焦后 ← →：十字线与 LCD tooltip 写时刻与回撤。',
    '到末点还没恢复：恢复一栏写「尚未恢复」，段底色改琥珀。',
    '一直创新高：只留 0 线，头里写「没有回撤」。',
  ],
  donts: [
    '不要把回撤画成实色面：用纹理。',
    '不要在面上用涨跌色：跌色只混进纹理与细线。',
    '不要自己换横轴写法：和权益曲线用同一组 xDomain 与 formatTime，才对得齐。',
  ],
  composition:
    'UnderwaterChart\n  头（标题 · 图例 · 最大回撤 / 前高到谷底 / 恢复 · 表格视图/导出/全屏）\n  图（网格 · 最大回撤段 · 回撤面 · 谷底读数 · 十字线与 LCD tooltip）\n  横轴 · 来源行',
  keys: [
    ['← →', '在图上扫读一点（Shift 三点）'],
    ['Home / End', '扫读到头 / 尾'],
    ['Esc', '清除扫读点'],
  ],
  guidance: {
    aliases: ['Underwater plot', 'Drawdown chart', 'Underwater equity', 'Drawdown periods'],
    use: ['看回撤多深、持续多久、恢复了没有。', '与 equity-curve 叠放，两张图共用横轴。'],
    avoid: ['只要一条曲线加镜像回撤用 equity-curve。', '没有时间的序列（逐笔）也要给每笔的时刻。'],
    a11y: [
      '图头有「表格视图」。',
      '图是 slider，← → 扫读，读屏名里有时刻与回撤。',
      '最大回撤的深度、前高到谷底、恢复用时都写成文字（头里一行），未恢复写「尚未恢复」。',
    ],
  },
} satisfies DocPage
