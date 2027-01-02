// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 2（#434）首屏与竞价件的文档页演示：BreadthDial、LimitUpWaterfall（与 LimitUpTimeline 联动）、TurnoverForecast、AuctionTierFilter，
// 竞价表「点行看大图」的组合写法。所有数据都是示例（页上写明），不是行情。每件都有一个「最坏情况」示例（break-ui），配组件截图守着。
import { EmphasisProvider } from '../../src/layout/emphasis.tsx'
import { useState } from 'react'
import { DataGrid, type GridColumn, type GridColumnLayout } from '../../src/blocks/index.ts'
import {
  AuctionStep,
  auctionStepColumn,
  AuctionTierFilter,
  BreadthDial,
  LimitUpTimeline,
  LimitUpWaterfall,
  LimitUpSealChart,
  type LimitUpSealRow,
  TurnoverForecast,
  auctionTierCounts,
  auctionTierOf,
  filterByTier,
  type AuctionPoint,
  type AuctionTier,
  type LimitUpEvent,
  type TimelineItem,
} from '../../src/cn/index.ts'
import { Row } from './parts.tsx'

export function BreadthDialDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：上涨、平盘、下跌三段铺满半圆（或整环），中间是上涨占比；家数取不到时只剩底轨，写「—」，原因放悬停。
      </p>
      <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
        <div data-testid="breadth-half">
          <BreadthDial counts={{ rising: 1302, flat: 131, falling: 4039 }} showCounts />
        </div>
        <div data-testid="breadth-ring">
          <BreadthDial shape="ring" counts={{ rising: 3820, flat: 260, falling: 1392 }} showCounts />
        </div>
      </div>
      <p className="gal-note">最坏情况：全涨、全平、一家没有、停牌缺值（带原因）、一边倒到上涨只有 1 家。</p>
      <div data-testid="breadth-worst" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
        <BreadthDial counts={{ rising: 5472, flat: 0, falling: 0 }} />
        <BreadthDial counts={{ rising: 0, flat: 5472, falling: 0 }} />
        <BreadthDial counts={{ rising: 0, flat: 0, falling: 0 }} />
        <BreadthDial counts={{ rising: { value: null, reason: '示例：行情源停牌缺值' }, flat: 12, falling: 30 }} />
        <BreadthDial shape="ring" counts={{ rising: 1, flat: 3, falling: 5468 }} showCounts />
      </div>
    </>
  )
}

// 涨停事件：示例时刻（含竞价一字、炸板、回封、午休前后、尾盘），不是行情。
const WF_EVENTS: readonly LimitUpEvent[] = [
  { code: '600001', time: '09:25', kind: 'seal' },
  { code: '600002', time: '09:25', kind: 'seal' },
  { code: '600003', time: '09:31:12', kind: 'seal' },
  { code: '600004', time: '09:33', kind: 'seal' },
  { code: '600003', time: '09:41', kind: 'break' },
  { code: '600005', time: '09:47', kind: 'seal' },
  { code: '600006', time: '09:47:30', kind: 'seal' },
  { code: '600007', time: '10:05', kind: 'seal' },
  { code: '600003', time: '10:12', kind: 'seal' },
  { code: '600008', time: '10:30', kind: 'seal' },
  { code: '600005', time: '10:52', kind: 'break' },
  { code: '600009', time: '11:20', kind: 'seal' },
  { code: '600010', time: '13:04', kind: 'seal' },
  { code: '600011', time: '13:30', kind: 'seal' },
  { code: '600004', time: '13:42', kind: 'break' },
  { code: '600012', time: '14:07', kind: 'seal' },
  { code: '600013', time: '14:40', kind: 'seal' },
  { code: '600013', time: '14:51', kind: 'break' },
]
const WF_ITEMS: readonly TimelineItem[] = [
  ['600001', '09:25'],
  ['600002', '09:25'],
  ['600003', '09:31:12'],
  ['600004', '09:33'],
  ['600005', '09:47'],
  ['600006', '09:47:30'],
  ['600007', '10:05'],
  ['600008', '10:30'],
  ['600009', '11:20'],
  ['600010', '13:04'],
  ['600011', '13:30'],
  ['600012', '14:07'],
  ['600013', '14:40'],
].map(([code, time], i) => ({
  code: code!,
  name: `示例股${i + 1}`,
  time,
  streak: i % 4 === 0 ? 2 : 1,
  themes: ['示例题材'],
}))

