// SPDX-License-Identifier: MIT
import { EmphasisProvider } from '../../src/layout/emphasis.tsx'
import { useState } from 'react'
import { DataGrid, type GridColumn, type GridColumnLayout } from '../../src/blocks/index.ts'
import {
  AuctionBarCell,
  RangeScrubber,
  ThresholdGap,
  auctionRatio,
  formatCnAmount,
  scrubClock,
  scrubIndex,
  type ScrubPoint,
} from '../../src/cn/index.ts'

import { FLOAT_NEGATIVE_ZERO, TEN_THOUSAND, WORST_LONG_NAME, WORST_ST_NAME, seeded } from './cn-worst-data.ts'

// 开盘啦对照第三批（KatanaUI #11）的文档页演示。所有数据都是示例（页上写明）：板块、股票、金额、偏离值、阈值都是编的，不是行情也不是哪个板块的规则。

// 示例的伪随机数：固定的线性同余，每次打开都一样。
function lcg(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

// 区间时间轴：每 5 分钟一根示例成交额柱，画到 10:42（「现在」）。
const NOW = '10:42'
const BAR_POINTS: readonly ScrubPoint[] = (() => {
  const next = lcg(7)
  const points: ScrubPoint[] = []
  for (let index = 0; index < 72; index += 5) {
    // 开盘头半小时量大，之后回落（示例形状）。
    const base = index < 30 ? 6e8 - index * 1.2e7 : 2.6e8
    points.push({ time: scrubClock(index), value: Math.round(base * (0.7 + next() * 0.6)) })
  }
  return points
})()

// 五个示例板块：每分钟一个示例指数与累计净流入。
type Board = { key: string; name: string; index: number[]; flow: number[] }
const BOARD_SEEDS: readonly (readonly [string, string, number, number, number])[] = [
  ['b1', '示例算力', 11, 0.004, 2.2e6],
  ['b2', '示例机器人', 23, 0.002, 1.1e6],
  ['b3', '示例银行', 37, -0.001, -6e5],
  ['b4', '示例医药', 41, 0.0005, 3e5],
  ['b5', '示例消费电子', 53, -0.002, -1.4e6],
]
const BOARDS: readonly Board[] = BOARD_SEEDS.map(([key, name, seed, drift, pull]) => {
  const next = lcg(seed)
  const index = [1000]
  const flow = [0]
  for (let minute = 1; minute <= 240; minute++) {
    index.push(index[minute - 1]! * (1 + drift / 10 + (next() - 0.5) * 0.004))
    flow.push(flow[minute - 1]! + pull + (next() - 0.5) * 4e6)
  }
  return { key, name, index, flow }
})

type Metric = 'change' | 'net' | 'strength'

function rankBoards(range: readonly [string, string], metric: Metric) {
  const from = scrubIndex(range[0]) ?? 0
  const to = scrubIndex(range[1]) ?? from
  const rows = BOARDS.map((board) => ({
    key: board.key,
    name: board.name,
    change: (board.index[to]! / board.index[from]! - 1) * 100,
    net: board.flow[to]! - board.flow[from]!,
  }))
  // 「强度」开盘啦没披露口径；演示用涨幅名次与净额名次之和（越小越强），只是示例口径。
  const order = (key: 'change' | 'net') => [...rows].sort((a, b) => b[key] - a[key]).map((row) => row.key)
  const byChange = order('change')
  const byNet = order('net')
  const strength = (key: string) => byChange.indexOf(key) + byNet.indexOf(key)
  return [...rows].sort((a, b) => (metric === 'strength' ? strength(a.key) - strength(b.key) : b[metric] - a[metric]))
}

export function RangeScrubberDemo() {
  const [range, setRange] = useState<[string, string]>(['09:30', NOW])
  const [metric, setMetric] = useState<Metric>('change')
  const ranked = rankBoards(range, metric)
  return (
    <>
      <p className="gal-note">
        示例数据：「现在」是 {NOW}，背景柱是编出来的每 5
        分钟成交额，下面五个板块的指数与净额也是编的。拖把手改起止，按住选区中间整段平移， 「近 N
        分」从现在往回数；下面的排序由演示页按选中的时段与口径现算（「强度」用涨幅名次加净额名次，只是示例口径）。
      </p>
      <div className="gal-wide" data-testid="range-scrubber" style={{ maxWidth: 820 }}>
        <RangeScrubber
          now={NOW}
          value={range}
          onValueChange={setRange}
          bars={BAR_POINTS}
          presets={[5, 15, 30, 60]}
          metrics={['change', 'net', 'strength']}
          metric={metric}
          onMetricChange={(next) => setMetric(next as Metric)}
        />
        <ol className="gal-rs-rank" data-testid="range-scrubber-rank" style={{ margin: '8px 0 0', paddingLeft: 20 }}>
          {ranked.map((row) => (
            <li key={row.key} data-key={row.key} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {row.name} · 涨幅 {row.change >= 0 ? '+' : ''}
              {row.change.toFixed(2)}% · 净额 {formatCnAmount(row.net, { signed: true })}
            </li>
          ))}
        </ol>
      </div>
      <p className="gal-note">窄容器（480px），没给快捷钮与口径，全天：</p>
      <div className="gal-wide" data-testid="range-scrubber-narrow" style={{ maxWidth: 480 }}>
        <RangeScrubber defaultValue={['10:00', '14:00']} />
        <EmphasisProvider value="compact">
          <RangeScrubber defaultValue={['10:00', '14:00']} />
        </EmphasisProvider>
      </div>
      <RangeScrubberWorst />
    </>
  )
}

// 区间时间轴的最坏情况（break-ui）：背景柱给了但是空的、「现在」早于开盘（09:20 还在竞价）、成交额 0 与上万亿混在一起、只有一根柱、
// 停牌整段缺（10:30–13:30 没有点，另有一段值取不到）、整天都取不到；都放在 240px 左右的窄栏里，带快捷钮与口径切换。
const WORST_SCRUB_PRESETS = [5, 15, 30, 60]
const WORST_SCRUB_METRICS = ['change', 'net', 'strength']
const WORST_SCRUB_HALTED: readonly ScrubPoint[] = (() => {
  const points: ScrubPoint[] = []
  for (let index = 0; index <= 240; index += 5) {
    const clock = scrubClock(index, 'low')
    // 10:30–13:30 停牌：这段没有点（行情源不推）；14:00–14:20 推了点，但值取不到。
    if (index > 60 && index < 150) continue
    points.push({
      time: clock,
      value: index >= 150 + 30 && index <= 150 + 50 ? null : 2e8 + ((index * 7919) % 13) * 1e7,
    })
  }
  return points
})()
const WORST_SCRUB_EXTREME: readonly ScrubPoint[] = [
  { time: '09:30', value: 1.26e12 },
  { time: '09:31', value: 0 },
  { time: '09:32', value: 3.4e4 },
  { time: '09:33', value: 0 },
  { time: '10:00', value: 8.8e11 },
  { time: '10:01', value: 0 },
]

function WorstScrubber({ caption, ...props }: { caption: string } & Parameters<typeof RangeScrubber>[0]) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {caption}
      </span>
      <RangeScrubber presets={WORST_SCRUB_PRESETS} metrics={WORST_SCRUB_METRICS} {...props} />
      <EmphasisProvider value="compact">
        <RangeScrubber {...props} />
      </EmphasisProvider>
    </div>
  )
}

