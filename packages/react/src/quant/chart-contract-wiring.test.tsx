// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { KpiChart } from './kpi-chart.tsx'
import { SeasonalChart } from './seasonal-chart.tsx'

// 图表契约 A（#282）接两个件作证明：KpiChart 的三种状态与外框不变；SeasonalChart 换上共用图例。

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const base = {
  title: 'Equity',
  label: 'KPI',
  labels: ['a', 'b', 'c'],
  series: [
    { key: 'eq', label: 'Equity', values: [1, 2, 3] },
    { key: 'bm', label: 'Bench', values: [1, 1.5, 2] },
  ],
  emptyText: 'Nothing yet',
} as const

describe('KpiChart 的三种状态', () => {
  it('加载：网格与纵轴刻度在，没有线、点与 slider；aria-busy；200ms 内不出加载标记', () => {
    const html = renderToStaticMarkup(<KpiChart {...base} loading loadingText="Loading" />)
    expect(html).toContain('k-ck-grid')
    expect(html).toContain('k-ck-ytick')
    expect(html).not.toContain('data-slot="kpi-line"')
    expect(html).not.toContain('role="slider"')
    expect(html).toContain('aria-busy="true"')
    expect(html).not.toContain('data-slot="chart-state"')
  })

  it('加载且没有数据：只有网格，没有刻度字（不画假数字）', () => {
    const html = renderToStaticMarkup(<KpiChart {...base} series={[]} labels={[]} loading />)
    expect(html).toContain('k-ck-grid')
    expect(html).not.toContain('k-ck-ytick')
  })

  it('空：标题加说明盖在绘图区上，外框的高度照旧', () => {
    const html = renderToStaticMarkup(<KpiChart {...base} series={[]} labels={[]} emptyDescription="Run a backtest" />)
    expect(html).toContain('data-state="empty"')
    expect(html).toContain('Nothing yet')
    expect(html).toContain('Run a backtest')
    expect(html).not.toContain('role="slider"')
    expect(html).toContain('style="height:160px"')
  })

  it('出错：盖住加载与空，带重试钮与原始错误；不画线', () => {
    const html = renderToStaticMarkup(
      <KpiChart
        {...base}
        loading
        error={{
          title: 'Failed',
          description: 'Try again',
          detail: 'HTTP 502',
          retryLabel: 'Retry',
          onRetry: () => {},
        }}
      />,
    )
    expect(html).toContain('role="alert"')
    expect(html).toContain('HTTP 502')
    expect(html).toContain('chart-state-retry')
    expect(html).not.toContain('data-slot="kpi-line"')
  })

  it('有数据、没状态：照旧画线与 slider', () => {
    const html = renderToStaticMarkup(<KpiChart {...base} />)
    expect(html.match(/data-slot="kpi-line"/g)).toHaveLength(2)
    expect(html).toContain('role="slider"')
    expect(html).not.toContain('data-slot="chart-state"')
  })

  it("height='fill'：外框定高，绘图区不写死高度", () => {
    const html = renderToStaticMarkup(<KpiChart {...base} height="fill" />)
    expect(html).toContain('data-fill=""')
    expect(html).not.toMatch(/class="k-kpi-main"[^>]*style="height/)
  })
})

describe('SeasonalChart 的共用图例', () => {
  const labels = { chart: 'Seasonals', legend: 'Years', months: MONTHS, empty: 'No data' }
  const years = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      year: 2000 + i,
      points: [
        { day: 2, pct: 0 },
        { day: 100, pct: i },
        { day: 200, pct: 1 },
      ],
    }))

  it('用共用图例：按钮带 aria-pressed，在图后面', () => {
    const html = renderToStaticMarkup(<SeasonalChart years={years(3)} labels={labels} />)
    expect(html).toContain('data-slot="chart-legend"')
    expect(html.indexOf('seasonal-plot')).toBeLessThan(html.indexOf('data-slot="chart-legend"'))
    expect(html.match(/data-slot="chart-legend-item"/g)).toHaveLength(3)
  })

  it('隐藏一年，其余年的颜色不变', () => {
    const colors = (html: string) =>
      Object.fromEntries(
        [...html.matchAll(/data-year="(\d+)" d="[^"]*" style="stroke:([^"]+)"/g)].map((m) => [m[1], m[2]]),
      )
    const all = colors(renderToStaticMarkup(<SeasonalChart years={years(4)} labels={labels} />))
    const some = colors(renderToStaticMarkup(<SeasonalChart years={years(4)} defaultHidden={[2000]} labels={labels} />))
    expect(Object.keys(all)).toHaveLength(4)
    expect(some['2000']).toBeUndefined()
    for (const year of ['2001', '2002', '2003']) expect(some[year]).toBe(all[year])
  })

  it('给了 labels.other：20 年折成 8 个按钮；没给就各一个', () => {
    const folded = renderToStaticMarkup(
      <SeasonalChart years={years(20)} labels={{ ...labels, other: (n) => `Other (${n})` }} />,
    )
    expect(folded.match(/data-slot="chart-legend-item"/g)).toHaveLength(8)
    expect(
      renderToStaticMarkup(<SeasonalChart years={years(20)} labels={labels} />).match(/data-slot="chart-legend-item"/g),
    ).toHaveLength(20)
  })
})
