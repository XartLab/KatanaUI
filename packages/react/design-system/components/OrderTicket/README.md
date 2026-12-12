# OrderTicket

版式照 OKX 的下单面板：顶上开仓 / 平仓（双向持仓时），一条保证金模式与杠杆，文字页签的限价 / 市价；下面买、卖两栏并排，每栏自己的价格（带「最优价」）、仓位框、0–100% 滑杆、可用与可开、勾选后原地展开的止盈止损、整宽的下单钮（买用涨色、卖用跌色），钮下列出张数、保证金、订单价值、开平手续费、总占用、预估强平价、保本价、止盈止损盈亏与盈亏比；底部费率与计算器。面板窄于 560px 时改成买 / 卖切换、一次一栏。仓位框可按成本 / 数量 / 风险三种填法：按成本时名义价值 = 成本 ÷（1/杠杆 + 开仓费率 + 平仓费率），数量向下取整，改杠杆成本不变。面板只算和显示，账户、费率、规格由调用方传，下单是 onSubmit。OKX 与 ATAS 的页面 2026-11-19 读，实现原创。

## Provide

`*` marks a required prop.

### OrderTicket

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `instrument` * | `OrderTicketInstrument` | — | Contract spec and display names. |
| `account` * | `OrderTicketAccount` | — | Balance, fee rates, maintenance margin rate and any held position. |
| `market` * | `OrderTicketMarket` | — | Last price, best bid / ask and the price limits. |
| `maxLeverage` | `number` | — | Highest leverage allowed; leave out for spot and unlevered venues, which hides the leverage controls. |
| `defaultLeverage` | `number` | `1` | Starting leverage. |
| `marginModes` | `readonly MarginMode[]` | — | Margin modes on offer; leave out to hide the selector. |
| `hedged` | `boolean` | `false` | Long / short (hedge) position mode: shows the Open / Close switch; Close orders are reduce-only. |
| `defaultSide` | `OrderSide` | `'buy'` | The side the exit templates fill for (templates are percent distances, and take-profit sits above the entry only for a long). |
| `defaultSizingMode` | `SizingMode` | `'cost'` | How the size box is read at first: cost (default), quantity or risk. |
| `defaultAmount` | `string` | `''` | Starting text of the size box. |
| `defaultExits` | `Partial<Record<OrderSide, { takeProfit?: string; stopLoss?: string }>>` | — | Starting take-profit and stop-loss prices; giving either opens the exits section (the buy entry wins when both sides are given). |
| `includeCloseFee` | `boolean` | `true` | Count the estimated closing fee in the cost. |
| `exitTemplates` | `readonly ExitTemplate[]` | — | Saved exit templates, as percent distances from the entry. |
| `stopCustody` | `StopCustody` | `'venue'` | Where stops live: held by the venue, or triggered locally. |
| `triggerPriceTypes` | `readonly TriggerPriceType[]` | — | Trigger prices the venue accepts for TP / SL, first is the default; leave out to hide the selector. |
| `price` | `Partial<Record<OrderSide, string>>` | — | Limit price text (controlled), such as a level clicked in an order book. |
| `defaultPrice` | `Partial<Record<OrderSide, string>>` | — | Uncontrolled: starting limit price text; defaults to the last price on the tick. |
| `onPriceChange` | `(price: string, side: OrderSide) => void` | — | Called with the new text when the price box is typed in, stepped or the best-price button is pressed (once per side, so callers that kept two prices stay in step). |
| `locked` | `boolean` | `false` | Trading is locked: both submit buttons are disabled, the panel still computes and keeps what was typed. |
| `lockedReason` | `string` | — | Why trading is locked, written under the buttons and read as their description; shown only while locked, its line kept reserved while unlocked. |
| `submitting` | `boolean \| OrderSide` | — | An order is on its way: true for both buttons, or the side being sent. |
| `labels` * | `OrderTicketLabels` | — | All visible text and accessible names. |
| `locale` | `string` | — | BCP 47 tag for number formatting, defaults to the browser language. |
| `onSubmit` * | `(order: OrderDraft) => void` | — | Called with the order when a submit button is clicked. |
| `onLeverageChange` | `(leverage: number) => void` | — | Called when the leverage changes. |
| `onMarginModeChange` | `(mode: MarginMode) => void` | — | Called when the margin mode changes. |
| `onOpenCalculator` | `() => void` | — | Called when the calculator button is clicked; leave out to hide the button. |
| `onOpenPositionBuilder` | `() => void` | — | Called when the position builder button is clicked; leave out (or leave `labels.positionBuilder` out) to hide it. |
| `onTransfer` | `() => void` | — | Called when the plus next to the available balance is clicked (deposit / transfer); leave out to hide it. |
| `onOpenHelp` | `() => void` | — | Called when the help icon next to the order type tabs is clicked (explain limit and market orders); leave out (or leave `labels.help` out) to hide it. |
| `className` | `string` | — | Extra class name on the panel. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { OrderTicket, type OrderDraft, type OrderTicketLabels } from '@katana-ui/react/blocks'

