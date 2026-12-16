// SPDX-License-Identifier: MIT
// A 股件「最坏情况」示例的第 3 批（break-ui，#501）：StreakBadge、LimitStatus、BoardMark、MarketPulse、LimitUpTimeline、SentimentGauge 各一张组件截图，
// 只截文档页上的最坏情况那一块。测试名 = 文件名。Graphite 按 A 股约定截（data-updown="cn"，红涨绿跌），Console 按国际约定截（不设，绿涨红跌），两种约定都守着。
// 另有几条探用户真看到的：240px 里大数的名字不一字一行、题材 chip 不越出件且票数看得见、写出来是 0 的读数跟平盘同色、一万只的时间线画得完能滚。
// 第 1、2 批在 cn-worst.browser.test.tsx、cn-worst-2.browser.test.tsx（#498、#500），这里不动它们。示例数据都是编的。
import { Profiler } from 'react'
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { LimitUpTimeline, MarketPulse } from '../src/cn/index.ts'
import { TIMELINE_STATION_CARDS } from '../src/cn/limit-up-timeline.tsx'
import {
  BoardMarkWorst,
  LimitStatusWorst,
  LimitUpTimelineWorst,
  MarketPulseWorst,
  SentimentGaugeWorst,
  StreakBadgeWorst,
} from '../gallery/pages/cn.tsx'
import {
  PULSE_ALL_DOWN,
  PULSE_ALL_UP,
  PULSE_LONG_BASIS,
  PULSE_NEGATIVE_READINGS,
  TIMELINE_WORST,
  timelineTenThousand,
} from '../gallery/pages/cn-worst-3-data.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const items: Record<string, React.ReactNode> = {
  'streak-badge': <StreakBadgeWorst />,
  'limit-status': <LimitStatusWorst />,
  'board-mark': <BoardMarkWorst />,
  'market-pulse': <MarketPulseWorst />,
  'limit-up-timeline': <LimitUpTimelineWorst />,
  'sentiment-gauge': <SentimentGaugeWorst />,
}

