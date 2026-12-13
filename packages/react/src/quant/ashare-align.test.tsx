// SPDX-License-Identifier: MIT
// #433 A 股对齐 · 模块 1 的能力检查：每条在能力不在时会红（结构与读数；几何与划分在各自的 .property.test.ts）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SentimentStageBar } from '../blocks/sentiment-cycle/sentiment-stage-bar.tsx'
import { levelRegimes } from '../blocks/regime-strip/regime-strip-model.ts'
import { MarketPulse, countDelta } from '../cn/market-pulse.tsx'
import { SentimentGauge } from '../cn/sentiment-gauge.tsx'
import { CalendarHeatmap } from './calendar-heatmap.tsx'
import { LimitLadder, type LimitLadderLabels } from './limit-ladder.tsx'
import { RadarChart } from './radar-chart.tsx'

const LEVELS = ['冰点', '低迷', '中性', '升温', '高潮']

describe('情绪雷达', () => {
  it('给了 levels：轴读数带档位，读屏句写档名，刻度环落在 20 的倍数', () => {
    const html = renderToStaticMarkup(
      <RadarChart
        label="r"
        levels={LEVELS}
        axes={[0, 35, 99].map((value, i) => ({ key: `k${i}`, label: `轴${i}`, value }))}
      />,
    )
    expect(html).toContain('data-level="0"')
    expect(html).toContain('data-level="1"')
    expect(html).toContain('data-level="4"')
    expect(html).toContain('轴2 99 · 高潮')
    expect(html.match(/k-radar-ring/g)?.length).toBe(5)
  })
  it('不给 levels 照旧：没有档位属性', () => {
    const html = renderToStaticMarkup(<RadarChart label="r" axes={[{ key: 'a', label: 'a', value: 50 }]} />)
    expect(html).not.toContain('data-level')
  })
})

describe('今昨对比', () => {
  it('MarketPulse 给了 yesterday：每个大数下写昨日与变化量，按增减着色；平均与中位涨跌给了键才出现', () => {
    const html = renderToStaticMarkup(
      <MarketPulse
        counts={{ rising: 10, falling: 5, limitUp: 3, limitDown: 1, flat: 0 }}
        yesterday={{ rising: 4, falling: 9, limitUp: 3, limitDown: null, flat: 0 }}
        readings={{ avgChange: -0.5, medianChange: 0 }}
      />,
    )
    expect(html.match(/data-slot="pulse-vs"/g)?.length).toBe(5)
    expect(html).toContain('data-tone="up">+6')
    expect(html).toContain('data-tone="down">−4')
    expect(html).toContain('−0.50%')
    expect(html).toContain('0.00%')
    expect(
      renderToStaticMarkup(<MarketPulse counts={{ rising: 1, falling: 1, limitUp: 0, limitDown: 0, flat: 0 }} />),
    ).not.toContain('avgChange')
    expect(countDelta(3, { value: null })).toBeNull()
  })
  it('SentimentGauge delta：多一列变化，封率写百分点', () => {
    const html = renderToStaticMarkup(
      <SentimentGauge
        score={50}
        delta
        today={{ sealRate: 62.5, limitUp: 3 }}
        yesterday={{ sealRate: 48, limitUp: 3 }}
      />,
    )
    expect(html).toContain('data-col="change"')
    expect(html).toContain('+14.5')
  })
})

const LADDER_LABELS: LimitLadderLabels = {
  board: '板',
  promoted: (d, t) => `${d}/${t}`,
  count: (n) => `${n}`,
  status: { sealed: '封', broken: '炸', down: '跌停', none: '无' },
  columns: { name: '', change: '', firstSeal: '', sealAmount: '', opens: '', industry: '' },
  summary: {
    sealed: '涨停',
    highest: '最高',
    promoteRate: '晋级',
    firstBoard: '首板',
    ge2: '2板+',
    completeness: '完整度',
  },
  list: 'l',
  empty: 'e',
}
const it2 = (code: string, status: 'sealed' | 'broken') => ({ code, name: code, change: 10, status })

