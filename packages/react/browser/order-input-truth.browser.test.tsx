// SPDX-License-Identifier: MIT
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { ORDER_TICKET_LABELS } from '../gallery/usage/OrderTicketUsage.tsx'
import { ORDERS, ORDERS_LABELS } from '../gallery/usage/OrdersTableUsage.tsx'
import { OrderTicket, type OrderDraft } from '../src/blocks/order-ticket.tsx'
import { OrdersTable } from '../src/blocks/orders-table/orders-table.tsx'
import { mount } from './render.tsx'

const get = (selector: string) => document.querySelector<HTMLElement>(selector)!
const field = (name: string) => document.querySelector<HTMLInputElement>(`input[data-slot="ticket-${name}"]`)!
const submit = (side: string) => get(`[data-slot="ticket-submit"][data-side="${side}"]`).click()

async function amendPrice(locale: string) {
  const prices: number[] = []
  const formatPrice = locale === '自定义' ? (n: number) => n.toFixed(1) : new Intl.NumberFormat(locale).format
  await mount(
    <div style={{ width: 960 }}>
      <OrdersTable
        orders={[{ ...ORDERS[0]!, price: 12.34 }]}
        labels={ORDERS_LABELS}
        formatPrice={formatPrice}
        onAmend={(_, price) => prices.push(price)}
      />
    </div>,
  )
  await userEvent.click(get('[data-action="amend"]'))
  await userEvent.keyboard('{Enter}')
  expect(prices).toEqual([])
  await userEvent.click(get('[data-action="amend"]'))
  await userEvent.fill(get('.k-ord-amend-input'), formatPrice(1234.5))
  await userEvent.keyboard('{Enter}')
  expect(prices).toEqual([1234.5])
}

test('A01 de-DE 原价回车不改单，新价按当地格式解析', () => amendPrice('de-DE'))
test('A01 fr-FR 原价回车不改单，新价按当地格式解析', () => amendPrice('fr-FR'))
test('A01 zh-CN 原价回车不改单，新价按当地格式解析', () => amendPrice('zh-CN'))
test('A01 en-US 原价回车不改单，新价按当地格式解析', () => amendPrice('en-US'))
test('A01 自定义 原价回车不改单，新价按当地格式解析', () => amendPrice('自定义'))

async function ticket(props: Partial<Parameters<typeof OrderTicket>[0]> = {}) {
  const orders: OrderDraft[] = []
  await mount(
    <div style={{ width: 390 }}>
      <OrderTicket
        labels={ORDER_TICKET_LABELS}
        account={{ available: 10000, fees: { open: 0, close: 0 } }}
        market={{ last: 100 }}
        instrument={{
          symbol: 'BTC',
          base: 'BTC',
          quote: '元',
          sizeUnit: '张',
          tickSize: 1,
          contractValue: 1,
          lotSize: 1,
        }}
        defaultSizingMode="quantity"
        defaultAmount="1"
        defaultExits={{ buy: { takeProfit: '110', stopLoss: '90' } }}
        onSubmit={(order) => orders.push(order)}
        {...props}
      />
    </div>,
  )
  return orders
}
async function choose(selector: string, label: string) {
  await userEvent.click(get(selector))
  const option = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((el) => el.textContent === label)
  await expect.poll(option).toBeTruthy()
  await userEvent.click(option()!)
}

test('A02 卖空不带多头退出价，买入仍可提交', async () => {
  const orders = await ticket()
  submit('sell')
  expect(orders.map((o) => o.side)).toEqual([])
  submit('buy')
  expect(orders[0]).toMatchObject({ side: 'buy', takeProfit: 110, stopLoss: 90 })
  for (const kind of ['tp', 'sl']) expect(get(`[data-slot="ticket-${kind}-error"]`).innerText).toContain('卖出')
})
test('A02 换算失败不丢止损，清空后允许提交', async () => {
  const orders = await ticket()
  await choose('[data-slot="ticket-sl-unit"]', 'PnL')
  await userEvent.fill(field('stop-loss'), '120')
  submit('buy')
  expect(orders.map((o) => o.stopLoss)).toEqual([])
  expect(get('[data-slot="ticket-sl-error"]').innerText).toContain('止损')
  await userEvent.clear(field('stop-loss'))
  submit('buy')
  expect(orders).toHaveLength(1)
  expect(orders[0]?.stopLoss).toBeUndefined()
})
async function closeDraft(mode: 'cost' | 'quantity' | 'risk') {
  const orders = await ticket({ hedged: true, defaultAmount: '100', defaultSizingMode: mode })
  await userEvent.click(get('[data-slot="ticket-action"] button:last-child'))
  submit('sell')
  expect(orders.map((o) => o.contracts)).toEqual([])
  await userEvent.fill(field('amount'), '3')
  submit('sell')
  expect(orders[0]).toMatchObject({ contracts: 3, reduceOnly: true })
  await userEvent.click(get('[data-slot="ticket-action"] button:first-child'))
  expect(field('amount').value).toBe('100')
}

