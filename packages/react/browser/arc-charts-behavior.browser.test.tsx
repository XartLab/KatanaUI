// SPDX-License-Identifier: MIT
// #543 LineChart、BarChart、DonutChart 的行为与几何：键位、图例、三档让位、联动、阈值、表格视图、三态外框。截图在 arc-charts.browser.test.tsx。
import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { BarChartWorst, DonutChartWorst, LineChartWorst } from '../gallery/pages/arc-charts.tsx'
import { BarChartUsage } from '../gallery/usage/BarChartUsage.tsx'
import { DonutChartUsage } from '../gallery/usage/DonutChartUsage.tsx'
import { LineChartUsage } from '../gallery/usage/LineChartUsage.tsx'
import { BarChart, DonutChart, LineChart } from '../src/quant/index.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const wide = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>
const q = <T extends Element>(selector: string) => document.querySelector<T>(selector)!
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]

const FILL = {
  label: 'fill',
  items: [
    { key: 'a', label: 'A', value: 2 },
    { key: 'b', label: 'B', value: 1 },
  ],
  labels: { total: 'Total', legend: { group: 'g' } },
  layout: { size: 'fill' as const },
  view: {
    actionLabels: { group: 'g', table: 't', exportCsv: 'e', fullscreen: 'f' },
    tableLabel: 't',
    tableHead: ['n', 'v', 's'],
  },
}

