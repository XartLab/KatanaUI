// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 2（#434）首屏与竞价件：一件一张组件截图，用文档页的演示（含最坏情况示例，break-ui）。测试名 = 文件名。
// 另有两条探用户真看到的：表盘三段的颜色从主题里解析出来各不相同；瀑布与时间线联动后站点真的变了底色。
// A 股件按 A 股的涨跌约定截：根上 data-updown="cn"（红涨绿跌），这个文件跑完还原。
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { useState } from 'react'
import { TurnoverForecast } from '../src/cn/turnover-forecast.tsx'
import {
  AuctionTierFilterDemo,
  BreadthDialDemo,
  LimitUpWaterfallDemo,
  LimitUpSealChartDemo,
  TurnoverForecastDemo,
} from '../gallery/pages/cn-first-screen.tsx'
import { MarketPulseDemo, ThemeCardDemo } from '../gallery/pages/cn.tsx'
import { ThemeCard } from '../src/cn/theme-card.tsx'
import { MarketPulse } from '../src/cn/market-pulse.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'breadth-dial': <BreadthDialDemo />,
  'limit-up-waterfall': <LimitUpWaterfallDemo />,
  'limit-up-seal-chart': <LimitUpSealChartDemo />,
  'theme-card': <ThemeCardDemo />,
  'turnover-forecast': <TurnoverForecastDemo />,
  'auction-tier-filter': <AuctionTierFilterDemo />,
  // 含窄格子最坏情况（#512）：210px 默认柱区高、210 × 460 的 distHeight="fill"。
  'market-pulse': <MarketPulseDemo />,
}

beforeAll(() => {
  document.documentElement.dataset.updown = 'cn'
})
afterAll(() => {
  delete document.documentElement.dataset.updown
})

