// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 2（#434）首屏与竞价件：一件一张组件截图，用文档页的演示（含最坏情况示例，break-ui）。测试名 = 文件名。
// 另有两条探用户真看到的：表盘三段的颜色从主题里解析出来各不相同；瀑布与时间线联动后站点真的变了底色。
// A 股件按 A 股的涨跌约定截：根上 data-updown="cn"（红涨绿跌），这个文件跑完还原。
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import {
  AuctionTierFilterDemo,
  BreadthDialDemo,
  LimitUpWaterfallDemo,
  TurnoverForecastDemo,
} from '../gallery/pages/cn-first-screen.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'breadth-dial': <BreadthDialDemo />,
  'limit-up-waterfall': <LimitUpWaterfallDemo />,
  'turnover-forecast': <TurnoverForecastDemo />,
  'auction-tier-filter': <AuctionTierFilterDemo />,
}

beforeAll(() => {
  document.documentElement.dataset.updown = 'cn'
})
afterAll(() => {
  delete document.documentElement.dataset.updown
})

describe('看得见的结果', () => {
  test('表盘三段：主题里解析出的描边颜色两两不同，且都不是透明', async () => {
    await page.viewport(960, 900)
    await mount(<BreadthDialDemo />, 'graphite')
    const segs = [...document.querySelectorAll<SVGPathElement>('[data-testid="breadth-half"] .k-breadth-seg')]
    expect(segs).toHaveLength(3)
    const colors = segs.map((seg) => getComputedStyle(seg).stroke)
    expect(new Set(colors).size).toBe(3)
    for (const color of colors) expect(color).not.toMatch(/^(none|transparent|rgba\(0, 0, 0, 0\))$/)
    for (const seg of segs) expect(seg.getBoundingClientRect().width).toBeGreaterThan(0)
  })

  test('悬停时间线的站点，瀑布里同一分钟的桶亮、站点底色变', async () => {
    await page.viewport(1200, 1400)
    await mount(<LimitUpWaterfallDemo />, 'graphite')
    const station = document.querySelector<HTMLElement>(
      '[data-slot="limit-up-timeline"] [data-slot="timeline-station"][data-key="10:05"]',
    )!
    const pill = station.querySelector<HTMLElement>('.k-cntl-time')!
    const before = getComputedStyle(pill).backgroundColor
    await userEvent.hover(station)
    await expect.poll(() => station.hasAttribute('data-active')).toBe(true)
    expect(getComputedStyle(pill).backgroundColor).not.toBe(before)
    const bucket = document.querySelector(
      '[data-testid="limit-up-waterfall"] [data-slot="waterfall-bucket"][data-key="10:05"]',
    )!
    expect(bucket.hasAttribute('data-active')).toBe(true)
    expect(
      document.querySelector('[data-testid="limit-up-waterfall"] [data-slot="waterfall-readout"]')!.textContent,
    ).toContain('10:05')
  })
})

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(1200, 1600)
        await mount(<div style={{ width: 1040, display: 'flex', flexDirection: 'column', gap: 8 }}>{node}</div>, theme)
        await new Promise((r) => setTimeout(r, 250)) // let measuring finish
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-first-screen-${name}`)
      })
    }
  })
}
