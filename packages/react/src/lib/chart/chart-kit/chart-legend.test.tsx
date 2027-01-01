// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { ChartLegend } from './chart-legend.tsx'

describe('ChartLegend 结构与悬停淡化契约（改坏会红）', () => {
  const items = [
    { key: 'btc', label: 'BTC', color: 'var(--k-chart-series-1)' },
    { key: 'eth', label: 'ETH', color: 'var(--k-chart-series-2)' },
    { key: 'sol', label: 'SOL', color: 'var(--k-chart-series-3)' },
  ]

  it('渲染序列按钮与显隐语义，静止态不带 data-hovering', () => {
    const html = renderToStaticMarkup(
      <ChartLegend items={items} hidden={['sol']} onHiddenChange={() => {}} labels={{ group: '序列' }} />,
    )
    expect(html).toContain('data-slot="chart-legend"')
    expect(html).not.toContain('data-hovering')
    expect(html.match(/data-slot="chart-legend-item"/g)).toHaveLength(3)
    expect(html).toContain('data-key="btc" data-kind="series" data-state="on"')
    expect(html).toContain('data-key="sol" data-kind="series" data-state="off"')
  })

  it('chart-legend.css 用 --k-motion 门控 opacity 过渡并在悬停时淡化未悬停可见兄弟', () => {
    const css = readFileSync(new URL('../../../theme/chart-legend.css', import.meta.url), 'utf8')
    expect(css).toContain('opacity calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover)')
    expect(css).toContain(
      ".k-clegend[data-hovering] > .k-clegend-item[data-kind='series'][data-state='on']:not([data-hovered])",
    )
    expect(css).toContain('opacity: 0.45;')
  })
})