// 最坏情况：一分钟里封 30 只又炸 12 只、重复的封板、没封过的炸板、时刻写错、09:15 前。
const WF_WORST: readonly LimitUpEvent[] = [
  ...Array.from({ length: 30 }, (_, i) => ({ code: `w${i}`, time: '09:30:05', kind: 'seal' as const })),
  ...Array.from({ length: 12 }, (_, i) => ({ code: `w${i}`, time: '09:30:40', kind: 'break' as const })),
  { code: 'w20', time: '09:31', kind: 'seal' },
  { code: 'x1', time: '10:00', kind: 'break' },
  { code: 'x2', time: '9点半', kind: 'seal' },
  { code: 'x3', time: '09:05', kind: 'seal' },
  { code: 'w0', time: '14:59', kind: 'seal' },
]

export function LimitUpWaterfallDemo() {
  const [active, setActive] = useState<number | null>(null)
  return (
    <>
      <p className="gal-note">
        示例数据：每个有事件的分钟一根浮柱，封板往上加、炸板往下落，台阶线是在板家数。悬停瀑布或涨停时间线的站点，两边一起高亮同一分钟（09:30
        前的竞价封板并进 09:30）。
      </p>
      <div className="gal-wide" data-testid="limit-up-waterfall" style={{ maxWidth: 760 }}>
        <LimitUpWaterfall events={WF_EVENTS} now="14:56" activeMinute={active} onActiveMinuteChange={setActive} />
      </div>
      <div className="gal-wide" style={{ maxWidth: 1000 }}>
        <LimitUpTimeline items={WF_ITEMS} activeMinute={active} onActiveMinuteChange={setActive} />
      </div>
      <p className="gal-note">
        最坏情况：开盘一分钟封 30 炸 12、重复封板与没封过的炸板（不计）、时刻写错与 09:15
        前（丢掉并报数）；空列表；外框矮到 120px（藏图例）与 44px（只剩柱与台阶线）。
      </p>
      <div
        className="gal-wide"
        data-testid="limit-up-waterfall-worst"
        style={{ maxWidth: 760, display: 'grid', gap: 12 }}
      >
        <LimitUpWaterfall events={WF_WORST} />
        <LimitUpWaterfall events={[]} />
        <div style={{ height: 120 }}>
          <LimitUpWaterfall events={WF_EVENTS} />
        </div>
        <div style={{ height: 44 }}>
          <LimitUpWaterfall events={WF_EVENTS} />
        </div>
      </div>
    </>
  )
}

const seals: readonly LimitUpSealRow[] = [
  {
    code: '600001',
    name: '示例股甲',
    theme: '机器人',
    time: '09:25',
    status: 'sealed',
    openCount: 0,
    streak: 3,
    sealAmount: 2.5e8,
    reason: '减速器订单增长',
  },
  {
    code: '600002',
    name: '示例股乙',
    theme: '半导体',
    time: '10:20',
    lastSeal: '13:15',
    status: 'sealed',
    openCount: 2,
    streak: 2,
    sealAmount: 8.3e7,
    reason: '设备交付',
  },
  { code: '600003', name: '示例股丙', time: '11:30', status: 'broken', openCount: 1 },
  { code: '600004', name: '示例股丁', time: '13:00', status: 'sealed', openCount: 0, streak: 1 },
  { code: '600005', name: '示例股戊', time: null, status: null },
]

export function LimitUpSealChartDemo() {
  return (
    <>
      <p className="gal-note">示例数据，午休折叠。虚线只表示首封与末封之间开过板，空心点标首封。悬停或聚焦看详情。</p>
      <div className="gal-wide" style={{ maxWidth: 760 }} data-testid="seal-chart">
        <LimitUpSealChart rows={seals} now="14:20" />
      </div>
      <p className="gal-note">最坏情况 · 窄栏、长名、末封缺失、停牌及空列表</p>
      <div className="gal-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 12 }}>
        <div className="gal-wide" style={{ maxWidth: 300 }}>
          <LimitUpSealChart
            rows={[
              {
                code: '000006',
                name: '*ST示例超长中文证券股份有限公司',
                time: '14:59',
                status: 'sealed',
                openCount: 1,
                streak: 11,
              },
              { code: '000007', name: '停牌示例', status: null },
            ]}
          />
        </div>
        <div className="gal-wide" style={{ maxWidth: 300 }}>
          <LimitUpSealChart rows={[]} />
        </div>
      </div>
      <p className="gal-note">
        空、加载、出错（图表契约「三种状态」）：标题留着，状态层盖在主体上，没有行时主体
        160px，三态一样高；刷新时照传旧行，外框不跳。
      </p>
      <Row>
        <div className="gal-wide" style={{ maxWidth: 360 }}>
          <LimitUpSealChart rows={[]} />
        </div>
        <div className="gal-wide" style={{ maxWidth: 360 }}>
          <LimitUpSealChart rows={[]} loading loadingText="载入封板数据" />
        </div>
        <div className="gal-wide" style={{ maxWidth: 360 }}>
          <LimitUpSealChart
            rows={[]}
            error={{ title: '封板数据加载失败', detail: 'GET /api/seals 504', retryLabel: '重试', onRetry: () => {} }}
          />
        </div>
      </Row>
    </>
  )
}

