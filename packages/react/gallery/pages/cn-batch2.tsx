// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button } from '../../src/index.ts'
import { DataGrid, type GridColumn, type GridColumnLayout, type SortSpec } from '../../src/blocks/index.ts'
import {
  cnLabelsZh,
  AuctionStep,
  auctionStepColumn,
  FlowRace,
  MiniKCardGrid,
  MiniKline,
  MoveFeed,
  SeatTable,
  TradingDatePicker,
  type AuctionPoint,
  type Candle,
  type FlowSeries,
  type MiniKItem,
  type MoveFeedLabels,
  type MoveItem,
  type Seat,
  type SeatTagKind,
  type SeatTagTable,
} from '../../src/cn/index.ts'
import {
  FLOAT_NEGATIVE_ZERO,
  TEN_THOUSAND,
  WORST_LONG_NAME,
  WORST_SHORT_NAME,
  WORST_ST_NAME,
  seeded,
} from './cn-worst-data.ts'
import { Row } from './parts.tsx'
import { MoveFeedWorstCase } from '../usage/MoveFeedWorstCase.tsx'
import { TradingEventsRow } from './research-calendar.tsx'

// A 股件包第 2 批（#110）的文档页演示。所有数据都是示例（页上写明）：席位、股票、价格、金额都是编的，不是行情。

// 龙虎榜席位：买入侧与卖出侧各 6 个席位（多一个，看「只留前五」），次序故意打乱。
const SEATS_BUY: readonly Seat[] = [
  { name: '示例证券 · 示例路营业部', buy: 1.268e8, sell: 2.3e6 },
  { name: '机构专用', buy: 9.52e7, sell: 0 },
  { name: '示例证券 · 示例大道营业部', buy: 8.1e7, sell: 3.04e7 },
  { name: '示例证券 · 示例街营业部', buy: 6.4e7, sell: null },
  { name: '沪股通专用', buy: 5.5e7, sell: 4.2e7 },
  { name: '示例证券 · 示例园区营业部', buy: 2.9e7, sell: 6e6 },
]
const SEATS_SELL: readonly Seat[] = [
  { name: '示例证券 · 示例广场营业部', buy: 1.2e6, sell: 7.7e7 },
  { name: '机构专用', buy: 0, sell: 1.082e8 },
  { name: '示例证券 · 示例东路营业部', buy: 3e6, sell: 9.1e7 },
  { name: '示例证券 · 示例西路营业部', buy: 2.5e7, sell: 6.3e7 },
  { name: '示例证券 · 示例南街营业部', buy: null, sell: 5.2e7 },
  { name: '示例证券 · 示例北街营业部', buy: 8e6, sell: 3.9e7 },
]
// 席位标签表：应用里是用户自己维护的配置（游资昵称表，2026-11-30），这里的昵称都是编的。
const SEAT_TAGS: SeatTagTable = {
  '示例证券 · 示例路营业部': { label: '示例游资甲', kind: 'hot-money' },
  '示例证券 · 示例大道营业部': { label: '示例游资乙', kind: 'hot-money' },
  '示例证券 · 示例园区营业部': { label: '示例游资丙', kind: 'hot-money' },
  '示例证券 · 示例东路营业部': { label: '示例游资丁', kind: 'hot-money' },
  '示例证券 · 示例北街营业部': { label: '示例量化', kind: 'quant' },
  机构专用: { label: '机构', kind: 'institution' },
  沪股通专用: { label: '北向', kind: 'northbound' },
}
// 最坏情况：超长营业部名与昵称、金额全缺、同一席位两侧都上榜、只有一类标签。
const WORST_BUY: readonly Seat[] = [
  {
    id: 'branch-1001',
    name: '示例证券股份有限公司示例省示例市示例区示例大道第一千零一号营业部',
    buy: 9.99e9,
    sell: 9.98e9,
  },
  { name: '示例营业部 · 金额都取不到', buy: null, sell: null },
  { name: '机构专用', buy: 0, sell: 0 },
]
const WORST_SELL: readonly Seat[] = [{ ...WORST_BUY[0]! }]
const WORST_TAGS: SeatTagTable = {
  示例证券股份有限公司示例省示例市示例区示例大道第一千零一号营业部: {
    label: '一个非常非常长的示例游资昵称',
    kind: 'hot-money',
  },
}

export function SeatTableDemo() {
  const [kindFilter, setKindFilter] = useState<SeatTagKind | null>('hot-money')
  return (
    <>
      <p className="gal-note">
        示例数据：席位名与金额都是编的。每侧按金额取前五，净额正涨负跌；取不到的格写「—」，不写 0。
      </p>
      <div className="gal-wide" data-testid="seat-table" style={{ maxWidth: 900 }}>
        <SeatTable buy={[...SEATS_BUY].reverse()} sell={SEATS_SELL} tags={SEAT_TAGS} />
      </div>
      <p className="gal-note">
        按席位类别筛（#435）：点「游资」，其余席位退成灰、名次与合计不变，表下多一行游资净额；再点取消。当前：
        {kindFilter ?? '不筛'}
      </p>
      <div className="gal-wide" data-testid="seat-table-filter" style={{ maxWidth: 900 }}>
        <SeatTable
          buy={SEATS_BUY}
          sell={SEATS_SELL}
          tags={SEAT_TAGS}
          tagFilter={kindFilter}
          onTagFilterChange={setKindFilter}
        />
      </div>
      <p className="gal-note">窄容器（480px）上下排：</p>
      <div className="gal-wide" data-testid="seat-table-narrow" style={{ maxWidth: 480 }}>
        <SeatTable buy={SEATS_BUY} sell={SEATS_SELL} tags={SEAT_TAGS} limit={3} />
      </div>
      <p className="gal-note">
        最坏情况：超长营业部名与昵称截断（悬停看全名）、金额全缺写「—」、两侧都上榜的席位类别只算一次。
      </p>
      <div className="gal-wide" data-testid="seat-table-worst" style={{ maxWidth: 640 }}>
        <SeatTable buy={WORST_BUY} sell={WORST_SELL} tags={WORST_TAGS} tagFilter="hot-money" />
      </div>
    </>
  )
}

