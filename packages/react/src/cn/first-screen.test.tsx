// SPDX-License-Identifier: MIT
// #434 首屏与竞价件的渲染测试：BreadthDial、LimitUpWaterfall（与 LimitUpTimeline 联动）、TurnoverForecast、AuctionTierFilter、ThemeCard 催化卡。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { auctionSteps, sampleSteps } from './auction-model.ts'
import { AuctionTierFilter } from './auction-tier-filter.tsx'
import { BreadthDial } from './breadth-dial.tsx'
import { LimitUpTimeline } from './limit-up-timeline.tsx'
import { LimitUpWaterfall } from './limit-up-waterfall.tsx'
import { limitUpWaterfall } from './limit-up-waterfall-model.ts'
import { parseClock } from './session.ts'
import { TurnoverForecast } from './turnover-forecast.tsx'

describe('BreadthDial', () => {
  it('三段都画、中间写上涨占比；整环也是三段', () => {
    const html = renderToStaticMarkup(<BreadthDial counts={{ rising: 300, flat: 100, falling: 600 }} showCounts />)
    expect(html).toContain('>30.0%<')
    for (const key of ['rising', 'flat', 'falling']) expect(html).toContain(`data-key="${key}"`)
    expect(html).toContain('上涨 300 家，平盘 100 家，下跌 600 家')
    const ring = renderToStaticMarkup(<BreadthDial shape="ring" counts={{ rising: 1, flat: 0, falling: 0 }} />)
    expect(ring).toContain('data-shape="ring"')
    expect(ring.match(/class="k-breadth-seg"/g)).toHaveLength(1)
  })

  it('取不到：只剩底轨，写「—」，原因放悬停；家数为 0 的段不画', () => {
    const html = renderToStaticMarkup(
      <BreadthDial counts={{ rising: { value: null, reason: '停牌缺值' }, flat: 0, falling: 10 }} />,
    )
    expect(html).toContain('data-unavailable="true"')
    expect(html).toContain('title="停牌缺值"')
    expect(html).not.toContain('k-breadth-seg')
    const zero = renderToStaticMarkup(<BreadthDial counts={{ rising: 0, flat: 0, falling: 0 }} />)
    expect(zero).toContain('>—<')
  })
})

const EVENTS = [
  { code: 'a', time: '09:25', kind: 'seal' as const },
  { code: 'b', time: '09:31', kind: 'seal' as const },
  { code: 'b', time: '09:40', kind: 'break' as const },
  { code: 'b', time: '10:02', kind: 'seal' as const },
  { code: 'c', time: '25:00', kind: 'seal' as const },
]

describe('LimitUpWaterfall', () => {
  it('汇总写在板、封板与炸板次数；丢掉的事件报数；联动高亮那一桶', () => {
    expect(limitUpWaterfall(EVENTS).total).toBe(2)
    const html = renderToStaticMarkup(<LimitUpWaterfall events={EVENTS} activeMinute={parseClock('09:40')} />)
    expect(html).toContain('在板 2 · 封板 3 次 · 炸板 1 次')
    expect(html).toContain('1 条事件时刻取不到')
    expect(html).toContain('data-key="09:40" data-active=""')
    expect(html).toContain('09:40 封板 +0 炸板 −1 在板 1')
    expect(html.match(/class="k-cnwf-down"/g)).toHaveLength(1)
  })

  it('空列表盖空态，出错盖出错', () => {
    expect(renderToStaticMarkup(<LimitUpWaterfall events={[]} />)).toContain('暂无涨停')
    const error = renderToStaticMarkup(<LimitUpWaterfall events={EVENTS} error={{ title: '取数失败' }} />)
    expect(error).toContain('取数失败')
    expect(error).not.toContain('k-cnwf-up')
  })

  it('LimitUpTimeline 的 activeMinute：09:30 前的站点跟 09:30 那一桶一起亮', () => {
    const html = renderToStaticMarkup(
      <LimitUpTimeline
        items={[
          { code: 'a', name: '甲', time: '09:25' },
          { code: 'b', name: '乙', time: '10:02' },
        ]}
        activeMinute={parseClock('09:30')}
      />,
    )
    expect(html).toMatch(/data-key="09:25" data-phase="auction" data-active=""/)
    expect(html).not.toMatch(/data-key="10:02" data-phase="morning" data-active/)
  })
})

describe('TurnoverForecast', () => {
  it('同时刻比法：比昨日同时刻 +20.0%、多 1,000.00亿，预测 1.44万亿', () => {
    const html = renderToStaticMarkup(
      <TurnoverForecast today={6e11} yesterdaySameTime={5e11} yesterdayTotal={1.2e12} time="10:42" />,
    )
    expect(html).toContain('data-method="sameTime"')
    expect(html).toContain('data-tone="up"')
    expect(html).toContain('+20.0%')
    expect(html).toContain('+1,000.00亿')
    expect(html).toContain('>1.44万亿<')
    expect(html).toContain('截至 10:42')
  })

  it('取不到写「—」；开盘前没有预测', () => {
    const html = renderToStaticMarkup(<TurnoverForecast today={null} time="10:00" />)
    expect(html).toContain('>—<')
    expect(html).toContain('暂无数据')
    expect(renderToStaticMarkup(<TurnoverForecast today={0} yesterdaySameTime={0} time="09:20" />)).not.toContain(
      'data-method',
    )
  })
})

describe('AuctionTierFilter', () => {
  it('一档一个药丸（从高到低）、带只数与强度格；未评分另起一个', () => {
    const tiers = [
      { key: 'weak', label: '偏弱', min: 0 },
      { key: 'strong', label: '强信号', min: 80 },
      { key: 'mid', label: '一般关注', min: 50 },
    ]
    const html = renderToStaticMarkup(
      <AuctionTierFilter
        tiers={tiers}
        counts={{ strong: 3, mid: 10, weak: 0 }}
        none={4}
        value={[]}
        onValueChange={() => {}}
      />,
    )
    expect(html.indexOf('强信号')).toBeLessThan(html.indexOf('一般关注'))
    expect(html).toContain('data-level="3"')
    expect(html).toContain('未评分')
    expect(html.match(/class="k-chip-lead"/g)).toHaveLength(4)
  })
})

describe('sampleSteps 接进迷你台阶', () => {
  it('两百个逐笔点在 64px 里采成不超过 256 个', () => {
    const points = Array.from({ length: 200 }, (_, i) => ({
      time: `09:${String(15 + Math.floor((i * 3) / 60)).padStart(2, '0')}:${String((i * 3) % 60).padStart(2, '0')}`,
      price: 10 + Math.sin(i / 7),
    }))
    const steps = auctionSteps(points)
    expect(steps.length).toBe(200)
    expect(sampleSteps(steps, 64).length).toBeLessThanOrEqual(256)
  })
})
