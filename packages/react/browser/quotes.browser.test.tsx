// SPDX-License-Identifier: MIT
// src/quotes: one screenshot per public component, from the gallery usage demos (minimal data).
import { beforeAll, afterAll, describe, expect, test, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { ChangeTextUsage } from '../gallery/usage/ChangeTextUsage.tsx'
import { GaugeBarUsage } from '../gallery/usage/GaugeBarUsage.tsx'
import { HeatStripUsage } from '../gallery/usage/HeatStripUsage.tsx'
import { KeyStatsUsage } from '../gallery/usage/KeyStatsUsage.tsx'
import { MarketBrowserUsage } from '../gallery/usage/MarketBrowserUsage.tsx'
import { MetricCardUsage } from '../gallery/usage/MetricCardUsage.tsx'
import { MiniChartUsage } from '../gallery/usage/MiniChartUsage.tsx'
import { PeerCardsUsage } from '../gallery/usage/PeerCardsUsage.tsx'
import { FactListUsage } from '../gallery/usage/FactListUsage.tsx'
import { PeriodStripUsage } from '../gallery/usage/PeriodStripUsage.tsx'
import { DAY, FactListWorstDemo, PeriodStripWorstDemo } from '../gallery/pages/period-strip.tsx'
import { PeriodStrip } from '../src/quotes/period-strip.tsx'
import { PerformanceStripUsage } from '../gallery/usage/PerformanceStripUsage.tsx'
import { PnlTextUsage } from '../gallery/usage/PnlTextUsage.tsx'
import { PriceTagUsage } from '../gallery/usage/PriceTagUsage.tsx'
import { QuoteCardUsage } from '../gallery/usage/QuoteCardUsage.tsx'
import { QuoteTableUsage } from '../gallery/usage/QuoteTableUsage.tsx'
import { RangeBarUsage } from '../gallery/usage/RangeBarUsage.tsx'
import { RatingGaugeUsage } from '../gallery/usage/RatingGaugeUsage.tsx'
import { RatingPanelUsage } from '../gallery/usage/RatingPanelUsage.tsx'
import { RatingTextUsage } from '../gallery/usage/RatingTextUsage.tsx'
import { RowActionsUsage } from '../gallery/usage/RowActionsUsage.tsx'
import { SparkTileUsage } from '../gallery/usage/SparkTileUsage.tsx'
import { SparklineUsage } from '../gallery/usage/SparklineUsage.tsx'
import { SymbolMarkUsage } from '../gallery/usage/SymbolMarkUsage.tsx'
import { SymbolNoteUsage } from '../gallery/usage/SymbolNoteUsage.tsx'
import { TechnicalRatingUsage } from '../gallery/usage/TechnicalRatingUsage.tsx'
import { TreemapUsage } from '../gallery/usage/TreemapUsage.tsx'
import { WatchlistUsage } from '../gallery/usage/WatchlistUsage.tsx'
import { SymbolMarkLogosDemo } from '../gallery/pages/readouts.tsx'
import { CompareBar, QuoteStrip } from '../src/index'
import { RefreshControlUsage } from '../gallery/usage/RefreshControlUsage.tsx'
import { TickerTapeUsage } from '../gallery/usage/TickerTapeUsage.tsx'
import { mount } from './render.tsx'
import { settled, withFakeIntervals } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'change-text': <ChangeTextUsage />,
  'gauge-bar': <GaugeBarUsage />,
  'heat-strip': <HeatStripUsage />,
  'key-stats': <KeyStatsUsage />,
  'market-browser': <MarketBrowserUsage />,
  'metric-card': <MetricCardUsage />,
  'mini-chart': <MiniChartUsage />,
  'peer-cards': <PeerCardsUsage />,
  'performance-strip': <PerformanceStripUsage />,
  'period-strip': <PeriodStripUsage />,
  'fact-list': <FactListUsage />,
  'pnl-text': <PnlTextUsage />,
  'price-tag': <PriceTagUsage />,
  'quote-card': <QuoteCardUsage />,
  'quote-table': <QuoteTableUsage />,
  'range-bar': <RangeBarUsage />,
  'rating-gauge': <RatingGaugeUsage />,
  'rating-panel': <RatingPanelUsage />,
  'rating-text': <RatingTextUsage />,
  'row-actions': <RowActionsUsage />,
  'spark-tile': <SparkTileUsage />,
  sparkline: <SparklineUsage />,
  'symbol-mark': <SymbolMarkUsage />,
  'symbol-note': <SymbolNoteUsage />,
  'technical-rating': <TechnicalRatingUsage />,
  treemap: <TreemapUsage />,
  watchlist: <WatchlistUsage />,
  // 跑马灯停在起点截（paused），不然每帧位置不同；RefreshControl 靠上面冻住的 Date，倒计时是定值。
  'ticker-tape': <TickerTapeUsage paused />,
  'refresh-control': <RefreshControlUsage />,
  'compare-bar': (
    <div style={{ maxWidth: 320 }}>
      <CompareBar
        a={{ label: 'Volume', value: 59.2e6, text: '59.2M' }}
        b={{ label: 'Avg. volume (30D)', value: 74.6e6, text: '74.6M' }}
        label="Volume versus 30-day average"
      />
    </div>
  ),
  'quote-strip': (
    <div style={{ maxWidth: 420 }}>
      <QuoteStrip
        label="Sample strip"
        items={[
          {
            id: 'a',
            name: 'Sample A',
            symbol: 'AAA',
            last: 11.8,
            change: 1.8,
            changePct: 18,
            spark: [10, 10.5, 10.2, 11, 11.8],
          },
          {
            id: 'b',
            name: 'Sample B',
            symbol: 'BBB',
            last: 10.2,
            change: -1.8,
            changePct: -15,
            spark: [12, 11.5, 11, 10.6, 10.2],
          },
          { id: 'c', name: 'Sample C', symbol: 'CCC', last: 10, change: 0, changePct: 0, spark: [10, 10, 10, 10, 10] },
        ].map((card) => ({ ...card, labels: { spark: 'Sample trend' } }))}
      />
    </div>
  ),
}

