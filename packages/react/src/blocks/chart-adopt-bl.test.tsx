// SPDX-License-Identifier: MIT
// 图表契约接入 3（#291）：blocks 里的图接上三种状态、阈值、联动读数、缺数据。单测看静态结构与纯函数（指针与联动的手感在文档站里亲手走）。
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { derivativesLabelsZh } from '../../gallery/usage/derivatives-labels-zh.ts'
import { DERIVATIVES_DEMO } from '../../gallery/usage/DerivativesBoardUsage.tsx'
import { createLinkHub, LinkGroupProvider } from '../lib/link-group.tsx'
import { FlowSankey } from '../quant/flow-sankey.tsx'
import { AttributionBars } from './attribution-bars/attribution-bars.tsx'
import { CostWaterfall } from './cost-waterfall/cost-waterfall.tsx'
import { DepthChart } from './depth-chart/depth-chart.tsx'
import { DerivativesBoard } from './derivatives/derivatives-board.tsx'
import { DerivativesCard } from './derivatives/derivatives-card.tsx'
import { bandDomain } from './derivatives/derivatives-plots.tsx'
import { FlowGauges } from './flow-gauges/flow-gauges.tsx'
import { FundingRate } from './funding-rate/funding-rate.tsx'
import { RegimeStrip } from './regime-strip/regime-strip.tsx'
import { SentimentCycle } from './sentiment-cycle/sentiment-cycle.tsx'
import { SmallMultiples } from './small-multiples.tsx'
import { axisThresholds } from './trace-waterfall/axis-threshold.tsx'
import { TraceWaterfall } from './trace-waterfall/trace-waterfall.tsx'
import { UptimeBars } from './uptime-bars/uptime-bars.tsx'

const html = (node: ReactElement) => renderToStaticMarkup(node)
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length
const ERROR = { title: 'Failed', description: 'No answer', detail: '502', retryLabel: 'Retry', onRetry: () => {} }
const linked = (group: string, time: number, node: ReactElement) =>
  html(<LinkGroupProvider hub={createLinkHub({ [group]: { crosshairTime: time } })}>{node}</LinkGroupProvider>)

describe('axisThresholds（瀑布的竖线阈值）', () => {
  it('排到轴上；轴外的贴边并标 edge；非有限数丢掉；默认 warn', () => {
    const items = axisThresholds(
      [
        { key: 'a', value: 50, label: 'A' },
        { key: 'b', value: 150, tone: 'danger' },
        { key: 'c', value: -10 },
        { key: 'd', value: Number.NaN },
      ],
      0,
      100,
    )
    expect(items).toEqual([
      { key: 'a', label: 'A', tone: 'warn', at: 0.5 },
      { key: 'b', label: undefined, tone: 'danger', at: 1, edge: 'after' },
      { key: 'c', label: undefined, tone: 'warn', at: 0, edge: 'before' },
    ])
    expect(axisThresholds([{ key: 'x', value: 5 }], 0, 0)[0]!.at).toBe(0)
  })
})

describe('bandDomain（柱是带，轨道横轴各外扩半格）', () => {
  it('首末各外扩半个间隔；单格外扩 1；空是 [0, 1]', () => {
    expect(bandDomain([0, 10, 20])).toEqual([-5, 25])
    expect(bandDomain([7])).toEqual([6, 8])
    expect(bandDomain([])).toEqual([0, 1])
  })
})

