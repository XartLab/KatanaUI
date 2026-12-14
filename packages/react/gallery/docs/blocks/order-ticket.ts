// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1990,
  id: 'order-ticket',
  group: 'blocks',
  cardHeight: 620,
  title: 'OrderTicket 下单面板',
  summary:
    '版式照 OKX 的下单面板：顶上开仓 / 平仓（双向持仓时），一条保证金模式与杠杆，文字页签的限价 / 市价；下面买、卖两栏并排，每栏自己的价格（带「最优价」）、仓位框、0–100% 滑杆、可用与可开、勾选后原地展开的止盈止损、整宽的下单钮（买用涨色、卖用跌色），钮下列出张数、保证金、订单价值、开平手续费、总占用、预估强平价、保本价、止盈止损盈亏与盈亏比；底部费率与计算器。面板窄于 560px 时改成买 / 卖切换、一次一栏。仓位框可按成本 / 数量 / 风险三种填法：按成本时名义价值 = 成本 ÷（1/杠杆 + 开仓费率 + 平仓费率），数量向下取整，改杠杆成本不变。面板只算和显示，账户、费率、规格由调用方传，下单是 onSubmit。OKX 与 ATAS 的页面 2026-11-19 读，实现原创。',
  exports: [
    'OrderTicket',
    'computeSizing',
    'contractsForCost',
    'contractsForRisk',
    'exitPnl',
    'breakevenPrice',
    'liquidationPrice',
    'floorToStep',
  ],
  propParts: [{ part: 'OrderTicket' }],
  states: [
    '没填数量：读数全是 0，提交钮禁用，不报错。',
    '不足最小下单量 / 超过可用：仓位框红边，下面一行 role=alert 写原因，提交钮禁用。',
    '按风险：止盈止损一栏强制展开；没填止损或止损填在盈利一侧，止损框红边并写原因。',
    '平仓页（hedged）：仓位只按数量填，没有滑杆、止盈止损与保证金，钮上的字是平空 / 平多，onSubmit 的 reduceOnly 为 true。',
    '窄于 560px：两栏并不下，顶上出现买 / 卖切换，只显示选中的一栏。',
    '市价：价格框灰掉写 labels.marketPrice，按对手价（买看卖一、卖看买一）算。',
    '没给 maxLeverage（现货、A 股）：杠杆与保证金模式不显示，保证金与强平价两行不显示，等于「按金额买」。',
    'stopCustody=local：止盈止损栏右上写「本机触发」并用警示色；venue 写「交易所托管」。',
    '受控价格（price / onPriceChange，#176）：两栏的价格框显示 price 里各自那一份，打字或点最优价回调 onPriceChange(字, 方向)；没给的一栏照旧自己管，defaultPrice 是不受控时一开始的字。订单簿点一档时调用方把两栏都写成这档价。',
    'locked（#176）：两个下单钮都灰掉（disabled），lockedReason 写在钮下、警示色加锁形图标，钮经 aria-describedby 读到它；面板照样算数，填的数都留着。',
  ],
  donts: [
    '不要在面板里取账户或下单：数据由调用方传，onSubmit 里走自己的执行网关。',
    '强平价是单仓逐仓的近似，标着「预估」；全仓或交易所给了精确值时，不要拿这个数当准。',
    '币本位（反向）合约不要用它算，公式只对正向合约与现货成立。',
    '账户级风控（日亏线、连亏次数）不放进这里。',
  ],
  composition:
    'OrderTicket\n  ToggleGroup（开仓 / 平仓）\n  ToggleGroup sm（保证金模式）· 杠杆框\n  Tabs · TabsList line（限价 / 市价）\n  买栏 · 卖栏（各一份）\n    价格框 · Button（最优价）\n    Select（填法）· 仓位框 · Slider（0–100%）\n    可用 · 可开\n    Checkbox（止盈止损）· Select（出场模板）· 止盈框 · 止损框\n    下单钮 · 锁住原因（locked 时）\n    读数（dl）\n  费率 · Button（计算器）',
  keys: [
    ['Tab', '开平、保证金模式、杠杆、委托类型，然后买栏从上到下、再卖栏从上到下'],
    ['← →', '在滑杆上按 1% 调仓位'],
    ['Space', '在止盈止损的勾选框上展开或收起'],
    ['← →', '在委托类型页签间移动'],
    ['Enter', '在开平、最优价、下单钮上触发'],
  ],
} satisfies DocPage
