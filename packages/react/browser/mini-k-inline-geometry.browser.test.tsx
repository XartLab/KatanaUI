// SPDX-License-Identifier: MIT
// #475：MiniKline 嵌在表格（inline）里时，不管格子多宽，每根蜡烛实体一样宽、影线始终 1px。
import { expect, test } from 'vite-plus/test'
import { MiniKline } from '../src/cn/mini-k-card-grid.tsx'
import { mount } from './render.tsx'

const candles = Array.from({ length: 20 }, (_, i) => ({
  time: `d${i}`,
  open: 10 + (i % 3),
  close: 10 + ((i + 1) % 4),
  high: 14,
  low: 9,
  volume: 100 + i,
}))

async function check(width: number) {
  const frame = await mount(
    <div style={{ width }}>
      <MiniKline inline volume movingAverages candles={candles} />
    </div>,
  )
  const bodies = [...frame.querySelectorAll('.k-mink-candle > rect:not([data-slot])')].map(
    (el) => el.getBoundingClientRect().width,
  )
  expect(bodies).toHaveLength(candles.length)
  expect(Math.max(...bodies) - Math.min(...bodies)).toBeLessThan(0.01)
  for (const line of frame.querySelectorAll('.k-mink-candle > line'))
    expect(getComputedStyle(line).vectorEffect).toBe('non-scaling-stroke')
  const svg = frame.querySelector('svg')!.getBoundingClientRect()
  expect(svg.width).toBeCloseTo(width, 0)
  expect(svg.height).toBeCloseTo(18, 0)
}

test('inline 64px：实体等宽、影线 1px', () => check(64))
test('inline 120px：实体等宽、影线 1px', () => check(120))
test('inline 200px：实体等宽、影线 1px', () => check(200))
// SPDX-License-Identifier: MIT
// #475：MiniKline 嵌在表格（inline）里时，不管格子多宽，每根蜡烛实体一样宽、影线始终 1px。
import { expect, test } from 'vite-plus/test'
import { MiniKline } from '../src/cn/mini-k-card-grid.tsx'
import { mount } from './render.tsx'

const candles = Array.from({ length: 20 }, (_, i) => ({
  time: `d${i}`,
  open: 10 + (i % 3),
  close: 10 + ((i + 1) % 4),
  high: 14,
  low: 9,
  volume: 100 + i,
}))

for (const width of [64, 120, 200]) {
  test(`inline ${width}px：实体等宽、影线 1px`, async () => {
    const frame = await mount(
      <div style={{ width }}>
        <MiniKline inline volume movingAverages candles={candles} />
      </div>,
    )
    const bodies = [...frame.querySelectorAll('.k-mink-candle > rect:not([data-slot])')].map(
      (el) => el.getBoundingClientRect().width,
    )
    expect(bodies).toHaveLength(candles.length)
    expect(Math.max(...bodies) - Math.min(...bodies)).toBeLessThan(0.01)
    for (const line of frame.querySelectorAll('.k-mink-candle > line'))
      expect(getComputedStyle(line).vectorEffect).toBe('non-scaling-stroke')
    const svg = frame.querySelector('svg')!.getBoundingClientRect()
    expect(svg.width).toBeCloseTo(width, 0)
    expect(svg.height).toBeCloseTo(18, 0)
  })
}