describe('梯队五项', () => {
  it('给了名字多出首板、2 板以上、完整度；历史够 20 天写分位', () => {
    const html = renderToStaticMarkup(
      <LimitLadder
        labels={LADDER_LABELS}
        levels={[
          { board: 5, items: [it2('a', 'sealed')] },
          { board: 2, items: [it2('b', 'sealed')] },
          { board: 1, items: [it2('c', 'sealed'), it2('d', 'broken')] },
        ]}
        history={{ highest: Array(30).fill(3) }}
      />,
    )
    expect(html).toContain('data-key="firstBoard"')
    expect(html).toContain('data-key="completeness"')
    expect(html.replace(/<[^>]+>/g, '')).toContain('50%')
    expect(html).toContain('P100')
  })
  it('不给新名字照旧三项、不写分位', () => {
    const { firstBoard: _a, ge2: _b, completeness: _c, ...summary } = LADDER_LABELS.summary
    const html = renderToStaticMarkup(
      <LimitLadder labels={{ ...LADDER_LABELS, summary }} levels={[{ board: 1, items: [it2('c', 'sealed')] }]} />,
    )
    expect(html.match(/k-ladder-read"/g)?.length).toBe(3)
    expect(html).not.toContain('ladder-percentile')
  })
})

describe('档位日历与背景带', () => {
  const CAL = {
    weekdayLabels: ['日', '一', '二', '三', '四', '五', '六'],
    monthLabels: Array.from({ length: 12 }, (_, i) => `${i + 1}`),
    weekLabel: (w: number) => `W${w}`,
    closedLabel: '休',
    formatValue: String,
    describe: (d: string) => d,
    label: 'c',
    actionLabels: { group: 'g', table: 't', exportCsv: 'e', fullscreen: 'f' },
    tableHeads: { date: 'd', value: 'v' },
  }
  it('view="level"：格子带档位，占比条合计 100', () => {
    const html = renderToStaticMarkup(
      <CalendarHeatmap
        {...CAL}
        view="level"
        levels={{ names: LEVELS }}
        month="2026-12"
        days={[
          { date: '2026-12-01', value: 10 },
          { date: '2026-12-02', value: 90 },
          { date: '2026-12-03', value: 95 },
        ]}
      />,
    )
    expect(html).toContain('data-level="0"')
    expect(html).toContain('data-level="4"')
    expect(html).toContain('calendar-level-share')
    expect(html).toContain('33%')
    expect(html).toContain('67%')
  })
  it('levelRegimes：并段，null 断开，最后一段右端补一步', () => {
    const { segments, states } = levelRegimes([0, 0, null, 4, 4], [0, 10, 20, 30, 40], LEVELS)
    expect(segments).toEqual([
      { from: 0, to: 20, state: '0' },
      { from: 30, to: 50, state: '4' },
    ])
    expect(states.map((s) => s.level)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('阶段条', () => {
  const stages = [
    { id: 'ice', name: '冰点', tone: 'neutral' as const },
    { id: 'rally', name: '主升', tone: 'ok' as const },
  ]
  const labels = {
    title: 't',
    day: (n: number) => `第 ${n} 天`,
    next: (s: string, p: number) => `${s}${p}`,
    empty: '空',
  }
  it('当前段 aria-current，写第几天与去向', () => {
    const html = renderToStaticMarkup(
      <SentimentStageBar
        stages={stages}
        current="ice"
        days={3}
        transitions={[{ stage: 'rally', count: 2, percent: 100 }]}
        labels={labels}
      />,
    )
    expect(html).toContain('aria-current="step"')
    expect(html).toContain('第 3 天')
    expect(html).toContain('→ 100%')
  })
  it('空列表写空态', () => {
    expect(renderToStaticMarkup(<SentimentStageBar stages={[]} current={null} labels={labels} />)).toContain('空')
  })
})
