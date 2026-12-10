// SPDX-License-Identifier: MIT
// HUD 组件族 B（#376）文档站与截图共用的演示数据：照方向样张的夹具 direction-previews/content.json（固定种子 20261210）的数，
// 序列在这里按固定种子重新合成（不是行情、不是账户）。最坏情况（超长中文简称、*ST、停牌缺值、负数与零、涨跌停、空列表、一万行）也在这里。
import type { RunnerBoardLabels, RunnerRow } from '../../src/blocks/runner-board/runner-board.tsx'
import type { HudReadoutItem } from '../../src/blocks/hud-readout/hud-readout.tsx'
import type { Sidenote, SidenotesLabels } from '../../src/blocks/sidenotes/sidenotes.tsx'
import type { LedeSegment } from '../../src/blocks/narrative-lede/narrative-lede.tsx'
import type { BreadthStripLabels } from '../../src/quant/breadth-strip.tsx'

/** 一个交易日 240 分钟；夹具停在开盘后 207 分钟（14:27）。 */
export const HUD_POINTS = 240
const SO_FAR = 207

/** 固定种子的伪随机（mulberry32，同 series.tsx）。 */
function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 从 100 起的随机游走，length 个点，最后落到 end。 */
export function walk(seed: number, length: number, end: number, step = 0.12): number[] {
  const rand = seeded(seed)
  const raw = [100]
  for (let i = 1; i < length; i++) raw.push(raw[i - 1]! + (rand() - 0.5) * 2 * step)
  const drift = (end - raw.at(-1)!) / Math.max(1, length - 1)
  return raw.map((v, i) => Number((v + drift * i).toFixed(2)))
}

export const RUNNER_LABELS: RunnerBoardLabels = {
  states: { run: '运行', pause: '暂停', breach: '越限', standby: '待命' },
  noSeries: '尚未开始',
  empty: '还没有策略',
  capacity: (p) => `容量 ${p}%`,
}

export const RUNNER_ROWS: readonly RunnerRow[] = [
  {
    id: 's1',
    code: 'S-01',
    name: '打板-α',
    state: 'run',
    series: walk(1, SO_FAR, 101.84),
    pnl: 18420.5,
    pct: 1.84,
    capacity: 62,
  },
  {
    id: 's2',
    code: 'S-02',
    name: '均值回归-β',
    state: 'pause',
    series: walk(2, 140, 99.68),
    pnl: -3210,
    pct: -0.32,
    capacity: 18,
    note: { id: 'hud-note-4', mark: '4' },
  },
  {
    id: 's3',
    code: 'S-03',
    name: '跨市套利-γ',
    state: 'breach',
    reason: '单笔超限额 · 已暂停 · 拒单 3',
    series: walk(3, SO_FAR - 1, 99.87),
    pnl: -1284.2,
    pct: -0.13,
    capacity: 100,
    note: { id: 'hud-note-1', mark: '1' },
  },
  {
    id: 's4',
    code: 'S-04',
    name: '网格-δ',
    state: 'run',
    series: walk(4, SO_FAR, 100.67),
    pnl: 6702.8,
    pct: 0.67,
    capacity: 41,
  },
  {
    id: 's5',
    code: 'S-05',
    name: '尾盘择时-ε',
    state: 'standby',
    reason: '14:50 启动',
    series: [],
    pnl: null,
    pct: null,
    capacity: 0,
  },
]

/** 最坏情况：超长中文简称、*ST 前缀、零、超长原因、缺值。 */
export const RUNNER_WORST: readonly RunnerRow[] = [
  {
    id: 'w1',
    code: 'S-101',
    name: '*ST 金科地产集团股份有限公司超长简称跨市场统计套利增强版',
    state: 'breach',
    reason: '单笔 1 280 万超限额 1 000 万 · 已暂停 · 拒单 3 · 风控回执 RC-20261210-0007 等待主人确认',
    series: walk(11, SO_FAR, 96.2, 0.4),
    pnl: -1234567.89,
    pct: -12.35,
    capacity: 140,
  },
  { id: 'w2', code: 'S-102', name: '零盈亏', state: 'run', series: walk(12, SO_FAR, 100), pnl: 0, pct: 0, capacity: 0 },
  {
    id: 'w3',
    code: 'S-103',
    name: '停牌缺值',
    state: 'pause',
    reason: '标的停牌',
    series: [100, 100.1, null, null, 100.2],
    pnl: null,
    pct: null,
  },
  {
    id: 'w4',
    code: 'S-104',
    name: '涨停打板',
    state: 'run',
    series: walk(14, SO_FAR, 110, 0.3),
    pnl: 9876543.21,
    pct: 10,
    capacity: 99.6,
  },
]

/** 一万行：给 height 时虚拟滚动，只画视口里的行。 */
export const RUNNER_MANY: readonly RunnerRow[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `m${i}`,
  code: `S-${String(i + 1).padStart(5, '0')}`,
  name: `网格-${i + 1}`,
  state: (['run', 'pause', 'breach', 'standby'] as const)[i % 4]!,
  reason: i % 4 === 2 ? '回撤超限' : undefined,
  series: i % 4 === 3 ? [] : walk(100 + (i % 50), 60, 100 + ((i % 7) - 3) / 2),
  pnl: i % 4 === 3 ? null : ((i % 13) - 6) * 1234.5,
  pct: i % 4 === 3 ? null : ((i % 13) - 6) / 10,
  capacity: (i * 7) % 101,
}))

