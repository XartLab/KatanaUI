// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SymbolInfo, type SymbolInfoProps } from './symbol-info.tsx'

const info = (extra: Partial<SymbolInfoProps> = {}) =>
  renderToStaticMarkup(<SymbolInfo symbol="AAA" name="示例甲" exchange="示例所" last={11.8} {...extra} />)

describe('SymbolInfo', () => {
  it('名称、代码 · 交易所、价与单位、带符号的涨跌额与涨跌幅', () => {
    const out = info({ unit: 'CNY', change: 1.8, changePct: 18 })
    expect(out).toContain('aria-label="示例甲"')
    expect(out).toMatch(/k-symbol-info-name">示例甲</)
    expect(out).toMatch(/k-symbol-info-meta"><span>AAA<\/span><span>示例所<\/span>/)
    expect(out).toMatch(/k-symbol-info-price"><span[^>]*>11\.80</)
    expect(out).toContain('k-symbol-info-unit">CNY<')
    expect(out).toContain('<span>+1.80</span><span>+18.00%</span>')
    expect(out).toContain('data-tone="up"')
  })

  it('涨跌方向：change 定，没有 change 看 changePct；持平没有三角', () => {
    expect(info({ change: -0.5, changePct: -4 })).toContain('data-tone="down"')
    expect(info({ changePct: 2 })).toContain('data-tone="up"')
    const flat = info({ change: 0, changePct: 0 })
    expect(flat).toContain('data-tone="flat"')
    expect(flat).toMatch(/k-price-tag-glyph" aria-hidden="true"><\/span>/)
  })

  it('不给名称写代码、不再重复代码；没有价写「—」', () => {
    const out = renderToStaticMarkup(<SymbolInfo symbol="BBB" />)
    expect(out).toMatch(/k-symbol-info-name">BBB</)
    expect(out).not.toContain('k-symbol-info-meta')
    expect(out).toMatch(/k-symbol-info-price"><span[^>]*>—</)
  })

  it('市场状态：开市亮铬绿、盘前盘后土黄、休市熄灭；灯对读屏隐藏，状态写成字', () => {
    const led = (state: 'open' | 'pre' | 'post' | 'closed') =>
      /class="k-led([^"]*)"/.exec(info({ market: { state, label: `状态 ${state}` } }))![1]
    expect([led('open'), led('pre'), led('post'), led('closed')]).toEqual([' ok', ' warn', ' warn', ''])
    const out = info({ market: { state: 'open', label: '开市' } })
    expect(out).toMatch(/data-state="open"><span aria-hidden="true"><span class="k-led ok"[^>]*><\/span><\/span>开市</)
  })

  it('区间条：三角画法，标题可见、读屏名默认取标题；值不给用最新价，给了用给的', () => {
    const out = info({
      ranges: [
        { id: 'day', title: '日内', low: 10, high: 12 },
        { id: 'year', title: '52 周', label: '52 周区间', low: 8, high: 16, value: 9 },
      ],
    })
    expect(out.match(/data-marker="triangle"/g)).toHaveLength(2)
    expect(out).toContain('k-range-title">日内<')
    expect(out).toMatch(/aria-label="日内"[^>]*aria-valuenow="11.8"/)
    expect(out).toMatch(/aria-label="52 周区间"[^>]*aria-valuenow="9"/)
    // 两端的字与价格同一个 formatPrice（默认两位小数）。
    expect(out).toContain('aria-valuetext="10.00 – 12.00: 11.80"')
  })

  it('formatPrice 同时写价、涨跌额与区间两端', () => {
    const out = info({
      change: 1.8,
      formatPrice: (n) => n.toFixed(3),
      ranges: [{ id: 'day', title: '日内', low: 10, high: 12 }],
    })
    expect(out).toMatch(/k-symbol-info-price"><span[^>]*>11\.800</)
    expect(out).toContain('<span>+1.800</span>')
    expect(out).toContain('aria-valuetext="10.000 – 12.000: 11.800"')
  })
})
