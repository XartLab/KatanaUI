// SPDX-License-Identifier: MIT
// #460 图纸原语的组件截图：一件一张，示例与最坏情况（break-ui）拍在同一张里；测试名等于文件名。
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import {
  DimensionExample,
  DimensionWorstCase,
  HatchFillExample,
  LeaderExample,
  LeaderWorstCase,
  ScaleBarExample,
  ScaleBarWorstCase,
  SheetFrameExample,
  SheetFrameWorstCase,
} from '../gallery/pages/sheet-primitives.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'sheet-frame': (
    <>
      <SheetFrameExample />
      <SheetFrameWorstCase />
    </>
  ),
  dimension: (
    <>
      <DimensionExample />
      <DimensionWorstCase />
    </>
  ),
  leader: (
    <>
      <LeaderExample />
      <LeaderWorstCase />
    </>
  ),
  'scale-bar': (
    <>
      <ScaleBarExample />
      <ScaleBarWorstCase />
    </>
  ),
  'hatch-fill': <HatchFillExample />,
}

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(640, 1400)
        await mount(<div style={{ width: 560, display: 'flex', flexDirection: 'column', gap: 16 }}>{node}</div>, theme)
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-sheet-${name}`)
      })
    }
  })
}
