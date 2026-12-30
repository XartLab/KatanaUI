// SPDX-License-Identifier: MIT
// #534 时段条：服务端渲染查格数、展开态、没读数的格、compact 只画读数与词、迷你走势画不画（单测环境是 node，没有 DOM；点击在组件截图与文档站里走）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { PeriodStrip, periodHasTrend, type PeriodStripCell } from './period-strip.tsx'

const CELLS: PeriodStripCell[] = [
  {
    id: 'open',
    label: 'Open',
    range: '09:30–10:00',
    values: [10, 10.1, null, 10.3],
    baseline: 10,
    value: '+3.00%',
    tone: 'up',
    word: 'Rally',
    foot: 'Vol 30%',
    description: 'Open, up 3.00%, rally',
  },
  { id: 'mid', label: 'Mid', value: '-0.40%', tone: 'down', word: 'Drift', foot: '', description: 'Mid, down 0.40%' },
  { id: 'close', label: 'Close', value: '—', word: 'Not yet', muted: true, description: 'Close, not yet' },
]

const count = (html: string, needle: string) => html.split(needle).length - 1

describe('PeriodStrip', () => {
  it('一格一个按钮，整条是带名字的 group；格数写进 --k-period-count', () => {
    const html = renderToStaticMarkup(<PeriodStrip cells={CELLS} label="Periods" />)
    expect(html).toContain('role="group" aria-label="Periods"')
    expect(count(html, '<button')).toBe(3)
    expect(html).toContain('--k-period-count:3')
    expect(html).toContain('aria-label="Open, up 3.00%, rally"')
  })

  it('value 是展开的那一格：aria-expanded 与 data-state=open；没读数的格 aria-disabled、不带 aria-expanded', () => {
    const html = renderToStaticMarkup(<PeriodStrip cells={CELLS} label="Periods" value="open" />)
    expect(html).toMatch(/data-state="open" aria-expanded="true"[^>]*aria-label="Open/)
    expect(html).toMatch(/data-state="closed" aria-expanded="false"[^>]*aria-label="Mid/)
    expect(html).toMatch(/data-state="muted" aria-disabled="true" aria-label="Close/)
    // 没读数的格就算 value 指着它也不算展开。
    expect(renderToStaticMarkup(<PeriodStrip cells={CELLS} label="P" value="close" />)).not.toContain(
      'data-state="open"',
    )
  })

  it('涨跌只写在 data-tone 上（读数着色），没给是 flat', () => {
    const html = renderToStaticMarkup(<PeriodStrip cells={CELLS} label="P" />)
    expect(html).toContain('data-tone="up"')
    expect(html).toContain('data-tone="down"')
    expect(html).toContain('data-tone="flat"')
  })

  it('full 画段名、范围、脚注；空脚注不画；compact 只画读数与词', () => {
    const full = renderToStaticMarkup(<PeriodStrip cells={CELLS} label="P" />)
    expect(full).toContain('>09:30–10:00</span>')
    expect(count(full, 'k-period-foot')).toBe(1)
    expect(count(full, 'k-period-spark')).toBe(3)
    const compact = renderToStaticMarkup(<PeriodStrip cells={CELLS} label="P" variant="compact" />)
    expect(compact).not.toContain('k-period-name')
    expect(compact).not.toContain('k-period-spark')
    expect(compact).not.toContain('k-period-foot')
    expect(compact).toContain('>Rally</span>')
    expect(compact).toContain('data-variant="compact"')
  })

  it('迷你走势要两个以上有效值且有基准', () => {
    expect(periodHasTrend({ values: [1, null, 2], baseline: 1 })).toBe(true)
    expect(periodHasTrend({ values: [1, null, null], baseline: 1 })).toBe(false)
    expect(periodHasTrend({ values: [1, 2], baseline: null })).toBe(false)
    expect(periodHasTrend({ values: [1, Number.NaN, 2], baseline: Number.NaN })).toBe(false)
    expect(periodHasTrend({})).toBe(false)
  })

  it('空列表也是一个 group，不抛错', () => {
    expect(renderToStaticMarkup(<PeriodStrip cells={[]} label="Empty" />)).toContain('aria-label="Empty"')
  })
})
