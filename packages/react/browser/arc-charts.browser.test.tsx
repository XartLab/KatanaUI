// SPDX-License-Identifier: MIT
// #543 LineChart、BarChart、DonutChart：组件截图（常规与最坏情况）、键盘与指针行为、几何。
import type { ReactNode } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { BarChartWorst, DonutChartWorst, LineChartWorst } from '../gallery/pages/arc-charts.tsx'
import { BarChartUsage } from '../gallery/usage/BarChartUsage.tsx'
import { DonutChartUsage } from '../gallery/usage/DonutChartUsage.tsx'
import { LineChartUsage } from '../gallery/usage/LineChartUsage.tsx'
import { DonutChart, LineChart } from '../src/quant/index.ts'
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

const items: Record<string, ReactNode> = {
  'line-chart': <LineChartUsage />,
  'line-chart-worst': <LineChartWorst />,
  'bar-chart': <BarChartUsage />,
  'bar-chart-worst': <BarChartWorst />,
  'donut-chart': <DonutChartUsage />,
  'donut-chart-worst': <DonutChartWorst />,
}

for (const theme of ['graphite', 'console'] as const)
  describe(theme, () => {
    for (const [name, node] of Object.entries(items))
      test(name, async () => {
        await page.viewport(760, 1400)
        await mount(wide(node), theme)
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-quant-${name}`)
      })
  })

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
    await userEvent.unhover(q<HTMLElement>('.k-donut-legend'))
    await expect.poll(() => q('[data-slot="donut-value"]').textContent).toBe('660,900')
  })

  test('donut-chart：中心的数不出内圆，图例不出外框', async () => {
    await mount(wide(<DonutChartWorst />))
    for (const figure of all('[data-slot="donut-chart"]')) {
      const ring = figure.querySelector('[data-slot="donut-ring"]')!.getBoundingClientRect()
      const value = figure.querySelector('[data-slot="donut-value"]')!.getBoundingClientRect()
      expect(value.width).toBeLessThanOrEqual(ring.width - 2 * 30)
      const right = figure.getBoundingClientRect().right
      for (const row of figure.querySelectorAll('[data-slot="chart-legend-item"]'))
        expect(row.getBoundingClientRect().right).toBeLessThanOrEqual(right + 1)
    }
  })
})