describe('行为', () => {
  test('line-chart：键位走点，读数跟着变，Esc 清掉', async () => {
    await mount(wide(<LineChartUsage />))
    const plot = q<HTMLElement>('[data-slot="xy-main"]')
    plot.focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(plot.getAttribute('aria-valuenow')).toBe('23')
    await userEvent.keyboard('{PageDown}')
    expect(plot.getAttribute('aria-valuenow')).toBe('19')
    await userEvent.keyboard('{ArrowUp}')
    expect(plot.getAttribute('aria-valuenow')).toBe('20')
    expect(q('[data-slot="lcd-tooltip"]').textContent).toContain('2026-11-22')
    await userEvent.keyboard('{Escape}')
    expect(q('[data-slot="lcd-tooltip"]')).toBeNull()
  })

  test('横轴字互不重叠，也不出绘图区', async () => {
    for (const Worst of [LineChartWorst, BarChartWorst]) {
      await mount(wide(<Worst />))
      for (const axis of all('.k-plot-xaxis')) {
        const box = axis.getBoundingClientRect()
        const labels = [...axis.children].map((child) => child.getBoundingClientRect())
        expect(labels.length).toBeGreaterThan(0)
        labels.forEach((label, i) => {
          expect(label.left).toBeGreaterThanOrEqual(box.left - 1)
          expect(label.right).toBeLessThanOrEqual(box.right + 1)
          if (i > 0) expect(label.left).toBeGreaterThan(labels[i - 1]!.right)
        })
      }
    }
  })

  test('纵轴字不伸出图的左边（8 位小数的币价）', async () => {
    await mount(wide(<LineChartWorst />))
    for (const figure of all('[data-slot="line-chart"]'))
      for (const tick of figure.querySelectorAll('.k-ck-ytick'))
        expect(tick.getBoundingClientRect().left).toBeGreaterThanOrEqual(figure.getBoundingClientRect().left)
  })

  test('line-chart 与 donut-chart：外框定高时按 260 / 120 / 40 三档让位，不撑破外框', async () => {
    for (const [height, legend] of [
      [260, true],
      [120, false],
      [40, false],
    ] as const) {
      await mount(
        <div style={{ width: 640, height }}>
          <DonutChart {...FILL} />
        </div>,
      )
      await settled()
      expect(q('[data-slot="chart-legend"]') !== null).toBe(legend)
      expect(q('[data-slot="donut-chart"]').getBoundingClientRect().height).toBeCloseTo(height, 0)
      const ring = q('[data-slot="donut-ring"]').getBoundingClientRect()
      expect(ring.height).toBeGreaterThan(20)
      expect(ring.height).toBeLessThanOrEqual(height)
      await mount(
        <div style={{ width: 640, height }}>
          <LineChart
            label="fill"
            x={{ labels: ['a', 'b'] }}
            series={['a', 'b'].map((key, i) => ({ key, label: key, values: [i, 3] }))}
            plot={{ height: 'fill' }}
            legend={{ labels: { group: 'g' } }}
            view={{ ...FILL.view, tableXHead: 'x' }}
          />
        </div>,
      )
      await settled()
      expect(q('[data-slot="chart-legend"]') !== null).toBe(legend)
      expect(q('[data-slot="xy-main"]').getBoundingClientRect().height).toBeGreaterThan(20)
      expect(q('[data-slot="line-chart"]').getBoundingClientRect().height).toBeCloseTo(height, 0)
    }
  })

  test('bar-chart：点图例隐去一组，留下的不换色；最后一组隐不掉', async () => {
    await mount(wide(<BarChartUsage />))
    const fill = () => getComputedStyle(q('[data-slot="xy-bars"][data-key="last"]')).fill
    const before = fill()
    await page.getByRole('button', { name: '本周' }).click()
    expect(q('[data-slot="xy-bars"][data-key="now"]')).toBeNull()
    expect(fill()).toBe(before)
    await page.getByRole('button', { name: '上周' }).click()
    expect(q('[data-slot="xy-bars"][data-key="last"]')).not.toBeNull()
  })

  test('donut-chart：方向键逐份走并绕回，Enter 选中，Esc 清掉', async () => {
    await mount(wide(<DonutChartUsage />))
    const ring = q<HTMLElement>('[data-slot="donut-ring"]')
    ring.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(ring.getAttribute('aria-valuetext')).toContain('银行 312,000')
    await userEvent.keyboard('{ArrowLeft}')
    expect(ring.getAttribute('aria-valuetext')).toContain('其他')
    await userEvent.keyboard('{Enter}')
    expect(q('[data-slot="donut-slice"][data-selected]').getAttribute('data-key')).toBe('__other')
    await userEvent.keyboard('{Escape}')
    expect(q('[data-slot="donut-slice"][data-selected]')).toBeNull()
  })

  test('donut-chart：隐去一份，它收成一点，其余走到新位置，合计变小', async () => {
    await mount(wide(<DonutChartUsage />))
    const path = (key: string) => q(`[data-slot="donut-slice"][data-key="${key}"]`).getAttribute('d')
    const before = path('semi')
    await page.getByRole('button', { name: /^银行/ }).click()
    await expect.poll(() => path('bank')).toBe('')
    await settled()
    expect(path('semi')).not.toBe(before)
    await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
    await expect.poll(() => q('[data-slot="donut-value"]').textContent).toBe('660,900')
  })

  test('donut-chart：中心的数不出内圆，图例不出外框', async () => {
    await mount(wide(<DonutChartWorst />))
    for (const figure of all('[data-slot="donut-chart"]')) {
      const ring = figure.querySelector('[data-slot="donut-ring"]')!.getBoundingClientRect()
      const value = figure.querySelector('[data-slot="donut-value"]')!.getBoundingClientRect()
      expect(value.width).toBeLessThanOrEqual(ring.width - 2 * 30)
      const text = figure.querySelector('[data-slot="donut-value"]')!
      expect(text.scrollWidth, '数不能被省略号截断').toBeLessThanOrEqual(text.clientWidth)
      const right = figure.getBoundingClientRect().right
      for (const row of figure.querySelectorAll('[data-slot="chart-legend-item"]'))
        expect(row.getBoundingClientRect().right).toBeLessThanOrEqual(right + 1)
    }
  })
})