// 竞价台阶：示例价格，昨收 10.00。
export const AUCTION_POINTS: readonly AuctionPoint[] = [
  { time: '09:15', price: 10.0, volume: 120 },
  { time: '09:16:30', price: 10.08, volume: 900 },
  { time: '09:17:40', price: 10.15, volume: 2100 },
  { time: '09:19', price: 10.12, volume: 3400 },
  { time: '09:20', price: 10.22, volume: 5200 },
  { time: '09:21:10', price: 10.3, volume: 7800 },
  { time: '09:22:30', price: 10.36, volume: 9100 },
  { time: '09:23:50', price: 10.4, volume: 11200 },
  { time: '09:25', price: 10.45, volume: 12600 },
]
const AUCTION_FALL: readonly AuctionPoint[] = [
  { time: '09:15', price: 10.0, volume: 80 },
  { time: '09:17', price: 9.94, volume: 600 },
  { time: '09:19:30', price: 9.9, volume: 1500 },
  { time: '09:21', price: 9.82, volume: 3300 },
  { time: '09:23', price: 9.76, volume: 4100 },
  { time: '09:25', price: 9.7, volume: 4600 },
]

type AuctionRow = { id: string; name: string; auction: { points: readonly AuctionPoint[]; prevClose: number } }
const AUCTION_ROWS: readonly AuctionRow[] = [
  { id: 'a1', name: '示例甲', auction: { points: AUCTION_POINTS, prevClose: 10 } },
  { id: 'a2', name: '示例乙', auction: { points: AUCTION_FALL, prevClose: 10 } },
  { id: 'a3', name: '示例丙', auction: { points: [], prevClose: 10 } },
]
const AUCTION_COLUMNS: readonly GridColumn<AuctionRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  auctionStepColumn({ id: 'auction', value: (row) => row.auction }),
]
const AUCTION_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 110, visible: true },
  { id: 'auction', label: '竞价台阶', width: 150, visible: true },
]

export function AuctionStepDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：09:15–09:25 的撮合价画成台阶（价格在两个时刻之间不变），台阶下是匹配量柱；09:20 起不可撤单画一条分界；
        昨收给了就画参考线并按涨跌着色。
      </p>
      <Row>
        <div className="gal-wide" data-testid="auction-up" style={{ maxWidth: 360 }}>
          <AuctionStep points={AUCTION_POINTS} prevClose={10} />
        </div>
        <div className="gal-wide" data-testid="auction-down" style={{ maxWidth: 360 }}>
          <AuctionStep points={AUCTION_FALL} prevClose={10} />
        </div>
        <div className="gal-wide" data-testid="auction-noref" style={{ maxWidth: 360 }}>
          <AuctionStep points={AUCTION_POINTS} />
        </div>
        <div className="gal-wide" data-testid="auction-empty" style={{ maxWidth: 360 }}>
          <AuctionStep points={[]} />
        </div>
      </Row>
      <AuctionStepWorst />
      <p className="gal-note">DataGrid 的列类型 auctionStep（迷你台阶，可按相对昨收的涨跌幅排序）：</p>
      <div data-testid="auction-grid" style={{ display: 'flex', width: '100%', maxWidth: 300, height: 130 }}>
        <DataGrid
          columns={AUCTION_COLUMNS}
          layout={AUCTION_LAYOUT}
          rows={AUCTION_ROWS}
          rowId={(row) => row.id}
          label="Example auction table"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
          fit
        />
      </div>
    </>
  )
}

// 竞价台阶的最坏情况（break-ui）：创业板一字涨停（+20%）、主板 *ST 竞价跌停（−10%）、昨收带复权尾数算出的「应该是平」、
// 昨收为 0、价格全取不到（停牌）、只有一个点、逐笔三秒一个点（200 个点）挤进 200px。
const AUCTION_LIMIT_UP: readonly AuctionPoint[] = [
  { time: '09:15', price: 30.0, volume: 8.6e6 },
  { time: '09:20', price: 30.0, volume: 1.12e7 },
  { time: '09:25', price: 30.0, volume: 1.31e7 },
]
const AUCTION_ST_DOWN: readonly AuctionPoint[] = [
  { time: '09:15', price: 1.29, volume: 3.2e5 },
  { time: '09:18', price: 1.2, volume: 9.1e5 },
  { time: '09:25', price: 1.17, volume: 2.4e6 },
]
// 昨收带复权尾数（10.0003），撮合价 10.00：涨跌幅 −0.003% 写出来是 0.00%，读数不带号、不着色。
const AUCTION_FLAT_FLOAT: readonly AuctionPoint[] = [
  { time: '09:15', price: 10.02, volume: 400 },
  { time: '09:25', price: 10, volume: 900 },
]
const AUCTION_HALTED: readonly AuctionPoint[] = [
  { time: '09:15', price: null, volume: null },
  { time: '09:25', price: null, volume: null },
]
const AUCTION_TICKS: readonly AuctionPoint[] = (() => {
  const next = seeded(5)
  const points: AuctionPoint[] = []
  let price = 18.6
  for (let second = 0; second <= 600; second += 3) {
    price = Math.max(17, Math.min(20.46, price + (next() - 0.48) * 0.08))
    const minute = 9 * 60 + 15 + Math.floor(second / 60)
    const time = `0${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}:${String(second % 60).padStart(2, '0')}`
    points.push({ time, price: Number(price.toFixed(2)), volume: Math.round(1e4 + second * 900 * next()) })
  }
  return points
})()

