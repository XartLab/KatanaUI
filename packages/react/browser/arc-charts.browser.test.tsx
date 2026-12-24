// SPDX-License-Identifier: MIT
// #543 LineChart、BarChart、DonutChart 的组件截图（常规与最坏情况）。行为在 arc-charts-behavior.browser.test.tsx。
import type { ReactNode } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { BarChartWorst, DonutChartWorst, LineChartWorst } from '../gallery/pages/arc-charts.tsx'
import { BarChartUsage } from '../gallery/usage/BarChartUsage.tsx'
import { DonutChartUsage } from '../gallery/usage/DonutChartUsage.tsx'
import { LineChartUsage } from '../gallery/usage/LineChartUsage.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const wide = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>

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
