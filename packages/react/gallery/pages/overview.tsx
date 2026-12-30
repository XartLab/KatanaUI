// SPDX-License-Identifier: MIT
import { useState } from 'react'
import {
  KeyStats,
  PeerCards,
  PerformanceStrip,
  PnlText,
  Watchlist,
  type PeerItem,
  type WatchlistRow,
} from '../../src/quotes/index.ts'
import { formatPrice } from '../../src/quant/index.ts'
import { CompareBar, RangeBar } from '../../src/index'
import { LiveToggle } from '../LiveToggle'
import { chance, useLiveTicker, type Rng } from '../live-sim'
import { LiveKeyStatsDemo } from './live-readouts'
import { Row } from './parts'

// #53：对齐 TradingView 品种页（主会话 2026-11-15 实测）的一组件的演示。品种、公司与数字全是虚构的演示数据，不是行情，也不放真实公司标志（徽标是字母圆）。

const SAMPLE = '演示数据，不是行情'

const PERF = [
  { id: '1d', label: '1 day', change: 0.62 },
  { id: '5d', label: '5 days', change: -1.4 },
  { id: '1m', label: '1 month', change: 3.18 },
  { id: '3m', label: '3 months', change: 11.4 },
  { id: '6m', label: '6 months', change: -4.07 },
  { id: 'ytd', label: 'Year to date', change: 19.83 },
  { id: '1y', label: '1 year', change: 27.5 },
  { id: '5y', label: '5 years', change: 312.9 },
  { id: '10y', label: '10 years', change: 1840.2 },
  { id: 'all', label: 'All time', change: 142600 },
]

export function PerformanceStripDemo() {
  const [picked, setPicked] = useState('1y')
  return (
    <>
      <Row name="十个周期">
        <div className="gal-wide" data-gallery-perf style={{ maxWidth: 760 }}>
          <PerformanceStrip items={PERF} label="Performance" value={picked} onValueChange={setPicked} />
          <output data-gallery-picked>区间：{picked}</output>
        </div>
      </Row>
      <p className="gal-note">{SAMPLE}。点一格选中（灰底）并回调；涨跌幅过千写成 K%、M%。</p>
    </>
  )
}

const PEERS: readonly PeerItem[] = [
  ['AAA', 'Alpha Devices Incorporated', 212.4, 0.84],
  ['BRV', 'Bravo Semiconductor Holdings', 1044.1, -2.31],
  ['CHL', 'Charlie Software', 418.77, 1.12],
  ['DLT', 'Delta Cloud Systems Ltd', 96.05, -0.2],
  ['ECH', 'Echo Networks', 57.9, 4.5],
  ['FXT', 'Foxtrot Instruments', 301.12, 0],
  ['GLF', 'Golf Platforms', 128.66, -1.05],
].map(([symbol, name, last, changePct]) => ({
  id: String(symbol),
  symbol: String(symbol),
  name: String(name),
  last: Number(last),
  unit: 'USD',
  changePct: Number(changePct),
}))
const usd = (value: number) => formatPrice(value, { precision: 2 })

export function PeerCardsDemo() {
  const [log, setLog] = useState('')
  return (
    <>
      <Row name="同业卡">
        <div className="gal-wide" data-gallery-peers style={{ maxWidth: 560 }}>
          <PeerCards
            items={PEERS}
            formatPrice={usd}
            labels={{
              list: 'Peers',
              prev: 'Previous',
              next: 'Next',
              compare: 'Select to compare',
              add: (item) => `Add ${item.symbol} to compare`,
            }}
            onSelect={(item) => setLog(`open ${item.symbol}`)}
            onAdd={(item) => setLog(`add ${item.symbol}`)}
            onCompare={() => setLog('compare')}
          />
        </div>
        <output data-gallery-picked>{log}</output>
      </Row>
      <p className="gal-note">{SAMPLE}。徽标是字母圆；名称过长截断；箭头翻页，到头变灰。</p>
    </>
  )
}

