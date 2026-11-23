// SPDX-License-Identifier: MIT
// #147 多品种走势卡（SymbolOverview）的演示。下面所有数据都是在这个展示页里用带种子的随机游走构造的演示数据，不是行情；页上也写明了。
import { useState } from 'react'
import { SymbolOverview, type SymbolOverviewItem, type SymbolOverviewRange } from '../../src/index'
import { makeRng } from '../live-sim'
import { Row } from './parts'

const SAMPLE = '演示数据，不是行情'

const RANGES: readonly SymbolOverviewRange[] = [
  { id: '1d', label: '1D' },
  { id: '1m', label: '1M' },
  { id: '3m', label: '3M' },
  { id: '1y', label: '1Y' },
  { id: '5y', label: '5Y' },
  { id: 'all', label: '全部' },
]

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
// 固定的「现在」（2026-11-20 收盘，UTC），截图与文档稳定；不读系统时钟。
const CLOSE = Date.UTC(2026, 10, 20, 21, 0)

/** 每个区间的格数与步长（毫秒）：1D 是 5 分钟一格的一个交易日，其余按日、周、月。 */
const SPAN: Record<string, { count: number; step: number; drift: number; vol: number }> = {
  '1d': { count: 79, step: 5 * MINUTE, drift: 0.0002, vol: 0.0025 },
  '1m': { count: 22, step: DAY, drift: 0.001, vol: 0.012 },
  '3m': { count: 64, step: DAY, drift: 0.0008, vol: 0.012 },
  '1y': { count: 52, step: 7 * DAY, drift: 0.003, vol: 0.03 },
  '5y': { count: 60, step: 30 * DAY, drift: 0.008, vol: 0.06 },
  all: { count: 120, step: 30 * DAY, drift: 0.01, vol: 0.07 },
}

const SYMBOLS = [
  { id: 'aaa', symbol: 'AAA', name: '示例甲', last: 182.4, seed: 11, bias: 1 },
  { id: 'bbb', symbol: 'BBB', name: '示例乙', last: 415.2, seed: 23, bias: -0.6 },
  { id: 'ccc', symbol: 'CCC', name: '示例丙', last: 96.35, seed: 37, bias: 0.4 },
  { id: 'ddd', symbol: 'DDD', name: '示例丁', last: 23.46, seed: 41, bias: -1.4 },
] as const

/** 一个区间的时间戳：最后一格是收盘那一刻。 */
const timesOf = (range: string): number[] => {
  const { count, step } = SPAN[range]!
  return Array.from({ length: count }, (_, index) => CLOSE - (count - 1 - index) * step)
}

/** 从最新价往回走的随机游走：每个区间最后一格都落在同一个最新价上，页签上的价与走势对得上。 */
function walk(last: number, range: string, seed: number, bias: number): number[] {
  const { count, drift, vol } = SPAN[range]!
  const rng = makeRng(seed * 101 + count)
  const values = [last]
  for (let index = 1; index < count; index++) {
    const step = drift * bias + (rng() * 2 - 1) * vol
    values.unshift(Math.round((values[0]! / (1 + step)) * 100) / 100)
  }
  return values
}

/** 演示用的品种：values 换成所选区间的；涨跌幅按 1D 的头尾算（今天相对开盘）。 */
function itemsOf(range: string): SymbolOverviewItem[] {
  return SYMBOLS.map((entry) => {
    const day = walk(entry.last, '1d', entry.seed, entry.bias)
    const open = day[0]!
    return {
      id: entry.id,
      symbol: entry.symbol,
      name: entry.name,
      last: entry.last,
      change: Math.round((entry.last - open) * 100) / 100,
      changePct: ((entry.last - open) / open) * 100,
      values: walk(entry.last, range, entry.seed, entry.bias),
    }
  })
}

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (time: number) => {
  const at = new Date(time)
  return `${pad(at.getUTCHours())}:${pad(at.getUTCMinutes())}`
}
const date = (time: number) => {
  const at = new Date(time)
  return `${at.getUTCFullYear()}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`
}
const month = (time: number) => {
  const at = new Date(time)
  return `${at.getUTCFullYear()}-${pad(at.getUTCMonth() + 1)}`
}
const tickOf = (range: string) => (range === '1d' ? clock : range === '5y' || range === 'all' ? month : date)
const timeOf = (range: string) => (range === '1d' ? (time: number) => `${date(time)} ${clock(time)}` : date)

const LABELS = {
  card: '示例品种走势',
  symbols: '品种',
  ranges: '区间',
  chart: '走势读数，左右方向键逐格读',
  percent: '按涨跌幅比较',
  empty: '没有走势数据',
}

function Overview({
  id,
  defaultPercent,
  variant,
}: {
  id: string
  defaultPercent?: boolean
  variant?: 'area' | 'line'
}) {
  const [range, setRange] = useState('1m')
  const [symbol, setSymbol] = useState<string>(SYMBOLS[0].id)
  return (
    <div data-gallery-symov={id} style={{ width: '100%', maxWidth: 640 }}>
      <SymbolOverview
        items={itemsOf(range)}
        value={symbol}
        onValueChange={setSymbol}
        ranges={RANGES}
        range={range}
        onRangeChange={setRange}
        times={timesOf(range)}
        variant={variant}
        defaultPercent={defaultPercent}
        formatTime={timeOf(range)}
        formatTick={tickOf(range)}
        labels={LABELS}
      />
    </div>
  )
}

export function SymbolOverviewDemo() {
  return (
    <>
      <Row name="面积 · 价格模式（悬停或 Tab 到图上用方向键读数；底下换区间，右下「%」叠在一起比）">
        <Overview id="area" />
      </Row>
      <Row name="百分比模式：几只品种换成相对区间起点的涨跌幅，叠在一张图上">
        <Overview id="percent" defaultPercent />
      </Row>
      <Row name="折线 · 没有走势数据">
        <Overview id="line" variant="line" />
        <div data-gallery-symov="empty" style={{ width: '100%', maxWidth: 640 }}>
          <SymbolOverview
            items={[{ id: 'eee', symbol: 'EEE', name: '示例戊', last: 10, change: 0, changePct: 0, values: [] }]}
            chartHeight={120}
            labels={{ card: '示例戊', symbols: '品种', ranges: '区间', chart: '走势读数', empty: '没有走势数据' }}
          />
        </div>
      </Row>
      <p className="gal-note">
        {SAMPLE}
        。价格模式的线色跟所选区间的涨跌（头尾比），页签上的涨跌幅是今天的；百分比模式每只品种按序列色，选中那只画在最上面。
      </p>
    </>
  )
}
