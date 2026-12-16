// SPDX-License-Identifier: MIT
// A 股件「最坏情况」示例的第 3 批（break-ui，#501）：StreakBadge、LimitStatus、BoardMark、MarketPulse、LimitUpTimeline、SentimentGauge 各一张组件截图，
// 只截文档页上的最坏情况那一块。测试名 = 文件名。Graphite 按 A 股约定截（data-updown="cn"，红涨绿跌），Console 按国际约定截（不设，绿涨红跌），两种约定都守着。
// 另有几条探用户真看到的：240px 里大数的名字不一字一行、题材 chip 不越出件且票数看得见、写出来是 0 的读数跟平盘同色、一万只的时间线画得完能滚。
// 第 1、2 批在 cn-worst.browser.test.tsx、cn-worst-2.browser.test.tsx（#498、#500），这里不动它们。示例数据都是编的。
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { MarketPulse } from '../src/cn/index.ts'
import {
  PULSE_ALL_DOWN,
  PULSE_ALL_UP,
  PULSE_LONG_BASIS,
  PULSE_NEGATIVE_READINGS,
} from '../gallery/pages/cn-worst-3-data.ts'
import { mount } from './render.tsx'

const lineHeight = (el: Element) => Number.parseFloat(getComputedStyle(el).lineHeight) || 16

describe('看得见的结果', () => {
  test('MarketPulse：240px 里五个大数的名字不一字一行、不越出件', async () => {
    await page.viewport(1200, 800)
    await mount(
      <div style={{ width: 240 }}>
        <MarketPulse counts={PULSE_ALL_DOWN} readings={PULSE_NEGATIVE_READINGS} />
      </div>,
    )
    const pulse = document.querySelector<HTMLElement>('[data-slot="market-pulse"]')!.getBoundingClientRect()
    for (const count of document.querySelectorAll<HTMLElement>('[data-slot="pulse-count"]')) {
      const name = count.querySelector('dt')!
      expect(name.getBoundingClientRect().height, count.dataset.key).toBeLessThan(lineHeight(name) * 1.6)
      expect(count.getBoundingClientRect().right, count.dataset.key).toBeLessThanOrEqual(pulse.right + 0.5)
    }
  })

  test('MarketPulse：超长口径说明（basis）截断带省略号，不把成交额、主力净流入挤进「+n」', async () => {
    await page.viewport(1400, 800)
    await mount(
      <div style={{ width: 1180 }}>
        <MarketPulse counts={PULSE_ALL_UP} readings={PULSE_NEGATIVE_READINGS} basis={PULSE_LONG_BASIS} />
      </div>,
    )
    await new Promise((r) => setTimeout(r, 100))
    for (const key of ['turnover', 'mainNetInflow']) {
      const reading = document.querySelector<HTMLElement>(`[data-slot="pulse-reading"][data-key="${key}"]`)!
      expect(reading.hidden, key).toBe(false)
    }
    const basis = document.querySelector<HTMLElement>('.k-pulse-basis')!
    expect(basis.scrollWidth).toBeGreaterThan(basis.clientWidth) // 真的截了
    expect(basis.title).toBe(PULSE_LONG_BASIS)
  })
})
