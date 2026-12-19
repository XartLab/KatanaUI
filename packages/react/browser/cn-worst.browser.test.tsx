// SPDX-License-Identifier: MIT
// A 股件的「最坏情况」示例（break-ui）：一件一张组件截图，只截文档页上的最坏情况那一块，让 pixelgate 守着。测试名 = 文件名。
// 另有几条探用户真看到的：浮点算出的 0 解析出来的颜色跟平盘一样、跟跌色不一样；只有一个点时线的包围盒非空；窄格里读数不一字一行。
// A 股件按 A 股的涨跌约定截：根上 data-updown="cn"（红涨绿跌），这个文件跑完还原。示例数据都是编的，不是行情。
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { AuctionStepWorst, FlowRaceWorst, MiniKCardGridWorst } from '../gallery/pages/cn-batch2.tsx'
import { AuctionBarCellWorst, ThresholdGapWorst } from '../gallery/pages/cn-batch3.tsx'
import { IntradaySeriesWorst } from '../gallery/pages/cn-batch4.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'flow-race': <FlowRaceWorst />,
  'auction-step': <AuctionStepWorst />,
  'mini-k-card-grid': <MiniKCardGridWorst />,
  'auction-bar-cell': <AuctionBarCellWorst />,
  'threshold-gap': <ThresholdGapWorst />,
  'intraday-series': <IntradaySeriesWorst />,
}

beforeAll(() => {
  document.documentElement.dataset.updown = 'cn'
})
afterAll(() => {
  delete document.documentElement.dataset.updown
})

const colorOf = (selector: string) => getComputedStyle(document.querySelector(selector)!).color

describe('看得见的结果', () => {
  test('FlowRace：浮点算出的 0 跟「全天为零」同色，跟跌色不同', async () => {
    await page.viewport(1200, 1200)
    await mount(<FlowRaceWorst />)
    const root = '[data-testid="flow-race-worst"] [data-slot="flow-rank"]'
    const float = colorOf(`${root} [data-key="w-float"] .k-fr-value`)
    expect(float).toBe(colorOf(`${root} [data-key="w-zero"] .k-fr-value`))
    expect(float).not.toBe(colorOf(`${root} [data-key="w-ticks"] .k-fr-value`))
    expect(document.querySelector(`${root} [data-key="w-float"] .k-fr-value`)!.textContent).toBe('0')
  })

  test('AuctionStep：只有 09:25 一个点，台阶线的包围盒有宽度；200px 一格里读数每组只占一行', async () => {
    await page.viewport(1200, 1200)
    await mount(<AuctionStepWorst />)
    const cards = [
      ...document.querySelectorAll<HTMLElement>('[data-testid="auction-step-worst"] [data-slot="auction-step"]'),
    ]
    const single = cards[5]!.querySelector<SVGPathElement>('[data-slot="auction-line"]')!
    expect(single.getBoundingClientRect().width).toBeGreaterThan(1)
    // 「撮合价」「匹配量」与「1,310万」各占一行，不一字一行、不断在数与单位之间（修之前 200px 时三字竖排）。
    const texts = cards[0]!.querySelectorAll<HTMLElement>('.k-auction-cap, [data-slot="auction-volume"]')
    expect(texts.length).toBe(3)
    for (const text of texts) {
      const lineHeight = Number.parseFloat(getComputedStyle(text).lineHeight) || 16
      expect(text.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.6)
    }
    // 「09:20 起不可撤单」不越出卡片。
    const label = cards[0]!.querySelector<HTMLElement>('.k-auction-cut-label')!.getBoundingClientRect()
    expect(label.right).toBeLessThanOrEqual(cards[0]!.getBoundingClientRect().right)
  })

  test('IntradaySeries：孤立的一分钟画得出来（路径的包围盒非空）', async () => {
    await page.viewport(1200, 1200)
    await mount(<IntradaySeriesWorst />)
    const line = document.querySelector<SVGPathElement>(
      '[data-testid="intraday-series-worst"] [data-slot="intraday-line"][data-key="one"]',
    )!
    const box = line.getBoundingClientRect()
    expect(box.width).toBeGreaterThan(0)
  })
})

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(1200, 1600)
        await mount(<div style={{ width: 880, display: 'flex', flexDirection: 'column', gap: 8 }}>{node}</div>, theme)
        await new Promise((r) => setTimeout(r, 250)) // let measuring finish
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-worst-${name}`)
      })
    }
  })
}