export function KeyStatsDemo() {
  const [log, setLog] = useState('')
  const [ddOn, setDdOn] = useState(false)
  return (
    <>
      <Row name="三列">
        <div className="gal-wide" data-gallery-keystats style={{ maxWidth: 560 }}>
          <KeyStats
            title="Key stats"
            onTitle={() => setLog('title')}
            onSelect={(item) => setLog(item.id ?? '')}
            items={[
              { id: 'cap', label: 'Market cap', value: '3.41T', unit: 'USD', badge: 'Mega cap' },
              { id: 'pe', label: 'Price to earnings (P/E TTM)', value: '31.20' },
              { id: 'eps', label: 'Basic EPS (TTM)', value: '6.57', unit: 'USD' },
              { id: 'rev', label: 'Revenue (FY)', value: '391.04B', unit: 'USD' },
              { id: 'div', label: 'Dividend yield (indicated)', value: '0.44', unit: '%' },
              { id: 'beta', label: 'Beta (1Y)', value: '—' },
            ]}
          />
        </div>
        <output data-gallery-picked>{log}</output>
      </Row>
      <Row name="一行紧凑（标题只给读屏）">
        <div className="gal-wide" data-gallery-keystats-inline style={{ maxWidth: 760 }}>
          <KeyStats
            title="策略关键指标"
            layout="inline"
            items={[
              {
                id: 'net',
                label: '净利润',
                value: '12.30万',
                sub: <PnlText value={12.3}>+12.30%</PnlText>,
              },
              { id: 'win', label: '胜率', value: '55.6%', sub: '28 胜 / 22 负' },
              { id: 'pf', label: '盈亏比', value: '1.86' },
              {
                id: 'dd',
                label: '最大回撤',
                value: '-8.20%',
                sub: <PnlText value={-8.2}>-4.10万</PnlText>,
                pressed: ddOn,
                onPress: () => setDdOn((v) => !v),
              },
              { id: 'sharpe', label: '夏普', value: '—', pressed: false, disabled: true },
            ]}
          />
        </div>
      </Row>
      <p className="gal-note">
        一行紧凑排法：标签在数值左、副行（可放上色节点）在数值后；标题只给读屏；「最大回撤」是可切换项（按下
        aria-pressed），「夏普」禁用。同一排法在窄容器里折行。
      </p>
      <p className="gal-note">{SAMPLE}。徽标是中性灰胶囊；没有值写「—」。</p>
      <LiveKeyStatsDemo />
    </>
  )
}

export function RangeBarTvDemo() {
  const [last, setLast] = useState(212.4)
  return (
    <>
      <Row name="三角标（TradingView 右栏）">
        <div className="gal-wide" data-gallery-range="tv" style={{ maxWidth: 320 }}>
          <RangeBar
            title="Day's range"
            marker="triangle"
            low={209.1}
            high={214.8}
            value={last}
            label="Day's range"
            format={(v) => v.toFixed(2)}
          />
          <br />
          <RangeBar
            title="52wk range"
            marker="triangle"
            low={164.08}
            high={260.1}
            value={last}
            label="52wk range"
            format={(v) => v.toFixed(2)}
          />
        </div>
        <div className="gal-actions">
          <button type="button" data-gallery-range-set="low" onClick={() => setLast(209.1)}>
            最低
          </button>
          <button type="button" data-gallery-range-set="high" onClick={() => setLast(214.8)}>
            最高
          </button>
        </div>
      </Row>
      <Row name="成交量比较条">
        <div className="gal-wide" data-gallery-compare style={{ maxWidth: 320 }}>
          <CompareBar
            a={{ label: 'Volume', value: 59.2e6, text: '59.2M' }}
            b={{ label: 'Avg. volume (30D)', value: 74.6e6, text: '74.6M' }}
            label="Volume versus 30-day average"
          />
        </div>
      </Row>
      <p className="gal-note">{SAMPLE}。三角标指现价所在位置；比较条两条同比例尺，只用中性灰。</p>
    </>
  )
}

