// SPDX-License-Identifier: MIT
// 图表契约 A（XartLab/KatanaUI#282）：状态、图例、变矮的组件截图与行为。截图含最坏情况：20 条序列、每条名字 40 个字、全空、单个点、全 null。
// 测试名等于文件名（chart-state.tsx → 'chart-state'），快速模式靠它认。行为测试直接在真浏览器里点、按键、量尺寸。
import { useEffect, useState, type ReactNode } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { worstSeasonalYears, worstSeriesName, worstSeriesValues } from '../gallery/chart-worst-case.ts'
import { ChartLegend, ChartLegendLayout, type ChartLegendPosition } from '../src/lib/chart/chart-kit/chart-legend.tsx'
import { ChartState } from '../src/lib/chart/chart-kit/chart-state.tsx'
import { assignSeries } from '../src/lib/chart/chart-kit/series-colors.ts'
import { KpiChart } from '../src/quant/kpi-chart.tsx'
import { SeasonalChart } from '../src/quant/seasonal-chart.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SEASONAL = {
  chart: 'Seasonals',
  legend: 'Years',
  months: MONTHS,
  empty: 'No data',
  other: (n: number) => `Other (${n})`,
  hint: 'Alt plus click shows only this one',
}
const LEGEND = { group: 'Series', other: (n: number) => `Other (${n})`, hint: 'Alt plus click shows only this one' }
const names = (n: number) => Array.from({ length: n }, (_, i) => worstSeriesName(i))
const legendItems = (n: number) => {
  const keys = names(n)
  const colors = assignSeries(keys)
  return keys.map((key) => ({ key, label: key, color: colors[key]! }))
}
const label = (text: string) => (
  <span style={{ font: 'var(--text-caption) var(--font-sans-small)', color: 'var(--ink-200)' }}>{text}</span>
)
const column = (children: ReactNode) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 680 }}>{children}</div>
)
/** 一块有网格的绘图区，状态盖在上面。 */
function Plot({ width = 300, height = 140, children }: { width?: number; height?: number; children: ReactNode }) {
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        backgroundImage:
          'repeating-linear-gradient(0deg, var(--chart-grid) 0 1px, transparent 1px 35px), repeating-linear-gradient(90deg, var(--chart-grid) 0 1px, transparent 1px 60px)',
      }}
    >
      {children}
    </div>
  )
}
function Legend({
  count,
  position,
  width,
  hiddenKeys = [],
}: {
  count: number
  position: ChartLegendPosition
  width: number
  hiddenKeys?: string[]
}) {
  const [hidden, setHidden] = useState(hiddenKeys)
  return (
    <div style={{ width }}>
      <ChartLegendLayout
        position={position}
        legend={<ChartLegend items={legendItems(count)} hidden={hidden} onHiddenChange={setHidden} labels={LEGEND} />}
      >
        <div
          style={{
            height: 100,
            display: 'grid',
            placeItems: 'center',
            border: '1px dashed var(--k-separable-tertiary-borderColor)',
          }}
        >
          plot
        </div>
      </ChartLegendLayout>
    </div>
  )
}

const WEEKS = Array.from({ length: 26 }, (_, i) => `W${i + 1}`)
const kpiSeries = (count: number, points = 26) =>
  worstSeriesValues(count, points).map((values, i) => ({ key: `s${i}`, label: worstSeriesName(i), values }))
const KPI_BASE = { title: 'Equity', label: 'KPI', labels: WEEKS, emptyText: 'No result yet', value: '1.18M' } as const