export function AuctionStepWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况：创业板一字涨停（+20%）、主板 *ST 竞价跌停（−10%）、浮点算出的「应该是平」写 0.00% 不着色、昨收为
        0（不算涨跌、不着色）、价格全取不到（停牌）、只有一个点、逐笔 200 个点挤进 200px。
      </p>
      <div
        data-testid="auction-step-worst"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, 200px)',
          width: '100%',
          maxWidth: 860,
          gap: 12,
        }}
      >
        <AuctionStep points={AUCTION_LIMIT_UP} prevClose={25} />
        <AuctionStep points={AUCTION_ST_DOWN} prevClose={1.3} />
        <AuctionStep points={AUCTION_FLAT_FLOAT} prevClose={10.0003} />
        <AuctionStep points={AUCTION_POINTS} prevClose={0} />
        <AuctionStep points={AUCTION_HALTED} prevClose={10} />
        <AuctionStep points={AUCTION_POINTS.slice(-1)} prevClose={10} />
        <AuctionStep points={AUCTION_TICKS} prevClose={18.6} />
        <AuctionStep points={AUCTION_TICKS} prevClose={18.6} digits={3} height={48} />
      </div>
    </>
  )
}

// 交易日历（示例）：周末休市，另加 10 月 1 日到 8 日休市；不是真实的交易所日历。
const CLOSED_EXAMPLE = new Set(['2026-10-01', '2026-10-02', '2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08'])
const exampleCalendar = (date: string) => {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  return weekday !== 0 && weekday !== 6 && !CLOSED_EXAMPLE.has(date)
}

export function TradingDatePickerDemo() {
  const [date, setDate] = useState<string | null>('2026-11-20')
  return (
    <>
      <p className="gal-note">
        示例日历：周末与 10 月 1–8 日休市（编的，不是交易所日历）。休市的日子灰着点不了；两侧按钮跳到上一个 /
        下一个交易日； 能选的范围是 2026-01-05 到 2026-11-27。
      </p>
      {/* 一页有好几个日历（下面还有事件点那一行），e2e 按这个 testid 收到这一个示例上。 */}
      <div className="gal-row" data-testid="trading-date-main">
        <TradingDatePicker
          value={date}
          onValueChange={setDate}
          calendar={exampleCalendar}
          min="2026-01-05"
          max="2026-11-27"
        />
        <span data-testid="trading-date-picked">已选：{date ?? '—'}</span>
      </div>
      <TradingEventsRow />
      <TradingDatePickerWorst />
    </>
  )
}

// 交易日选择的最坏情况（break-ui）：示例日历在周末之外另有三段长假（编的，不是交易所公告）：
// 国庆 2026-10-01–10-08、元旦 2027-01-01、春节 2027-02-06–02-17（连同周末休 12 天）。
const WORST_HOLIDAYS = new Set([
  ...['01', '02', '05', '06', '07', '08'].map((day) => `2026-10-${day}`),
  '2027-01-01',
  ...['08', '09', '10', '11', '12', '15', '16', '17'].map((day) => `2027-02-${day}`),
])
const worstCalendar = (date: string) => {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  return weekday !== 0 && weekday !== 6 && !WORST_HOLIDAYS.has(date)
}

function WorstPicker({
  caption,
  start,
  min,
  max,
  width,
}: {
  caption: string
  start: string | null
  min?: string
  max?: string
  width?: number
}) {
  const [date, setDate] = useState<string | null>(start)
  return (
    <div
      style={{ display: 'grid', gap: 4, alignContent: 'start', justifyItems: 'start', width }}
      data-caption={caption}
    >
      <span className="gal-cap" style={{ width: 'auto' }}>
        {caption}
      </span>
      <TradingDatePicker value={date} onValueChange={setDate} calendar={worstCalendar} min={min} max={max} />
    </div>
  )
}

export function TradingDatePickerWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况（示例日历：周末、国庆 10-01–10-08、元旦、春节 2027-02-06–02-17 休市，编的）：长假前后、跨年、月末、
        选中的日子休市或在范围外、范围只有一天、范围里没有交易日、最小日期晚于最大日期、窄栏。
      </p>
      <div
        data-testid="trading-date-picker-worst"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 12,
          width: '100%',
        }}
      >
        <WorstPicker caption="国庆前一天（下一个是 10-09）" start="2026-09-30" />
        <WorstPicker caption="春节前一天（下一个是 02-18）" start="2027-02-05" />
        <WorstPicker caption="跨年（下一个是 2027-01-04）" start="2026-12-31" />
        <WorstPicker caption="月末（下一个是 12-01）" start="2026-11-30" />
        <WorstPicker caption="选中的日子休市（国庆中间）" start="2026-10-03" />
        <WorstPicker caption="选中的日子在范围外（晚于 max）" start="2026-12-31" min="2026-11-02" max="2026-11-27" />
        <WorstPicker caption="范围只有一天" start="2026-11-20" min="2026-11-20" max="2026-11-20" />
        <WorstPicker caption="范围里没有交易日（整段国庆）" start={null} min="2026-10-01" max="2026-10-08" />
        <WorstPicker caption="最小日期晚于最大日期" start={null} min="2026-12-01" max="2026-11-01" />
        <WorstPicker caption="窄栏 160px，还没选" start={null} width={160} />
        <WorstPicker caption="窄栏 160px，已选" start="2026-11-20" width={160} />
      </div>
    </>
  )
}