export function TurnoverForecastDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：今日已成交对昨日同一时刻，按昨日全天外推（同时刻比法）；没有昨日数时退到按时间比例外推（早盘偏高，件上写明）；收盘后预测就是今日成交。
      </p>
      <Row>
        <div className="gal-wide" data-testid="turnover-forecast" style={{ maxWidth: 360 }}>
          <TurnoverForecast today={6.42e11} yesterdaySameTime={5.81e11} yesterdayTotal={1.186e12} time="10:42" />
        </div>
        <div className="gal-wide" style={{ maxWidth: 360 }}>
          <TurnoverForecast today={9.1e11} yesterdaySameTime={1.02e12} yesterdayTotal={1.43e12} time="13:30" />
        </div>
      </Row>
      <p className="gal-note">外部预测示例 · 虚线为昨日全天。悬停预览，拖动锁定，双击或点「回到最新」恢复跟随。</p>
      <div className="gal-wide" style={{ maxWidth: 560 }} data-testid="forecast-history">
        <TurnoverForecast
          yesterdayTotal={1.2e12}
          series={[
            { time: '09:31', today: 2e10, forecast: null, note: '样本不足' },
            { time: '09:45', today: 1.4e11, forecast: 1.1e12 },
            { time: '10:30', today: 4e11, yesterdaySameTime: 3.2e11, forecast: 1.32e12 },
            { time: '11:30', today: 6.2e11, forecast: 1.18e12 },
            { time: '13:10', today: 7e11, forecast: 1.24e12 },
            { time: '14:00', today: 9.2e11, forecast: 1.21e12 },
            { time: '14:45', today: 1.18e12, yesterdaySameTime: 1.1e12, forecast: 1.26e12 },
          ]}
        />
      </div>
      <p className="gal-note">
        最坏情况：没有昨日数（时间比法）、开盘前、收盘、今日取不到、昨日同刻为 0、窄到 200px、两万亿以上。
      </p>
      <div
        className="gal-wide"
        data-testid="turnover-forecast-worst"
        style={{ display: 'grid', gap: 12, maxWidth: 720, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
      >
        <TurnoverForecast today={2.1e11} time="09:52" />
        <TurnoverForecast today={0} yesterdaySameTime={0} yesterdayTotal={1.2e12} time="09:24" />
        <TurnoverForecast today={1.312e12} yesterdaySameTime={1.4e12} yesterdayTotal={1.4e12} time="15:00" />
        <TurnoverForecast today={null} yesterdaySameTime={5e11} yesterdayTotal={1.2e12} time="11:02" />
        <TurnoverForecast series={[]} />
        <div style={{ display: 'flex', height: 150 }}>
          <EmphasisProvider value="compact">
            <TurnoverForecast
              yesterdayTotal={1.2e12}
              series={[
                { time: '09:35', today: 1.1e11, forecast: null, note: '开盘太早，暂不估算（演示数据）' },
                { time: '10:30', today: 4.2e11, forecast: 1.31e12, note: '估算（演示数据）' },
                { time: '14:00', today: 9.9e11, forecast: 1.27e12, note: '估算（演示数据）' },
              ]}
            />
          </EmphasisProvider>
        </div>
        <TurnoverForecast
          series={[
            { time: '09:35', today: 0, forecast: -1 },
            { time: '10:00', today: null, forecast: null, note: '暂停更新' },
          ]}
        />
        <div style={{ width: 200 }}>
          <TurnoverForecast today={2.34e12} yesterdaySameTime={1.9e12} yesterdayTotal={3.1e12} time="14:12" />
        </div>
      </div>
    </>
  )
}

// 竞价表：示例评分与档位（五档的名字与下限由调用方给），竞价点是示例，不是行情。
const TIERS: readonly AuctionTier[] = [
  { key: 's5', label: '强信号', min: 85 },
  { key: 's4', label: '较强信号', min: 70 },
  { key: 's3', label: '一般关注', min: 50 },
  { key: 's2', label: '偏弱', min: 30 },
  { key: 's1', label: '弱', min: 0 },
]
const ramp = (from: number, to: number, n: number, gapAfter?: number): AuctionPoint[] =>
  Array.from({ length: n }, (_, i) => {
    const s = Math.round((i / (n - 1)) * 600)
    const minute = 9 * 60 + 15 + Math.floor(s / 60)
    return {
      time: `09:${String(minute - 540).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`,
      price: Math.round((from + ((to - from) * i) / (n - 1) + Math.sin(i / 3) * 0.04) * 100) / 100,
      volume: 100 + i * 50,
    }
  }).filter((_, i) => gapAfter === undefined || i < gapAfter || i > gapAfter + 40)

