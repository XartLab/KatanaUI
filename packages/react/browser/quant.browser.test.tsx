// SPDX-License-Identifier: MIT
// src/quant: one screenshot per public component, from the gallery usage demos (minimal data).
import { beforeAll, afterAll, describe, expect, test, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { BrushChartUsage } from '../gallery/usage/BrushChartUsage.tsx'
import { CalendarHeatmapUsage } from '../gallery/usage/CalendarHeatmapUsage.tsx'
import { ConnectedScatterUsage } from '../gallery/usage/ConnectedScatterUsage.tsx'
import { DecimalFieldUsage } from '../gallery/usage/DecimalFieldUsage.tsx'
import { EquityCurveUsage } from '../gallery/usage/EquityCurveUsage.tsx'
import { EventCalendarUsage } from '../gallery/usage/EventCalendarUsage.tsx'
import { FlowSankeyUsage } from '../gallery/usage/FlowSankeyUsage.tsx'
import { HorizonChartUsage, HorizonSessionUsage } from '../gallery/usage/HorizonChartUsage.tsx'
import { DownLadderDemo, UpLadderDemo } from '../gallery/pages/ashare-sentiment.tsx'
import { MarketHeatmapUsage } from '../gallery/usage/MarketHeatmapUsage.tsx'
import { ParamScatterUsage } from '../gallery/usage/ParamScatterUsage.tsx'
import { QuantileLayersUsage } from '../gallery/usage/QuantileLayersUsage.tsx'
import { RidgelineUsage } from '../gallery/usage/RidgelineUsage.tsx'
import { RadarChartUsage } from '../gallery/usage/RadarChartUsage.tsx'
import { SeasonalChartUsage } from '../gallery/usage/SeasonalChartUsage.tsx'
import { SlopeChartUsage } from '../gallery/usage/SlopeChartUsage.tsx'
import { VintageSeriesUsage } from '../gallery/usage/VintageSeriesUsage.tsx'
import { MaeMfeScatterUsage } from '../gallery/usage/MaeMfeScatterUsage.tsx'
import { ParamSurfaceHeatmapUsage } from '../gallery/usage/ParamSurfaceHeatmapUsage.tsx'
import { PeriodReturnsTableUsage } from '../gallery/usage/PeriodReturnsTableUsage.tsx'
import { StatementTableUsage } from '../gallery/usage/StatementTableUsage.tsx'
import { CompsTableUsage } from '../gallery/usage/CompsTableUsage.tsx'
import { ValuationBandUsage } from '../gallery/usage/ValuationBandUsage.tsx'
import { RobustnessGateUsage } from '../gallery/usage/RobustnessGateUsage.tsx'
import { UnderwaterChartUsage } from '../gallery/usage/UnderwaterChartUsage.tsx'
import { WalkForwardMatrixUsage } from '../gallery/usage/WalkForwardMatrixUsage.tsx'
import { LadderTileUsage, TwoWayRankUsage, TwoWayRankWorst } from '../gallery/usage/TwoWayRankUsage.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'brush-chart': <BrushChartUsage />,
  'calendar-heatmap': <CalendarHeatmapUsage />,
  'connected-scatter': <ConnectedScatterUsage />,
  'decimal-field': <DecimalFieldUsage />,
  'equity-curve': <EquityCurveUsage />,
  'event-calendar': <EventCalendarUsage />,
  'flow-sankey': <FlowSankeyUsage />,
  'horizon-chart': (
    <>
      <HorizonChartUsage />
      <HorizonSessionUsage />
    </>
  ),
  'limit-ladder': (
    <>
      <UpLadderDemo />
      <DownLadderDemo />
      <LadderTileUsage />
      <LadderTileUsage width={300} />
    </>
  ),
  'market-heatmap': <MarketHeatmapUsage />,
  'param-scatter': <ParamScatterUsage />,
  'mae-mfe-scatter': <MaeMfeScatterUsage />,
  'underwater-chart': <UnderwaterChartUsage />,
  'period-returns-table': <PeriodReturnsTableUsage />,
  'statement-table': <StatementTableUsage />,
  'comps-table': <CompsTableUsage />,
  'valuation-band': <ValuationBandUsage />,
  'param-surface-heatmap': <ParamSurfaceHeatmapUsage />,
  'walk-forward-matrix': <WalkForwardMatrixUsage />,
  'robustness-gate': <RobustnessGateUsage />,
  'quantile-layers': <QuantileLayersUsage />,
  ridgeline: <RidgelineUsage />,
  'radar-chart': <RadarChartUsage />,
  'seasonal-chart': <SeasonalChartUsage />,
  'slope-chart': <SlopeChartUsage />,
  'vintage-series': <VintageSeriesUsage />,
  'two-way-rank': (
    <>
      <TwoWayRankUsage />
      <TwoWayRankWorst />
    </>
  ),
}

const settle: Record<string, number> = { 'page-preloader': 1500 }
// A 股件按 A 股的涨跌约定截：根上 data-updown="cn"（红涨绿跌，照 #78 的 cn-pack），截完还原。
const cnUpdown = new Set(['limit-ladder', 'two-way-rank'])