// 资金多线图：示例序列，每 10 分钟一个点（午休不画），用固定的三角函数造起伏，不是行情。
const FLOW_TIMES: readonly string[] = (() => {
  const times: string[] = []
  for (let minute = 9 * 60 + 30; minute <= 11 * 60 + 30; minute += 10) times.push(clock(minute))
  for (let minute = 13 * 60 + 10; minute <= 15 * 60; minute += 10) times.push(clock(minute))
  return times
})()
function clock(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
const flowSeries = (key: string, name: string, scale: number, phase: number, drift: number): FlowSeries => ({
  key,
  name,
  points: FLOW_TIMES.map((time, index) => ({
    time,
    value: Math.round(scale * (Math.sin(index / 4 + phase) * 0.6 + (drift * index) / FLOW_TIMES.length)) * 1e6,
  })),
})
export const FLOW_SERIES: readonly FlowSeries[] = [
  flowSeries('s1', '示例算力', 380, 0.4, 1.4),
  flowSeries('s2', '示例机器人', 300, 1.2, 1.0),
  flowSeries('s3', '示例消费电子', 240, 2.2, 0.2),
  flowSeries('s4', '示例银行', 200, 0.2, -0.4),
  flowSeries('s5', '示例医药', 260, 3.1, -1.0),
  flowSeries('s6', '示例新能源', 320, 4.2, -1.6),
]

export function FlowRaceDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：六个编出来的板块，每 10 分钟一个累计净流入点。横轴 09:30–15:00，午休不占宽度（中间的虚线是
        11:30/13:00）；右端按最新值从大到小排名，标签自动错开；悬停一行，对应的线加粗。
      </p>
      <div className="gal-wide" data-testid="flow-race" style={{ maxWidth: 820 }}>
        <FlowRace series={FLOW_SERIES} />
      </div>
      <p className="gal-note">窄容器（480px）：</p>
      <div className="gal-wide" data-testid="flow-race-narrow" style={{ maxWidth: 480 }}>
        <FlowRace series={FLOW_SERIES} />
      </div>
      <FlowRaceWorst />
    </>
  )
}

// 资金多线图的最坏情况（break-ui）：十个板块（默认只画前 8）、超长板块名、过千亿的流入与流出、浮点累加出的「应该是 0」、
// 全天是 0、停牌一样整条取不到、午后才有数、逐笔 3 秒一个点（4,800 个点）；外加空列表。
const FLOW_TICK_TIMES: readonly string[] = (() => {
  const times: string[] = []
  for (let second = (9 * 60 + 30) * 60; second <= 15 * 60 * 60; second += 3) {
    const minute = Math.floor(second / 60)
    if (minute > 11 * 60 + 30 && minute < 13 * 60) continue
    times.push(`${clock(minute)}:${String(second % 60).padStart(2, '0')}`)
  }
  return times
})()
const FLOW_WORST: readonly FlowSeries[] = [
  {
    key: 'w-big',
    name: WORST_LONG_NAME,
    points: FLOW_TIMES.map((time, index) => ({ time, value: Math.round(1.32e11 * (index / FLOW_TIMES.length)) })),
  },
  {
    key: 'w-out',
    name: WORST_ST_NAME,
    points: FLOW_TIMES.map((time, index) => ({ time, value: Math.round(-9.87e10 * (index / FLOW_TIMES.length)) })),
  },
  {
    key: 'w-float',
    name: '示例浮点误差',
    points: FLOW_TIMES.map((time, index) => ({
      time,
      value: index === FLOW_TIMES.length - 1 ? FLOAT_NEGATIVE_ZERO : 4e9 * Math.sin(index / 3),
    })),
  },
  { key: 'w-zero', name: '示例全天为零', points: FLOW_TIMES.map((time) => ({ time, value: 0 })) },
  { key: 'w-halt', name: '示例停牌', points: FLOW_TIMES.map((time) => ({ time, value: null })) },
  {
    key: 'w-pm',
    name: WORST_SHORT_NAME,
    points: FLOW_TIMES.map((time, index) => ({
      time,
      value: time < '13:00' ? null : 2.1e9 * (index / FLOW_TIMES.length),
    })),
  },
  {
    key: 'w-ticks',
    name: '示例逐笔',
    points: (() => {
      const next = seeded(17)
      let value = 0
      return FLOW_TICK_TIMES.map((time) => ({ time, value: (value += (next() - 0.5) * 6e7) }))
    })(),
  },
  ...['甲', '乙', '丙'].map((tail, offset) =>
    flowSeries(`w-f${offset}`, `示例尾部${tail}`, 30 + offset * 5, offset, -0.2),
  ),
]

export function FlowRaceWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况：十个板块（默认只画前 8）、超长名与 *ST 名截断（悬停看全名）、过千亿的流入与流出、浮点算出的「应该是
        0」写 0 不带号、全天为零、停牌整条取不到排最后、午后才有数、逐笔 4,800 个点；窄到 360px；空列表。
      </p>
      <div data-testid="flow-race-worst" style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 820 }}>
        <FlowRace series={FLOW_WORST} />
        <div style={{ maxWidth: 360 }}>
          <FlowRace series={FLOW_WORST} limit={4} height={160} />
        </div>
        <FlowRace series={[]} height={80} />
      </div>
    </>
  )
}

