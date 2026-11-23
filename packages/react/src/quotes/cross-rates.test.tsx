// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { crossKey, crossStep, firstCell, formatCrossRate } from './cross-rates-model.ts'
import { CrossRates, type CrossRate, type CrossRatesLabels } from './cross-rates.tsx'

const labels: CrossRatesLabels = {
  grid: '交叉汇率',
  corner: '基准 / 计价',
  cell: (base, quote, rate, change) => `${base}/${quote} ${rate} ${change}`,
  empty: '没有货币',
}

const CCY = ['EUR', 'USD', 'JPY'] as const
const RATES: CrossRate[] = [
  { base: 'EUR', quote: 'USD', rate: 1.08453, changePct: 0.21 },
  { base: 'EUR', quote: 'JPY', rate: 163.912, changePct: -0.42 },
  { base: 'USD', quote: 'EUR', rate: 0.922058, changePct: -0.21 },
  { base: 'USD', quote: 'JPY', rate: 151.234, changePct: 0.05 },
  { base: 'JPY', quote: 'EUR', rate: 0.0061008, changePct: 0.6 },
  // JPY/USD 故意不给：格子写「—」
]

const html = (extra: Partial<Parameters<typeof CrossRates>[0]> = {}) =>
  renderToStaticMarkup(<CrossRates currencies={CCY} rates={RATES} labels={labels} {...extra} />)

/** 一格的开标签（按 data-pair 找）。 */
const cellTag = (out: string, pair: string) => new RegExp(`<span[^>]*data-pair="${pair}"[^>]*>`).exec(out)?.[0] ?? ''

describe('CrossRates 键盘走格', () => {
  const rows = [...CCY]
  it('第一格跳过对角线：EUR 行的第一格是 EUR/USD', () => {
    expect(firstCell(rows, rows)).toEqual({ row: 0, col: 1 })
    expect(firstCell(['EUR'], ['EUR'])).toBeNull()
  })

  it('方向键碰到对角线多走一格，走出边界是 null（不拦键，页面照常滚）', () => {
    // EUR/USD 往左是 EUR/EUR（对角线），再往左出界
    expect(crossKey({ row: 0, col: 1 }, 'ArrowLeft', rows, rows)).toBeNull()
    // USD/EUR 往右跳过 USD/USD 到 USD/JPY
    expect(crossKey({ row: 1, col: 0 }, 'ArrowRight', rows, rows)).toEqual({ row: 1, col: 2 })
    // EUR/USD 往下跳过 USD/USD 到 JPY/USD
    expect(crossKey({ row: 0, col: 1 }, 'ArrowDown', rows, rows)).toEqual({ row: 2, col: 1 })
    expect(crossKey({ row: 2, col: 1 }, 'ArrowDown', rows, rows)).toBeNull()
    expect(crossKey({ row: 0, col: 2 }, 'ArrowUp', rows, rows)).toBeNull()
    expect(crossKey({ row: 0, col: 1 }, 'x', rows, rows)).toBeNull()
  })

  it('Home / End 到行首行尾（跳过对角线），Ctrl+Home / End 到第一格、最后一格', () => {
    expect(crossKey({ row: 2, col: 1 }, 'Home', rows, rows)).toEqual({ row: 2, col: 0 })
    expect(crossKey({ row: 2, col: 0 }, 'End', rows, rows)).toEqual({ row: 2, col: 1 })
    expect(crossKey({ row: 0, col: 2 }, 'Home', rows, rows)).toEqual({ row: 0, col: 1 })
    expect(crossKey({ row: 1, col: 2 }, 'Home', rows, rows, true)).toEqual({ row: 0, col: 1 })
    expect(crossKey({ row: 0, col: 1 }, 'End', rows, rows, true)).toEqual({ row: 2, col: 1 })
  })
})

describe('CrossRates 热力七档', () => {
  it('limit 0.6：分界 ±0.1%、±0.3%、±0.5%，外面封顶 ±3，没有数是 null', () => {
    const steps = [-9, -0.51, -0.49, -0.31, -0.29, -0.11, -0.09, 0, 0.09, 0.11, 0.29, 0.31, 0.49, 0.51, 9].map((v) =>
      crossStep(v, 0.6),
    )
    expect(steps).toEqual([-3, -3, -2, -2, -1, -1, 0, 0, 0, 1, 1, 2, 2, 3, 3])
    expect(crossStep(Number.NaN, 0.6)).toBeNull()
    expect(crossStep(undefined, 0.6)).toBeNull()
  })

  it('汇率默认五位有效数字', () => {
    expect([1.08453, 151.234, 0.0061008].map(formatCrossRate)).toEqual(['1.0845', '151.23', '0.0061008'])
    expect(formatCrossRate(Number.NaN)).toBe('—')
  })
})