describe('看得见的结果', () => {
  test('MarketPulse distHeight 填满：柱区吃掉又高又窄格子的剩余高，比默认 52px 高；格子矮时不矮于 36px', async () => {
    const bins = [130, 200, 418, 736, 989, null, 997, 512, 308, 145, 101].map((count, i) => ({
      key: `b${i}`,
      label: String(i),
      count,
      tone: (i < 5 ? 'down' : i === 5 ? 'muted' : 'up') as 'down' | 'muted' | 'up',
    }))
    const counts = { rising: 2063, falling: 2473, limitUp: 101, limitDown: 3, flat: 0 }
    const plotHeight = async (height: number, distHeight?: 'fill') => {
      await mount(
        <div style={{ width: 210, height }}>
          <MarketPulse counts={counts} distribution={{ bins }} distHeight={distHeight} />
        </div>,
      )
      await new Promise((r) => setTimeout(r, 300))
      return document.querySelector('[data-slot="pulse-distribution"] .k-dist-plot')!.getBoundingClientRect().height
    }
    // 默认 distHeight 52 的意思是「柱区 52」：这组三位数家数在 210px 里错开两行，多出的 16px 加在家数行上，柱满高仍是 36px。
    expect(await plotHeight(460)).toBe(68)
    const tallestBar = Math.max(
      ...[...document.querySelectorAll('[data-slot="pulse-distribution"] .k-dist-fill')].map(
        (bar) => bar.getBoundingClientRect().height,
      ),
    )
    expect(tallestBar).toBeCloseTo(36, 0)
    const tall = await plotHeight(460, 'fill')
    expect(tall).toBeGreaterThan(150)
    // 全景条没有越出格子：分布柱的底在格子里。
    const cell = document.querySelector('[data-slot="market-pulse"]')!.parentElement!.getBoundingClientRect()
    const dist = document.querySelector('[data-slot="pulse-distribution"]')!.getBoundingClientRect()
    expect(dist.bottom).toBeLessThanOrEqual(cell.bottom + 0.5)
    // 格子矮：柱区不矮于 36px；错开两行要从柱区里扣 32px，扣完柱满高不到 36px 就不写柱顶家数（悬停与读屏照旧有「档名 家数」）。
    for (const height of [120, 160, 200]) {
      expect(await plotHeight(height, 'fill')).toBeGreaterThanOrEqual(36)
      const dist = document.querySelector<HTMLElement>(
        '[data-slot="pulse-distribution"] [data-slot="distribution-bars"]',
      )!
      const room = parseFloat(dist.querySelector<HTMLElement>('.k-dist-plot')!.style.getPropertyValue('--k-dist-h'))
      if (dist.dataset.countLayout === 'stagger') expect(room).toBeGreaterThanOrEqual(36)
    }
  })

  test('预测成交移出锁定点后能悬停，退出回看后放行 Escape', async () => {
    const series = ['10:00', '11:00', '14:00'].map((time) => ({ time, today: 1e11, forecast: 2e11 }))
    function Rolling() {
      const [offset, setOffset] = useState(0)
      return (
        <div style={{ width: 420 }}>
          <TurnoverForecast series={series.slice(offset)} />
          <button onClick={() => setOffset(1)}>滚动</button>
        </div>
      )
    }
    const frame = await mount(<Rolling />)
    const slider = frame.querySelector<HTMLElement>('[role="slider"]')!
    slider.focus()
    await userEvent.keyboard('{Home}')
    expect(slider.getAttribute('aria-valuetext')).toContain('10:00')
    await userEvent.click(page.getByRole('button', { name: '滚动' }))
    expect(slider.getAttribute('aria-valuetext')).toContain('14:00')
    slider.dispatchEvent(
      new PointerEvent('pointermove', { bubbles: true, clientX: slider.getBoundingClientRect().left }),
    )
    await expect.poll(() => slider.getAttribute('aria-valuetext')).toContain('11:00')
    const escape = () =>
      slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(escape()).toBe(false)
    await expect.poll(() => slider.getAttribute('aria-valuetext')).toContain('14:00')
    expect(escape()).toBe(true)
  })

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

  test('同一分钟既封又炸：涨色柱与跌色柱各自的包围盒都非空，且左右错开不重叠', async () => {
    await page.viewport(1200, 1400)
    await mount(<LimitUpWaterfallDemo />, 'graphite')
    const both = [
      ...document.querySelectorAll('[data-testid="limit-up-waterfall-worst"] [data-slot="waterfall-bucket"]'),
    ].filter((bucket) => bucket.querySelector('.k-cnwf-up') && bucket.querySelector('.k-cnwf-down'))
    expect(both.length).toBeGreaterThan(0)
    for (const bucket of both) {
      const up = bucket.querySelector('.k-cnwf-up')!.getBoundingClientRect()
      const down = bucket.querySelector('.k-cnwf-down')!.getBoundingClientRect()
      expect(up.width).toBeGreaterThan(0)
      expect(up.height).toBeGreaterThan(0)
      expect(down.width).toBeGreaterThan(0)
      expect(down.height).toBeGreaterThan(0)
      const overlapX = Math.min(up.right, down.right) - Math.max(up.left, down.left)
      expect(overlapX).toBeLessThanOrEqual(0.01)
    }
  })

  test('题材卡的来源链接：焦点真能落上去、包围盒非空（不靠悬停）', async () => {
    await page.viewport(600, 600)
    await mount(
      <ThemeCard
        theme={{
          key: 'k',
          name: '示例题材',
          catalyst: { text: '示例催化', source: '示例来源', href: 'https://example.com/n' },
          members: [],
        }}
      />,
      'graphite',
    )
    const link = document.querySelector<HTMLAnchorElement>('[data-slot="theme-catalyst-link"]')!
    const box = link.getBoundingClientRect()
    expect(box.width).toBeGreaterThan(0)
    expect(box.height).toBeGreaterThan(0)
    link.focus()
    expect(document.activeElement).toBe(link)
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