// 选股卡片：示例蜡烛，用固定的线性同余造，不是行情。
function makeCandles(seed: number, count: number, start: number, trend: number): Candle[] {
  let state = seed
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
  const candles: Candle[] = []
  let price = start
  for (let i = 0; i < count; i++) {
    const open = price
    const close = Math.max(1, open * (1 + (next() - 0.5) * 0.05 + trend))
    const high = Math.max(open, close) * (1 + next() * 0.015)
    const low = Math.min(open, close) * (1 - next() * 0.015)
    candles.push({
      open,
      high,
      low,
      close,
      time: `2026-11-${String(i + 1).padStart(2, '0')}`,
      volume: 100 + (state % 800),
    })
    price = close
  }
  return candles
}
const MINI_K_ITEMS: readonly MiniKItem[] = [
  { code: '600101', name: '示例甲', candles: makeCandles(11, 30, 12, 0.006), hitTime: '2026-11-25' },
  { code: '600102', name: '示例乙', candles: makeCandles(23, 30, 20, -0.004) },
  { code: '000103', name: '示例丙', candles: makeCandles(37, 30, 8, 0.003) },
  { code: '000104', name: '示例丁', candles: makeCandles(41, 30, 31, 0.008) },
  { code: '300105', name: '示例戊', candles: makeCandles(59, 30, 15, -0.008) },
  { code: '300106', name: '示例己', candles: makeCandles(61, 30, 42, 0.001) },
  { code: '688107', name: '示例庚', candles: makeCandles(73, 30, 55, 0.005) },
  { code: '688108', name: '示例辛', candles: [] },
]

export function MiniKCardGridDemo() {
  const [columns, setColumns] = useState<2 | 3 | 4>(4)
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <>
      <p className="gal-note">
        示例数据。<span style={{ color: 'var(--series-5)' }}>MA5</span>、
        <span style={{ color: 'var(--series-6)' }}>MA10</span>、<span style={{ color: 'var(--series-4)' }}>MA20</span>{' '}
        共用价格轴，底部为成交量。示例甲的灰色竖带标出命中日 11 月 25 日。
      </p>
      <Row name="每行">
        {([2, 3, 4] as const).map((n) => (
          <Button
            key={n}
            size="sm"
            variant={columns === n ? 'primary' : 'ghost'}
            aria-pressed={columns === n}
            data-testid={`mini-k-cols-${n}`}
            onClick={() => setColumns(n)}
          >
            {n} 只
          </Button>
        ))}
        <span data-testid="mini-k-picked">选中：{picked ?? '—'}</span>
      </Row>
      <div className="gal-wide" data-testid="mini-k-grid" style={{ maxWidth: 760 }}>
        <MiniKCardGrid
          movingAverages
          volume
          items={MINI_K_ITEMS}
          columns={columns}
          onSelect={(item) => setPicked(`${item.code} ${item.name}`)}
        />
      </div>
      <Row name="独立小图（frame）">
        <span data-testid="mini-k-frame" style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
          <MiniKline
            candles={MINI_K_ITEMS[0]!.candles}
            movingAverages
            volume
            frame={{
              width: 300,
              height: 120,
              hitIndex: MINI_K_ITEMS[0]!.candles.length - 1,
              label: `${MINI_K_ITEMS[0]!.name}最近 ${MINI_K_ITEMS[0]!.candles.length} 根日 K，命中日是最后一根`,
            }}
          />
          <span className="gal-note">300×120．均线与量柱照画，命中按位置标（最后一根），读屏名整句。</span>
        </span>
        <span data-testid="mini-k-frame-empty" style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
          <MiniKline candles={MINI_K_ITEMS[0]!.candles.slice(0, 1)} frame={{ emptyText: '—' }} />
          <span className="gal-note">不足两根画自定义空态。</span>
        </span>
      </Row>
      <p className="gal-note">
        选股结果的表格 / 卡片切换（#435，收掉 #175）：同一张
        DataGrid，表头右端切视图；卡片视图没有表头，排序挪到视图条上（列下拉 + 升降钮），
        改的是同一个排序；选择也是同一份：在表格里选的行，切到卡片还是选中。点卡片 =
        点行，右边出这只票的大图（大图由调用方画）。 最坏情况：*ST 前缀、超长简称、涨跌停、停牌缺值、没有 K 线。
      </p>
      <PickedViewsDemo />
      <MiniKCardGridWorst />
    </>
  )
}

// 选股卡片的最坏情况（break-ui）：*ST 长名、一个字的名字、创业板涨停 +20%、主板 *ST 跌停 −10%、北交所 +30%、
// 浮点算出的「应该是平」、停牌（没有价、没有 K 线）；8 位小数的币价（digits 由调用方给）；空列表；一万只（不画卡，只量）。
const MINI_K_WORST: readonly MiniKItem[] = [
  { code: '600901', name: WORST_ST_NAME, candles: makeCandles(101, 30, 3.2, -0.01), price: 2.07, change: -10 },
  { code: '300902', name: WORST_LONG_NAME, candles: makeCandles(103, 30, 18, 0.012), price: 36.6, change: 20 },
  { code: '920903', name: WORST_SHORT_NAME, candles: makeCandles(107, 30, 9, 0.02), price: 12.35, change: 30 },
  {
    code: '000904',
    name: '示例浮点平盘',
    candles: makeCandles(109, 30, 10, 0),
    price: 10,
    change: FLOAT_NEGATIVE_ZERO,
  },
  { code: '600905', name: '示例停牌', candles: [], price: null, change: null },
]
const MINI_K_COIN: readonly MiniKItem[] = [
  {
    code: 'PEPE-USDT',
    name: 'PEPE-USDT',
    // makeCandles 有 1 元的下限，币价只有十万分之一：按 12.34 造好再整体缩到 1e-6。
    candles: makeCandles(113, 30, 12.345678, 0.004).map((candle) => ({
      ...candle,
      open: candle.open / 1e6,
      high: candle.high / 1e6,
      low: candle.low / 1e6,
      close: candle.close / 1e6,
    })),
    price: 0.0000123456789,
  },
]