// Freeze the clock (Date only, so timers still run): today/relative-time cells must not drift between days.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-17T09:00:00'))
})
afterAll(() => vi.useRealTimers())

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async ({ onTestFinished }) => {
        if (cnUpdown.has(name)) {
          document.documentElement.dataset.updown = 'cn'
          onTestFinished(() => {
            delete document.documentElement.dataset.updown
          })
        }
        await page.viewport(960, 1800)
        await mount(
          <div
            style={{
              width: 720,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {node}
          </div>,
          theme,
        )
        await new Promise((r) => setTimeout(r, settle[name] ?? 250)) // let measuring / enter transitions finish
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-${name}`)
        // 日历热力图再截一张「换手」视图：序数格用 --k-heat-1…5（中性灰浓度）与配套字色。
        if (name === 'calendar-heatmap') {
          await page.getByRole('button', { name: '换手' }).click()
          await new Promise((r) => setTimeout(r, 400))
          await settled()
          await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-${name}-turnover`)
        }
        if (name === 'seasonal-chart') await seasonalChecks(theme)
      })
    }
  })
}

// 季节性图（#147）：键盘读数、往年沿用与今年「—」、图例开关、表格视图、窄面板的布局（图例按图表契约挪到下方）。用法示例的数据是 2024、2025 全年与 2026 到 6 月 28 日。
async function seasonalChecks(theme: 'graphite' | 'console') {
  const box = (slot: string) => document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!.getBoundingClientRect()
  const lines = () => document.querySelectorAll('[data-slot="seasonal-line"]').length
  // 图操作在最上面一行，图例（共用 ChartLegend）在它下面。
  expect(box('chart-legend').top).toBeGreaterThanOrEqual(box('chart-actions').bottom)
  const plot = document.querySelector<HTMLElement>('[data-slot="seasonal-plot"]')!
  plot.focus()
  // 第一下 ← 落在今年最后一个点（6 月 28 日，第 179 格），PageUp 跳到 6 月 1 日（第 152 格）。
  await userEvent.keyboard('{ArrowLeft}')
  expect(plot.getAttribute('aria-valuenow')).toBe('179')
  await userEvent.keyboard('{PageUp}')
  expect(plot.getAttribute('aria-valuenow')).toBe('152')
  await new Promise((r) => setTimeout(r, 250))
  await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-seasonal-chart-readout`)
  // 12 月 31 日：往年沿用最后一个点，今年还没到写「—」。
  await userEvent.keyboard('{End}')
  expect(plot.getAttribute('aria-valuetext')).toBe('Dec 31  2024 +8.00%  2025 +6.48%  2026 —')
  // 图例：每年带涨跌幅；点 2024 关掉那一年。
  const key2024 = page.getByRole('button', { name: '2024 +8.00%' })
  await key2024.click()
  expect(lines()).toBe(2)
  expect(key2024.element().getAttribute('aria-pressed')).toBe('false')
  // 表格视图：每月一行、每个看得见的年一列，写月末涨跌幅；图藏起来。
  await page.getByRole('button', { name: 'Table view' }).click()
  const table = document.querySelector<HTMLElement>('[data-slot="seasonal-table"]')!
  expect(table.getAttribute('aria-label')).toBe('Month-end change by year')
  expect([...table.querySelectorAll('thead th')].map((cell) => cell.textContent)).toEqual(['Month', '2025', '2026'])
  const body = [...table.querySelectorAll('tbody tr')].map((row) => [...row.children].map((cell) => cell.textContent))
  expect(body).toHaveLength(12)
  expect(body[0]).toEqual(['Jan', '+0.93%', '+0.87%'])
  expect(body[11]).toEqual(['Dec', '+6.48%', '—'])
  expect(plot.closest<HTMLElement>('.k-seasonal-plotwrap')!.hidden).toBe(true)
  await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-seasonal-chart-table`)
  // 400px 宽：图例按契约 auto 挪到图的下方，月份字放不下就隔着写。
  await mount(
    <div style={{ width: 400 }}>
      <SeasonalChartUsage />
    </div>,
    theme,
  )
  await new Promise((r) => setTimeout(r, 250))
  expect(box('chart-legend').top).toBeGreaterThanOrEqual(box('seasonal-plot').bottom)
  const months = [...document.querySelectorAll<HTMLElement>('.k-seasonal-xaxis > span')].map(
    (label) => label.textContent,
  )
  expect(months[0]).toBe('Jan')
  expect(months.length).toBeLessThan(12)
  await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-seasonal-chart-narrow`)
}

test('TwoWayRank：点一行选中，再点取消；合并行不能点', async () => {
  await page.viewport(960, 800)
  await mount(
    <div style={{ width: 480 }}>
      <TwoWayRankUsage />
    </div>,
  )
  const out = page.getByRole('button', { name: /示例白酒/ })
  await userEvent.click(out)
  await expect.element(out).toHaveAttribute('aria-pressed', 'true')
  await expect.element(page.getByRole('button', { name: /示例网络安全/ })).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(out)
  await expect.element(out).toHaveAttribute('aria-pressed', 'false')
  expect(page.getByRole('button', { name: /其他/ }).elements()).toHaveLength(0)
})
