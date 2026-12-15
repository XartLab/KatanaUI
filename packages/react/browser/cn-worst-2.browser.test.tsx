// SPDX-License-Identifier: MIT
// A 股件「最坏情况」示例的第 2 批（break-ui，#499）：RangeScrubber、TradingDatePicker 各一张组件截图，只截文档页上的最坏情况那一块。测试名 = 文件名。
// 另有几条探用户真看到的：单根柱的包围盒有宽度、停牌那段没有柱、窄栏里快捷钮不越出件、范围外的日子按「上一个交易日」跳回范围里、窄栏里日期不折行。
// 第 1 批在 cn-worst.browser.test.tsx（#498），这里不动它。按 A 股的涨跌约定截：根上 data-updown="cn"，跑完还原。示例数据都是编的。
import { useState } from 'react'
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { RangeScrubber } from '../src/cn/index.ts'
import { TradingDatePickerWorst } from '../gallery/pages/cn-batch2.tsx'
import { RangeScrubberWorst } from '../gallery/pages/cn-batch3.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'range-scrubber': <RangeScrubberWorst />,
  'trading-date-picker': <TradingDatePickerWorst />,
}

beforeAll(() => {
  document.documentElement.dataset.updown = 'cn'
})
afterAll(() => {
  delete document.documentElement.dataset.updown
})

/** 最坏情况示例里按说明文字找一格。 */
const cell = (root: string, caption: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-testid="${root}"] > div`)].find((el) =>
    el.textContent?.startsWith(caption),
  )!

/** 不受控、没给初始区间的 RangeScrubber，「现在」由按钮往后推：09:20 → 10:42 → 10:50。 */
function Ticking() {
  const [now, setNow] = useState('09:20')
  return (
    <>
      <button type="button" onClick={() => setNow((at) => (at === '09:20' ? '10:42' : '10:50'))}>
        下一刻
      </button>
      <RangeScrubber now={now} />
    </>
  )
}

describe('看得见的结果', () => {
  test('RangeScrubber：盘前挂载、没选过区间，开盘后读数是开盘到现在；用户动过把手以后「现在」再变也不覆盖', async () => {
    await page.viewport(1200, 800)
    await mount(<Ticking />)
    const readout = () => document.querySelector('[data-slot="range-scrubber-readout"]')!.textContent
    expect(readout()).toBe('未开盘')
    await page.getByRole('button', { name: '下一刻' }).click()
    await expect.poll(readout).toBe('09:30–10:42 · 72 分钟')
    // 终点往回十分钟（PageDown），再推「现在」：选区留在用户选的地方。
    await page.getByRole('slider', { name: '区间终点' }).click()
    await userEvent.keyboard('{PageDown}')
    await expect.poll(readout).toBe('09:30–10:32 · 62 分钟')
    await page.getByRole('button', { name: '下一刻' }).click()
    await expect.poll(readout).toBe('09:30–10:32 · 62 分钟')
  })

  test('RangeScrubber：只有一根柱也看得见；停牌那段没有柱；240px 里快捷钮不越出件', async () => {
    await page.viewport(1200, 1200)
    await mount(<RangeScrubberWorst />)
    const single = cell('range-scrubber-worst', '只有一根柱').querySelector<HTMLElement>('.k-rs-bar')!
    expect(single.getBoundingClientRect().width).toBeGreaterThanOrEqual(2)
    expect(single.getBoundingClientRect().height).toBeGreaterThan(10)

    // 停牌 10:30–13:30：10:35（第 65 分钟）到 13:30（第 150 分钟）之间不该有柱的任何一截。
    const halted = cell('range-scrubber-worst', '停牌')
    const track = halted.querySelector<HTMLElement>('[data-slot="range-scrubber-track"]')!.getBoundingClientRect()
    const from = track.left + (track.width * 65) / 240 + 1
    const to = track.left + (track.width * 150) / 240 - 1
    for (const bar of halted.querySelectorAll<HTMLElement>('.k-rs-bar')) {
      const box = bar.getBoundingClientRect()
      expect(box.right <= from || box.left >= to, `柱 ${box.left}–${box.right} 压进了停牌段`).toBe(true)
    }

    for (const scrubber of document.querySelectorAll<HTMLElement>(
      '[data-testid="range-scrubber-worst"] [data-slot="range-scrubber"]',
    )) {
      const right = scrubber.getBoundingClientRect().right
      for (const item of scrubber.querySelectorAll<HTMLElement>('[data-slot="toggle-group-item"], button')) {
        expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(right)
      }
    }

    // 背景柱给了却是空的：轨道里写得出「暂无数据」（可见、有面积）。
    const empty = cell('range-scrubber-worst', '空柱').querySelector<HTMLElement>('[data-slot="range-scrubber-empty"]')!
    expect(empty.getBoundingClientRect().width).toBeGreaterThan(0)
    expect(getComputedStyle(empty).visibility).toBe('visible')
  })

  test('TradingDatePicker：范围外的日子点「上一个交易日」跳回范围里；窄栏里日期与占位字不折行', async () => {
    await page.viewport(1200, 1200)
    await mount(<TradingDatePickerWorst />)
    const outside = cell('trading-date-picker-worst', '选中的日子在范围外')
    await page.elementLocator(outside.querySelector<HTMLElement>('[data-slot="trading-date-prev"]')!).click()
    await expect.poll(() => outside.querySelector('[data-slot="trading-date-value"]')!.textContent).toBe('2026-11-27')

    for (const caption of ['窄栏 160px，还没选', '窄栏 160px，已选', '范围里没有交易日']) {
      const value = cell('trading-date-picker-worst', caption).querySelector<HTMLElement>(
        '[data-slot="trading-date-value"]',
      )!
      const lineHeight = Number.parseFloat(getComputedStyle(value).lineHeight) || 16
      expect(value.getBoundingClientRect().height, caption).toBeLessThan(lineHeight * 1.6)
    }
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
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-worst-2-${name}`)
      })
    }
  })
}
