// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { boardKindOf, streakText } from './badge-model.ts'
import { cnLabelsZh } from './labels.ts'
import { LimitStatus } from './limit-status.tsx'
import { LimitUpTimeline, TIMELINE_STATION_CARDS } from './limit-up-timeline.tsx'
import { MarketPulse } from './market-pulse.tsx'
import { deltaText } from './sentiment-levels.ts'
import { SentimentGauge } from './sentiment-gauge.tsx'
import { StreakBadge } from './streak-badge.tsx'

// A 股件 break-ui 第 3 批（#501）：文档页「最坏情况」示例里暴露的问题，每条在修之前都是红的。示例数据都是编的，不是行情。
// 浮点算出的 0：0.3 − 0.1 − 0.2 = −5.55e-17，写出来只能是 0，不带负号、不着色。
const FLOAT_ZERO = 0.3 - 0.1 - 0.2

const text = (html: string) => html.replace(/<[^>]+>/g, '')

describe('StreakBadge', () => {
  it('天数不是有限数（NaN、Infinity）时不写「Infinity天3板」，照板数写', () => {
    expect(streakText({ boards: 3, days: Number.POSITIVE_INFINITY }, cnLabelsZh.streak)).toBe('3板')
    expect(streakText({ boards: 3, days: Number.NaN }, cnLabelsZh.streak)).toBe('3板')
    expect(text(renderToStaticMarkup(<StreakBadge streak={{ boards: 27, days: Number.POSITIVE_INFINITY }} />))).toBe(
      '27板',
    )
    // 有限的照旧。
    expect(streakText({ boards: 27, days: 41 }, cnLabelsZh.streak)).toBe('41天27板')
    expect(streakText(999, cnLabelsZh.streak)).toBe('999板')
  })
})

describe('BoardMark / boardKindOf', () => {
  it('八位的期权代码不是 A 股：不从中间截出六位当主板', () => {
    expect(boardKindOf('10004568')).toBeNull()
    expect(boardKindOf('90001234')).toBeNull()
    expect(boardKindOf('1234567')).toBeNull()
    // 带前后缀的六位照旧认得。
    expect(boardKindOf('300750.SZ')).toBe('gem')
    expect(boardKindOf('SH600000')).toBe('main')
    expect(boardKindOf('BJ430047')).toBe('bj')
  })

  it('名字用全角星号「＊ST」也是 ST', () => {
    expect(boardKindOf('600002', '＊ST示例')).toBe('st')
    expect(boardKindOf('600002', '*ST示例')).toBe('st')
  })
})

describe('LimitStatus', () => {
  it('封单额是浮点 0、-0：不写「-0.00」', () => {
    for (const sealAmount of [FLOAT_ZERO, -0, -0.004]) {
      const shown = text(renderToStaticMarkup(<LimitStatus status={{ status: 'sealed', sealAmount }} />))
      expect(shown, String(sealAmount)).not.toMatch(/[-−]/)
      expect(shown).toMatch(/^封板0/)
    }
  })
})

describe('MarketPulse', () => {
  it('家数 -0 写「0」，不写「-0」（大数、小字、昨日对照都是）', () => {
    const html = renderToStaticMarkup(
      <MarketPulse
        counts={{ rising: 0, falling: -0, limitUp: 0, limitDown: -0, flat: 10 }}
        readings={{ broken: -0, yesterdayLimitDown: -0 }}
        previous={{ falling: -0 }}
      />,
    )
    expect(text(html)).not.toMatch(/-0/)
  })

  it('大数是 0（含 -0）时不着涨跌色', () => {
    const html = renderToStaticMarkup(
      <MarketPulse counts={{ rising: 0, falling: -0, limitUp: 0, limitDown: 3, flat: 10 }} />,
    )
    for (const key of ['rising', 'falling', 'limitUp'])
      expect(html).not.toMatch(new RegExp(`data-key="${key}" data-tone`))
    expect(html).toContain('data-key="limitDown" data-tone="down"')
  })

  it('小字读数写出来是 0（浮点 0、-0.004%）时不带负号、不着色', () => {
    const html = renderToStaticMarkup(
      <MarketPulse
        counts={{ rising: 1, falling: 1, limitUp: 0, limitDown: 0, flat: 1 }}
        readings={{ mainNetInflow: FLOAT_ZERO, avgChange: -0.004, medianChange: -0, sealEstimate: FLOAT_ZERO }}
      />,
    )
    for (const key of ['mainNetInflow', 'avgChange', 'medianChange', 'sealEstimate']) {
      const hit = new RegExp(`<span class="k-pulse-read"[^>]*data-key="${key}"[^>]*>.*?</b></span>`).exec(html)
      expect(hit, key).not.toBeNull()
      expect(hit![0], key).not.toContain('data-tone')
      expect(text(hit![0]), key).not.toMatch(/[-−]/)
    }
    // 真的负数照旧着色带号。
    const real = renderToStaticMarkup(
      <MarketPulse
        counts={{ rising: 1, falling: 1, limitUp: 0, limitDown: 0, flat: 1 }}
        readings={{ avgChange: -0.4 }}
      />,
    )
    expect(real).toMatch(/data-key="avgChange"[^>]*data-tone="down"/)
  })
})

