// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { resolveExitPrice } from './order-ticket.tsx'
import { ticketFormat, toTick } from './order-ticket-parts.tsx'
import { computeSizing, floorToStep } from './sizing-model.ts'
import { parseAmendPrice } from './orders-table/orders-model.ts'
import { SwapPanel } from './swap-panel.tsx'

const spec = { tickSize: 1, contractValue: 1, lotSize: 1 }
const fees = { open: 0, close: 0 }

test.each(['buy', 'sell'] as const)('A02 %s 所有填法只接受方向正确的有效退出价', (side) => {
  const sign = side === 'buy' ? 1 : -1
  for (const mode of ['cost', 'quantity', 'risk'] as const) {
    const input = {
      side,
      mode,
      price: 100,
      amount: 100,
      leverage: 1,
      spec,
      fees,
      stopLoss: 100 - sign * 10,
    }
    for (const kind of ['tp', 'sl'] as const) {
      const key = kind === 'tp' ? 'takeProfit' : 'stopLoss'
      const target = 100 + sign * (kind === 'tp' ? 10 : -10)
      for (const unit of ['price', 'change', 'roe', 'pnl'] as const) {
        if (mode === 'risk' && unit === 'pnl') continue
        const resolve = (value: number) =>
          resolveExitPrice({
            kind,
            side,
            unit,
            entry: 100,
            value,
            leverage: 1,
            contracts: 1,
            spec,
            fees,
          })
        const exit = resolve(unit === 'price' ? target : 10)
        expect(exit).toBe(target)
        expect(computeSizing({ ...input, [key]: exit }).issue).toBeUndefined()
        for (const invalid of [200 - target, 100, 0, Infinity, resolve(-1), resolve(0)]) {
          expect(computeSizing({ ...input, [key]: invalid }).issue, `${mode} ${unit} ${key} ${invalid}`).toBeDefined()
        }
      }
    }
  }
})

test.each([1.6e-7, 2.5e-8, 1.25e-9, 0.01, 0.1, 100])('A04 步长 %s 取整不增量，回填与显示不丢精度', (step) => {
  expect(floorToStep(step, step)).toBe(step)
  const format = ticketFormat('en-US', step, step)
  expect(Number(format.price(step))).toBe(step)
  expect(Number(format.size(step))).toBe(step)
  for (const factor of [0.99, 1, 1.2, 1.9999999999, 3, 10.4, 127.8]) {
    const value = factor * step
    const floor = floorToStep(value, step)
    expect(floor).toBeLessThanOrEqual(value)
    expect(floor / step).toBeCloseTo(Math.round(floor / step), 9)
    expect(Number(toTick(value, step)) / step).toBeCloseTo(Math.round(factor), 9)
  }
})

test.each([0, 1e-8, 1e-7, 1e-6])('A08 余额、到账、汇率、手续费保留 %s', (value) => {
  const html = renderToStaticMarkup(
    <SwapPanel
      amount="1"
      from={{ symbol: '甲', balance: value }}
      to={{ symbol: '乙' }}
      quote={{ output: value, rate: value, fee: value }}
      locale="zh-CN"
      status="ready"
      labels={{
        pay: '支付',
        receive: '到账',
        balance: '余额',
        rate: '汇率',
        fee: '手续费',
        max: '最大',
        flip: '反向',
        chooseAsset: '资产',
        impact: '影响',
        slippage: '滑点',
        submit: '兑换',
        retry: '重试',
        expires: '到期',
      }}
      onAmountChange={() => {}}
      onSubmit={() => {}}
      onFlip={() => {}}
    />,
  )
  const text = html.replace(/<[^>]+>/g, '')
  expect(text).toContain('余额 ' + value.toLocaleString('zh-CN', { maximumFractionDigits: 8 }))
  expect(
    text
      .match(/余额 ([\d.]+)最大.*到账([\d.]+)乙.*= ([\d.]+) 乙手续费 ([\d.]+)/)
      ?.slice(1)
      .map(Number),
  ).toEqual([value, value, value, value])
})

test('A01 拒绝分隔符含混或分组错误的价格', () => {
  for (const text of ['1,234', '12,34.56', '1.23,456', '1,2,3', '10 00']) expect(parseAmendPrice(text)).toBeNull()
  expect(parseAmendPrice('12,34')).toBe(12.34)
  expect(parseAmendPrice('0,001')).toBe(0.001)
})

test('止盈止损只对另一个方向有效：数量照常算出来，但这一边不许提交', () => {
  const input = {
    price: 60_000,
    leverage: 10,
    fees: { open: 0.0005, close: 0.0005 },
    spec: { contractValue: 0.01, lotSize: 0.01 },
    mode: 'cost' as const,
    amount: 10,
    takeProfit: 61_000,
    stopLoss: 59_000,
  }
  const buy = computeSizing({ ...input, side: 'buy' })
  const sell = computeSizing({ ...input, side: 'sell' })
  expect(buy.issue).toBeUndefined()
  expect(sell).toMatchObject({ contracts: buy.contracts, issue: 'stop-wrong-side' })
  expect(sell.contracts).toBeGreaterThan(0)
})