export function MiniKCardGridWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况：*ST 长名与长简称截断（悬停看全名）、一个字的名字、涨停 +20% / +30%、*ST 跌停
        −10%、浮点算出的「应该是平」写 0.00% 不着色、停牌没有价也没有 K 线；8 位小数的币价（digits=8）；空列表。
      </p>
      <div data-testid="mini-k-card-grid-worst" style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 760 }}>
        <MiniKCardGrid items={MINI_K_WORST} columns={3} movingAverages volume />
        <div style={{ maxWidth: 260 }}>
          <MiniKCardGrid items={MINI_K_COIN} columns={2} digits={8} />
        </div>
        <MiniKCardGrid items={[]} />
      </div>
    </>
  )
}

/** 一万只的卡片（不进截图）：给浏览器里量渲染时长用；用到时才造。 */
export const miniKTenThousand = (): MiniKItem[] =>
  Array.from({ length: TEN_THOUSAND }, (_, index) => ({
    code: String(600000 + index),
    name: index % 7 === 0 ? WORST_ST_NAME : `示例${index}`,
    candles: makeCandles(index + 1, 30, 10 + (index % 50), ((index % 9) - 4) / 1000),
  }))

type PickRow = MiniKItem & { price: number | null; change: number | null }
const PICK_ROWS: readonly PickRow[] = [
  ...MINI_K_ITEMS.slice(0, 6).map((item, index) => {
    const last = item.candles.at(-1)?.close ?? null
    const prev = item.candles.at(-2)?.close ?? null
    return {
      ...item,
      price: last,
      change: last !== null && prev !== null ? ((last - prev) / prev) * 100 : null,
      name: index === 1 ? '*ST 示例乙' : item.name,
    }
  }),
  {
    code: '600109',
    name: '示例超长简称控股集团股份有限公司',
    candles: makeCandles(89, 30, 9, 0.01),
    price: 10.99,
    change: 10,
  },
  { code: '000110', name: '示例停牌', candles: [], price: null, change: null },
  { code: '300111', name: '示例跌停', candles: makeCandles(97, 30, 30, -0.012), price: 24.0, change: -20 },
]
const PICK_COLUMNS: GridColumn<PickRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'code', type: 'text', value: (row) => row.code },
  {
    id: 'kline',
    type: 'custom',
    text: (row) => row.hitTime ?? '—',
    sort: (row) => row.hitTime,
    cell: (row) => <MiniKline inline movingAverages volume candles={row.candles} hitTime={row.hitTime} />,
  },
  { id: 'price', type: 'price', value: (row) => row.price, format: { precision: 2 } },
  { id: 'change', type: 'change', value: (row) => row.change },
]
const PICK_LAYOUT: GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 160, visible: true },
  { id: 'code', label: '代码', width: 80, visible: true },
  { id: 'kline', label: '日 K / 命中日', width: 112, visible: true },
  { id: 'price', label: '最新', width: 80, visible: true, align: 'end' },
  { id: 'change', label: '涨跌幅', width: 80, visible: true, align: 'end' },
]

function PickedViewsDemo() {
  const [view, setView] = useState<'table' | 'cards'>('cards')
  const [sort, setSort] = useState<SortSpec | null>({ id: 'change', desc: true })
  const [opened, setOpened] = useState<PickRow | null>(null)
  return (
    <div
      className="gal-wide"
      data-testid="mini-k-views"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 12, maxWidth: 1000 }}
    >
      <div style={{ flex: '1 1 464px', minWidth: 0 }}>
        <DataGrid
          columns={PICK_COLUMNS}
          layout={PICK_LAYOUT}
          rows={PICK_ROWS}
          rowId={(row) => row.code}
          label="选股结果"
          sort={sort}
          onSortChange={setSort}
          onOpen={setOpened}
          maxHeight={360}
          view={view}
          onViewChange={setView}
          viewLabels={{
            view: '视图',
            table: '表格',
            cards: '卡片',
            sortBy: '排序',
            unsorted: '不排',
            ascending: '升序',
            descending: '降序',
          }}
          renderCards={(rows, ctx) => (
            <MiniKCardGrid
              movingAverages
              volume
              items={rows}
              columns={3}
              selected={ctx.selected}
              activeCode={opened?.code ?? null}
              onSelect={(item, modifiers) => ctx.pick(item.code, modifiers)}
            />
          )}
        />
      </div>
      <aside style={{ flex: '0 0 220px' }} data-testid="mini-k-views-detail" aria-live="polite">
        {opened ? (
          <MiniKCardGrid movingAverages volume items={[opened]} columns={2} />
        ) : (
          <p className="gal-note">点一张卡或一行，这里出大图。</p>
        )}
      </aside>
    </div>
  )
}

