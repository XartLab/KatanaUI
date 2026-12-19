// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1270,
  id: 'portfolio-run-grid',
  group: 'blocks',
  cardHeight: 420,
  title: 'PortfolioRunGrid 组合运行表',
  summary:
    '前向测试的主表：一个策略跑在一组品种上，每个品种一行——持仓、浮动盈亏、已实现盈亏、占用风险资金、权益贡献、状态（灯加文字：运行 / 暂停 / 停新开 / 断流），行内「暂停 / 恢复」与「平掉这个品种」；顶上一行组合汇总（权益、可用资金、购买力、回撤，LCD 读数）。暂停的行整行变琥珀色、按钮换成「恢复」，「平掉」仍可点；空仓的行「平掉」灰掉。底座是 DataGrid 的只读表。动作只把被点的那一行交给调用方，件不下单、不认识任何引擎或交易所。功能参照 MultiCharts Portfolio Trader 的 Forward Testing 窗口（2026-11-21 读官方页面，界面细节未实看，待核对）。演示数据是编的。',
  exports: ['PortfolioRunGrid'],
  propParts: [
    {
      part: 'PortfolioRunGrid',
      note: '数据、数字格式与全部文字由调用方传，包里没有语言与币种。onPause / onResume / onClose 收到被点的那一行（PortfolioRunRow）；没给对应回调，那个按钮灰掉。format 与 labels 要稳定的引用，换了就重建列。',
    },
  ],
  states: [
    '运行：绿灯加「运行」，行是普通底色。',
    '暂停：琥珀灯、行底与左条变琥珀，按钮由「暂停」换成「恢复」；「平掉」照常可点。',
    '停新开：强调色灯，行左一道强调色条；不再开新仓、已有仓位照常管理。',
    '断流：红灯，行底与左条变红；暂停与平掉仍可点。',
    '空仓：持仓为 0 的行「平掉」灰掉。',
    '汇总项为 null：读数写「—」；回撤为负数时走跌色。',
    '没有品种：表下面写 labels.empty。',
  ],
  donts: [
    '不要指望件去下单或平仓：它只发回调，下单与确认在调用方。',
    '不要只靠灯色表达状态：状态格永远带文字。',
    '要看回测结果用 StrategyReport；这里是正在运行的品种。',
    '不要把品种之外的东西（账户、策略）塞进行里；一行就是一个品种。',
  ],
  composition:
    'PortfolioRunGrid\n  div（汇总，role=group）\n    Lcd × 4\n  DataGrid（只读表）\n    Led + 状态文字\n    Button × 2（暂停 / 恢复、平掉）',
  keys: [
    ['Tab', '在各行的按钮间依次移动'],
    ['Enter / Space', '触发聚焦的按钮'],
  ],
  guidance: {
    aliases: ['Portfolio trader', 'Forward test window', 'Strategy run table', 'Position monitor'],
    use: [
      '前向测试时一眼看每个品种的持仓、盈亏、风险占用与运行状态。',
      '要暂停某个品种或平掉它，又不想进每个品种各自的页面。',
    ],
    avoid: ['回测完看绩效，用 strategy-report。', '要下单，用 order-ticket；这里的按钮只发回调。'],
    a11y: [
      '外层是带名字的只读表（role=table），品种是行标题；汇总是 role=group。',
      '按钮的读屏名带品种（「暂停 DEMO-A」），读屏分得清是哪一行。',
      '状态是灯加文字，不只靠颜色；暂停行的底色与左条是额外提示。',
      '按钮是原生 button，Tab 依次到达，Enter 与 Space 触发。',
    ],
  },
} satisfies DocPage