export function RangeScrubberWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况（240px 窄栏，带快捷钮与口径）：背景柱给了但是空的、「现在」早于开盘、成交额 0
        与上万亿混在一起、只有一根柱、 停牌整段缺、整天取不到。
      </p>
      <div
        data-testid="range-scrubber-worst"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 240px)', gap: 12, width: '100%' }}
      >
        <WorstScrubber caption="空柱（给了 bars=[]）" now="10:42" bars={[]} />
        <WorstScrubber caption="现在 09:20（竞价，还没开盘）" now="09:20" bars={[]} />
        <WorstScrubber caption="成交额 0 与上万亿" now="10:05" bars={WORST_SCRUB_EXTREME} />
        <WorstScrubber caption="只有一根柱（10:15）" now="10:42" bars={[{ time: '10:15', value: 4.2e8 }]} />
        <WorstScrubber
          caption="停牌 10:30–13:30，14:00 起一段取不到"
          bars={WORST_SCRUB_HALTED}
          defaultValue={['10:00', '14:30']}
        />
        <WorstScrubber
          caption="整天取不到"
          bars={Array.from({ length: 48 }, (_, i) => ({ time: scrubClock(i * 5, 'low'), value: null }))}
        />
      </div>
    </>
  )
}

// 竞价量比条：示例竞价额（元），一列共用一把满刻度。
type AuctionRow = { id: string; name: string; amount: number | null; previous: number | null; limitBid?: number }
const AUCTION_ROWS: readonly AuctionRow[] = [
  { id: 'a1', name: '示例科技', amount: 3.12e8, previous: 9.6e7, limitBid: 1.85e8 },
  { id: 'a2', name: '示例电子', amount: 1.46e8, previous: 1.02e8 },
  { id: 'a3', name: '示例股份', amount: 6.8e7, previous: 1.2e8 },
  { id: 'a4', name: '示例新材', amount: 2.2e8, previous: null, limitBid: 9e7 },
]
const AUCTION_MAX = Math.max(...AUCTION_ROWS.flatMap((row) => [row.amount ?? 0, row.previous ?? 0, row.limitBid ?? 0]))
const AUCTION_COLUMNS: readonly GridColumn<AuctionRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'amount', type: 'cnAmount', value: (row) => row.amount },
  {
    id: 'ratio',
    type: 'custom',
    text: (row) => auctionRatio(row.amount, row.previous)?.toFixed(2) ?? '—',
    sort: (row) => auctionRatio(row.amount, row.previous) ?? undefined,
    cell: (row) => (
      <AuctionBarCell amount={row.amount} previous={row.previous} limitBid={row.limitBid} max={AUCTION_MAX} />
    ),
  },
]
const AUCTION_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 110, visible: true },
  { id: 'amount', label: '竞价额', width: 90, visible: true },
  { id: 'ratio', label: '竞价量比', width: 200, visible: true },
]

