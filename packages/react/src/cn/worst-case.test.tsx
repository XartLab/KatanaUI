// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { AuctionBarCell } from './auction-bar-cell.tsx'
import { auctionSteps, auctionSummary, priceDomain, stepPath } from './auction-model.ts'
import { AuctionStep, AuctionStepSpark } from './auction-step.tsx'
import { FlowRace } from './flow-race.tsx'
import { formatCnAmount } from './format.ts'
import { IntradaySeries } from './intraday-series.tsx'
import { intradayPath, intradayPoints, intradayRuns } from './intraday-series-model.ts'
import { MiniKCardGrid } from './mini-k-card-grid.tsx'
import { amountTone } from './seat-model.ts'
import { ThresholdGap } from './threshold-gap.tsx'

// A 股件 break-ui 补齐：文档页「最坏情况」示例里暴露的问题，每条修之前都是红的。示例数据都是编的，不是行情。
// 「浮点算出的 0」：0.3 − 0.1 − 0.2 = −2.78e-17，逐笔累加的累计值、偏离值天天出这种数，写出来只能是 0，不带负号、不着色。
const FLOAT_ZERO = 0.3 - 0.1 - 0.2

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')

describe('负零：写出来是 0 的不带负号、不着色', () => {
  it('formatCnAmount：舍入成 0 的写 0、不带号（signed 也不带 +），定了 digits 照位数写', () => {
    expect(formatCnAmount(FLOAT_ZERO)).toBe('0')
    expect(formatCnAmount(FLOAT_ZERO, { signed: true })).toBe('0')
    expect(formatCnAmount(-0.004)).toBe('0')
    expect(formatCnAmount(0.004, { signed: true })).toBe('0')
    expect(formatCnAmount(-0.004, { digits: 2 })).toBe('0.00')
    // 没舍成 0 的照旧带号。
    expect(formatCnAmount(-0.4)).toBe('-0.40')
    expect(formatCnAmount(-12_345, { signed: true })).toBe('-1.2万')
  })

  it('amountTone：按两位小数舍入后定方向，浮点的 0 是平', () => {
    expect(amountTone(FLOAT_ZERO)).toBe('flat')
    expect(amountTone(-0.004)).toBe('flat')
    expect(amountTone(-0.4)).toBe('down')
    expect(amountTone(null)).toBe('flat')
  })

  it('FlowRace：最新值是浮点的 0，排行写 0、不着跌色', () => {
    const html = renderToStaticMarkup(
      <FlowRace
        series={[
          { key: 'a', name: '示例甲', points: [{ time: '09:31', value: 1e8 }] },
          { key: 'z', name: '示例浮点', points: [{ time: '09:31', value: FLOAT_ZERO }] },
        ]}
      />,
    )
    const label = /<li[^>]*data-key="z"[^>]*>.*?<\/li>/.exec(html)![0]
    expect(label).toContain('data-tone="flat"')
    expect(text(label)).not.toContain('-0.00')
  })

  it('AuctionStep：昨收带复权尾数（10.0003），撮合 10.00 写 0.00% 且不着色', () => {
    const points = [{ time: '09:25', price: 10, volume: 100 }]
    expect(auctionSummary(auctionSteps(points), 10.0003).tone).toBe('flat')
    const html = renderToStaticMarkup(<AuctionStep points={points} prevClose={10.0003} />)
    expect(html).toContain('data-tone="flat"')
    expect(text(html)).toContain('0.00%')
    expect(text(html)).not.toContain('-0.00%')
    expect(renderToStaticMarkup(<AuctionStepSpark points={points} prevClose={10.0003} />)).toContain('data-tone="flat"')
  })

  it('MiniKCardGrid：涨跌幅是浮点的 0，卡片不着跌色', () => {
    const html = renderToStaticMarkup(
      <MiniKCardGrid items={[{ code: '000904', name: '示例', candles: [], price: 10, change: FLOAT_ZERO }]} />,
    )
    expect(html).toContain('data-tone="flat"')
    expect(text(html)).toContain('0.00%')
  })

  it('ThresholdGap：偏离值是浮点的 0，写 0.00% 不带负号', () => {
    const html = renderToStaticMarkup(<ThresholdGap label="示例" value={FLOAT_ZERO} threshold={20} />)
    expect(text(html)).not.toContain('-0.00%')
  })
})

