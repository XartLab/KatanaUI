// SPDX-License-Identifier: MIT
// HUD 组件族 B（#376）：一个件一张组件截图（测试名 = 文件名），每张带用法示例与最坏情况（break-ui）。
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
// 并行批次里 ui.css 由主会话合并时统一加 @import；合并后这几行可以删（重复引入无害）。
import '../src/theme/runner-board.css'
import '../src/theme/hud-readout.css'
import '../src/theme/breadth-strip.css'
import '../src/theme/narrative-lede.css'
import '../src/theme/sidenotes.css'
import { RunnerBoardUsage } from '../gallery/usage/RunnerBoardUsage.tsx'
import { HudReadoutUsage } from '../gallery/usage/HudReadoutUsage.tsx'
import { BreadthStripUsage } from '../gallery/usage/BreadthStripUsage.tsx'
import { SidenotesUsage } from '../gallery/usage/SidenotesUsage.tsx'
import {
  BreadthStripWorst,
  HudReadoutWorst,
  NarrativeLedeWorst,
  RunnerBoardWorst,
  Sheet,
  SidenotesWorst,
} from '../gallery/pages/hud-b.tsx'
import { LEDE } from '../gallery/pages/hud-b-data.ts'
import { NarrativeLede } from '../src/blocks/narrative-lede/narrative-lede.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

// 导语截图关掉衬线：截图环境只指住了无衬线的 Noto Sans SC（#202），衬线栈会落到机器自己的字体。
const items = {
  'runner-board': (
    <>
      <RunnerBoardUsage />
      <RunnerBoardWorst />
    </>
  ),
  'hud-readout': (
    <>
      <HudReadoutUsage />
      <HudReadoutWorst />
    </>
  ),
  'breadth-strip': (
    <>
      <BreadthStripUsage />
      <BreadthStripWorst />
    </>
  ),
  'narrative-lede': (
    <>
      <Sheet width={600}>
        <NarrativeLede segments={LEDE} serif={false} />
      </Sheet>
      <NarrativeLedeWorst />
    </>
  ),
  sidenotes: (
    <>
      <SidenotesUsage />
      <SidenotesWorst />
    </>
  ),
}

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        // A 股件按 A 股的涨跌约定截（同 cn-pack.browser）：根上 data-updown="cn"，截完还原。
        if (name === 'breadth-strip') document.documentElement.dataset.updown = 'cn'
        else delete document.documentElement.dataset.updown
        await page.viewport(780, 1400)
        await mount(<div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>{node}</div>, theme)
        await new Promise((r) => setTimeout(r, 250))
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-hud-${name}`)
        delete document.documentElement.dataset.updown
      })
    }
  })
}