describe('契约接线', () => {
  const x = { labels: ['a', 'b', 'c'], times: [1000, 2000, 3000], linkGroup: 'arc-test' }
  const view = { ...FILL.view, tableXHead: '日期' }
  const series = [{ key: 'a', label: '甲', values: [1, null, 3] }]
  const thresholds = [{ kind: 'point' as const, key: 't', value: 2, label: '目标 2' }]

  test('联动：折线上走，同组的柱状图画线并写读数，不出提示窗；离开都清掉', async () => {
    await mount(
      <div style={{ width: 640 }}>
        <LineChart label="l" x={x} series={series} view={view} />
        <BarChart label="b" x={x} series={[{ key: 'b', label: '乙', values: [5, 6, 7] }]} view={view} />
      </div>,
    )
    const bar = q<HTMLElement>('[data-slot="bar-chart"]')
    q<HTMLElement>('[data-slot="line-chart"] [data-slot="xy-main"]').focus()
    await userEvent.keyboard('{Home}')
    expect(bar.querySelector('[data-slot="crosshair-readout"]')!.textContent).toBe('a乙5')
    expect(bar.querySelector('[data-slot="lcd-tooltip"]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(bar.querySelector('[data-slot="crosshair-readout"]')).toBeNull()
  })

  test('line-chart 与 bar-chart：阈值线落在值的高度；表格视图列出每一格，缺数写破折号；出错时盖住表格', async () => {
    for (const Chart of [LineChart, BarChart]) {
      const node = (error?: { title: string }) => (
        <Chart label="t" x={x} series={series} plot={{ thresholds }} view={view} status={{ error }} />
      )
      let fail!: () => void
      function Host() {
        const [error, setError] = useState<{ title: string }>()
        fail = () => setError({ title: '坏了' })
        return wide(node(error))
      }
      await mount(<Host />)
      const tick = all('.k-ck-ytick')
        .find((el) => el.textContent === '2')!
        .getBoundingClientRect()
      const line = q('.k-th-dash').getBoundingClientRect()
      expect(Math.abs(line.top - (tick.top + tick.height / 2))).toBeLessThanOrEqual(1.5)
      await page.getByRole('button', { name: 't', exact: true }).click()
      expect(all('tbody tr').map((row) => row.textContent)).toEqual(['a1', 'b—', 'c3'])
      expect(q('[data-slot="xy-main"]')).toBeNull()
      flushSync(() => fail())
      expect(q('table')).toBeNull()
      expect(q('[role="alert"]').textContent).toContain('坏了')
    }
  })

  test('donut-chart：图例方向键与 Home / End 走项；不折叠时图例不高过环', async () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ key: `k${i}`, label: `份 ${i}`, value: 1 }))
    for (const width of [640, 360]) {
      await mount(
        <div style={{ width }}>
          <DonutChart {...FILL} layout={{}} items={items} />
        </div>,
      )
      expect(q('.k-donut-legend').getBoundingClientRect().height).toBeLessThanOrEqual(208)
    }
    const rows = all('[data-slot="chart-legend-item"]')
    rows[0]!.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rows[1])
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(rows.at(-1))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(rows[0])
  })
})

describe('donut-chart：评审修复（#551）', () => {
  test('加载或出错时点占位环，不选中看不见的数据', async () => {
    for (const status of [{ loading: true }, { error: { title: '错' } }]) {
      const picked: (string | null)[] = []
      await mount(
        <div style={{ width: 640 }}>
          <DonutChart {...FILL} layout={{}} status={status} selection={{ onActiveChange: (key) => picked.push(key) }} />
        </div>,
      )
      const svg = q<SVGSVGElement>('[data-slot="donut-ring"] svg')
      const box = svg.getBoundingClientRect()
      // 正上方、环带中间：有数据时这里是第一份 a。
      await userEvent.click(svg, { position: { x: box.width / 2 + 4, y: 6 + 12 }, force: true })
      expect(picked, JSON.stringify(status)).toEqual([])
    }
  })

  test('切到表格视图再切回，环仍跟着外框量尺寸', async () => {
    let resize!: (height: number) => void
    function Host() {
      const [height, setHeight] = useState(260)
      resize = setHeight
      return (
        <div style={{ width: 640, height }}>
          <DonutChart {...FILL} />
        </div>
      )
    }
    await mount(<Host />)
    await settled()
    const side = () => {
      const box = q('[data-slot="donut-ring"]').getBoundingClientRect()
      return Math.min(box.width, box.height)
    }
    const viewBox = () => Number(q('[data-slot="donut-ring"] svg').getAttribute('viewBox')!.split(' ')[2])
    await page.getByRole('button', { name: 't', exact: true }).click()
    expect(q('[data-slot="donut-ring"]')).toBeNull()
    await page.getByRole('button', { name: 't', exact: true }).click()
    await settled()
    flushSync(() => resize(200))
    await settled()
    expect(side()).toBeLessThan(200)
    await expect.poll(viewBox).toBeCloseTo(side(), 0)
  })
})

