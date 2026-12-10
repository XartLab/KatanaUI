// SPDX-License-Identifier: MIT
// 组件截图：HUD 族（#376）。每件一张：用法 + 最坏情况（gallery/pages/hud.tsx）。测试名等于文件名（快速模式按它挑）；
// 'side-nav' 这张截 rail 变体（默认变体的那张在 patterns.browser.test.tsx，同名，改 side-nav.tsx 时两张一起跑）。
import { describe, expect, test, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { ReactNode } from 'react'
import {
  HudTitleDemo,
  LetteringDemo,
  SideNavRailDemo,
  SideNavRailWorstCase,
  SloganDemo,
  SourceLineDemo,
} from '../gallery/pages/hud.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, ReactNode> = {
  lettering: <LetteringDemo />,
  'hud-title': <HudTitleDemo />,
  'source-line': <SourceLineDemo />,
  slogan: <SloganDemo />,
  'side-nav': (
    <div style={{ display: 'flex', gap: 32, alignItems: 'start' }}>
      <SideNavRailDemo />
      <SideNavRailWorstCase />
    </div>
  ),
}

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(960, 900)
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {}) // Lettering 的最坏情况会警告一次
        await mount(<div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 8 }}>{node}</div>, theme)
        warn.mockRestore()
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-hud-${name}`)
      })
    }
  })
}
