// SPDX-License-Identifier: MIT
// 组件截图：MarginalPlot（#460 M2）。格子与等高线两种视图各一张，最坏情况一张；准线停在一格上，三块的高亮与读数都入镜。
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { MarginalPlot } from '../src/index.ts'
import { DEMO } from '../gallery/marginal-plot-data.ts'
import { MarginalPlotWorstCase } from '../gallery/pages/marginal-plot.tsx'
import { MARGINAL_LABELS } from '../gallery/usage/MarginalPlotUsage.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

/** Tab 进主图（准线落在峰上），再往右下走几格。 */
async function aim() {
  document.querySelector<HTMLElement>('[data-slot="marginal-plot-plot"]')!.focus()
  for (const key of ['{ArrowRight}', '{ArrowRight}', '{ArrowDown}']) await userEvent.keyboard(key)
}

for (const theme of ['graphite', 'console'] as const) {
  const shot = async (name: string, node: React.ReactNode, act?: () => Promise<void>) => {
    await page.viewport(1000, 1200)
    await mount(node, theme)
    await act?.()
    await settled()
    await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
  }
  describe(theme, () => {
    test('marginal-plot', async () => {
      await shot(
        'marginal-plot',
        <div style={{ width: 440 }}>
          <MarginalPlot data={DEMO} labels={MARGINAL_LABELS} />
        </div>,
        aim,
      )
      await shot(
        'marginal-plot-contour',
        <div style={{ width: 440 }}>
          <MarginalPlot data={DEMO} view="contour" labels={MARGINAL_LABELS} />
        </div>,
        aim,
      )
      await shot(
        'marginal-plot-worst',
        <div style={{ width: 960 }}>
          <MarginalPlotWorstCase />
        </div>,
      )
    })
  })
}