test('A03 cost 开平各自保留数量草稿', () => closeDraft('cost'))
test('A03 quantity 开平各自保留数量草稿', () => closeDraft('quantity'))
test('A03 risk 开平各自保留数量草稿', () => closeDraft('risk'))
test('A03 盈亏额切风险不沿用旧止损', async () => {
  const orders = await ticket()
  await choose('[data-slot="ticket-sl-unit"]', 'PnL')
  await userEvent.fill(field('stop-loss'), '10')
  await choose('[aria-label="Size by"]', 'Risk')
  expect(field('stop-loss').value).toBe('')
  await userEvent.fill(field('amount'), '90')
  submit('buy')
  expect(orders).toHaveLength(0)
})

async function exitOrders(mode: 'cost' | 'quantity' | 'risk') {
  const orders = await ticket({
    defaultSizingMode: mode,
    defaultAmount: { cost: '100', quantity: '1', risk: '10' }[mode],
    maxLeverage: 10,
  })
  for (const unit of ['元', 'Change %', 'ROE %', 'PnL']) {
    if (mode === 'risk' && unit === 'PnL') continue
    if (unit !== '元') {
      for (const kind of ['tp', 'sl']) {
        await choose(`[data-slot="ticket-${kind}-unit"]`, unit)
        expect(field(kind === 'tp' ? 'take-profit' : 'stop-loss').value).toBe('')
      }
    }
    for (const side of ['buy', 'sell'] as const) {
      const tp = side === 'buy' ? 110 : 90
      const sl = side === 'buy' ? 90 : 110
      const tpText = unit === '元' ? String(tp) : '10'
      const slText = unit === '元' ? String(sl) : '10'
      await userEvent.fill(field('take-profit'), tpText)
      await userEvent.fill(field('stop-loss'), slText)
      submit(side)
      expect(orders.pop()).toMatchObject({ side, takeProfit: tp, stopLoss: sl, contracts: 1 })
      for (const [key, value] of [
        ['take-profit', tpText],
        ['stop-loss', slText],
      ] as const) {
        await userEvent.fill(field(key), unit === '元' ? '100' : '0.01')
        submit(side)
        expect(orders).toEqual([])
        expect(document.getElementById(field(key).getAttribute('aria-describedby')!)?.innerText).toContain(
          key === 'take-profit' ? '止盈' : '止损',
        )
        await userEvent.fill(field(key), value)
      }
    }
  }
}

test('A02 cost 逐个退出单位核对实际订单和无效提交', () => exitOrders('cost'))
test('A02 quantity 逐个退出单位核对实际订单和无效提交', () => exitOrders('quantity'))
test('A02 risk 逐个退出单位核对实际订单和无效提交', () => exitOrders('risk'))
test('A03 数量、成本、风险各自恢复草稿', async () => {
  const orders = await ticket()
  for (const [mode, value] of [
    ['Cost', '100'],
    ['Risk', '10'],
    ['Quantity', '1'],
  ] as const) {
    await choose('[aria-label="Size by"]', mode)
    expect(field('amount').value).toBe(mode === 'Quantity' ? '1' : '')
    await userEvent.fill(field('amount'), value)
    submit('buy')
    expect(orders.pop()?.contracts).toBe(1)
  }
})

test('A02 卖出模板只能按空头方向提交', async () => {
  const orders = await ticket({
    defaultSide: 'sell',
    exitTemplates: [{ id: 'short', name: '空头模板', takeProfit: 0.1, stopLoss: 0.1 }],
  })
  await choose('[aria-label="Exit template"]', '空头模板')
  submit('buy')
  expect(orders).toEqual([])
  submit('sell')
  expect(orders).toMatchObject([{ side: 'sell', takeProfit: 90, stopLoss: 110 }])
})

test('A04 一步微额数量原样进入订单', async () => {
  const step = 1.6e-7
  const orders = await ticket({
    defaultAmount: '0.00000016',
    instrument: {
      symbol: 'BTC',
      base: 'BTC',
      quote: '元',
      sizeUnit: '张',
      tickSize: step,
      contractValue: 1,
      lotSize: step,
    },
  })
  submit('buy')
  expect(orders.map((order) => order.contracts)).toEqual([step])
})