// 异动时间流：示例条目，名称、时刻、数值都是编的。
const MOVES: readonly MoveItem[] = [
  { id: 'm1', time: '09:31:05', name: '示例甲', code: '600101', type: 'rocket', value: 3.2 },
  { id: 'm2', time: '09:33:40', name: '示例乙', code: '000102', type: 'bigBuy', value: 2.35e7, unit: 'amount' },
  { id: 'm3', time: '09:36:12', name: '示例丙', code: '300103', type: 'sealUp', value: 20.01 },
  { id: 'm4', time: '09:41:50', name: '示例丁', code: '600104', type: 'dive', value: -4.6 },
  { id: 'm5', time: '09:45:03', name: '示例戊', code: '000105', type: 'bigSell', value: 1.82e7, unit: 'amount' },
  { id: 'm6', time: '09:52:27', name: '示例己', code: '688106', type: 'rebound', value: 2.4 },
  { id: 'm7', time: '10:03:19', name: '示例庚', code: '600107', type: 'openUp', value: 9.12 },
  { id: 'm8', time: '10:08:44', name: '示例辛', code: '000108', type: 'plunge', value: -3.1 },
  { id: 'm9', time: '10:15:30', name: '示例壬', code: '300109', type: 'rocket', value: 4.8 },
  { id: 'm10', time: '10:21:08', name: '示例癸', code: '600110', type: 'sealDown', value: -10.0 },
]
const PUSHED: readonly Omit<MoveItem, 'id' | 'time'>[] = [
  { name: '示例新甲', code: '600201', type: 'rocket', value: 3.9 },
  { name: '示例新乙', code: '000202', type: 'bigBuy', value: 3.1e7, unit: 'amount' },
  { name: '示例新丙', code: '300203', type: 'dive', value: -5.2 },
]

// 加密例子（#245，照 OKX「市场异动」）：币对、时间与涨跌幅都是编的。
const COIN_MOVES: readonly MoveItem[] = [
  { id: 'k1', time: '10:00:05', name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'rise5m', value: 1.24 },
  { id: 'k2', time: '10:01:12', name: 'ETH-USDT', symbol: 'ETH-USDT-SWAP', type: 'fall5m', value: -2.38 },
  { id: 'k3', time: '10:02:40', name: 'SOL-USDT', symbol: 'SOL-USDT-SWAP', type: 'rise5m', value: 3.05 },
  { id: 'k4', time: '10:04:21', name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'fall5m', value: -1.06 },
  { id: 'k5', time: '10:06:03', name: 'DOGE-USDT', symbol: 'DOGE-USDT-SWAP', type: 'rise5m', value: 4.7 },
  { id: 'k6', time: '10:07:48', name: 'BTC-USDT', symbol: 'BTC-USDT-SWAP', type: 'rise15m', value: 2.11 },
  { id: 'k7', time: '10:09:30', name: 'ETH-USDT', symbol: 'ETH-USDT-SWAP', type: 'rise5m', value: 1.87 },
]
const COIN_TYPES = [{ key: 'rise15m', label: '15 分钟涨幅', tone: 'up' as const }]
const COIN_LABELS: MoveFeedLabels = {
  ...cnLabelsZh.moveFeed,
  region: '市场异动',
  types: { ...cnLabelsZh.moveFeed.types, rise15m: '15 分钟涨幅' },
  onlyCurrent: '当前币对',
}

// 看板「监控通知」的用法（#468，搬自 KATANAview #2849）：合并计次、相对时间、未读点、撑满高度、按宽度分档。
// 「现在」定在 10:11（演示不走钟，截图稳定）；股票、价格、告警都是编的。
const MONITOR_NOW = Date.UTC(2026, 11, 15, 2, 11)
const mon = (id: string, time: string, rest: Omit<MoveItem, 'id' | 'time' | 'at'>): MoveItem => {
  const [h, m, sec] = time.split(':').map(Number) as [number, number, number]
  return { id, time, at: Date.UTC(2026, 11, 15, h - 8, m, sec), ...rest }
}
const MONITOR: readonly MoveItem[] = [
  mon('p1', '09:40:12', { name: '示例甲', code: '605990', type: 'sealUp', value: 10.0, price: 11.0 }),
  mon('p2', '09:55:03', { name: '示例甲', code: '605990', type: 'sealUp', value: 9.98, price: 10.99, unread: true }),
  mon('p3', '10:02:41', { name: '示例甲', code: '605990', type: 'openUp', value: 8.7, price: 10.88, unread: true }),
  mon('p4', '10:10:30', { name: '示例甲', code: '605990', type: 'resealed', value: 9.99, price: 10.99, unread: true }),
  mon('p5', '09:35:20', { name: '示例乙', code: '309790', type: 'rocket', value: 6.5, price: 23.41 }),
  mon('p6', '09:58:00', {
    name: '示例丙',
    type: 'priceAlert',
    detail: '上穿 12.30',
    price: 12.31,
    unread: true,
  }),
  mon('p7', '10:06:15', { name: '示例板块', code: 'BK0475', type: 'sectorSurge', value: 3.42 }),
  mon('p8', '08:58:02', { name: '示例丁', code: '600104', type: 'dive', value: -4.6, price: 7.12 }),
]
const MONITOR_LABELS: MoveFeedLabels = {
  ...cnLabelsZh.moveFeed,
  region: '监控通知',
  extra: (price, item) => (item.type === 'priceAlert' ? `成交 ${price}` : price),
}
const WIDTHS = [
  { id: 'wide', label: '宽 640', width: 640 },
  { id: 'mid', label: '中 380', width: 380 },
  { id: 'narrow', label: '窄 280', width: 280 },
] as const