afterEach(() => {
  delete document.documentElement.dataset.updown
})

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

  test('MarketPulse：写出来是 0 的读数（浮点 0、-0.004%）跟平盘同色，不是跌色', async () => {
    await page.viewport(1200, 800)
    document.documentElement.dataset.updown = 'cn'
    await mount(
      <MarketPulse
        counts={{ rising: 1, falling: 2, limitUp: 0, limitDown: 0, flat: 3 }}
        readings={{ avgChange: -0.004, medianChange: -0.4, nonStLimitUp: 5 }}
      />,
    )
    const color = (key: string) =>
      getComputedStyle(document.querySelector(`[data-slot="pulse-reading"][data-key="${key}"] b`)!).color
    expect(color('avgChange')).toBe(color('nonStLimitUp'))
    expect(color('medianChange')).not.toBe(color('nonStLimitUp'))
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

  test('LimitUpTimeline：240px 里长题材名的 chip 不越出件，后面的票数看得见', async () => {
    await page.viewport(1200, 1200)
    await mount(
      <div style={{ width: 240 }}>
        <LimitUpTimeline items={TIMELINE_WORST} />
      </div>,
    )
    const box = document.querySelector<HTMLElement>('[data-slot="limit-up-timeline"]')!.getBoundingClientRect()
    for (const chip of document.querySelectorAll<HTMLElement>('[data-slot="timeline-chips"] button')) {
      expect(chip.getBoundingClientRect().right, chip.title).toBeLessThanOrEqual(box.right + 0.5)
      const count = chip.querySelector<HTMLElement>('.k-cntl-chip-count')
      if (count) {
        const rect = count.getBoundingClientRect()
        expect(rect.width, chip.title).toBeGreaterThan(0)
        expect(rect.right, chip.title).toBeLessThanOrEqual(chip.getBoundingClientRect().right + 0.5)
      }
    }
  })

  test('LimitUpTimeline：宽屏卡片里 *ST 长名至少露出前缀后 4 个字，金额完整、不重复画 ST 徽记；缺题材不写第二个「—」', async () => {
    await page.viewport(1200, 1200)
    await mount(
      <div style={{ width: 1000 }}>
        <LimitUpTimeline items={TIMELINE_WORST} />
      </div>,
    )
    const card = (code: string) =>
      document.querySelector<HTMLElement>(`[data-slot="timeline-card"][data-code="${code}"]`)!
    const st = card('600001')
    const name = st.querySelector<HTMLElement>('.k-cntl-card-name')!
    const em = Number.parseFloat(getComputedStyle(name).fontSize)
    // 「*ST 」约 2.4em，加 4 个汉字 4em、省略号约 1em：名字可见宽度不少于 7em（12px 字是 84px）。
    expect(name.getBoundingClientRect().width).toBeGreaterThanOrEqual(7 * em)
    expect(name.title).toBe(TIMELINE_WORST[0]!.name)
    expect(st.querySelector('[data-slot="board-mark"]')).toBeNull()
    const amount = st.querySelector<HTMLElement>('.k-cntl-card-amount')!
    expect(amount.textContent).toBe('1.23万亿')
    expect(amount.scrollWidth).toBeLessThanOrEqual(amount.clientWidth)
    expect(amount.getBoundingClientRect().right).toBeLessThanOrEqual(st.getBoundingClientRect().right)
    // 没给题材：第二行只剩连板那一个「—」（悬停写「连板数取不到」），不再并排两个看不出各缺什么的破折号。
    const second = card('600003').querySelectorAll('.k-cntl-card-line')[1]!
    expect(second.textContent).toBe('—')
    // 有题材的照旧写。
    expect(card('600002').querySelector('.k-cntl-card-theme')!.textContent).toBe('示例题材')
  })

  test('LimitUpTimeline：一万只 0.7 秒内渲染加排版完，放进 480px 的滚动框能滚到底；点「+n 只」展开那一站', async () => {
    await page.viewport(1200, 900)
    const data = timelineTenThousand()
    // 量 React 渲染（Profiler 的 actualDuration）加一次强制排版；mount 里挪指针、等字体那几百毫秒不算件的账。
    let rendered = 0
    await mount(
      <div data-testid="scroller" style={{ width: 1000, maxHeight: 480, overflow: 'auto' }}>
        <Profiler id="tl" onRender={(_id, _phase, actual) => (rendered += actual)}>
          <LimitUpTimeline items={data} />
        </Profiler>
      </div>,
    )
    const layoutStart = performance.now()
    const height = document.querySelector<HTMLElement>('[data-testid="scroller"]')!.scrollHeight
    const took = rendered + (performance.now() - layoutStart)
    expect(height).toBeGreaterThan(0)
    const cards = () => document.querySelectorAll('[data-slot="timeline-card"]').length
    const stations = document.querySelectorAll('[data-slot="timeline-station"]').length
    console.info(`一万只：渲染加排版 ${Math.round(took)} ms，${stations} 站，小卡 ${cards()} 张`)
    expect(document.querySelector('[data-slot="timeline-summary"]')!.textContent).toContain('共 10000 只')
    expect(cards()).toBeLessThanOrEqual(stations * TIMELINE_STATION_CARDS)
    expect(took).toBeLessThan(700) // 修前（每站全摆）约 1150 ms，修后约 400 ms
    const scroller = document.querySelector<HTMLElement>('[data-testid="scroller"]')!
    scroller.scrollTop = scroller.scrollHeight
    await new Promise((r) => requestAnimationFrame(() => r(null)))
    expect(scroller.scrollTop).toBeGreaterThan(0)
    const before = cards()
    const more = document.querySelector<HTMLElement>('[data-slot="timeline-more"]')!
    const hidden = Number(/\d+/.exec(more.textContent!)![0])
    await page.elementLocator(more).click()
    await expect.poll(cards).toBe(before + hidden)
    expect(more.getAttribute('aria-expanded')).toBe('true')
  })
})

const conventions = [
  ['graphite', 'cn'],
  ['console', 'intl'],
] as const

for (const [theme, updown] of conventions) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(1200, 2400)
        document.documentElement.dataset.updown = updown
        await mount(<div style={{ width: 1000, display: 'flex', flexDirection: 'column', gap: 8 }}>{node}</div>, theme)
        await new Promise((r) => setTimeout(r, 250)) // 等量宽（MarketPulse 的「+n」、时间线一行几站）
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-worst-3-${name}`)
      })
    }
  })
}