describe('读数的舍入不跟状态打架', () => {
  it('AuctionBarCell：量比 0.9996 写出来是 1.00，就按 ≥ 1 加亮', () => {
    const html = renderToStaticMarkup(<AuctionBarCell amount={9.996e7} previous={1e8} />)
    expect(text(html)).toContain('1.00')
    expect(html).toContain('data-above="true"')
  })

  it('ThresholdGap：还差 0.004 个百分点没触发，不写「差 0.00%」，偏离值也不进位到阈值', () => {
    const html = renderToStaticMarkup(<ThresholdGap label="示例" value={19.996} threshold={20} warnAt={16} />)
    expect(html).toContain('data-state="near"')
    expect(text(html)).not.toContain('0.00%')
    expect(text(html)).toContain('<0.01%')
    expect(text(html)).not.toContain('20.00%</')
    expect(text(html)).toContain('+19.99%')
  })

  it('ThresholdGap：阈值给错（0）时条不按已触发上色', () => {
    const html = renderToStaticMarkup(<ThresholdGap label="示例" value={8.2} threshold={0} />)
    expect(html).toContain('data-state="unknown"')
    expect(html).not.toContain('data-tone="danger"')
    // 偏离值照原样写，不因阈值是 0 被向零截成 +8.19%。
    expect(text(html)).toContain('+8.20%')
    // 条是空轨（跟停牌一样），不画一截残段。
    expect(html).toContain('--fill:0"')
  })

  it('ThresholdGap：正好落在阈值上写「已达阈值」，不写「超出 0.00%」', () => {
    const html = renderToStaticMarkup(<ThresholdGap label="示例" value={20} threshold={20} warnAt={16} />)
    expect(html).toContain('data-state="triggered"')
    expect(text(html)).toContain('已达阈值')
    expect(text(html)).not.toContain('超出')
  })
})

describe('坏的昨收不当参照', () => {
  it('AuctionStep：昨收为 0 时不画参考线、台阶不被挤到上沿', () => {
    const html = renderToStaticMarkup(<AuctionStep points={[{ time: '09:20', price: 10.4 }]} prevClose={0} />)
    expect(html).not.toContain('data-slot="auction-ref"')
    expect(priceDomain(auctionSteps([{ time: '09:20', price: 10.4 }]), 0)![0]).toBeGreaterThan(10)
  })
})

describe('只有一个点也看得见', () => {
  it('AuctionStep：只有 09:25 一个点，台阶往左画一小段，不是零长度', () => {
    const steps = auctionSteps([{ time: '09:25', price: 10.45 }])
    const d = stepPath(steps, [10, 11], 300, 60)
    const xs = [...d.matchAll(/[MH]([\d.]+)/g)].map((m) => Number(m[1]))
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0)
  })

  it('IntradaySeries：孤立的一分钟（前后都缺）画成一个点，路径里有它', () => {
    const points = intradayPoints([{ time: '14:57', value: 3 }], {})
    const d = intradayPath(intradayRuns(points, 1), [0, 4], 600, 100)
    expect(d).not.toBe('')
    // 零长度的子路径要配圆头线帽才画得出点：多一段极短的横线。
    expect(d).toMatch(/^M[\d.]+,[\d.]+[hL]/)
  })
})

describe('单点画成圆点', () => {
  it('AuctionStep：只有一个点时多一个圆点（零长度子路径），不止一个点时没有', () => {
    const one = renderToStaticMarkup(<AuctionStep points={[{ time: '09:25', price: 10.45 }]} prevClose={10} />)
    expect(one).toMatch(/data-slot="auction-dot" d="M[\d.]+ [\d.]+h0\.01"/)
    const two = renderToStaticMarkup(
      <AuctionStep
        points={[
          { time: '09:15', price: 10 },
          { time: '09:25', price: 10.45 },
        ]}
      />,
    )
    expect(two).toContain('data-slot="auction-dot" d=""')
  })

  it('IntradaySeries：孤立的一分钟多一个圆点，连成线的点没有', () => {
    const html = renderToStaticMarkup(
      <IntradaySeries
        label="示例"
        series={[
          {
            key: 'a',
            name: '示例',
            points: [
              { time: '10:00', value: 1 },
              { time: '10:01', value: 2 },
              { time: '14:57', value: 3 },
            ],
          },
        ]}
      />,
    )
    const dots = /data-slot="intraday-dot"[^>]*d="([^"]*)"/.exec(html)![1]!
    expect(dots.match(/M/g)).toHaveLength(1)
  })

  it('AuctionStep：价格取不到的点丢掉（不当 0 画）；最后一段竖线是 09:25 的撮合价真跳了', () => {
    const steps = auctionSteps([
      { time: '09:15', price: 1.29 },
      { time: '09:18', price: 1.2 },
      { time: '09:24', price: null },
      { time: '09:25', price: 1.17 },
    ])
    expect(steps.map((step) => step.price)).toEqual([1.29, 1.2, 1.17])
  })
})

describe('没给 format 的读数不写浮点尾巴', () => {
  it('IntradaySeries：0.1 + 0.2 写 0.3，不写 0.30000000000000004', () => {
    const html = renderToStaticMarkup(
      <IntradaySeries
        label="示例"
        series={[{ key: 'a', name: '示例', points: [{ time: '10:00', value: 0.1 + 0.2 }] }]}
      />,
    )
    expect(text(html)).not.toContain('0.30000000000000004')
    expect(text(html)).toContain('0.3')
  })
})