describe('CrossRates 渲染', () => {
  it('行是基准、列是计价：表头按次序，左上角写 corner，grid 带行列数', () => {
    const out = html()
    expect(out).toContain('role="grid"')
    expect(out).toContain('aria-label="交叉汇率"')
    expect(out).toContain('aria-rowcount="4"')
    expect(out).toContain('aria-colcount="4"')
    expect(out).toContain('基准 / 计价')
    const cols = [...out.matchAll(/data-slot="cross-rates-col"[^>]*>([A-Z]+)</g)].map((m) => m[1])
    const rows = [...out.matchAll(/data-slot="cross-rates-row"[^>]*>([A-Z]+)</g)].map((m) => m[1])
    expect(cols).toEqual(['EUR', 'USD', 'JPY'])
    expect(rows).toEqual(['EUR', 'USD', 'JPY'])
  })

  it('对角线留空、不拿焦点；Tab 只停一格（第一格非对角线）', () => {
    const out = html()
    expect(out.match(/data-diagonal="true"/g)).toHaveLength(3)
    expect(out).not.toMatch(/<span[^>]*data-diagonal="true"[^>]*tabindex/)
    expect(out).toMatch(/<span[^>]*data-diagonal="true"[^>]*><\/span>/)
    expect(out.match(/tabindex="0"/g)).toHaveLength(1)
    expect(cellTag(out, 'EUR/USD')).toContain('tabindex="0"')
    expect(out.match(/tabindex="-1"/g)).toHaveLength(5)
  })

  it('rate 模式：格里写汇率与涨跌幅（涨跌幅带涨跌态），读屏句子由 labels.cell 写', () => {
    const out = html()
    expect(cellTag(out, 'EUR/USD')).toContain('aria-label="EUR/USD 1.0845 +0.21%"')
    expect(out).toMatch(/data-pair="EUR\/JPY"[^>]*>.*?163\.91.*?data-tone="down"[^>]*>-0\.42%/)
    expect(cellTag(out, 'EUR/USD')).not.toContain('data-step')
    expect(out).not.toContain('cross-rates-legend')
  })

  it('没给的货币对写「—」，读屏句子也是「—」', () => {
    const out = html()
    expect(cellTag(out, 'JPY/USD')).toContain('aria-label="JPY/USD — —"')
    expect(out).toMatch(/data-pair="JPY\/USD"[^>]*><span class="k-xrate-dash" aria-hidden="true">—<\/span>/)
  })

  it('heat 模式：格子按涨跌幅分档、只写涨跌幅，没有数是 na；图例七块写各档中心值', () => {
    const out = html({ mode: 'heat' })
    expect(cellTag(out, 'EUR/USD')).toContain('data-step="1"')
    expect(cellTag(out, 'EUR/JPY')).toContain('data-step="-2"')
    expect(cellTag(out, 'USD/JPY')).toContain('data-step="0"')
    expect(cellTag(out, 'JPY/EUR')).toContain('data-step="3"')
    expect(cellTag(out, 'JPY/USD')).toContain('data-step="na"')
    expect(out).not.toContain('k-xrate-rate')
    const legend = [...out.matchAll(/<li data-step="(-?\d)">([^<]+)</g)].map((m) => [m[1], m[2]])
    expect(legend).toEqual([
      ['-3', '-0.6%'],
      ['-2', '-0.4%'],
      ['-1', '-0.2%'],
      ['0', '0%'],
      ['1', '+0.2%'],
      ['2', '+0.4%'],
      ['3', '+0.6%'],
    ])
  })

  it('formatRate、changeDigits 由调用方定；给了 onSelect 才标可点', () => {
    const out = html({ formatRate: (rate, base, quote) => `${base}${quote}:${rate.toFixed(1)}`, changeDigits: 1 })
    expect(cellTag(out, 'EUR/USD')).toContain('aria-label="EUR/USD EURUSD:1.1 +0.2%"')
    expect(out).not.toContain('data-pickable')
    expect(cellTag(html({ onSelect: () => {} }), 'EUR/USD')).toContain('data-pickable="true"')
    expect(cellTag(html({ onSelect: () => {} }), 'JPY/USD')).not.toContain('data-pickable')
  })

  it('列另给（quoteCurrencies）：两边没有同一种货币就没有对角线', () => {
    const out = html({ currencies: ['EUR', 'USD'], quoteCurrencies: ['JPY'] })
    expect(out).not.toContain('data-diagonal')
    expect(out).toContain('aria-colcount="2"')
    expect(cellTag(out, 'EUR/JPY')).toContain('tabindex="0"')
  })

  it('没有货币时写空态', () => {
    const out = html({ currencies: [] })
    expect(out).toContain('role="status"')
    expect(out).toContain('没有货币')
    expect(out).not.toContain('role="grid"')
  })
})