const settle: Record<string, number> = { 'page-preloader': 1500 }

// Freeze the clock (Date only, so timers still run): today/relative-time cells must not drift between days.
const NOW = new Date('2026-11-17T09:00:00')
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})
afterAll(() => vi.useRealTimers())

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(960, 1800)
        const render = async () => {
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
        }
        if (name === 'refresh-control') await withFakeIntervals(NOW, render)
        else await render()
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quotes-${name}`)
      })
    }
  })
}

// SymbolMark 包在 LogoProvider 里（#94）：加密币是 web3icons 的真标、股票是文档站 public/logos-demo 的自绘示意图、找不到的退回字母。
// 外层 describe 叫 logo-provider，全名「logo-provider > graphite > symbol-mark」，快速模式按「graphite > symbol-mark」认得出来。
describe('logo-provider', () => {
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      test('symbol-mark', async () => {
        await page.viewport(960, 1800)
        const frame = await mount(
          <div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <SymbolMarkLogosDemo />
          </div>,
          theme,
        )
        // 等图：7 个币标 + 4 个股票示意图载入完，2 个找不到的退回字母。
        await vi.waitFor(
          () => {
            const imgs = [...frame.querySelectorAll<HTMLImageElement>('[data-kind="image"] img')]
            expect(imgs.length).toBe(11)
            expect(imgs.every((img) => img.complete && img.naturalWidth > 0)).toBe(true)
            expect(frame.querySelectorAll('[data-kind="letters"]').length).toBe(2)
          },
          { timeout: 15_000, interval: 100 },
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quotes-symbol-mark-logos`)
      })
    })
  }
})

// #534 时段条：点一格展开、再点收起，没读数的格点了不动（行为，不截图）。
describe('period-strip', () => {
  test('click toggles', async () => {
    const frame = await mount(<PeriodStripUsage />)
    const cell = (name: string) => frame.querySelector<HTMLButtonElement>(`button[aria-label^="${name}"]`)!
    expect(cell('Open').getAttribute('aria-expanded')).toBe('true')
    cell('Morning').click()
    await vi.waitFor(() => expect(cell('Morning').getAttribute('aria-expanded')).toBe('true'))
    expect(cell('Open').getAttribute('aria-expanded')).toBe('false')
    cell('Morning').click()
    await vi.waitFor(() => expect(cell('Morning').getAttribute('aria-expanded')).toBe('false'))
    cell('Close').click()
    await new Promise((r) => setTimeout(r, 50))
    expect(cell('Close').getAttribute('aria-disabled')).toBe('true')
    expect(frame.querySelector('[data-state="open"]')).toBeNull()
  })
})

// #534 两件的最坏情况（文档页的最坏情况示例原样挂上）：时段条的超长 *ST 段名、-99.99%、零、只有一个点、缺值、8 段、240px、空列表，加一条 330px；
// 事实表的超长标签与长读数带时刻（640px 与 160px 两种宽）、零、负、缺值。
// 外层 describe 叫 worst，全名「worst > graphite > period-strip」，快速模式按「graphite > period-strip」认得出来。
describe('worst', () => {
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      test('period-strip', async () => {
        await page.viewport(960, 1800)
        await mount(
          <div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <PeriodStripWorstDemo />
            <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="gal-cap" style={{ width: 'auto' }}>
                330px
              </span>
              <PeriodStrip cells={DAY} label="330px" />
            </div>
          </div>,
          theme,
        )
        await new Promise((r) => setTimeout(r, 250))
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quotes-period-strip-worst`)
      })
      test('fact-list', async () => {
        await page.viewport(960, 1800)
        const frame = await mount(
          <div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <FactListWorstDemo />
          </div>,
          theme,
        )
        await settled()
        // 超长的那一项不压到下一项：每项的内容不超出自己的格子。
        for (const item of frame.querySelectorAll<HTMLElement>('.k-fact')) {
          expect(item.scrollWidth, item.textContent ?? '').toBeLessThanOrEqual(item.clientWidth + 1)
        }
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quotes-fact-list-worst`)
      })
    })
  }
})