const items: Record<string, () => ReactNode> = {
  'chart-state': () =>
    column(
      <>
        {label('loading (marker after 200ms) · empty · error with a long raw error')}
        <div style={{ display: 'flex', gap: 8 }}>
          <Plot>
            <ChartState state="loading" title="Loading" />
          </Plot>
          <Plot>
            <ChartState state="empty" title="No data in this range" description="Pick a longer range" />
          </Plot>
          <Plot>
            <ChartState
              state="error"
              title="Could not load"
              description="The quote service did not answer"
              detail="GET /api/equity?symbol=600519.XSHG&from=2020-01-01&to=2026-12-02 failed: 502 Bad Gateway upstream timeout"
              retryLabel="Retry"
              onRetry={() => {}}
            />
          </Plot>
        </div>
        {label('worst: a title of 40 characters, 120px wide plot · 40px and 50px high plots (minimal, compact)')}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <Plot width={120}>
            <ChartState state="empty" title={worstSeriesName(0)} description={worstSeriesName(1)} />
          </Plot>
          <Plot width={200} height={40}>
            <ChartState state="empty" tier="minimal" title="No data in this range" description="hidden" />
          </Plot>
          <Plot width={240} height={40}>
            <ChartState state="error" tier="minimal" title="Could not load" retryLabel="Retry" onRetry={() => {}} />
          </Plot>
          <Plot width={240} height={80}>
            <ChartState
              state="error"
              tier="compact"
              title="Could not load"
              description="Service did not answer"
              detail="hidden at this tier"
              retryLabel="Retry"
              onRetry={() => {}}
            />
          </Plot>
        </div>
      </>,
    ),
  'chart-legend': () =>
    column(
      <>
        {label('7 items fit · 3 items with one hidden · a single item')}
        <Legend count={7} position="bottom" width={680} />
        <Legend count={3} position="bottom" width={680} hiddenKeys={[worstSeriesName(1)]} />
        <Legend count={1} position="bottom" width={680} />
        {label('worst: 20 series, 40 characters each · bottom at 360px, right at 680px, auto at 360px and 680px')}
        <Legend count={20} position="bottom" width={360} />
        <Legend count={20} position="right" width={680} />
        <Legend count={20} position="auto" width={360} />
        <Legend count={20} position="auto" width={680} hiddenKeys={names(20).slice(0, 7)} />
      </>,
    ),
  'seasonal-chart': () =>
    column(
      <>
        {label('worst: 20 years · auto legend at 360px (below) and 680px (right), folded into Other')}
        <div style={{ width: 360 }}>
          <SeasonalChart years={worstSeasonalYears(20)} labels={SEASONAL} height={120} />
        </div>
        <div style={{ width: 680 }}>
          <SeasonalChart
            years={worstSeasonalYears(20)}
            labels={SEASONAL}
            height={120}
            defaultHidden={[2007, 2008, 2009]}
          />
        </div>
        {label('no years at all · a year with a single point (not enough to draw)')}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <div style={{ width: 330 }}>
            <SeasonalChart years={[]} labels={SEASONAL} height={80} />
          </div>
          <div style={{ width: 330 }}>
            <SeasonalChart years={[{ year: 2026, points: [{ day: 40, pct: 1 }] }]} labels={SEASONAL} height={80} />
          </div>
        </div>
        {label('filling a fixed box: 160px · 100px (no legend) · 40px (data only, no axes)')}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          {[160, 100, 40].map((h) => (
            <div
              key={h}
              style={{ width: 216, height: h, boxShadow: 'inset 0 0 0 1px var(--k-separable-tertiary-borderColor)' }}
            >
              <SeasonalChart
                years={worstSeasonalYears(4, 2023)}
                labels={SEASONAL}
                height="fill"
                legendPosition="bottom"
              />
            </div>
          ))}
        </div>
      </>,
    ),
  'kpi-chart': () =>
    column(
      <>
        {label('loading (marker after 200ms) · empty · error · all null')}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ width: 330 }}>
            <KpiChart {...KPI_BASE} series={kpiSeries(2)} loading loadingText="Loading" height={110} />
          </div>
          <div style={{ width: 330 }}>
            <KpiChart {...KPI_BASE} series={[]} labels={[]} emptyDescription="Run a backtest first" height={110} />
          </div>
          <div style={{ width: 330 }}>
            <KpiChart
              {...KPI_BASE}
              series={kpiSeries(2)}
              error={{
                title: 'Could not load',
                description: 'Service did not answer',
                detail: 'GET /api/equity 502 Bad Gateway',
                retryLabel: 'Retry',
                onRetry: () => {},
              }}
              height={110}
            />
          </div>
          <div style={{ width: 330 }}>
            <KpiChart
              {...KPI_BASE}
              series={[{ key: 'a', label: 'All null', values: [null, null, null] }]}
              labels={['a', 'b', 'c']}
              emptyDescription="Every value is missing"
              height={110}
            />
          </div>
        </div>
        {label('worst: 20 series with 40-character names (shared legend, 680px and 330px wide) · a single point')}
        <div style={{ width: 680 }}>
          <KpiChart {...KPI_BASE} series={kpiSeries(20)} height={110} legend={LEGEND} />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <div style={{ width: 330 }}>
            <KpiChart {...KPI_BASE} series={kpiSeries(20)} height={110} legend={LEGEND} />
          </div>
          <div style={{ width: 330 }}>
            <KpiChart {...KPI_BASE} series={kpiSeries(2, 1)} labels={['W1']} height={110} />
          </div>
        </div>
        {label('filling a fixed box: 160px (legend gone below this) · 100px · 40px (data only)')}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          {[160, 100, 40].map((h) => (
            <div
              key={h}
              style={{ width: 216, height: h, boxShadow: 'inset 0 0 0 1px var(--k-separable-tertiary-borderColor)' }}
            >
              <KpiChart {...KPI_BASE} series={kpiSeries(2)} height="fill" />
            </div>
          ))}
        </div>
      </>,
    ),
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const name of Object.keys(items)) {
      test(name, async () => {
        await page.viewport(760, 1400)
        await mount(items[name]!(), theme)
        // 加载标记 200ms 后才出：多等一会儿再截。
        await wait(500)
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-chart-contract-${name}`)
      })
    }
  })
}

// —— 行为：在真浏览器里点、按键、量尺寸（#282 的四条判据）——

const q = <T extends Element>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)
const all = <T extends Element>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
]
const strokes = () =>
  Object.fromEntries(
    all<SVGPathElement>('[data-slot="seasonal-line"]').map((line) => [line.dataset.year, line.style.stroke]),
  )
const pressed = (name: string) => page.getByRole('button', { name, exact: true }).element().getAttribute('aria-pressed')
const withAlt = async (act: () => Promise<unknown>) => {
  await userEvent.keyboard('{Alt>}')
  try {
    await act()
  } finally {
    await userEvent.keyboard('{/Alt}')
  }
}

describe('behavior', () => {
  test('判据 2：季节性图图例，点一项隐藏、Alt 加点只看一项、键盘可操作、隐藏后其余颜色不变', async () => {
    await mount(
      <div style={{ width: 520 }}>
        <SeasonalChart years={worstSeasonalYears(5, 2020)} labels={SEASONAL} height={120} />
      </div>,
    )
    const before = strokes()
    expect(Object.keys(before)).toHaveLength(5)

    await page.getByRole('button', { name: '2022', exact: true }).click()
    expect(pressed('2022')).toBe('false')
    const afterHide = strokes()
    expect(afterHide['2022']).toBeUndefined()
    for (const year of ['2020', '2021', '2023', '2024']) expect(afterHide[year]).toBe(before[year])

    await page.getByRole('button', { name: '2022', exact: true }).click()
    expect(strokes()).toEqual(before)

    await withAlt(() => page.getByRole('button', { name: '2023', exact: true }).click())
    expect(Object.keys(strokes())).toEqual(['2023'])
    expect(strokes()['2023']).toBe(before['2023'])
    expect(pressed('2023')).toBe('true')
    expect(pressed('2020')).toBe('false')
    // 再 Alt 加点同一项：全部回来。
    await withAlt(() => page.getByRole('button', { name: '2023', exact: true }).click())
    expect(strokes()).toEqual(before)

    // 键盘：Tab 到图例的第一个按钮（绘图区是 slider，先走到它），空格切换，Alt 加 Enter 只看这一项。
    const first = page.getByRole('button', { name: '2020', exact: true }).element() as HTMLElement
    first.focus()
    await userEvent.keyboard(' ')
    expect(pressed('2020')).toBe('false')
    await userEvent.keyboard(' ')
    expect(pressed('2020')).toBe('true')
    await userEvent.keyboard('{Alt>}{Enter}{/Alt}')
    expect(Object.keys(strokes())).toEqual(['2020'])
    await userEvent.keyboard('{Alt>}{Enter}{/Alt}')
    expect(strokes()).toEqual(before)
    // 至少留一年：把其余四年一个个关掉，最后一个关不掉。
    for (const year of ['2021', '2022', '2023', '2024'])
      await page.getByRole('button', { name: year, exact: true }).click()
    await page.getByRole('button', { name: '2020', exact: true }).click()
    expect(Object.keys(strokes())).toEqual(['2020'])
  })

  test('判据 1：KpiChart 加载时轴与网格在、没有假数据，外框不变；200ms 内数据到了不闪加载标记', async () => {
    const handle = { set: (_loading: boolean) => {} }
    const set = (loading: boolean) => handle.set(loading)
    function Harness() {
      const [loading, setLoading] = useState(false)
      useEffect(() => {
        handle.set = setLoading
      }, [])
      return (
        <div style={{ width: 420 }}>
          <KpiChart {...KPI_BASE} series={kpiSeries(2)} loading={loading} loadingText="Loading" />
        </div>
      )
    }
    await mount(<Harness />)
    const figure = () => q<HTMLElement>('[data-slot="kpi-chart"]')!
    const box0 = figure().getBoundingClientRect()
    expect(all('[data-slot="kpi-line"]')).toHaveLength(2)

    // 快：150ms 回来，标记从没出现过（用 MutationObserver 盯着）。
    let appeared = false
    const watch = new MutationObserver(() => {
      if (q('[data-slot="chart-state"]')) appeared = true
    })
    watch.observe(figure(), { childList: true, subtree: true })
    set(true)
    await wait(150)
    set(false)
    await wait(600)
    watch.disconnect()
    expect(appeared).toBe(false)
    expect(all('[data-slot="kpi-line"]')).toHaveLength(2)

    // 慢：超过 200ms 才出标记；这时轴与网格在、线没有，外框尺寸不变。
    set(true)
    await wait(120)
    expect(q('[data-slot="chart-state"]')).toBeNull()
    await wait(250)
    expect(q('[data-slot="chart-state-marker"]')).not.toBeNull()
    expect(all('.k-ck-grid').length).toBeGreaterThan(0)
    expect(all('.k-ck-ytick').length).toBeGreaterThan(0)
    expect(all('[data-slot="kpi-line"]')).toHaveLength(0)
    expect(figure().getAttribute('aria-busy')).toBe('true')
    const box1 = figure().getBoundingClientRect()
    expect([box1.width, box1.height]).toEqual([box0.width, box0.height])
    set(false)
    await wait(700)
    expect(q('[data-slot="chart-state"]')).toBeNull()
    expect(all('[data-slot="kpi-line"]')).toHaveLength(2)
  })

  test('判据 3：容器从 300px 拖到 40px，160 以下图例消失、50 以下轴消失，外框不抖', async () => {
    const handle = { set: (_height: number) => {} }
    const setHeight = (height: number) => handle.set(height)
    function Harness() {
      const [height, set] = useState(300)
      useEffect(() => {
        handle.set = set
      }, [])
      return (
        <div data-testid="box" style={{ width: 420, height, overflow: 'hidden' }}>
          <SeasonalChart years={worstSeasonalYears(4, 2022)} labels={SEASONAL} height="fill" legendPosition="bottom" />
        </div>
      )
    }
    await mount(<Harness />)
    await wait(100)
    // 量一次：外框不抖（图的外框始终等于容器，内容没有溢出容器）、各部分在不在。
    const sample = (height: number) => {
      const box = q<HTMLElement>('[data-testid="box"]')!
      const figure = q<HTMLElement>('[data-slot="seasonal-chart"]')!
      return {
        height,
        tier: figure.dataset.tier!,
        legend: q('[data-slot="chart-legend"]') !== null,
        yticks: all('.k-seasonal-ytick').length > 0,
        xaxis: q('.k-seasonal-xaxis') !== null,
        fits: Math.abs(figure.getBoundingClientRect().height - height) < 1 && box.scrollHeight <= box.clientHeight + 1,
        // 下面两个只给失败时看（toMatchObject 不比它们）：外框实际高度、内容溢出多少。
        figureHeight: figure.getBoundingClientRect().height,
        overflow: box.scrollHeight - box.clientHeight,
      }
    }
    const seen: ReturnType<typeof sample>[] = []
    for (let height = 300; height >= 40; height -= 10) {
      setHeight(height)
      // 不睡固定的时间：容器改高后图经 ResizeObserver 才重算，CI 忙时 60ms 不够（main 的 shots 随机红）。轮询到这一高度该有的样子，等不到就失败。
      await expect
        .poll(() => sample(height), { timeout: 15_000 })
        .toMatchObject({ legend: height >= 160, yticks: height >= 50, xaxis: height >= 50, fits: true })
      seen.push(sample(height))
    }
    // 档只往低走，一共变两次，没有来回翻。
    const tiers = seen.map((row) => row.tier).filter((tier, i, list) => tier !== list[i - 1])
    expect(tiers).toEqual(['full', 'compact', 'minimal'])
    // 反过来拖回去：同样不翻来覆去（往高走要多越过 4px，所以边界在 164 与 54）。
    const back: string[] = []
    for (let height = 40; height <= 300; height += 2) {
      setHeight(height)
      // 等外框量到这一高度、再过两帧让 ResizeObserver 的回调落到档上，不睡固定时间。
      await expect
        .poll(
          () => Math.abs(q<HTMLElement>('[data-slot="seasonal-chart"]')!.getBoundingClientRect().height - height) < 1,
          {
            timeout: 5000,
          },
        )
        .toBe(true)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      back.push(q<HTMLElement>('[data-slot="seasonal-chart"]')!.dataset.tier!)
    }
    expect(back.filter((tier, i, list) => tier !== list[i - 1])).toEqual(['minimal', 'compact', 'full'])
  })

  test('判据 4：20 条序列、每条 40 个字，图例不撑破容器；被截断的名字悬停出全文', async () => {
    for (const [position, width] of [
      ['bottom', 360],
      ['auto', 360],
      ['auto', 680],
      ['right', 520],
    ] as const) {
      await mount(
        <div data-testid="host" style={{ width }}>
          <Legend count={20} position={position} width={width} />
        </div>,
      )
      const host = q<HTMLElement>('[data-testid="host"]')!.getBoundingClientRect()
      const buttons = all<HTMLElement>('[data-slot="chart-legend-item"]')
      expect(buttons).toHaveLength(8)
      const legend = q<HTMLElement>('[data-slot="chart-legend"]')!
      expect(legend.scrollWidth).toBeLessThanOrEqual(legend.clientWidth + 1)
      for (const button of buttons) {
        const rect = button.getBoundingClientRect()
        // 放在图下方时整组往左收 --k-clegend-pad-x（6px），第一项的色块才跟绘图区左缘对齐（chart-legend.css）：按钮的盒比容器多出这 6px 的悬停底色，色块不出界。
        expect(rect.left).toBeGreaterThanOrEqual(host.left - 6 - 1)
        expect(rect.right).toBeLessThanOrEqual(host.right + 1)
      }
      const layout = q<HTMLElement>('[data-slot="chart-legend-layout"]')!
      expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1)
      // auto：≥480 放右侧（图例在图的右边），窄了在下方（图例在图的下面）。
      const plot = q<HTMLElement>('.k-clegend-plot')!.getBoundingClientRect()
      const legendRect = legend.getBoundingClientRect()
      const right = position === 'right' || (position === 'auto' && width >= 480)
      expect(legendRect.left >= plot.right - 1).toBe(right)
      expect(legendRect.top >= plot.bottom - 1).toBe(!right)
    }
    // 真被截断的名字悬停出全文；读屏名始终是全名。
    await mount(<Legend count={20} position="bottom" width={360} />)
    const first = q<HTMLElement>('[data-slot="chart-legend-item"]')!
    await userEvent.hover(first)
    expect(first.title).toBe(worstSeriesName(0))
    expect(first.getAttribute('aria-label')).toBe(worstSeriesName(0))
    // 折叠项是展开钮（aria-expanded，#294 改过）：悬停出被折的 13 个名字，点一下把它们接在后面展开。
    const other = q<HTMLElement>('[data-kind="other"]')!
    expect(other.title).toContain(worstSeriesName(19))
    expect(other.getAttribute('aria-expanded')).toBe('false')
    await userEvent.click(other)
    expect(other.getAttribute('aria-expanded')).toBe('true')
    // 展开后：7 项加「其他」钮本身加被折的 13 项。
    expect(all('[data-slot="chart-legend-item"]')).toHaveLength(21)
  })
})