export function AuctionBarCellDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：竞价额、昨日同期与涨停委买都是编的。放在 DataGrid 的 custom
        列里，一列共用一把满刻度（四行里最大的金额）， 实心段过了竖刻度就是比昨日同期多；按量比排序用 auctionRatio。
      </p>
      <div className="gal-wide" data-testid="auction-bar-grid" style={{ maxWidth: 460 }}>
        <DataGrid
          columns={AUCTION_COLUMNS}
          layout={AUCTION_LAYOUT}
          rows={AUCTION_ROWS}
          rowId={(row) => row.id}
          label="示例竞价量比"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
        />
      </div>
      <p className="gal-note">单独一格：09:22 还在虚拟匹配，写「未出结果」：</p>
      <div className="gal-wide" data-testid="auction-bar-pending" style={{ maxWidth: 220 }}>
        <AuctionBarCell amount={1.1e8} previous={8e7} time="09:22" />
      </div>
      <AuctionBarCellWorst />
    </>
  )
}

// 竞价量比条的最坏情况（break-ui）：昨日几乎没成交（量比上千）、量比 0.9996（写出来是 1.00，就该按 ≥ 1 加亮）、
// 今日为 0、昨日为 0、停牌两边都取不到、涨停委买比满刻度还大、负数（坏数据）；外加一万行的表（DataGrid 虚拟滚动）。
const AUCTION_WORST: readonly AuctionRow[] = [
  { id: 'w1', name: WORST_ST_NAME, amount: 3.12e8, previous: 1.2e5, limitBid: 9.9e9 },
  { id: 'w2', name: '示例量比临界', amount: 9.996e7, previous: 1e8 },
  { id: 'w3', name: WORST_LONG_NAME, amount: 0, previous: 6e7 },
  { id: 'w4', name: '示例昨日为零', amount: 4.2e7, previous: 0 },
  { id: 'w5', name: '示例停牌', amount: null, previous: null },
  { id: 'w6', name: '示例坏数据', amount: -3e6, previous: 2e7, limitBid: -1 },
]
const AUCTION_WORST_MAX = 3.12e8
const auctionWorstColumns = (max: number): readonly GridColumn<AuctionRow>[] => [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'amount', type: 'cnAmount', value: (row) => row.amount },
  {
    id: 'ratio',
    type: 'custom',
    text: (row) => auctionRatio(row.amount, row.previous)?.toFixed(2) ?? '—',
    sort: (row) => auctionRatio(row.amount, row.previous) ?? undefined,
    cell: (row) => <AuctionBarCell amount={row.amount} previous={row.previous} limitBid={row.limitBid} max={max} />,
  },
]
const AUCTION_TEN_THOUSAND: readonly AuctionRow[] = (() => {
  const next = seeded(29)
  return Array.from({ length: TEN_THOUSAND }, (_, index) => ({
    id: `t${index}`,
    name: index % 11 === 0 ? WORST_ST_NAME : `示例${index}`,
    amount: Math.round(next() * 3e8),
    previous: index % 13 === 0 ? null : Math.round(next() * 2e8),
  }))
})()

