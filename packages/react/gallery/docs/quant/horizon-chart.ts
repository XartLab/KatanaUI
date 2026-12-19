// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 900,
  id: 'horizon-chart',
  group: 'quant',
  cardHeight: 360,
  title: 'HorizonChart 地平线图',
  summary:
    '十几个品种的日内收益叠成窄带，一屏看完：每行把正负值折成几条叠起来的带，颜色越深值越大，正负用发散色（涨跌色只给右边的数）。所有行共用一个扫读位置，指针所在的那一行出 LCD 窗；右上有表格视图。功能参照 Arc 的 Horizon chart。',
  exports: ['HorizonChart'],
  props: [
    {
      part: 'HorizonChart',
      note: '每行一个 svg（viewBox，竖向是像素），右边一列写值：没选中写最新值，选中后写那一格。各行点数应当相同，短的行末尾当没有值。',
      rows: [
        {
          name: 'loading / error / emptyText',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约），没有行时留 120px 的框。',
        },
        { name: 'tooltipMode', type: "'nearest' | 'shared'", default: "'nearest'", desc: 'shared 一个窗列全部行。' },
        {
          name: 'gaps / linkGroup / times',
          type: 'GapMode / string | null / number[]',
          desc: '缺数据画法、联动组与每格时刻。',
        },
        { name: 'rows', type: '{ key, label, values }[]', desc: '每行一个品种：名字与从旧到新的值（带正负）。' },
        { name: 'label', type: 'string', desc: '整张图的读屏名（必填）。' },
        {
          name: 'formatValue',
          type: '(value: number) => string',
          desc: '右边一列的值写成什么字，正负号由调用方定。',
        },
        { name: 'formatX', type: '(index: number) => string', desc: '读数行写第几个点是什么时间；不给没有读数行。' },
        {
          name: 'bands',
          type: 'number',
          default: '3',
          desc: '几条带（待核对：Heer 等《Sizing the Horizon》比较过 2 到 4 带，没读到原文结论）。',
        },
        {
          name: 'scale',
          type: "'shared' | 'row'",
          default: "'shared'",
          desc: 'shared：所有行同一把满刻度，行与行可比；row：每行各用自己的最大值，只看形状。',
        },
        { name: 'max', type: 'number', desc: '固定满刻度；不给按数据算。' },
        { name: 'rowHeight', type: 'number', default: '24', desc: '一行高（px）。' },
        {
          name: 'actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen',
          type: 'SeriesTableViewProps',
          desc: '三个图工具的名字、表格视图的读屏名与第一列（横轴位置）的列头（其余列头是各行的名字）、来源一行、导出与全屏的回调。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空图。外框尺寸三种状态都不变。',
    '图表契约（#288）：tooltipMode="shared" 在指针那一行出一个窗列全部行，nearest（默认，同以前）只给那一行；values 里的 null 让那一段带断开、右边一列写「—」；联动的一方不出窗，每行画线、右边一列就是那一刻的读数。行名中间截断（保留末 8 个字）。不接图例与变矮三档（高度由行数定）。',
    '默认：每行正值的带在基线上方叠起、负值的带同一基线叠起（发散色），右边写最新值。',
    '扫读：每行同一根竖线，右边一列写那一格的值，读数行写时间；指针所在的那一行出 LCD 窗。',
    '表格视图：一行一个横轴位置、一列一行序列。',
    '共用刻度：小行只有浅带；各自刻度：每行都填满。',
    '一行全是 0 或没数据：画成空行，值写「—」或 0。',
  ],
  donts: [
    '不要拿它读精确值：颜色深浅只是量级，精确值在右边一列与读数里。',
    '不要在 scale 为 row 时比较不同行的高低：每行的满刻度不一样。',
    '不要超过十来行：行高 24px，几十行用 SmallMultiples 或表。',
  ],
  composition:
    'HorizonChart\n  右上三件（表格视图 · 导出 · 全屏）\n  div[role=group]\n    每行：名字 · 窄带 svg（正、负各 bands 条 path）· 十字线 · LCD 窗（指针所在行）· 值\n  读数行（aria-live）· 来源行',
  keys: [
    ['← →', '选中前后一格；没选中时先落到最新一格'],
    ['Shift + ← →', '一次三格'],
    ['Home / End', '第一格 / 最后一格'],
    ['Esc', '清掉选中'],
  ],
  guidance: {
    aliases: ['Horizon graph', 'Stacked band chart', 'Heat strip', 'Time series small multiples'],
    use: ['盘中十几个品种的收益叠成窄带，一屏对比。', '板块或因子的日内走势一览。'],
    avoid: ['超过十来行用 small-multiples 或表。', '要读精确值时看右列读数，不要看颜色深浅。'],
    a11y: [
      '图有读屏名，扫读读数行用 aria-live 播报。',
      '每行右侧写最新值与扫读值，不靠颜色深浅。',
      '此图没有表格视图。',
    ],
  },
} satisfies DocPage