function MonitorFeedDemo() {
  const [items, setItems] = useState<readonly MoveItem[]>(MONITOR)
  const [width, setWidth] = useState(640)
  const [updown, setUpdown] = useState<'intl' | 'cn'>('cn')
  const [merge, setMerge] = useState(true)
  const [relative, setRelative] = useState(true)
  const [picked, setPicked] = useState<string | null>(null)
  // 再来一次「示例乙 火箭发射」：合并时那一行 ×N 加一、移到顶上并闪一下。
  const repeat = () =>
    setItems((current) => [
      ...current,
      { ...MONITOR[4]!, id: `p5-${current.length}`, time: '10:11:00', at: MONITOR_NOW, unread: true, value: 7.1 },
    ])
  return (
    <>
      <Row>
        {WIDTHS.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={width === option.width ? 'primary' : 'default'}
            aria-pressed={width === option.width}
            data-testid={`monitor-width-${option.id}`}
            onClick={() => setWidth(option.width)}
          >
            {option.label}
          </Button>
        ))}
        <Button
          size="sm"
          aria-pressed={updown === 'cn'}
          data-testid="monitor-updown"
          onClick={() => setUpdown((now) => (now === 'cn' ? 'intl' : 'cn'))}
        >
          {updown === 'cn' ? '红涨绿跌' : '绿涨红跌'}
        </Button>
        <Button size="sm" aria-pressed={merge} data-testid="monitor-merge" onClick={() => setMerge((on) => !on)}>
          合并计次{merge ? '：开' : '：关'}
        </Button>
        <Button
          size="sm"
          aria-pressed={relative}
          data-testid="monitor-relative"
          onClick={() => setRelative((on) => !on)}
        >
          {relative ? '相对时间' : '钟点'}
        </Button>
        <Button size="sm" data-testid="monitor-repeat" onClick={repeat}>
          示例乙再来一次
        </Button>
        <span data-testid="monitor-picked">联动：{picked ?? '—'}</span>
      </Row>
      <div
        data-testid="move-feed-monitor"
        data-updown={updown}
        style={{ width, height: 300, resize: 'horizontal', overflow: 'hidden', maxWidth: '100%' }}
      >
        <MoveFeed
          items={items}
          display={{ merge: merge, timeFormat: relative ? 'relative' : 'clock', now: MONITOR_NOW }}
          height="fill"
          labels={MONITOR_LABELS}
          selectedId={items.find((item) => item.name === picked)?.id ?? null}
          onSelect={(item, row) => {
            setPicked(item.name)
            // 点行标已读：合并行里的几条一起标（row.ids）。件只负责画，已读状态在调用方。
            setItems((current) =>
              current.map((entry) => (row.ids.includes(entry.id) ? { ...entry, unread: false } : entry)),
            )
          }}
        />
      </div>
    </>
  )
}

export function MoveFeedDemo() {
  const [symbol, setSymbol] = useState('BTC-USDT-SWAP')
  const [items, setItems] = useState<readonly MoveItem[]>(MOVES)
  const [picked, setPicked] = useState<string | null>(null)
  const push = () =>
    setItems((current) => {
      const base = PUSHED[current.length % PUSHED.length]!
      const minute = 10 * 60 + 22 + (current.length - MOVES.length)
      return [...current, { ...base, id: `n${current.length}`, time: `${clock(minute)}:15` }]
    })
  return (
    <>
      <p className="gal-note">
        示例数据：条目都是编的。一行一条（时间 · 名称 · 类型胶囊 · 数值），新的从顶上进；类型按涨 / 跌 / 量 / 板着色，
        可多选筛；点行联动。
      </p>
      <Row>
        <Button size="sm" data-testid="move-push" onClick={push}>
          推一条示例异动
        </Button>
        <span data-testid="move-picked">联动：{picked ?? '—'}</span>
      </Row>
      <div className="gal-wide" data-testid="move-feed" style={{ maxWidth: 560 }}>
        <MoveFeed
          items={items}
          selectedId={items.find((item) => `${item.code} ${item.name}` === picked)?.id ?? null}
          onSelect={(item) => setPicked(`${item.code} ${item.name}`)}
        />
      </div>
      <p className="gal-note">
        加密市场（照 OKX「市场异动」）：条目的 symbol 写币对，传 currentSymbol 就多一个「只看当前品种」勾选； 类型文字走
        labels.types（5 分钟涨幅 / 跌幅随包，15 分钟涨幅用 types 自定）。下面切换「当前品种」，勾选的筛选对象跟着换。
      </p>
      <Row>
        {['BTC-USDT-SWAP', 'ETH-USDT-SWAP'].map((id) => (
          <Button
            key={id}
            size="sm"
            variant={symbol === id ? 'primary' : 'default'}
            aria-pressed={symbol === id}
            onClick={() => setSymbol(id)}
          >
            {id}
          </Button>
        ))}
      </Row>
      <div className="gal-wide" data-testid="move-feed-crypto" style={{ maxWidth: 560 }}>
        <MoveFeed items={COIN_MOVES} types={COIN_TYPES} currentSymbol={symbol} labels={COIN_LABELS} />
      </div>
      <p className="gal-note">
        看板「监控通知」（#468，搬自 KATANAview #2849）：merge 把同一只票同一类事件合成一行写 ×N（悬停看起止与次数），
        display.timeFormat=&quot;relative&quot; 写「刚刚 / N
        分钟前」（悬停看钟点），未读行有点、名称加粗（点行标已读由调用方做），height=&quot;fill&quot; 撑满定高的格子。
        切宽度看三档：不到 420px 收起价格，不到 300px 折成两行、收起代码、筛选折行；框右下角也能拖。「现在」定在 10:11。
      </p>
      <MonitorFeedDemo />
      <p className="gal-note">
        最坏情况（break-ui）：超长简称、*ST / N / C 前缀、同一只票同一类 999 次、零与缺值、±10% / ±20% / ±30%、8
        位小数的币价、 英文长类型名（右边 280px 那份用英文文案）、空列表、一万条（只画 limit 行）。数据都是编的。
      </p>
      <div style={{ overflowX: 'auto' }}>
        <MoveFeedWorstCase />
      </div>
    </>
  )
}