export const ORDER_TICKET_LABELS: OrderTicketLabels = {
  action: 'Open or close',
  actions: { open: 'Open', close: 'Close' },
  side: 'Side',
  buy: 'Long',
  sell: 'Short',
  marginMode: 'Margin mode',
  marginModes: { cross: 'Cross', isolated: 'Isolated' },
  leverage: 'Leverage',
  orderType: 'Order type',
  orderTypes: { limit: 'Limit', market: 'Market' },
  price: 'Price',
  marketPrice: 'Market',
  best: 'BBO',
  sizingMode: 'Size by',
  sizingModes: { cost: 'Cost', quantity: 'Quantity', risk: 'Risk' },
  percent: 'Percent of available',
  available: 'Available',
  maxOpen: { buy: 'Max long', sell: 'Max short' },
  exits: 'TP / SL',
  exitTemplate: 'Exit template',
  noTemplate: 'No template',
  takeProfit: 'Take profit',
  stopLoss: 'Stop loss',
  custody: { venue: 'Held by exchange', local: 'Local trigger' },
  exitUnits: { change: 'Change %', roe: 'ROE %', pnl: 'PnL' },
  exitUnit: 'TP / SL unit',
  triggerPrice: 'Trigger',
  triggerPrices: { last: 'Last', mark: 'Mark', index: 'Index' },
  exitSides: { buy: 'Long', sell: 'Short' },
  size: 'Size',
  notional: 'Notional',
  margin: 'Margin',
  fees: 'Fees (open + close)',
  cost: 'Total cost',
  liquidation: 'Liq. price',
  estimate: 'est.',
  breakeven: 'Breakeven',
  rewardRisk: 'Reward : risk',
  averageAfter: 'Position after fill',
  issues: {
    'below-min': 'Below the minimum order size',
    'exceeds-available': 'Costs more than the available balance',
    'no-stop': 'Sizing by risk needs a stop-loss price',
    'stop-wrong-side': 'The stop loss is on the profit side of the entry',
  },
  submit: { buy: 'Open long', sell: 'Open short' },
  submitClose: { buy: 'Close short', sell: 'Close long' },
  feeRate: 'Fees',
  calculator: 'Calculator',
  contractValue: 'Value per contract',
  maxBuyPrice: 'Max buy',
  minSellPrice: 'Min sell',
  positionBuilder: 'Position builder',
  transfer: 'Add funds',
  help: 'About order types',
  stepUp: 'Raise price one tick',
  stepDown: 'Lower price one tick',
}