describe('三种状态（各件对外的 props 一样）', () => {
  it('出错盖住数据，带重试钮；不给 emptyText 的老调用照旧', () => {
    const depthLabels = { chart: 'c', bid: 'b', ask: 'a', mid: 'm', total: 't', offset: 'o', empty: 'none' }
    const err = html(
      <DepthChart bids={[]} asks={[]} priceDecimals={2} sizeDecimals={2} labels={depthLabels} error={ERROR} />,
    )
    expect(err).toContain('data-state="error"')
    expect(err).toContain('data-slot="chart-state-retry"')
    const old = html(<DepthChart bids={[]} asks={[]} priceDecimals={2} sizeDecimals={2} labels={depthLabels} />)
    expect(old).toContain('k-depth-empty')
    expect(old).not.toContain('chart-state')

    const attrCommon = {
      title: 't',
      label: 'l',
      formatValue: String,
      formatShare: String,
      heads: { index: 'i', item: 'n', value: 'v', share: 's' },
      footer: { count: '' },
      actionLabels: { group: 'g', table: 't', exportCsv: 'e', fullscreen: 'f' },
    }
    expect(html(<AttributionBars {...attrCommon} items={[]} emptyText="Nothing" />)).toContain('data-state="empty"')
    expect(html(<AttributionBars {...attrCommon} items={[]} />)).not.toContain('chart-state')
    expect(html(<FlowGauges label="l" gauges={[]} error={ERROR} />)).toContain('role="alert"')
    expect(
      html(
        <UptimeBars
          cells={[]}
          label="l"
          error={ERROR}
          actionLabels={attrCommon.actionLabels}
          tableLabel="t"
          tableHead={['a', 'b']}
        />,
      ),
    ).toContain('data-slot="uptime-frame"')
    expect(html(<RegimeStrip segments={[]} states={[]} label="l" emptyText="Nothing" />)).toContain(
      'data-state="empty"',
    )
  })

  it('链路瀑布：root 可为 null，出错时不画轴刻度', () => {
    const labels = {
      status: { running: 'r', done: 'd', failed: 'f' },
      slowest: 's',
      name: 'n',
      duration: 'd',
      metric: 'm',
      start: 's',
      detail: 'd',
      error: 'e',
      details: 'd',
    }
    const out = html(
      <TraceWaterfall root={null} title="t" label="l" formatMs={(ms) => `${ms}ms`} labels={labels} error={ERROR} />,
    )
    expect(out).toContain('data-state="error"')
    expect(out).not.toContain('0ms')
  })

  it('花费瀑布：预算线只画在自己那根轴上', () => {
    const labels = {
      mode: 'm',
      cost: 'c',
      tokens: 't',
      kind: { agent: 'a', llm: 'l', tool: 't' },
      status: { running: 'r', done: 'd', failed: 'f' },
      run: { live: 'l', done: 'd', failed: 'f' },
      priciest: 'p',
      name: 'n',
      time: 't',
      tokensIn: 'i',
      tokensOut: 'o',
      io: { agent: ['a', 'b'], llm: ['a', 'b'], tool: ['a', 'b'] },
      details: 'd',
      error: 'e',
    } as const
    const steps = [
      { id: 'a', name: 'A', kind: 'llm' as const, cost: 1, tokensIn: 100 },
      { id: 'b', name: 'B', kind: 'tool' as const, cost: 2 },
    ]
    const props = {
      title: 't',
      label: 'l',
      steps,
      formatCost: String,
      formatTokens: String,
      formatDuration: String,
      labels,
    }
    const thresholds = [
      { key: 'budget', mode: 'cost' as const, value: 2, label: 'Budget' },
      { key: 'ctx', mode: 'tokens' as const, value: 50, label: 'Ctx' },
    ]
    const cost = html(<CostWaterfall {...props} thresholds={thresholds} />)
    expect(count(cost, /data-slot="axis-threshold"/g)).toBe(2)
    expect(cost).toContain('Budget')
    expect(cost).not.toContain('Ctx')
    expect(html(<CostWaterfall {...props} thresholds={thresholds} defaultMode="tokens" />)).toContain('Ctx')
  })

  it('桑基图：有环照旧写 cycle，不算空', () => {
    const labels = {
      chart: 'c',
      flow: 'f',
      revaluation: 'r',
      showRevaluation: 's',
      amount: 'a',
      shareOfSource: 's',
      shareOfTotal: 't',
      inflow: 'i',
      outflow: 'o',
      revalIn: 'ri',
      revalOut: 'ro',
      empty: 'EMPTY',
      cycle: 'CYCLE',
    }
    const view = {
      actionLabels: { group: 'g', table: 't', exportCsv: 'e', fullscreen: 'f' },
      tableLabel: 't',
      tableHead: [],
    }
    const nodes = [
      { id: 'a', label: 'A', column: 0 },
      { id: 'b', label: 'B', column: 1 },
    ]
    const cyc = html(
      <FlowSankey
        {...view}
        nodes={nodes}
        links={[
          { source: 'a', target: 'b', value: 1 },
          { source: 'b', target: 'a', value: 1 },
        ]}
        labels={labels}
        emptyText="Nothing"
      />,
    )
    expect(cyc).toContain('CYCLE')
    expect(html(<FlowSankey {...view} nodes={nodes} links={[]} labels={labels} emptyText="Nothing" />)).toContain(
      'data-state="empty"',
    )
  })
})

describe('资金费率：缺数据、阈值、联动读数', () => {
  const labels = {
    region: 'r',
    current: 'Current',
    predicted: 'p',
    nextSettlement: 'n',
    history: 'h',
    payer: { up: 'u', down: 'd', flat: 'f' },
    due: 'd',
    bar: () => 'bar',
  }
  const history = [
    { time: 0, rate: 0.01 },
    { time: 1000, rate: null },
    { time: 2000, rate: -0.02 },
  ]
  it('缺值的格不画柱；阈值画线；零线常在', () => {
    const out = html(
      <FundingRate
        rate={0.01}
        nextSettlement={0}
        now={0}
        history={history}
        labels={labels}
        thresholds={[{ kind: 'point', key: 'x', value: 0.015, label: 'X' }]}
      />,
    )
    expect(count(out, /data-slot="funding-bar"/g)).toBe(2)
    expect(out).toContain('k-fund-zero')
    expect(out).toContain('data-slot="chart-threshold"')
  })
  it('联动组里别的图写了时刻：画线、左上角写那一刻的费率（缺值写破折号）', () => {
    const out = linked(
      'G',
      1000,
      <FundingRate
        rate={0.01}
        nextSettlement={0}
        now={0}
        history={history}
        labels={labels}
        formatTime={(t) => `T${t}`}
        linkGroup="G"
      />,
    )
    expect(out).toContain('data-slot="crosshair-readout"')
    expect(out).toContain('T1000')
    expect(out).toContain('—')
  })
})