describe('bar-chart：评审修复（#549）', () => {
  test('序列对象里带着 unit（结构类型照样编译）也只画一根纵轴，柱不出绘图区', async () => {
    // KpiSeries 能直接赋给 BarSeries（多出的 unit 不报错），调用方复用折线的序列时就会带进来。
    const reused = [
      { key: 'l', label: '左', values: [10, 10, 10], unit: '元' },
      { key: 'r', label: '右', values: [1000, 1000, 1000], unit: '%' },
    ]
    await mount(
      wide(
        <BarChart label="b" x={{ labels: ['1', '2', '3'] }} series={reused} view={{ ...FILL.view, tableXHead: 'x' }} />,
      ),
    )
    const area = q('[data-slot="xy-main"] svg').getBoundingClientRect()
    const bars = all('[data-slot="xy-bars"]')
    expect(bars.length).toBe(2)
    for (const bar of bars) {
      const box = bar.getBoundingClientRect()
      expect(box.top, bar.dataset.key).toBeGreaterThanOrEqual(area.top - 1)
      expect(box.bottom, bar.dataset.key).toBeLessThanOrEqual(area.bottom + 1)
    }
    expect(q('.k-kpi-raxis')).toBeNull()
  })
})

describe('三种状态不改外框高度（有数据以后）', () => {
  const FRAMES = { loading: { loading: true }, empty: { emptyText: '空' }, error: { error: { title: '错' } } }
  const series = [
    { key: 'a', label: '甲', values: [1, 2, 3], unit: '元' },
    { key: 'b', label: '乙', values: [10, 30, 20], unit: '%' },
  ]
  test('line、bar、donut 各在图例居右（640）与居下（360）时', async () => {
    for (const width of [640, 360])
      for (const kind of ['line', 'bar', 'donut'] as const) {
        const node = (phase?: keyof typeof FRAMES) => {
          const status = phase ? FRAMES[phase] : undefined
          const legend = { labels: { group: 'g' } }
          const x = { labels: phase ? [] : ['1', '2', '3'] }
          const view = { ...FILL.view, tableXHead: 'x' }
          const bars = series.map(({ unit: _, ...bar }) => bar)
          return (
            <div style={{ width }}>
              {kind === 'line' ? (
                <LineChart label="l" x={x} series={phase ? [] : series} legend={legend} view={view} status={status} />
              ) : kind === 'bar' ? (
                <BarChart label="b" x={x} series={phase ? [] : bars} legend={legend} view={view} status={status} />
              ) : (
                <DonutChart {...FILL} layout={{}} items={phase ? [] : FILL.items} status={status} />
              )}
            </div>
          )
        }
        let show!: (phase?: keyof typeof FRAMES) => void
        function Host() {
          const [phase, setPhase] = useState<keyof typeof FRAMES>()
          show = setPhase
          return node(phase)
        }
        await mount(<Host />)
        await settled()
        const height = () => q('figure').getBoundingClientRect().height
        const before = height()
        for (const phase of ['loading', 'empty', 'error'] as const) {
          flushSync(() => show(phase))
          await settled()
          expect.soft(height(), `${kind} ${width} ${phase}`).toBeCloseTo(before, 0)
        }
      }
  })
})