type AuctionScanRow = { id: string; name: string; score: number | null; prevClose: number; points: AuctionPoint[] }
const SCAN_ROWS: readonly AuctionScanRow[] = [
  { id: '1', name: '示例甲', score: 92, prevClose: 10, points: ramp(10, 11, 200) },
  { id: '2', name: '*ST示例乙', score: 77, prevClose: 4.2, points: ramp(4.2, 4.41, 60) },
  { id: '3', name: '示例丙超长中文简称科技股份', score: 63, prevClose: 25.3, points: ramp(25.3, 25.1, 120, 30) },
  { id: '4', name: '示例丁', score: 41, prevClose: 8.8, points: ramp(8.8, 8.5, 20) },
  { id: '5', name: '示例戊', score: 0, prevClose: 15, points: ramp(15, 13.5, 30) },
  { id: '6', name: '示例己（停牌）', score: null, prevClose: 7.1, points: [] },
]
const tierOf = (row: AuctionScanRow) => auctionTierOf(row.score, TIERS)
const SCAN_COLUMNS: readonly GridColumn<AuctionScanRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'tier', type: 'pill', value: (row) => TIERS.find((t) => t.key === tierOf(row))?.label ?? '未评分' },
  { id: 'score', type: 'number', value: (row) => row.score, format: { digits: 0 } },
  auctionStepColumn({ id: 'auction', value: (row) => ({ points: row.points, prevClose: row.prevClose }) }),
]
const SCAN_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 150, visible: true },
  { id: 'tier', label: '档位', width: 90, visible: true },
  { id: 'score', label: '评分', width: 60, visible: true, align: 'end' },
  { id: 'auction', label: '竞价走势', width: 120, visible: true },
]

export function AuctionTierFilterDemo() {
  const [picked, setPicked] = useState<string[]>([])
  const [open, setOpen] = useState<Set<string>>(new Set(['1']))
  const { counts, none } = auctionTierCounts(SCAN_ROWS, TIERS, tierOf)
  const rows = filterByTier(SCAN_ROWS, picked, tierOf)
  return (
    <>
      <p className="gal-note">
        示例数据：五档的名字、下限与每行的分数都由调用方给（包里不带评分）；药丸前的强度格几格亮就是第几档。点药丸按档筛，点行在下面展开大图（DataGrid
        的 onOpen 加 renderSubRow，大图是 AuctionStep）；竞价走势列是逐笔采样过的迷你台阶。
      </p>
      <div className="gal-wide" data-testid="auction-tier-filter" style={{ maxWidth: 560, display: 'grid', gap: 8 }}>
        <AuctionTierFilter tiers={TIERS} counts={counts} none={none} value={picked} onValueChange={setPicked} />
        <div style={{ display: 'flex', height: 320 }}>
          <DataGrid
            columns={SCAN_COLUMNS}
            layout={SCAN_LAYOUT}
            rows={rows}
            rowId={(row) => row.id}
            label="示例竞价表"
            sort={null}
            onSortChange={() => {}}
            onOpen={(row) =>
              setOpen((current) => {
                const next = new Set(current)
                if (next.has(row.id)) next.delete(row.id)
                else next.add(row.id)
                return next
              })
            }
            expanded={open}
            renderSubRow={(row) => (
              <div style={{ padding: '4px 12px 8px', maxWidth: 420 }}>
                <AuctionStep points={row.points} prevClose={row.prevClose} height={80} />
              </div>
            )}
            fit
          />
        </div>
      </div>
      <p className="gal-note">最坏情况：一只都没落档、超长档名、空的档、只有未评分。</p>
      <div
        className="gal-wide"
        data-testid="auction-tier-filter-worst"
        style={{ maxWidth: 560, display: 'grid', gap: 8 }}
      >
        <AuctionTierFilter
          tiers={[
            { key: 'a', label: '强信号（高开承接且竞价量比大于十倍的连板晋级候选）', min: 90 },
            ...TIERS.slice(1),
          ]}
          counts={{ a: 0, s4: 0, s3: 0, s2: 0, s1: 0 }}
          none={4862}
          value={['a']}
          onValueChange={() => {}}
        />
        <AuctionTierFilter tiers={TIERS} counts={{}} value={[]} onValueChange={() => {}} />
      </div>
    </>
  )
}
