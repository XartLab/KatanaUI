// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3750,
  id: 'orders-table',
  group: 'blocks',
  cardHeight: 320,
  title: 'OrdersTable 委托表',
  summary:
    '账户四件之一（#104）：一行一张在途委托：品种、方向（买 / 卖，文字）、类型（限价 / 市价 / 条件）、价格、数量、已成交（数量加进度条）、状态、时间；行内「撤单」；价格旁铅笔进入行内改价：回车提交 onAmend(order, price)，Esc 或失焦取消；表上方「全部撤单」发 onCancelAll(还能撤的单)。市价单与撤单中的单不能改价。件不下单，只发回调。',
  exports: ['OrdersTable', 'amendDecision', 'canAmend', 'canCancel', 'cancellable', 'fillRatio', 'parseAmendPrice'],
  propParts: [
    { part: 'OrdersTable', note: '委托 Order 见类型；status 是调用方归好的四档。' },
    { part: 'amendDecision', note: '纯函数：回车时提交、只关框还是留在框里。' },
    { part: 'canAmend', note: '纯函数：能否改价。' },
    { part: 'canCancel', note: '纯函数：能否撤单。' },
    { part: 'cancellable', note: '纯函数：「全部撤单」的范围。' },
    { part: 'fillRatio', note: '纯函数：已成交占比，0 到 1。' },
    { part: 'parseAmendPrice', note: '纯函数：改价框文字转正的有限数。' },
  ],
  states: [
    '改价：点铅笔，价格格换成输入框并全选；Enter 提交（价格没变只关框），Esc 或失焦取消，非法输入标红。',
    '撤单中：状态标签变警告色，撤单按钮进行中（Button pending：满 300ms 出转圈、再按无效、字与宽不变，不再置灰），没有铅笔。',
    '没传 onCancel / onAmend / onCancelAll 时对应控件不画；空表写 labels.empty。',
  ],
  donts: ['不要在件里等交易所回报：发出回调后由调用方改状态。', '不要做成点一下就提交的改价：回车才提交。'],
  composition:
    'OrdersTable\n  统计与「全部撤单」\n  DataGrid\n    行：品种 | 买卖 | 类型 | 价格 | 数量 | 已成交 | 状态 | 时间 | 撤单',
  keys: [
    ['Enter', '改价框里：提交新价'],
    ['Esc', '改价框里：取消'],
    ['Tab', '在行内按钮之间移动'],
  ],
  guidance: {
    aliases: ['Open orders', 'Order list', '委托', '当前委托'],
    use: ['在途委托：撤单、改价、全部撤单。', '改价只发回调：回车提交新价，Esc 取消。'],
    avoid: ['成交历史用普通表格，这里只放还能操作的单。', '不要在件里等交易所回报，发出回调后由调用方改 status。'],
    a11y: [
      '改价输入框的读屏名带品种；非法输入有文字提示。',
      '买卖、状态都是文字。',
      '撤单中的单，撤单钮是进行中（Button pending）：aria-busy、aria-disabled，再按无效，键盘仍能到，不再置灰。',
      '改价框在输入法组字时（isComposing 或 keyCode 229）Enter 不提交、Esc 不取消，选字上屏不会误改单。',
    ],
  },
} satisfies DocPage
