// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { LinkGroupProvider, createLinkHub } from '../lib/link-group.tsx'
import { DepthChart, type DepthChartLabels } from './depth-chart/depth-chart.tsx'
import { buildOrderBook, hoveredBookRow } from './order-book/order-book-model.ts'
import { OrderBook, type OrderBookLabels } from './order-book/order-book.tsx'
import { OrderTicket, type OrderTicketLabels } from './order-ticket.tsx'

const BIDS = [
  { price: 90800, size: 1.5 },
  { price: 90790, size: 2.0 },
  { price: 90780, size: 3.0 },
]
const ASKS = [
  { price: 90810, size: 1.2 },
  { price: 90820, size: 2.5 },
  { price: 90830, size: 4.0 },
]

const BOOK_LABELS: OrderBookLabels = {
  list: 'Order book',
  modes: { group: 'Mode', both: 'Both', bids: 'Bids', asks: 'Asks' },
  tick: 'Tick',
  columns: { price: 'Price', size: 'Size', total: 'Total' },
  bid: 'Bid',
  ask: 'Ask',
  spread: 'Spread',
  share: (b, a) => `${b}/${a}`,
  empty: 'Empty',
}

const DEPTH_LABELS: DepthChartLabels = {
  chart: 'Depth',
  bid: 'Bid',
  ask: 'Ask',
  mid: 'Mid',
  total: 'Total',
  offset: 'Offset',
  empty: 'Empty',
}

const TICKET_LABELS: OrderTicketLabels = {
  action: 'Action',
  actions: { open: 'Open', close: 'Close' },
  side: 'Side',
  buy: 'Long',
  sell: 'Short',
  marginMode: 'Margin',
  marginModes: { cross: 'Cross', isolated: 'Isolated' },
  leverage: 'Leverage',
  orderType: 'Type',
  orderTypes: { limit: 'Limit', market: 'Market' },
  price: 'Price',
  marketPrice: 'Market',
  best: 'BBO',
  hoveredPrice: 'Hover',
  sizingMode: 'Size by',
  sizingModes: { cost: 'Cost', quantity: 'Qty', risk: 'Risk' },
  percent: 'Percent',
  available: 'Available',
  maxOpen: { buy: 'Max long', sell: 'Max short' },
  exits: 'TP / SL',
  exitTemplate: 'Template',
  noTemplate: 'None',
  takeProfit: 'TP',
  stopLoss: 'SL',
  custody: { venue: 'Venue', local: 'Local' },
  size: 'Size',
  notional: 'Notional',
  margin: 'Margin',
  fees: 'Fees',
  cost: 'Cost',
  liquidation: 'Liq',
  estimate: 'est.',
  breakeven: 'BE',
  rewardRisk: 'R:R',
  averageAfter: 'Avg',
  issues: {
    'below-min': 'Too small',
    'exceeds-available': 'No balance',
    'no-stop': 'Need SL',
    'stop-wrong-side': 'Wrong side',
  },
  submit: { buy: 'Open long', sell: 'Open short' },
  submitClose: { buy: 'Close short', sell: 'Close long' },
  feeRate: 'Fees',
  calculator: 'Calc',
}

describe('hoveredBookRow', () => {
  it('matches merged bid/ask buckets and ignores mid-spread prices', () => {
    const model = buildOrderBook(BIDS, ASKS, { tick: 10, rows: 5, priceDecimals: 1, sizeDecimals: 2 })
    expect(hoveredBookRow(model, 90814.2, 10, 1)).toEqual({ side: 'ask', price: 90820 })
    expect(hoveredBookRow(model, 90810, 10, 1)).toEqual({ side: 'ask', price: 90810 })
    expect(hoveredBookRow(model, 90797.4, 10, 1)).toEqual({ side: 'bid', price: 90790 })
    expect(hoveredBookRow(model, 90805, 10, 1)).toBeNull()
    expect(hoveredBookRow(model, 99999, 10, 1)).toBeNull()
    expect(hoveredBookRow(model, null, 10, 1)).toBeNull()
  })
})

describe('hoverPrice link group across OrderBook, DepthChart, and OrderTicket', () => {
  it('highlights matching row in OrderBook, draws crosshair in DepthChart, and shows read-only hover price in OrderTicket', () => {
    const hub = createLinkHub({ A: { hoverPrice: 90814.2 } })
    const html = renderToStaticMarkup(
      <LinkGroupProvider hub={hub} dataLink="A">
        <OrderBook bids={BIDS} asks={ASKS} tick={10} priceDecimals={1} sizeDecimals={2} labels={BOOK_LABELS} />
        <DepthChart bids={BIDS} asks={ASKS} priceDecimals={1} sizeDecimals={2} labels={DEPTH_LABELS} />
        <OrderTicket
          instrument={{
            symbol: 'BTCUSDT',
            base: 'BTC',
            quote: 'USDT',
            contractValue: 0.01,
            lotSize: 0.01,
            minSize: 0.01,
            tickSize: 0.1,
            sizeUnit: 'Cont',
          }}
          account={{ available: 1000, fees: { open: 0.0005, close: 0.0005 } }}
          market={{ last: 90805, bid: 90800, ask: 90810 }}
          labels={TICKET_LABELS}
          locale="en-US"
          onSubmit={() => undefined}
        />
      </LinkGroupProvider>,
    )

    expect(html).toContain('data-price="90820" data-linked-hover="true"')
    expect(html).not.toContain('data-price="90810" data-linked-hover="true"')
    expect(html).toContain('data-slot="depth-cross" data-linked="true"')
    expect(html).toContain('data-slot="ticket-hover-price"')
    expect(html).toContain('Hover 90,814.2')
  })

  it('shows edge hint in DepthChart when linked hoverPrice lies outside visible domain', () => {
    const hub = createLinkHub({ A: { hoverPrice: 91200 } })
    const html = renderToStaticMarkup(
      <LinkGroupProvider hub={hub} dataLink="A">
        <DepthChart bids={BIDS} asks={ASKS} priceDecimals={1} sizeDecimals={2} labels={DEPTH_LABELS} />
      </LinkGroupProvider>,
    )
    expect(html).toContain('data-slot="depth-hover-edge" data-edge="after"')
    expect(html).toContain('91,200.0 →')
  })

  it('stays completely independent when rendered outside LinkGroupProvider', () => {
    const html = renderToStaticMarkup(
      <>
        <OrderBook bids={BIDS} asks={ASKS} tick={10} priceDecimals={1} sizeDecimals={2} labels={BOOK_LABELS} />
        <DepthChart bids={BIDS} asks={ASKS} priceDecimals={1} sizeDecimals={2} labels={DEPTH_LABELS} />
        <OrderTicket
          instrument={{
            symbol: 'BTCUSDT',
            base: 'BTC',
            quote: 'USDT',
            contractValue: 0.01,
            lotSize: 0.01,
            minSize: 0.01,
            tickSize: 0.1,
            sizeUnit: 'Cont',
          }}
          account={{ available: 1000, fees: { open: 0.0005, close: 0.0005 } }}
          market={{ last: 90805, bid: 90800, ask: 90810 }}
          labels={TICKET_LABELS}
          locale="en-US"
          onSubmit={() => undefined}
        />
      </>,
    )
    expect(html).not.toContain('data-linked-hover')
    expect(html).not.toContain('data-slot="depth-cross"')
    expect(html).not.toContain('data-slot="ticket-hover-price"')
  })
})
