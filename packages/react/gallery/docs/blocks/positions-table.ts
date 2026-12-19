// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3740,
  id: 'positions-table',
  group: 'blocks',
  cardHeight: 380,
  title: 'PositionsTable 持仓表',
  summary:
    '账户四件之一（#104，#103 持仓监控的表）：一行一个持仓，列出品种、方向（多 / 空，文字）、数量、开仓均价、标记价、强平价、强平距离（% 加进度条）、未实现盈亏（金额与 %）、保证金与杠杆；行内「平仓」「止盈止损」只发回调；表尾合计。强平距离近于调用方给的阈值（liquidationWarnPct）时整格换警示色并带图标，再近一半是危险档。同页的 PositionsOrdersTabs 把持仓表与委托表摆进同一个页签外壳。件不认识交易所，不下单。',
  exports: [
    'PositionsTable',
    'PositionsOrdersTabs',
    'liquidationDistance',
    'liquidationFill',
    'liquidationRisk',
    'positionTotals',
    'unrealizedPercent',
  ],
  propParts: [
    { part: 'PositionsTable', note: '持仓 Position 见类型；强平价与盈亏由调用方给，件只算强平距离、风险档与合计。' },
    { part: 'PositionsOrdersTabs', note: 'positions 与 orders 两组属性原样传给两张表。' },
    {
      part: 'liquidationDistance',
      note: '纯函数：多头 (标记价 − 强平价) / 标记价，空头反过来，百分数；无强平价为 null。',
    },
    { part: 'liquidationFill', note: '纯函数：距离在进度条上的填充，0 到 1。' },
    { part: 'liquidationRisk', note: '纯函数：≤ danger 危险、≤ warn 警告、其余安全。' },
    { part: 'positionTotals', note: '纯函数：表尾合计。' },
    { part: 'unrealizedPercent', note: '纯函数：盈亏占保证金的百分比。' },
  ],
  states: [
    '强平距离：安全是灰色进度条；≤ 警示阈值是警告色加三角图标；≤ 阈值一半是危险色加粗；已越过强平价也是危险。无强平价写「—」。',
    '盈亏：金额带正负号，百分比跟在后面；颜色跟 data-updown。',
    '没传 onClose / onSetTpsl 时对应按钮不画；空表写 labels.empty。',
  ],
  donts: [
    '不要在件里下单：平仓全部还是部分、要不要确认，都在调用方回调里做。',
    '不要让件算强平价：各家维持保证金规则不同，由调用方给。',
    '不要只靠颜色表示风险：图标有读屏名，距离是文字。',
  ],
  composition: 'PositionsOrdersTabs\n  Tabs\n  PositionsTable\n    DataGrid\n    表尾合计\n  OrdersTable',
  keys: [
    ['Tab', '在行内按钮之间移动'],
    ['Enter / Space', '触发当前按钮'],
  ],
  guidance: {
    aliases: ['Positions', 'Open positions', '持仓', '仓位列表'],
    use: [
      '合约账户的当前持仓，要一眼看出谁离强平近。',
      'liquidationWarnPct 传你的预警线（默认 10%），再近一半自动是危险档。',
      '要和委托放一起用 PositionsOrdersTabs，页签上带数量。',
    ],
    avoid: ['现货持仓没有强平价，用普通表格即可。', '件不下单：平仓全部还是部分、要不要二次确认放进 onClose 里做。'],
    a11y: [
      '强平风险是图标加文字加颜色三重表达，图标有读屏名。',
      '多空是文字，不只靠颜色。',
      '行内按钮的读屏名带品种。',
    ],
  },
} satisfies DocPage