export function AuctionBarCellWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况：昨日几乎没成交（量比上千，格子不撑破）、量比 0.9996 写 1.00 并加亮、今日为 0、昨日为 0
        写「—」、停牌两边都取不到、 涨停委买大过满刻度（封顶）、负数不画；下面是一万行的表，滚动不卡。
      </p>
      <div data-testid="auction-bar-cell-worst" style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 460 }}>
        <DataGrid
          columns={auctionWorstColumns(AUCTION_WORST_MAX)}
          layout={AUCTION_LAYOUT}
          rows={AUCTION_WORST}
          rowId={(row) => row.id}
          label="示例竞价量比 · 最坏情况"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
        />
        <DataGrid
          columns={auctionWorstColumns(3e8)}
          layout={AUCTION_LAYOUT}
          rows={AUCTION_TEN_THOUSAND}
          rowId={(row) => row.id}
          label="示例竞价量比 · 一万行"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
          fit
          maxHeight={160}
        />
      </div>
    </>
  )
}

export function ThresholdGapDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：阈值 20%、预警线 16% 与各票的偏离值都是编的，不是哪个板块的规则（规则由调用方传）。四档各一行。
      </p>
      <div className="gal-wide" data-testid="threshold-gap" style={{ maxWidth: 420, display: 'grid', gap: 14 }}>
        <ThresholdGap label="示例科技" value={12.35} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例电子" value={19.96} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例股份" value={-21.2} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例新材" value={24.6} threshold={20} ended period="3 日累计偏离" note="监管期至 示例日" />
      </div>
      <ThresholdGapWorst />
    </>
  )
}

// 阈值差读数的最坏情况（break-ui）：*ST 长名配长口径、差 0.004 个百分点（写两位是 0.00，不能写「差 0.00%」）、
// 正好在阈值上（写「已达阈值」）、浮点算出的「应该是 0」（不能写 -0.00%）、偏离取不到（停牌）、偏离远超阈值（新股）、阈值写错成 0。
export function ThresholdGapWorst() {
  return (
    <>
      <p className="gal-note">
        最坏情况：*ST 长名配长口径、差不到 0.01 个百分点写「差 &lt;0.01%」、正好在阈值上写「已达阈值」、浮点算出的 0
        不带负号、偏离取不到（停牌）、偏离 156%（条封顶）、阈值写错成 0（空轨，底行「暂无数据」）。
      </p>
      <div data-testid="threshold-gap-worst" style={{ maxWidth: 320, display: 'grid', gap: 14 }}>
        <ThresholdGap
          label={WORST_ST_NAME}
          value={-11.87}
          threshold={12}
          warnAt={10}
          period="连续 3 个交易日收盘价跌幅偏离值累计"
          note="示例：风险警示股的阈值由调用方给"
        />
        <ThresholdGap label={WORST_LONG_NAME} value={19.996} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例正好" value={20} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例浮点" value={FLOAT_NEGATIVE_ZERO} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例停牌" value={null} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="N 示例新股" value={156.78} threshold={20} warnAt={16} period="3 日累计偏离" />
        <ThresholdGap label="示例阈值缺" value={8.2} threshold={0} period="3 日累计偏离" />
      </div>
    </>
  )
}