// Demo numbers, not live data: a BTCUSDT perpetual where one contract is 0.01 BTC.
export function OrderTicketUsage() {
  const [last, setLast] = useState<OrderDraft>()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <OrderTicket
        instrument={{
          symbol: 'BTC-USDT-SWAP',
          base: 'BTC',
          quote: 'USDT',
          contractValue: 0.01,
          lotSize: 0.01,
          minSize: 0.01,
          tickSize: 0.1,
          sizeUnit: 'Cont',
        }}
        account={{ available: 250, fees: { open: 0.0005, close: 0.0005 }, maintenanceMarginRate: 0.004 }}
        market={{ last: 60000, bid: 59999.9, ask: 60000.1, maxBuy: 61200, minSell: 58800 }}
        maxLeverage={125}
        defaultLeverage={100}
        marginModes={['isolated', 'cross']}
        hedged
        defaultAmount="10"
        defaultExits={{ buy: { takeProfit: '61200', stopLoss: '59700' } }}
        triggerPriceTypes={['last', 'mark', 'index']}
        exitTemplates={[
          { id: 'scalp', name: 'Scalp · TP 1% / SL 0.5%', takeProfit: 0.01, stopLoss: 0.005 },
          { id: 'swing', name: 'Swing · TP 6% / SL 2%', takeProfit: 0.06, stopLoss: 0.02 },
        ]}
        labels={ORDER_TICKET_LABELS}
        locale="en-US"
        onSubmit={setLast}
        onOpenCalculator={() => undefined}
        onOpenPositionBuilder={() => undefined}
        onTransfer={() => undefined}
        onOpenHelp={() => undefined}
      />
      {last ? (
        <output className="k-text-caption text-ink-3">
          {last.reduceOnly ? 'close' : 'open'} {last.side} {last.contracts} @ {last.price ?? 'market'}
        </output>
      ) : null}
    </div>
  )
}
```

## States

- 没填数量：读数全是 0，提交钮禁用，不报错。
- 不足最小下单量 / 超过可用：仓位框红边，下面一行 role=alert 写原因，提交钮禁用。
- 按风险：止盈止损一栏强制展开；没填止损或止损填在盈利一侧，止损框红边并写原因。
- 平仓页（hedged）：仓位只按数量填，没有滑杆、止盈止损与保证金，钮上的字是平空 / 平多，onSubmit 的 reduceOnly 为 true。
- 窄于 560px：两栏并不下，顶上出现买 / 卖切换，只显示选中的一栏。
- 市价：价格框灰掉写 labels.marketPrice，按对手价（买看卖一、卖看买一）算。
- 没给 maxLeverage（现货、A 股）：杠杆与保证金模式不显示，保证金与强平价两行不显示，等于「按金额买」。
- stopCustody=local：止盈止损栏右上写「本机触发」并用警示色；venue 写「交易所托管」。
- 受控价格（price / onPriceChange，#176）：两栏的价格框显示 price 里各自那一份，打字或点最优价回调 onPriceChange(字, 方向)；没给的一栏照旧自己管，defaultPrice 是不受控时一开始的字。订单簿点一档时调用方把两栏都写成这档价。
- locked（#176）：两个下单钮都灰掉（disabled），lockedReason 写在钮下、警示色加锁形图标，钮经 aria-describedby 读到它；面板照样算数，填的数都留着。

## Don't

- 不要在面板里取账户或下单：数据由调用方传，onSubmit 里走自己的执行网关。
- 强平价是单仓逐仓的近似，标着「预估」；全仓或交易所给了精确值时，不要拿这个数当准。
- 币本位（反向）合约不要用它算，公式只对正向合约与现货成立。
- 账户级风控（日亏线、连亏次数）不放进这里。

## Composition

```
OrderTicket
  ToggleGroup（开仓 / 平仓）
  ToggleGroup sm（保证金模式）· 杠杆框
  Tabs · TabsList line（限价 / 市价）
  买栏 · 卖栏（各一份）
    价格框 · Button（最优价）
    Select（填法）· 仓位框 · Slider（0–100%）
    可用 · 可开
    Checkbox（止盈止损）· Select（出场模板）· 止盈框 · 止损框
    下单钮 · 锁住原因（locked 时）
    读数（dl）
  费率 · Button（计算器）
```

## Keyboard

- `Tab`：开平、保证金模式、杠杆、委托类型，然后买栏从上到下、再卖栏从上到下
- `← →`：在滑杆上按 1% 调仓位
- `Space`：在止盈止损的勾选框上展开或收起
- `← →`：在委托类型页签间移动
- `Enter`：在开平、最优价、下单钮上触发
