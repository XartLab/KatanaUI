// SPDX-License-Identifier: MIT
// 图表契约接入 3（#291）：blocks 里的图（加 quant 的 FlowSankey）在各自文档页上补的示例——三种状态、阈值、十字线联动（联动的一方写读数）、
// 缺数据、变矮三档、标注轨道、共用图例，以及每个件一组最坏情况（break-ui：超长中文简称与 *ST 前缀、8 位以上小数的币价、负数与零、缺值、空、出错、上千根柱）。
// 最坏情况做成文档页上的示例，不做开发开关（docs/agents/ui-motion.md「界面技能」的本仓库取舍）。数据全是演示数据：闭式公式或固定种子合成，不是行情与账户。
import { useState } from 'react'
import {
  AttributionBars,
  CostWaterfall,
  DepthChart,
  DerivativesBoard,
  DerivativesCard,
  FlowGauges,
  FundingRate,
  RegimeStrip,
  SentimentCycle,
  SeriesExplorer,
  SmallMultiples,
  TraceWaterfall,
  UptimeBars,
  type AttributionItem,
  type CostStep,
  type DerivativesData,
  type SeriesPoint,
  type SmallMultiple,
  type TraceSpan,
  type UptimeCell,
} from '../../src/blocks'
import type { AnnotationEvent } from '../../src/lib/chart/chart-kit/annotation-track-model.ts'
import { FlowSankey, KpiChart } from '../../src/quant'
import { worstSeriesValues } from '../chart-worst-case'
import { ATTR_SYMBOLS } from '../usage/AttributionBarsUsage.tsx'
import { STEPS } from '../usage/CostWaterfallUsage.tsx'
import { DERIVATIVES_DEMO } from '../usage/DerivativesBoardUsage.tsx'
import { derivativesLabelsZh } from '../usage/derivatives-labels-zh.ts'
import { flowGauges } from '../usage/FlowGaugesUsage.tsx'
import { LABELS as SANKEY_LABELS, LINKS, NODES } from '../usage/FlowSankeyUsage.tsx'
import { FUNDING_HISTORY, FUNDING_LABELS } from '../usage/FundingRateUsage.tsx'
import { regimeSegments, regimeStates } from '../usage/RegimeStripUsage.tsx'
import { SENTIMENT_DAYS, SENTIMENT_METRICS, SENTIMENT_STAGES } from '../usage/SentimentCycleUsage.tsx'
import { SX_POINTS, SX_PROPS } from '../usage/SeriesExplorerUsage.tsx'
import { SMALL_MULTIPLES_DEMO } from '../usage/SmallMultiplesUsage.tsx'
import { TRACE } from '../usage/TraceWaterfallUsage.tsx'
import {
  Controls,
  errorOf,
  GapPicker,
  gapOf,
  holed,
  Note,
  statusOf,
  TierBoxes,
  usePhase,
  WorstCases,
} from './chart-adopt-ts.tsx'
import { Row } from './parts.tsx'

const HOUR = 3_600_000
const DAY = 24 * HOUR
const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }
/** 超长中文简称与 *ST 前缀（A 股真实会出现的写法：带 *ST、带「股份有限公司」全称）。 */
const ST_NAME = '*ST 中天金融集团股份有限公司'
const LONG_NAME = '中国石油天然气股份有限公司 A 股'
/** 很长的原始错误。 */
const LONG_ERROR = {
  ...errorOf(),
  detail:
    'GET /api/v2/derivatives/okx/BTC-USDT-SWAP/funding-rate-history?period=8h&limit=1000 504 Gateway Timeout (upstream: market-data-ap-east-1b, trace 7f3a9c2e1d)',
}
const wide = (maxWidth: number) => ({ width: '100%', maxWidth }) as const

/** 一组联动用的毫秒时刻：从 start 起每 step 一格。 */
const timesFrom = (start: number, count: number, step: number) =>
  Array.from({ length: count }, (_, i) => start + i * step)

// —— DepthChart ——

export const DEPTH_LABELS = {
  chart: '深度图',
  bid: '买盘',
  ask: '卖盘',
  mid: '中间价',
  total: '累计量',
  offset: '距中间价',
  empty: '没有档位',
}
export const DEPTH_BIDS = [99.99, 99.97, 99.93, 99.85, 99.7, 99.6].map((price, i) => ({
  price,
  size: [1.2, 2.8, 3.5, 6, 9, 4][i]!,
}))
export const DEPTH_ASKS = [100.01, 100.04, 100.09, 100.18, 100.3, 100.42].map((price, i) => ({
  price,
  size: [0.9, 2.1, 3.8, 5.2, 8, 3][i]!,
}))
/** 8 位小数的币价（PEPE 这类）：价格 0.00000xxx，量上亿。 */
export const MEME_BIDS = Array.from({ length: 40 }, (_, i) => ({
  price: +(0.00001234 - i * 0.00000001).toFixed(8),
  size: Math.round(80_000_000 + 40_000_000 * Math.abs(Math.sin(i))),
}))
export const MEME_ASKS = Array.from({ length: 40 }, (_, i) => ({
  price: +(0.00001236 + i * 0.00000001).toFixed(8),
  size: Math.round(70_000_000 + 50_000_000 * Math.abs(Math.cos(i))),
}))
/** 一千档：深处的档把横轴拉得很宽。 */
const THOUSAND_BIDS = Array.from({ length: 1000 }, (_, i) => ({
  price: +(100 - 0.01 * (i + 1)).toFixed(2),
  size: 1 + (i % 7),
}))
const THOUSAND_ASKS = Array.from({ length: 1000 }, (_, i) => ({
  price: +(100 + 0.01 * (i + 1)).toFixed(2),
  size: 1 + (i % 5),
}))