describe('LimitUpTimeline', () => {
  it('票都没有封板时刻：只报「n 只没有封板时刻」，不再写「暂无涨停」（明明有涨停）', () => {
    const html = renderToStaticMarkup(
      <LimitUpTimeline
        items={[
          { code: '600005', name: '示例缺时刻', time: null },
          { code: '600006', name: '示例空时刻', time: '' },
        ]}
      />,
    )
    expect(html).toContain('2 只没有封板时刻')
    expect(html).not.toContain('暂无涨停')
    // 真的空列表照旧写空态。
    expect(renderToStaticMarkup(<LimitUpTimeline items={[]} />)).toContain('暂无涨停')
  })
})

describe('LimitUpTimeline：同一分钟的票很多', () => {
  it('一站先摆 TIMELINE_STATION_CARDS 张小卡，余下的收进「+n 只」（一万只时不画上万张卡）', () => {
    const items = Array.from({ length: 20 }, (_, i) => ({ code: String(600100 + i), name: `示例${i}`, time: '10:00' }))
    const html = renderToStaticMarkup(<LimitUpTimeline items={items} />)
    expect(TIMELINE_STATION_CARDS).toBe(8)
    expect(html.match(/data-slot="timeline-card"/g)).toHaveLength(8)
    expect(html).toMatch(/data-slot="timeline-more" aria-expanded="false">\+12 只</)
    // 汇总照数全部的票。
    expect(html).toContain('共 20 只')
  })
})

describe('SentimentGauge', () => {
  it('分数舍入到档边：19.6 写「20」就是低迷，79.5 写「80」就是高潮；标记跟写出来的数', () => {
    const low = renderToStaticMarkup(<SentimentGauge score={19.6} />)
    expect(low).toContain('data-level="1"')
    expect(low).toMatch(/data-slot="sentiment-level">低迷</)
    expect(low).toContain('left:20%')
    const high = renderToStaticMarkup(<SentimentGauge score={79.5} />)
    expect(high).toContain('data-level="4"')
    expect(high).toMatch(/data-slot="sentiment-level">高潮</)
  })

  it('今昨对比里的 -0 与浮点 0：写「0」「0.0%」，不带负号', () => {
    const html = renderToStaticMarkup(
      <SentimentGauge
        score={50}
        today={{ limitUp: -0, sealRate: 100 - (100 + 1e-14) }}
        yesterday={{ broken: -0, sealRate: -0 }}
      />,
    )
    const table = /<table.*<\/table>/.exec(html)![0]
    expect(text(table)).not.toMatch(/-0/)
  })

  it('小读数的变化量写出来是 0（-0.004 写 0.00、浮点 0 写 0）时不着色', () => {
    const html = renderToStaticMarkup(
      <SentimentGauge
        score={50}
        readouts={[
          { id: 'a', label: '大面', value: 0, change: { value: FLOAT_ZERO, text: deltaText(FLOAT_ZERO) } },
          { id: 'b', label: '大肉', value: 1, change: { value: -0.004, text: deltaText(-0.004, 2) } },
          { id: 'c', label: '压力', value: 2, change: { value: -3, text: deltaText(-3) } },
        ]}
      />,
    )
    const changes = [...html.matchAll(/<b([^>]*)data-slot="sentiment-readout-change">([^<]*)</g)]
    expect(changes.map((hit) => [hit[1]!.includes('data-tone="down"'), hit[2]])).toEqual([
      [false, '0'],
      [false, '0.00'],
      [true, '−3'],
    ])
  })
})