export const HUD_INDICES: readonly HudReadoutItem[] = [
  { key: 'sh', label: '上证指数', value: 3412.58, delta: 0.42, reserve: 99999.99 },
  { key: 'sz', label: '深证成指', value: 10986.31, delta: -0.18, reserve: 99999.99 },
  { key: 'cy', label: '创业板指', value: 2241.07, delta: 1.36, reserve: 99999.99 },
]

/** 最坏情况：停牌缺值、零、负数、涨停、超长名、8 位小数。 */
export const HUD_WORST: readonly HudReadoutItem[] = [
  { key: 'halt', label: '中芯国际（停牌）', value: null, delta: null, reserve: 99999.99 },
  { key: 'zero', label: '贵州茅台', value: 1498, delta: 0, reserve: 99999.99 },
  { key: 'neg', label: '*ST 金科地产集团股份有限公司', value: 1.07, delta: -5.04, reserve: 99999.99 },
  { key: 'limit', label: '东方财富（涨停）', value: 23.41, delta: 20, reserve: 99999.99 },
]

export const BREADTH_LABELS: BreadthStripLabels = {
  advanceDecline: '涨 / 跌',
  limits: '涨停 / 跌停',
  haltedTurnover: '停牌 · 成交',
  summary: '上涨 3127 家，下跌 1904 家；涨停 48，跌停 6；停牌 12，成交 1.12 万亿',
}

export const BREADTH = {
  up: 3127,
  down: 1904,
  flat: 211,
  limitUp: 48,
  limitDown: 6,
  halted: 12,
  turnover: 1.12e12,
} as const

export const SIDENOTE_LABELS: SidenotesLabels = {
  levels: { neutral: '记录', ok: '正常', warn: '警告', danger: '异常' },
  empty: '还没有旁注',
}

export const SIDENOTES: readonly Sidenote[] = [
  {
    id: 'hud-note-1',
    mark: '1',
    time: '14:26:58',
    level: 'danger',
    text: '跨市套利-γ 单笔 1 280 万超限额 1 000 万，拒单，已暂停',
  },
  { id: 'hud-note-2', mark: '2', time: '14:26:40', level: 'warn', text: '行情源 L2-B 延迟 1.8 s，接近阈值 2 s' },
  { id: 'hud-note-3', mark: '3', time: '14:21:40', text: '打板-α 成交 东方财富 3 200 股 @ 23.41' },
  { id: 'hud-note-4', mark: '4', time: '14:15:03', text: '均值回归-β 手动暂停（主人）' },
]

export const SIDENOTES_WORST: readonly Sidenote[] = [
  {
    id: 'hud-worst-1',
    mark: '12',
    time: '2026-12-10 14:26:58.123',
    level: 'danger',
    text: '*ST 金科地产集团股份有限公司 停牌复牌后首日跌停，跨市套利-γ 单笔 12 800 000 元超限额 10 000 000 元，拒单，已暂停；风控回执RC20261210000700000000000000',
  },
  { id: 'hud-worst-2', mark: '13', level: 'ok', text: '恢复' },
]

const index = (seed: number, end: number) => walk(seed, 24, end, 0.2)

export const LEDE: readonly LedeSegment[] = [
  '14:27，盘中。上证 ',
  { kind: 'value', text: '3 412.58' },
  { kind: 'spark', values: index(21, 100.42), label: '上证午后走高' },
  { kind: 'value', text: '+0.42%', tone: 'up' },
  '，深成 ',
  { kind: 'value', text: '10 986.31' },
  { kind: 'spark', values: index(22, 99.82), label: '深成小幅走低' },
  { kind: 'value', text: '−0.18%', tone: 'down' },
  '。涨 3 127 家、跌 1 904 家；涨停 48、跌停 6、停牌 12；两市成交 1.12 万亿。五个策略里一个',
  { kind: 'value', text: '越限', tone: 'danger' },
  { kind: 'ref', id: 'hud-note-1', mark: '1' },
  '，一个暂停',
  { kind: 'ref', id: 'hud-note-4', mark: '4' },
  '。',
]

export const LEDE_WORST: readonly LedeSegment[] = [
  '*ST 金科地产集团股份有限公司停牌，价 ',
  { kind: 'value', text: '—' },
  '；零 ',
  { kind: 'value', text: '0.00%', tone: 'flat' },
  '；跌停 ',
  { kind: 'value', text: '−10.00%', tone: 'down' },
  { kind: 'spark', values: [100, 99, null, null, 95, 90], label: '中间停牌两格' },
  '，涨停 ',
  { kind: 'value', text: '+20.00%', tone: 'up' },
  { kind: 'spark', values: [100], label: '只有一个点' },
  '；BTC ',
  { kind: 'value', text: '0.000012345678' },
  '。',
]
