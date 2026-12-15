// SPDX-License-Identifier: MIT
// CrosshairField（#488）组件截图：减少动态效果下的静止态（动画件画满或停在第 0 步）。显示器字体（Antonio、Shippori Mincho B1、Archivo）在这里装上，不看机器装了什么。
import '@fontsource/antonio/700.css'
import '@fontsource/shippori-mincho-b1/800.css'
import '@fontsource-variable/archivo/wdth.css'
import { beforeAll, describe, expect, test } from 'vite-plus/test'
import { cdp, page } from 'vite-plus/test/browser'
import { CrosshairFieldUsage } from '../gallery/usage/CrosshairFieldUsage.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

beforeAll(async () => {
  await page.viewport(900, 700)
  await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
})

for (const theme of ['graphite', 'console'] as const)
  describe(theme, () => {
    test('crosshair-field', async () => {
      await mount(
        <div style={{ width: 680 }}>
          <CrosshairFieldUsage />
        </div>,
        theme,
      )
      await document.fonts.ready
      await new Promise((resolve) => setTimeout(resolve, 300))
      await settled()
      const paths = document.querySelectorAll('.k-crosshair-field-lines path')
      expect(paths.length).toBeGreaterThanOrEqual(10)
      expect(getComputedStyle(paths[0]!).stroke).not.toBe('none')
      expect([...document.querySelectorAll('.k-crosshair-field-labels text')].map((t) => t.textContent)).toContain(
        'α±00',
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-crosshair-field`)
    })
  })