export function DepthChartContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(480)}>
          <Controls>{picker}</Controls>
          <DepthChart
            bids={phase === 'empty' ? [] : DEPTH_BIDS}
            asks={phase === 'empty' ? [] : DEPTH_ASKS}
            priceDecimals={2}
            sizeDecimals={3}
            height={180}
            labels={DEPTH_LABELS}
            {...statusOf(phase)}
            emptyText="没有档位"
            emptyDescription="这个品种现在没有挂单"
          />
          <Note>
            不给 emptyText 的老调用没档位时照旧只写一行
            labels.empty。横轴是价格，不接十字线联动与标注轨道；同一价位只有一侧有量，提示框不分两种模式。
          </Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes
          render={() => (
            <DepthChart
              bids={DEPTH_BIDS}
              asks={DEPTH_ASKS}
              priceDecimals={2}
              sizeDecimals={3}
              height="fill"
              labels={DEPTH_LABELS}
            />
          )}
        />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '8 位小数的币价（0.0000123x），量上亿',
              node: (
                <DepthChart
                  bids={MEME_BIDS}
                  asks={MEME_ASKS}
                  priceDecimals={8}
                  sizeDecimals={0}
                  height={180}
                  labels={DEPTH_LABELS}
                />
              ),
            },
            {
              name: '只有买盘（卖盘全空）',
              node: (
                <DepthChart
                  bids={DEPTH_BIDS}
                  asks={[]}
                  priceDecimals={2}
                  sizeDecimals={3}
                  height={160}
                  labels={DEPTH_LABELS}
                />
              ),
            },
            {
              name: '两侧各一千档',
              node: (
                <DepthChart
                  bids={THOUSAND_BIDS}
                  asks={THOUSAND_ASKS}
                  priceDecimals={2}
                  sizeDecimals={0}
                  height={160}
                  labels={DEPTH_LABELS}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <DepthChart
                  bids={[]}
                  asks={[]}
                  priceDecimals={2}
                  sizeDecimals={3}
                  height={160}
                  labels={DEPTH_LABELS}
                  error={LONG_ERROR}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— FundingRate ——

const fundingTime = (time: number) => new Date(time).toISOString().slice(5, 16).replace('T', ' ')
const FUNDING_TIMES = FUNDING_HISTORY.map((point) => point.time)
const FUNDING_EXTREMES = [
  { kind: 'point' as const, key: 'hi', value: 0.01, label: '+0.0100%', tone: 'warn' as const },
  { kind: 'point' as const, key: 'lo', value: -0.01, label: '−0.0100%', tone: 'warn' as const },
  { kind: 'point' as const, key: 'cap', value: 0.375, label: '上限 +0.375%', tone: 'danger' as const },
]
const FUNDING_EVENTS: AnnotationEvent[] = [
  { key: 'n1', time: FUNDING_TIMES[6]!, label: '交易所调整结算周期' },
  { key: 'n2', time: FUNDING_TIMES[15]!, label: '大额强平', tone: 'warn' },
  { key: 'n3', time: FUNDING_TIMES[15]!, label: '费率上限下调', tone: 'danger' },
]
const FUNDING_HOLED = FUNDING_HISTORY.map((point, i) => (i >= 9 && i < 13 ? { time: point.time, rate: null } : point))

export function FundingRateContract() {
  const [phase, picker] = usePhase()
  const now = FUNDING_TIMES.at(-1)! + 2 * HOUR
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(560)}>
          <Controls>{picker}</Controls>
          <FundingRate
            rate={0.01}
            predictedRate={0.0082}
            nextSettlement={now + 6 * HOUR}
            now={now}
            history={phase === 'empty' ? [] : FUNDING_HISTORY}
            labels={FUNDING_LABELS}
            formatTime={fundingTime}
            {...statusOf(phase)}
          />
          <Note>状态只盖历史小图，上面三个读数照常。不给 emptyText 的老调用没有历史时照旧不画小图。</Note>
        </div>
      </Row>
      <Row name="阈值与标注轨道">
        <div className="gal-stack" style={wide(560)}>
          <FundingRate
            rate={0.01}
            nextSettlement={now + 6 * HOUR}
            now={now}
            history={FUNDING_HISTORY}
            labels={FUNDING_LABELS}
            formatTime={fundingTime}
            historyHeight={96}
            thresholds={FUNDING_EXTREMES}
            annotations={{ events: FUNDING_EVENTS, label: '交易所公告' }}
          />
          <Note>
            历史小图加高到 96px（默认 56px 只放得下一个数值字）。零线常在；±0.01% 是极值线（warn），交易所上限 +0.375%
            远在可见范围外，不撑大纵轴，在上沿留一个带数值的记号。轨道上第 16 格两件事合成一个圆点、写 2。
          </Note>
        </div>
      </Row>
      <Row name="缺数据与联动">
        <div className="gal-stack" style={wide(560)}>
          <FundingRate
            rate={0.01}
            nextSettlement={now + 6 * HOUR}
            now={now}
            history={FUNDING_HOLED}
            labels={FUNDING_LABELS}
            formatTime={fundingTime}
            linkGroup="funding-link-demo"
          />
          <KpiChart
            title="标记价格（示例）"
            label="示例：与资金费率联动的价格线"
            labels={FUNDING_TIMES.map(fundingTime)}
            times={FUNDING_TIMES}
            linkGroup="funding-link-demo"
            series={[
              {
                key: 'px',
                label: '标记价格',
                values: FUNDING_TIMES.map((_, i) => 67_000 + 900 * Math.sin(i / 3)),
                format: (v) => Math.round(v).toLocaleString('en-US'),
              },
            ]}
            format={(v) => Math.round(v).toLocaleString('en-US')}
            height={100}
            emptyText="还没有数据"
          />
          <Note>第 10–13 次结算缺值，格子空着（柱不连）。在价格线上移动指针：费率小图画线，左上角写那一次的费率。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '全是负数与零',
              node: (
                <FundingRate
                  rate={-0.0375}
                  nextSettlement={now}
                  now={now}
                  history={FUNDING_HISTORY.map((point, i) => ({
                    time: point.time,
                    rate: i % 4 === 0 ? 0 : -Math.abs(point.rate),
                  }))}
                  labels={FUNDING_LABELS}
                  formatTime={fundingTime}
                />
              ),
            },
            {
              name: '一千次结算（约一年），8 位小数的费率',
              node: (
                <FundingRate
                  rate={0.00001234}
                  formatRate={(rate) => `${rate >= 0 ? '+' : ''}${rate.toFixed(8)}%`}
                  nextSettlement={now + HOUR}
                  now={now}
                  history={Array.from({ length: 1000 }, (_, i) => ({
                    time: FUNDING_TIMES[0]! + i * 8 * HOUR,
                    rate: +(0.00002 * Math.sin(i / 17) + 0.000004 * Math.cos(i)).toFixed(8),
                  }))}
                  labels={FUNDING_LABELS}
                  formatTime={fundingTime}
                />
              ),
            },
            {
              name: '全是缺值（空态）',
              node: (
                <FundingRate
                  rate={0}
                  nextSettlement={now + HOUR}
                  now={now}
                  history={FUNDING_HISTORY.map((point) => ({ time: point.time, rate: null }))}
                  labels={FUNDING_LABELS}
                  emptyText="这段时间没有结算记录"
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <FundingRate
                  rate={0.01}
                  nextSettlement={now + HOUR}
                  now={now}
                  history={[]}
                  labels={FUNDING_LABELS}
                  error={LONG_ERROR}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— DerivativesBoard / DerivativesCard ——

const DERIV_LEGEND_LABELS = { ...derivativesLabelsZh, legend: { group: '序列', hint: 'Alt 加点只看这一项' } }
const DERIV_HOLED: DerivativesData = {
  ...DERIVATIVES_DEMO,
  basis: DERIVATIVES_DEMO.basis.map((point, i) =>
    i >= 8 && i < 12 ? { ...point, contract: null } : i === 17 ? { ...point, index: null } : point,
  ),
}
const DERIV_TIMES = DERIVATIVES_DEMO.openInterestVolume.map((point) => point.time)

export function DerivativesContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(440)}>
          <Controls>{picker}</Controls>
          <DerivativesCard
            kind="openInterestVolume"
            data={phase === 'empty' ? [] : DERIVATIVES_DEMO.openInterestVolume}
            labels={derivativesLabelsZh}
            loading={phase === 'loading'}
            loadingText="加载中"
            error={phase === 'error' ? errorOf() : undefined}
            emptyDescription="这个周期还没有成交"
          />
          <Note>空态的字仍是 labels.empty，盖在同高的绘图区上（网格照画），外框不跳。</Note>
        </div>
      </Row>
      <Row name="六张卡联动">
        <div className="gal-stack" style={{ width: '100%' }}>
          <DerivativesBoard
            data={DERIVATIVES_DEMO}
            labels={derivativesLabelsZh}
            kinds={['openInterestVolume', 'takerVolume', 'longShortRatio', 'basis']}
            defaultPeriod={{ basis: '1d' }}
          />
          <Note>
            同一周期（这里前三张是 5
            分钟）的卡互相联动：在一张上移动指针，另外两张画线、左上角写那一刻的读数，不出浮窗。合约基差那张切到了 1
            天，不跟着动；把它切回 5 分钟就入组。
          </Note>
        </div>
      </Row>
      <Row name="阈值、图例与缺数据">
        <div className="gal-stack" style={{ width: '100%' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 8 }}>
            <DerivativesCard
              kind="fundingRate"
              data={DERIVATIVES_DEMO.fundingRate}
              labels={derivativesLabelsZh}
              thresholds={[
                { kind: 'range', key: 'hot', from: 0.01, to: 0.05, label: '过热 ≥ +0.01%', tone: 'danger' },
                { kind: 'point', key: 'cold', value: -0.01, label: '−0.0100%', tone: 'warn' },
              ]}
              annotations={{
                events: [
                  { key: 'a', time: DERIVATIVES_DEMO.fundingRate[5]!.time, label: '交易所公告' },
                  {
                    key: 'b',
                    time: DERIVATIVES_DEMO.fundingRate[14]!.time,
                    end: DERIVATIVES_DEMO.fundingRate[17]!.time,
                    label: '维护窗口',
                    tone: 'warn',
                  },
                ],
                label: '事件',
              }}
            />
            <DerivativesCard kind="basis" data={DERIV_HOLED.basis} labels={DERIV_LEGEND_LABELS} gaps={{ maxGap: 1 }} />
          </div>
          <Note>
            资金费率卡：区间阈值（过热带，斜线纹理）只露出可见的一截，点阈值是虚线、悬停变实线。合约基差卡用共用图例（点一项隐去那条量，纵轴不跟着重算）；合约价第
            9–12 根缺值断开，指数价第 18 根只缺 1 根，maxGap: 1 连上。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '一千根柱（多空比，近 42 天的小时）',
              node: (
                <DerivativesCard
                  kind="longShortRatio"
                  data={Array.from({ length: 1000 }, (_, i) => ({
                    time: DERIV_TIMES[0]! + i * HOUR,
                    long: Math.round(5200 + 900 * Math.sin(i / 40)),
                    short: Math.round(4300 + 700 * Math.cos(i / 31)),
                  }))}
                  labels={derivativesLabelsZh}
                />
              ),
            },
            {
              name: '8 位小数的价格、负基差',
              node: (
                <DerivativesCard
                  kind="basis"
                  data={DERIV_TIMES.map((time, i) => ({
                    time,
                    index: +(0.00001234 + 0.0000002 * Math.sin(i / 4)).toFixed(8),
                    contract: +(0.00001229 + 0.0000002 * Math.sin(i / 4)).toFixed(8),
                  }))}
                  labels={derivativesLabelsZh}
                  formatPrice={(v) => v.toFixed(8)}
                />
              ),
            },
            {
              name: '全是零的主动买卖量',
              node: (
                <DerivativesCard
                  kind="takerVolume"
                  data={DERIV_TIMES.map((time) => ({ time, buy: 0, sell: 0 }))}
                  labels={derivativesLabelsZh}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: <DerivativesCard kind="fundingRate" data={[]} labels={derivativesLabelsZh} error={LONG_ERROR} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— SeriesExplorer ——

const sxHoled: SeriesPoint[] = SX_POINTS.map((point, i) =>
  i >= 13 && i < 16 ? { ...point, values: { realized: point.values.realized!, fee: point.values.fee! } } : point,
)
const SX_THRESHOLDS = {
  ...SX_PROPS,
  kpis: SX_PROPS.kpis.map((kpi) =>
    kpi.key === 'net'
      ? {
          ...kpi,
          thresholds: [
            { kind: 'range' as const, key: 'target', from: 2000, to: 3500, label: '目标区间', tone: 'ok' as const },
            { kind: 'point' as const, key: 'warn', value: 1000, label: '保本 1,000', tone: 'warn' as const },
          ],
        }
      : kpi,
  ),
}
const SX_EVENTS: AnnotationEvent[] = [
  { key: 'e1', time: Date.UTC(2025, 5, 1), label: '费率上调', category: 0 },
  { key: 'e2', time: Date.UTC(2026, 1, 1), label: '换仓', category: 1 },
  { key: 'e3', time: Date.UTC(2026, 1, 1), label: '风控复核', category: 2 },
  { key: 'e4', time: Date.UTC(2026, 6, 1), end: Date.UTC(2026, 8, 1), label: '降杠杆期', category: 3 },
]
/** 一千个交易日、全是亏损（净盈亏为负或零）。 */
const SX_THOUSAND: SeriesPoint[] = Array.from({ length: 1000 }, (_, i) => {
  const net = i % 9 === 0 ? 0 : -Math.round(200 + 180 * Math.abs(Math.sin(i / 13)))
  return {
    at: Date.UTC(2023, 0, 2) + i * DAY,
    values: { realized: net + 20, fee: -20, funding: 0, net, equity: 50_000 + net },
  }
})

export function SeriesExplorerContract() {
  const [phase, picker] = usePhase()
  const [gap, setGap] = useState('break')
  const base = { ...SX_PROPS, reconcile: undefined }
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(760)}>
          <Controls>{picker}</Controls>
          <SeriesExplorer {...base} points={phase === 'empty' ? [] : SX_POINTS} {...statusOf(phase)} />
          <Note>
            加载、空、出错时只留一块同高的图框，瓦片、页签、刷选条要靠数据算，不画。不给 emptyText 的老调用没点时照旧写
            labels.empty 一行。
          </Note>
        </div>
      </Row>
      <Row name="阈值、缺数据与标注轨道">
        <div className="gal-stack" style={wide(760)}>
          <Controls>
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <SeriesExplorer
            {...SX_THRESHOLDS}
            reconcile={undefined}
            points={sxHoled}
            gaps={gapOf(gap)}
            annotations={{ events: SX_EVENTS, label: '事件', tracks: [{ key: '', label: '事件' }] }}
          />
          <Note>
            净盈亏 2026-02 到 04 缺 3 个点（values 里没有 net
            这个键）；目标区间是绿色斜线带，保本线是虚线（跟红色的月亏损限额是两回事：限额撑纵轴，阈值不撑）。轨道在横轴下、状态带上面，同一月两件事合成一个圆点。
          </Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={wide(760)}>
          <SeriesExplorer {...base} points={SX_POINTS} linkGroup="sx-link-demo" defaultRange="all" />
          <KpiChart
            title="权益（示例）"
            label="示例：与盈亏探索联动的权益线"
            labels={SX_POINTS.map((point) => new Date(point.at).toISOString().slice(0, 7))}
            times={SX_POINTS.map((point) => point.at)}
            linkGroup="sx-link-demo"
            series={[{ key: 'eq', label: '权益', values: SX_POINTS.map((point) => point.values.equity!) }]}
            format={(v) => Math.round(v).toLocaleString('en-US')}
            height={100}
            emptyText="还没有数据"
          />
          <Note>在权益线上移动指针：上面的图画线、左上角写那一个月的净盈亏，不出浮窗；反过来也一样。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '一千个交易日、全是亏损与零',
              node: (
                <SeriesExplorer {...base} points={SX_THOUSAND} ranges={[{ key: 'all', label: '全部', months: null }]} />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: <SeriesExplorer {...base} points={[]} error={LONG_ERROR} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— SmallMultiples ——

const SM_TIMES = timesFrom(Date.UTC(2026, 0, 5), 40, DAY)
const smDay = (i: number) => new Date(SM_TIMES[i] ?? 0).toISOString().slice(5, 10)
const SM_WORST_VALUES = worstSeriesValues(20, 1000, 5)

export function SmallMultiplesContract() {
  const [phase, picker] = usePhase()
  const [gap, setGap] = useState('break')
  const holedItems: SmallMultiple[] = SMALL_MULTIPLES_DEMO.map((item, k) =>
    k === 1
      ? { ...item, values: holed(item.values, 10, 8) }
      : k === 3
        ? { ...item, values: holed(item.values, 20, 1) }
        : item,
  )
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(640)}>
          <Controls>{picker}</Controls>
          <SmallMultiples
            items={phase === 'empty' ? [] : SMALL_MULTIPLES_DEMO}
            label="示例：小图阵列的三种状态"
            formatValue={(v) => v.toFixed(2)}
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="联动、缺数据与阈值">
        <div className="gal-stack" style={wide(640)}>
          <Controls>
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <SmallMultiples
            items={holedItems.map((item, k) =>
              k === 3
                ? {
                    ...item,
                    thresholds: [
                      { kind: 'range' as const, key: 'band', from: 40, to: 55, label: '40–55', tone: 'warn' as const },
                    ],
                  }
                : k === 0
                  ? {
                      ...item,
                      thresholds: [
                        {
                          kind: 'point' as const,
                          key: 'cost',
                          value: 110,
                          label: '成本 110',
                          tone: 'neutral' as const,
                        },
                      ],
                    }
                  : item,
            )}
            label="示例：与 KPI 图联动的小图阵列"
            formatValue={(v) => v.toFixed(2)}
            formatX={smDay}
            gaps={gapOf(gap)}
            linkGroup="sm-link-demo"
            times={SM_TIMES}
          />
          <KpiChart
            title="组合净值（示例）"
            label="示例：与小图阵列联动"
            labels={SM_TIMES.map((_, i) => smDay(i))}
            times={SM_TIMES}
            linkGroup="sm-link-demo"
            series={[
              { key: 'nav', label: '净值', values: SM_TIMES.map((_, i) => 1 + 0.004 * i + 0.02 * Math.sin(i / 4)) },
            ]}
            format={(v) => v.toFixed(3)}
            height={100}
            emptyText="还没有数据"
          />
          <Note>
            阵列里各张照旧共用一个十字线（手感不变）；给了 linkGroup 与 times
            以后，在下面的净值线上走，阵列每张画线、标题行的数换成那一天的。BBB 第 11–18 天缺值，DDD 第 21 天缺 1 个点。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 张，超长中文简称与 *ST，每张一千个点',
              node: (
                <SmallMultiples
                  items={SM_WORST_VALUES.map((values, i) => ({
                    key: `w${i}`,
                    label: i % 2 === 0 ? `${ST_NAME}${i}` : `${LONG_NAME}${i}`,
                    values,
                  }))}
                  label="最坏情况：20 张小图"
                  formatValue={(v) => v.toFixed(2)}
                />
              ),
            },
            {
              name: '8 位小数的币价、负数与零、缺值',
              node: (
                <SmallMultiples
                  items={[
                    {
                      key: 'pepe',
                      label: 'PEPE/USDT',
                      values: Array.from(
                        { length: 40 },
                        (_, i) => +(0.00001234 + 0.0000003 * Math.sin(i / 5)).toFixed(8),
                      ),
                      format: (v) => v.toFixed(8),
                    },
                    {
                      key: 'neg',
                      label: '日内盈亏',
                      values: Array.from({ length: 40 }, (_, i) =>
                        i % 7 === 0 ? 0 : -Math.round(300 * Math.abs(Math.sin(i / 3))),
                      ),
                    },
                    { key: 'flat', label: '全是零', values: Array.from({ length: 40 }, () => 0) },
                    {
                      key: 'gap',
                      label: '停牌（中间缺）',
                      values: Array.from({ length: 40 }, (_, i) => (i > 10 && i < 30 ? null : 10 + i / 10)),
                    },
                    { key: 'one', label: '只有一个点', values: [null, null, 7.2, null] },
                    { key: 'none', label: '全是缺值', values: Array.from({ length: 40 }, () => null) },
                  ]}
                  label="最坏情况：小数、负数、缺值"
                  formatValue={(v) => v.toFixed(2)}
                  minWidth={180}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: <SmallMultiples items={[]} label="最坏情况：出错" formatValue={String} error={LONG_ERROR} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— AttributionBars ——

const ATTR_COMMON = {
  title: 'P&L ATTRIBUTION',
  label: '盈亏归因（示例）',
  formatValue: (value: number) => `${value > 0 ? '+' : ''}${value.toLocaleString('en-US')}`,
  formatShare: (x: number) => `${(x * 100).toFixed(1)}%`,
  labels: { other: (n: number) => `其他 ×${n}`, share: '占比' },
  heads: { index: 'IDX', item: '品种', value: '贡献', share: '占比' },
  footer: { count: '', source: 'SOURCE · 演示数据' },
  actionLabels: ACTIONS,
}
const ATTR_WORST: AttributionItem[] = [
  { key: 'st', label: `600159 ${ST_NAME}`, value: -128_430_000 },
  { key: 'long', label: `601857 ${LONG_NAME}`, value: 98_760_000.55 },
  { key: 'zero', label: '000001 平安银行', value: 0 },
  { key: 'tiny', label: 'PEPE 币', value: 0.00001234 },
  ...Array.from({ length: 26 }, (_, i) => ({
    key: `x${i}`,
    label: `30${String(i).padStart(4, '0')} 示例${i}`,
    value: (i % 2 ? -1 : 1) * (1000 + i * 37),
  })),
  { key: 'fee', label: '费用 · 税', value: -2_000, kind: 'fee' as const },
]

export function AttributionBarsContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(760)}>
          <Controls>{picker}</Controls>
          <AttributionBars {...ATTR_COMMON} items={phase === 'empty' ? [] : ATTR_SYMBOLS} {...statusOf(phase)} />
          <Note>
            是按 |贡献|
            排序的类别条，没有时间轴：不接十字线联动、标注轨道与缺数据画法；名字就写在行首，不另画图例；提示框每行一个、只有这一项。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '*ST 长名、上亿与 8 位小数、零、30 项（折「其他」）',
              node: <AttributionBars {...ATTR_COMMON} items={ATTR_WORST} />,
            },
            {
              name: '出错（原始错误很长）',
              node: <AttributionBars {...ATTR_COMMON} items={[]} error={LONG_ERROR} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— FlowGauges ——

export function FlowGaugesContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={{ width: 620 }}>
          <Controls>{picker}</Controls>
          <FlowGauges label="订单流仪表" gauges={phase === 'empty' ? [] : flowGauges} {...statusOf(phase)} />
          <Note>加载与出错时每格只留标题、不画数。缺数据早就有：value 为 null 写 N/A，不填零。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '越界值（±250 贴边）、零、超长标题',
              node: (
                <div style={{ width: 620 }}>
                  <FlowGauges
                    label="最坏情况"
                    gauges={[
                      {
                        kind: 'pressure',
                        id: 'a',
                        title: `MARKET PRESSURE · ${ST_NAME} · 1m`,
                        value: 250,
                        valueText: '+250',
                      },
                      { kind: 'priceChange', id: 'b', title: 'PRICE CHANGE · 5m', value: -250, valueText: '−250' },
                      { kind: 'pressure', id: 'c', title: 'ZERO', value: 0, valueText: '0' },
                      {
                        kind: 'dom',
                        id: 'd',
                        title: 'DOM PRESSURE · 0 档',
                        bids: [0, 0],
                        asks: [0],
                        summary: '两边都没有量',
                      },
                    ]}
                  />
                </div>
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <div style={{ width: 620 }}>
                  <FlowGauges label="最坏情况：出错" gauges={flowGauges} error={LONG_ERROR} />
                </div>
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— RegimeStrip ——

export function RegimeStripContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={{ width: 620 }}>
          <Controls>{picker}</Controls>
          <RegimeStrip
            segments={phase === 'empty' ? [] : regimeSegments}
            states={regimeStates}
            label="市场状态带"
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={{ width: 620 }}>
          <KpiChart
            title="净值（示例）"
            label="示例：与状态带联动"
            labels={Array.from({ length: 100 }, (_, i) => `第 ${i + 1} 月`)}
            times={Array.from({ length: 100 }, (_, i) => i)}
            linkGroup="regime-link-demo"
            series={[
              {
                key: 'nav',
                label: '净值',
                values: Array.from({ length: 100 }, (_, i) => 1 + i / 80 + 0.08 * Math.sin(i / 6)),
              },
            ]}
            format={(v) => v.toFixed(2)}
            height={100}
            emptyText="还没有数据"
          />
          <RegimeStrip
            segments={regimeSegments}
            states={regimeStates}
            label="市场状态带"
            linkGroup="regime-link-demo"
          />
          <Note>
            在净值线上走：带上画竖线，图例里那一刻所处的状态加重。带只跟随、不发布（带上没有扫读）；时刻与段同单位（这里是月序号）。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '一千段、超长状态名',
              node: (
                <div style={{ width: 620 }}>
                  <RegimeStrip
                    segments={Array.from({ length: 1000 }, (_, i) => ({
                      from: i,
                      to: i + 1,
                      state: ['a', 'b', 'c'][(i * 7) % 3]!,
                    }))}
                    states={[
                      { id: 'a', name: `趋势上行（${LONG_NAME}口径）`, color: 1, detail: '33%' },
                      { id: 'b', name: '震荡', color: 2, detail: '33%' },
                      { id: 'c', name: `高波下行 ${ST_NAME}`, color: 4, detail: '34%' },
                    ]}
                    label="最坏情况：一千段"
                  />
                </div>
              ),
            },
            {
              name: '出错',
              node: (
                <div style={{ width: 620 }}>
                  <RegimeStrip segments={[]} states={regimeStates} label="最坏情况：出错" error={LONG_ERROR} />
                </div>
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— SentimentCycle ——

const SENTIMENT_LABELS = {
  title: '情绪周期（演示数据）',
  score: '情绪分',
  gauge: '情绪温度',
  trend: '近 20 日',
  band: '情绪阶段',
  metrics: '情绪分项',
  current: '当前',
  empty: '没有情绪数据',
}

export function SentimentCycleContract() {
  const [phase, picker] = usePhase()
  const many = Array.from({ length: 250 }, (_, i) => {
    const score = i % 50 === 7 ? Number.NaN : Math.max(0, Math.min(100, Math.round(50 + 50 * Math.sin(i / 9))))
    return {
      date: `D${i + 1}`,
      score,
      stage: score < 25 ? 'ice' : score < 50 ? 'repair' : score < 75 ? 'ferment' : 'climax',
    }
  })
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(640)}>
          <Controls>{picker}</Controls>
          <SentimentCycle
            days={phase === 'empty' ? [] : SENTIMENT_DAYS}
            stages={SENTIMENT_STAGES}
            labels={SENTIMENT_LABELS}
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="扫读、阈值与件内联动">
        <div className="gal-stack" style={wide(640)}>
          <SentimentCycle
            days={SENTIMENT_DAYS}
            stages={SENTIMENT_STAGES}
            metrics={SENTIMENT_METRICS}
            labels={SENTIMENT_LABELS}
            thresholds={[
              { kind: 'range', key: 'ice', from: 0, to: 20, label: '冰点', tone: 'neutral' },
              { kind: 'range', key: 'hot', from: 80, to: 100, label: '过热', tone: 'danger' },
            ]}
          />
          <Note>
            走势线可扫读（悬停或聚焦后
            ←→），提示框写日期、情绪分、阶段；走势线、阶段带与下面四张小线图共用一个十字线，在任一张上走，其余跟着。冰点与过热是区间阈值（纹理带）。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '250 天、0 与 100 贴边、每 50 天缺一天',
              node: (
                <SentimentCycle
                  days={many}
                  stages={SENTIMENT_STAGES.map((stage, i) =>
                    i === 1 ? { ...stage, name: `修复（${LONG_NAME}口径）` } : stage,
                  )}
                  labels={{ ...SENTIMENT_LABELS, trend: '近 250 日' }}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: <SentimentCycle days={[]} stages={SENTIMENT_STAGES} labels={SENTIMENT_LABELS} error={LONG_ERROR} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— UptimeBars ——

const UPTIME_WORDS = { up: '正常', degraded: '降级', down: '断开', none: '无数据' } as const
const uptimeCells = (count: number, pick: (i: number) => UptimeCell['status']): UptimeCell[] =>
  Array.from({ length: count }, (_, i) => ({
    id: String(i),
    status: pick(i),
    label: `第 ${i + 1} 格 · ${UPTIME_WORDS[pick(i)]}`,
  }))
const UPTIME_VIEW = { actionLabels: ACTIONS, tableLabel: '逐格可用表', tableHead: ['时间', '状态'] }

export function UptimeBarsContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(620)}>
          <Controls>{picker}</Controls>
          <UptimeBars
            {...UPTIME_VIEW}
            cells={phase === 'empty' ? [] : uptimeCells(30, (i) => (i === 5 ? 'down' : i === 11 ? 'degraded' : 'up'))}
            label="示例行情源 近 30 天"
            statusLabels={UPTIME_WORDS}
            {...statusOf(phase)}
          />
          <Note>条高 28px，盖层是一行的矮档。格没有时刻字段，不接十字线联动；条下的读数行就是提示，不叠浮窗。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '一千格（每格最窄 2px，超出就挤）',
              node: (
                <UptimeBars
                  {...UPTIME_VIEW}
                  cells={uptimeCells(1000, (i) =>
                    i % 97 === 0 ? 'down' : i % 41 === 0 ? 'degraded' : i < 30 ? 'none' : 'up',
                  )}
                  label="最坏情况：一千格"
                  statusLabels={UPTIME_WORDS}
                />
              ),
            },
            {
              name: '全是无数据',
              node: (
                <UptimeBars
                  {...UPTIME_VIEW}
                  cells={uptimeCells(30, () => 'none')}
                  label="最坏情况：全是无数据"
                  statusLabels={UPTIME_WORDS}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— TraceWaterfall ——

const TRACE_LABELS = {
  status: { running: '运行中', done: '完成', failed: '失败' },
  slowest: '最慢',
  name: '步骤',
  duration: '耗时',
  metric: '结果',
  start: '开始',
  detail: '说明',
  error: '错误',
  details: '这一步的详情',
} as const
const TRACE_WORST: TraceSpan = {
  id: 'r',
  name: `${ST_NAME} 600159.SH 日 K（前复权，近 10 年）`,
  kind: 'request',
  start: 0,
  end: 12_840,
  children: [
    { id: 'z', name: '零耗时的缓存命中', kind: 'cache', start: 0, end: 0, metric: '命中' },
    ...Array.from({ length: 40 }, (_, i) => ({
      id: `f${i}`,
      name: `第 ${i + 1} 页 kline?code=600159.SH&page=${i + 1}&size=250&fq=qfq`,
      kind: 'fetch',
      start: i * 300,
      end: i * 300 + 280 + (i % 5) * 40,
      metric: '250 行',
      ...(i === 17 ? { status: 'failed' as const, error: '502' } : {}),
    })),
  ],
}

export function TraceWaterfallContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(920)}>
          <Controls>{picker}</Controls>
          <TraceWaterfall
            root={phase === 'empty' ? null : TRACE}
            title="取数链路（示例）"
            label="示例：链路瀑布的三种状态"
            formatMs={(ms) => `${Math.round(ms)} ms`}
            labels={TRACE_LABELS}
            {...statusOf(phase)}
          />
          <Note>根还没回来时 root 可传 null。横轴是请求开始后的毫秒数，不是时刻，不接联动与标注轨道。</Note>
        </div>
      </Row>
      <Row name="阈值（超时线）">
        <div className="gal-stack" style={wide(920)}>
          <TraceWaterfall
            root={TRACE}
            title="取数链路（示例）"
            label="示例：带超时线的链路瀑布"
            formatMs={(ms) => `${Math.round(ms)} ms`}
            labels={TRACE_LABELS}
            thresholds={[
              { key: 'timeout', value: 300, label: '单次超时 300 ms', tone: 'warn' },
              { key: 'sla', value: 1000, label: 'SLA 1000 ms', tone: 'danger' },
            ]}
          />
          <Note>
            瀑布的数值轴是横轴，所以阈值是竖线：虚线穿过每一行，指针在表上时变实线；数值写在列头下面一行。SLA 1000 ms
            在轴外，不撑大轴，在右端写「→」。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '*ST 长名、40 页长 URL、零耗时、一页失败',
              node: (
                <TraceWaterfall
                  root={TRACE_WORST}
                  title="取数链路"
                  label="最坏情况：链路瀑布"
                  formatMs={(ms) => `${Math.round(ms)} ms`}
                  labels={TRACE_LABELS}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <TraceWaterfall
                  root={null}
                  title="取数链路"
                  label="最坏情况：出错"
                  formatMs={String}
                  labels={TRACE_LABELS}
                  error={LONG_ERROR}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— CostWaterfall ——

const COST_LABELS = {
  mode: '看什么',
  cost: '花费',
  tokens: 'token',
  kind: { agent: '子 Agent', llm: '模型', tool: '工具' },
  status: { running: '进行中', done: '完成', failed: '失败' },
  run: { live: '进行中', done: '完成', failed: '失败' },
  priciest: '最贵一步',
  name: '步骤',
  time: '时长',
  tokensIn: '输入',
  tokensOut: '输出',
  io: { agent: ['任务', '结果'], llm: ['提示', '回答'], tool: ['输入', '输出'] },
  details: '这一步的详情',
  error: '错误',
} as const
const COST_FORMATS = {
  formatCost: (cost: number) => `¥${cost.toFixed(2)}`,
  formatTokens: (tokens: number) => (tokens >= 1000 ? `${(tokens / 1000).toFixed(1)}k` : String(tokens)),
  formatDuration: (ms: number) => `${(ms / 1000).toFixed(1)} 秒`,
}
const COST_WORST: CostStep[] = [
  { id: 'zero', name: '零花费的工具调用', kind: 'tool', cost: 0, duration: 0 },
  {
    id: 'long',
    name: `为 ${ST_NAME} 与 ${LONG_NAME} 写对比研报的第一稿（含 40 张表）`,
    kind: 'llm',
    model: 'very-long-model-name-2026-11-preview-high-reasoning',
    cost: 0.00001234,
    tokensIn: 1_200_000,
    tokensOut: 98_000,
    duration: 182_000,
  },
  ...Array.from({ length: 200 }, (_, i) => ({
    id: `s${i}`,
    name: `第 ${i + 1} 步 查行情`,
    kind: 'tool' as const,
    cost: i % 13 === 0 ? -0.01 : 0.01,
    duration: 120,
  })),
]

export function CostWaterfallContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<'cost' | 'tokens'>('cost')
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(900)}>
          <Controls>{picker}</Controls>
          <CostWaterfall
            title="会话花费（示例）"
            label="会话步骤"
            steps={phase === 'empty' ? [] : STEPS}
            {...COST_FORMATS}
            labels={COST_LABELS}
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="阈值（预算线）">
        <div className="gal-stack" style={wide(900)}>
          <CostWaterfall
            title="会话花费（示例）"
            label="会话步骤"
            steps={STEPS}
            mode={mode}
            onModeChange={setMode}
            {...COST_FORMATS}
            labels={COST_LABELS}
            thresholds={[
              { key: 'soft', mode: 'cost', value: 1, label: '提醒 ¥1.00', tone: 'warn' },
              { key: 'hard', mode: 'cost', value: 2, label: '预算 ¥2.00', tone: 'danger' },
              { key: 'ctx', mode: 'tokens', value: 50_000, label: '上下文 50k', tone: 'warn' },
            ]}
          />
          <Note>
            预算线按 mode 只画在自己那根轴上：花费轴上有提醒 ¥1.00 与预算 ¥2.00（在轴外，右端写「→」），切到 token
            看上下文 50k。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '*ST 长名、超长模型名、8 位小数花费、零花费、两百步（封顶 240px 滚动）',
              node: (
                <CostWaterfall
                  title="会话花费"
                  label="最坏情况"
                  steps={COST_WORST}
                  maxHeight={240}
                  {...COST_FORMATS}
                  labels={COST_LABELS}
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <CostWaterfall
                  title="会话花费"
                  label="最坏情况：出错"
                  steps={[]}
                  {...COST_FORMATS}
                  labels={COST_LABELS}
                  error={LONG_ERROR}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— FlowSankey ——

const SANKEY_VIEW = {
  actionLabels: ACTIONS,
  tableLabel: '资金流向表',
  tableHead: ['链路', '类型', '金额', '占来源流出', '占总量'],
}

export function FlowSankeyContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={wide(880)}>
          <Controls>{picker}</Controls>
          <FlowSankey
            nodes={NODES}
            links={phase === 'empty' ? [] : LINKS}
            labels={SANKEY_LABELS}
            columnLabels={['来源', '通道', '用途', '受益方']}
            {...SANKEY_VIEW}
            {...statusOf(phase)}
          />
          <Note>加载、空、出错时整张图换成同比例的框。有环照旧写 labels.cycle，不算空。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '*ST 长名节点、8 位小数的小额、零值链路',
              node: (
                <div style={wide(880)}>
                  <FlowSankey
                    nodes={[
                      { id: 'a', label: ST_NAME, column: 0 },
                      { id: 'b', label: LONG_NAME, column: 0 },
                      { id: 'c', label: '银行体系', column: 1 },
                      { id: 'd', label: '投资', column: 2 },
                      { id: 'e', label: '消费', column: 2 },
                    ]}
                    links={[
                      { source: 'a', target: 'c', value: 0.00001234 },
                      { source: 'b', target: 'c', value: 98_000_000 },
                      { source: 'c', target: 'd', value: 60_000_000 },
                      { source: 'c', target: 'e', value: 38_000_000.00001234 },
                      { source: 'b', target: 'e', value: 0 },
                    ]}
                    labels={SANKEY_LABELS}
                    formatValue={(v) => (v < 1 ? v.toFixed(8) : v.toLocaleString('en-US'))}
                    {...SANKEY_VIEW}
                  />
                </div>
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <div style={wide(880)}>
                  <FlowSankey nodes={NODES} links={LINKS} labels={SANKEY_LABELS} {...SANKEY_VIEW} error={LONG_ERROR} />
                </div>
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}