const WATCH: readonly WatchlistRow[] = [
  { id: 'a', symbol: 'AAA', name: 'Alpha Devices', last: 212.4, change: 1.77, changePct: 0.84, flagged: true },
  { id: 'b', symbol: 'BRV', name: 'Bravo Semi', last: 1044.1, change: -24.7, changePct: -2.31 },
  { id: 'c', symbol: 'CHL', name: 'Charlie Software', last: 418.77, change: 4.64, changePct: 1.12 },
  { id: 'd', symbol: 'DLT', name: 'Delta Cloud', last: 96.05, change: -0.19, changePct: -0.2 },
  { id: 'e', symbol: 'ECH', name: 'Echo Networks', last: 57.9, change: 2.5, changePct: 4.5 },
]

// 实时：每个节拍各行价格随机走一步（涨跌额、涨跌幅跟着算），偶尔来一只新的；点列头排序后，价格变了行会换位。
type WatchMove = { walk: number[]; add: WatchlistRow | null }
const WATCH_MAX = 8
const watchStep = (_: WatchMove, rng: Rng, tick: number): WatchMove => ({
  walk: Array.from({ length: WATCH_MAX }, () => (rng() * 2 - 1) * 0.012),
  add: chance(rng, 0.2)
    ? {
        id: `n${tick}`,
        symbol: `NEW${tick}`,
        name: 'New Listing',
        last: 30 + Math.round(rng() * 200),
        change: 0.4,
        changePct: 1.2,
      }
    : null,
})
const cents = (n: number) => Math.round(n * 100) / 100
function applyWatchMove(rows: readonly WatchlistRow[], move: WatchMove): WatchlistRow[] {
  const next = rows.map((row, i) => {
    const close = cents(row.last - row.change)
    const last = cents(row.last * (1 + move.walk[i % move.walk.length]!))
    const change = cents(last - close)
    return { ...row, last, change, changePct: cents((change / close) * 100) }
  })
  return move.add && next.length < WATCH_MAX ? [...next, move.add] : next
}

export function WatchlistDemo() {
  const [rows, setRows] = useState(WATCH)
  const { state: move, tick } = useLiveTicker<WatchMove>({ walk: [], add: null }, watchStep, { intervalMs: 1800 })
  // 节拍走了一步就把这一步的随机量落到 rows 上（渲染时由 props 推导的状态，不走 effect）；手动改价的按钮仍然直接改 rows。
  const [applied, setApplied] = useState(0)
  if (tick !== applied) {
    setApplied(tick)
    setRows((prev) => applyWatchMove(prev, move))
  }
  return (
    <>
      <Row name="自选列表">
        <div className="gal-wide" data-gallery-watch style={{ maxWidth: 440 }}>
          <Watchlist
            rows={rows}
            labels={{
              columns: { symbol: 'Symbol', last: 'Last', chg: 'Chg', chgPct: 'Chg%' },
              list: 'Watchlist',
              empty: 'No symbols',
              flag: (row) => `Flag ${row.symbol}`,
            }}
            onFlag={(row, flagged) => setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, flagged } : r)))}
          />
        </div>
        <div className="gal-actions">
          <button
            type="button"
            data-gallery-tick
            onClick={() => setRows((prev) => prev.map((r, i) => (i === 0 ? { ...r, last: 212.46, change: 1.83 } : r)))}
          >
            AAA 涨到 212.46
          </button>
          <button
            type="button"
            data-gallery-tick-down
            onClick={() => setRows((prev) => prev.map((r, i) => (i === 1 ? { ...r, last: 1043.9, change: -24.9 } : r)))}
          >
            BRV 跌到 1043.90
          </button>
          <LiveToggle labels={{ group: '数据刷新', live: '实时', paused: '暂停' }} />
        </div>
      </Row>
      <p className="gal-note">
        {SAMPLE}。点列头：升序、降序、回原顺序；价格变动时只有变了的尾数闪涨跌色，约 1
        秒落回。开着实时再点列头排序，价格一变行就平滑换位，偶尔来一只新的蓝线高亮。
      </p>
    </>
  )
}
