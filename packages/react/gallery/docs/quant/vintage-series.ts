// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1870,
  id: 'vintage-series',
  group: 'quant',
  cardHeight: 760,
  title: 'VintageSeries 按发布时间的宏观序列',
  summary:
    '宏观序列按发布时间（point-in-time）画，避免把后来修订的数当成当时已知（框架第十节的要求）。横轴是统计期，同一期有一串发布值（首次发布、每次修订）：一条实线是「当时已知值」（默认每期的首次发布值；给 asOf 就是截至那一刻已知的最后一次发布，那时还没发布的期不画），一条灰虚线是「最新修订值」，上面一排分段按钮切「当时已知值 / 最新修订值 / 两条都看」。每次发布画一个点（空心是当时已知，灰点是最新，更小的是中间的修订），同一期的点之间连细竖线，线长就是修订幅度；下面一条小图画每期修订了多少（最新 − 首次，涨跌发散阶，没修订过的期不画）。顶上四个读数：修订过的期数、平均绝对修订、平均修订方向（正是后来普遍上修）、最大一次。坐标、网格、十字线与 LCD 读数复用 SeriesExplorer 的那套，键位同它。演示数据是固定种子合成的虚构月度同比，页上与小标都写明。',
  exports: ['VintageSeries', 'normalizeVintages', 'knownAt', 'knownValue', 'revisionStats', 'vintageExtent'],
  props: [
    {
      part: 'VintageSeries',
      note: '文字与格式全由 props 传，件不认识任何统计口径。主图高 chartHeight，下面修订小图固定 64px；统计期不超过 72 个时才画发布点，更多只留线与修订竖线。',
      rows: [
        { name: 'loading / error', type: 'ChartStatusProps', desc: '三种状态（图表契约）；空态用 labels.empty。' },
        { name: 'chartHeight', type: "number | 'fill'", default: '220', desc: '主图高；fill 按外框三档让位。' },
        { name: 'linkGroup', type: 'string | null', desc: '联动组，按 period 对齐。' },
        {
          name: 'observations',
          type: 'VintageObservation[]',
          desc: '{ period, releases: { at, value, note? }[] }。period 是统计期（毫秒，UTC），at 是这个值发布的时刻；不用排序，件整理（同一期给两次会合并，非有限数丢掉）。',
        },
        {
          name: 'labels',
          type: 'VintageSeriesLabels',
          desc: '全部文字：读屏名、三个切换项、修订小图名、读数行名、四个读数名、空态。',
        },
        {
          name: 'formatPeriod / formatAt',
          type: '(ms) => string',
          desc: '统计期与发布时刻怎么写；时区与语言由调用方定。',
        },
        { name: 'formatValue / formatDelta', type: '(number) => string', desc: '值与带正负号的变化怎么写。' },
        {
          name: 'asOf',
          type: 'number',
          desc: '「当时已知」取截至这一刻的最后一次发布；不给取每期首次发布值。「最新修订值」不受它影响（它就是事后看到的）。',
        },
        { name: 'defaultMode', type: "'known' | 'latest' | 'both'", default: 'both', desc: '起始看哪条线。' },
        {
          name: 'chartHeight / badge',
          type: 'number / string',
          default: '220',
          desc: '主图高（px）；右上小标，如「演示数据」。',
        },
        {
          name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
          type: 'ChartViewProps',
          desc: '同其他图；表格视图每次发布一行（五列：统计期、发布时刻、值、较上次、较首次）。',
        },
      ],
    },
    {
      part: 'normalizeVintages / knownAt / knownValue / revisionStats',
      note: '整理发布值、取某一刻已知的值、统计修订的纯函数；调用方想在别处出同样的数可以直接调。只发布过一次的期修订是 null，不写成 0。',
      rows: [],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 labels.empty（以前缩成一行字）。外框尺寸三种状态都不变。',
    'chartHeight="fill"（#288）时按外框三档：50–160 不画切换钮、四个读数、修订小图与图例；<50 只画两条线。联动按统计期 period 的时刻对齐，联动的一方在左上角写当时已知值与最新修订值。不接提示框模式与图例（提示窗列的是历次发布、切换钮就是图例）。',
    '只发布过一次的期：只有一个点，没有修订竖线，修订小图里没有它的柱。',
    '给了 asOf：那一刻还没发布的期，「当时已知」线在那里断开，读数里写 labels.notYet。',
    '修订小图：最新高于首次是涨色柱、低于是跌色柱，零线以上以下对称不拉伸；没有任何修订时是一条零线。',
    '没有数据写 labels.empty。',
  ],
  donts: [
    '不要把「最新修订值」当成当时已知拿去回测或写成当时的判断：那是偷看未来。',
    '不要只传最新值：件要的是每次发布的值与发布时刻。',
    '不要把演示数据当真实统计。',
  ],
  composition:
    'VintageSeries\n  ToggleGroup（当时已知值 / 最新修订值 / 两条都看）· 小标 · 图右上三件\n  dl（四个修订读数）\n  role=slider 的图\n    主图 svg（网格 · 修订竖线 · 两条线）· 纵轴刻度 · 发布点（HTML 小点）· 十字线 · LcdTooltip\n    修订小图 svg（零线 · 柱）\n  横轴 · 图例',
  keys: [
    ['← / →', '逐期走，十字线与读数跟着'],
    ['Shift + ← / →', '一次走三期'],
    ['Home / End', '第一期 / 最后一期'],
    ['Esc', '清掉十字线'],
  ],
  guidance: {
    aliases: ['Point-in-time series', 'Vintage data', 'ALFRED vintages', 'Revision chart'],
    use: ['回测宏观因子时只用当时已知的值，避免偷看未来。', '看某个指标被修订了多少、往哪个方向。'],
    avoid: ['不涉及修订的普通序列用 brush-chart。', '没有发布时刻的数据别传，件要每次发布的值与时刻。'],
    a11y: [
      '图头有「表格视图」。',
      '十字线是 role="slider"，有读屏名与 aria-valuenow。',
      '修订柱带符号与数，空心点、灰点各有图例，不只靠颜色。',
    ],
  },
} satisfies DocPage
