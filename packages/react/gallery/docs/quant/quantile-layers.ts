// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1670,
  id: 'quantile-layers',
  group: 'quant',
  cardHeight: 700,
  title: 'QuantileLayers 因子分层',
  summary:
    '因子分层累计收益（卡 QuantileLayers）：层号是序数，线色取 --k-heat-1 到 --k-heat-5（中性灰浓度，暗到亮，最高层最亮），不用类别色也不用涨跌色。多空差是点阵纹理面加 ink-100 细线，线尾标最高层与最低层，最高层末点是强调色。悬停一层其余变 40%，点击锁定；扫读出 LCD 提示；底部一行结论（单调性灯加词、各项统计、来源）。图右上三件，表格视图必有。',
  exports: ['QuantileLayers', 'isMonotonic', 'layerLevel', 'quantileRange', 'sortLayers', 'lastFinite'],
  props: [
    {
      part: 'QuantileLayers',
      note: '文字全由 props 传。分层多于 10 不画线，只给表格（卡写改热力图，热力图待做）。',
      rows: [
        { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
        {
          name: 'tooltipMode / gaps',
          type: "'shared' | 'nearest' / GapMode",
          desc: '提示框模式（默认 shared）与缺数据画法。',
        },
        {
          name: 'height / linkGroup / times',
          type: "number | 'fill' / string | null / number[]",
          desc: '绘图区高或填满外框；联动组与每格时刻。',
        },
        {
          name: 'layers',
          type: 'QuantileLayer[]',
          desc: '{ rank, label, points }；points 是累计收益，非有限数是缺口。',
        },
        { name: 'longShort', type: 'number[]', desc: '多空差序列（最高层减最低层）。' },
        { name: 'longShortLabel', type: 'string', desc: '多空差的名字。' },
        {
          name: 'labels',
          type: 'QuantileLayersLabels',
          desc: '读屏名、表格表头、单调性两个词、分层太多的提示、图右上三件的名字。',
        },
        { name: 'formatValue / formatX', type: 'function', desc: '数值与横轴格怎么写（纵轴、提示、表格）。' },
        { name: 'monotonic', type: 'boolean', desc: '单调性结论；不给就按期末累计收益是否随层号严格递增算。' },
        {
          name: 'stats',
          type: '{ key, label, value }[]',
          desc: '结论行的统计（多空年化、换手、样本……），口径由调用方写好。',
        },
        { name: 'source', type: 'ReactNode', desc: '来源一行。' },
        { name: 'onExport / onFullscreen', type: '() => void', desc: '不给就不画那个按钮；表格视图总有。' },
      ],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空图。外框尺寸三种状态都不变。',
    '图表契约（#288）：tooltipMode="nearest" 只给离指针最近的一层；points 与 longShort 可含 null；height="fill" 按外框三档（矮档不画层按钮、右上按钮、结论行）；联动的一方在左上角写各层读数。线尾三个标签按 y 排开不叠，名字中间截断。分层是序数，不用共用图例。',
    '默认：每层一条 2px 线，多空差点阵面垫底，0 线 line-200，最高层末点强调色并标值。',
    '悬停或聚焦一层按钮：其余层变 40%；点击锁定（再点解除）。',
    '指针在图上移动或 ←→ 键：竖线加 LCD 提示，列各层与多空差的值。',
    '单调性：灯加词，通过 / 不通过各一个词，不单靠颜色。',
  ],
  donts: [
    '不要用类别色或涨跌色画分层：层号是序数。',
    '不要给多空线单独上色：用 ink-100 细线或点阵面。',
    '不要超过 10 层画线：线挤成一团，改看表格或热力图。',
  ],
  composition:
    'QuantileLayers\n  ChartActions\n  图（svg：网格 · 点阵面 · 0 线 · 多空线 · 分层线 · 竖线）+ 纵轴刻度 + 线尾标 + 末点 + LcdTooltip\n  层按钮一排\n  结论行 · 来源',
  keys: [
    ['← / →', '扫读一格（Shift 三格），Home / End 到头尾，Esc 清掉'],
    ['Tab / Enter', '层按钮：聚焦时淡出其余，Enter 锁定'],
  ],
  guidance: {
    aliases: ['Quantile returns', 'Factor layers', 'Decile chart', 'Alphalens quantile plot'],
    use: ['因子研究看分层累计收益是否单调。', '检查多空差在样本内外是否稳定。'],
    avoid: ['看分层的收益分布用 ridgeline。', '层数超过 10 改看表格视图或热力图。'],
    a11y: [
      '图头有「表格视图」，列各层与多空差的值。',
      '单调性是灯加词，通过与不通过各一个词。',
      '层按钮用 aria-pressed 报锁定状态；颜色是序数色，层号写在标签里。',
    ],
  },
} satisfies DocPage