describe('衍生品卡：联动按周期分组', () => {
  it('看板默认按「组 + 周期」联动：同周期的卡读到别的卡的时刻', () => {
    const time = DERIVATIVES_DEMO.takerVolume[3]!.time
    const board = linked(
      'B:5m',
      time,
      <DerivativesBoard
        labels={derivativesLabelsZh}
        data={DERIVATIVES_DEMO}
        kinds={['takerVolume', 'basis']}
        linkGroup="B"
        defaultPeriod={{ basis: '1d' }}
      />,
    )
    // takerVolume 默认 5m，入组 B:5m；basis 切到 1d，不入组。
    expect(count(board, /data-slot="crosshair-readout"/g)).toBe(1)
  })
  it('linkGroup 给函数：按当前周期取组名', () => {
    const card = linked(
      'X-1h',
      DERIVATIVES_DEMO.basis[2]!.time,
      <DerivativesCard
        kind="basis"
        data={DERIVATIVES_DEMO.basis}
        labels={derivativesLabelsZh}
        defaultPeriod="1h"
        linkGroup={(p) => `X-${p}`}
      />,
    )
    expect(card).toContain('data-slot="crosshair-readout"')
  })
  it('加载时不画数据，盖层在同高的框上；共用图例给了字才换', () => {
    const out = html(
      <DerivativesCard kind="fundingRate" data={DERIVATIVES_DEMO.fundingRate} labels={derivativesLabelsZh} loading />,
    )
    expect(out).toContain('aria-busy="true"')
    expect(out).not.toContain('data-slot="derivatives-bar"')
    const legend = html(
      <DerivativesCard
        kind="basis"
        data={DERIVATIVES_DEMO.basis}
        labels={{ ...derivativesLabelsZh, legend: { group: 'Series' } }}
      />,
    )
    expect(legend).toContain('data-slot="chart-legend"')
  })
})

describe('小图阵列：缺数据与联动', () => {
  it('null 断开、孤点补圆点；联动时标题行写那一刻的数，不出浮窗', () => {
    const items = [{ key: 'a', label: 'A', values: [1, null, 3, null, 5] }]
    const out = html(<SmallMultiples items={items} label="l" formatValue={(v) => `v${v}`} />)
    expect(out).toContain('data-slot="small-multiple-lone"')
    const link = linked(
      'S',
      2000,
      <SmallMultiples
        items={items}
        label="l"
        formatValue={(v) => `v${v}`}
        linkGroup="S"
        times={[0, 1000, 2000, 3000, 4000]}
      />,
    )
    expect(link).toContain('>v3<')
    expect(link).toContain('data-linked=""')
    expect(link).not.toContain('data-slot="lcd-tooltip"')
  })
  it('名字中间截断：只在末尾不同的长名字留下不同的尾巴', () => {
    const out = html(
      <SmallMultiples
        items={[{ key: 'a', label: '*ST 中天金融集团股份有限公司 A', values: [1, 2] }]}
        label="l"
        formatValue={String}
      />,
    )
    expect(out).toContain('k-sm-label-tail')
  })
})

describe('情绪周期：件内联动', () => {
  const stages = [{ id: 's', name: 'S', tone: 'neutral' as const }]
  const labels = { title: 't', score: 's', gauge: 'g', trend: 't', band: 'b', metrics: 'm', current: 'c', empty: 'e' }
  const days = [
    { date: 'a', score: 10, stage: 's' },
    { date: 'b', score: Number.NaN, stage: 's' },
    { date: 'c', score: 30, stage: 's' },
  ]
  it('情绪分为 NaN 的那天线断开；三种状态盖在整块上', () => {
    expect(html(<SentimentCycle days={days} stages={stages} labels={labels} />)).toContain('data-slot="sentiment-lone"')
    expect(html(<SentimentCycle days={[]} stages={stages} labels={labels} error={ERROR} />)).toContain('role="alert"')
  })

  it('SentimentCycle 的 fill：根上标 data-fill、走势区不写死 64px 的行内高；不传照旧是 64px', () => {
    const filled = html(<SentimentCycle fill days={days} stages={stages} labels={labels} />)
    expect(filled).toContain('data-fill="true"')
    expect(filled).not.toContain('height:64px')
    const fixed = html(<SentimentCycle days={days} stages={stages} labels={labels} />)
    expect(fixed).not.toContain('data-fill')
    expect(fixed).toContain('height:64px')
  })
})
