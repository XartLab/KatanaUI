// SPDX-License-Identifier: MIT
// AgentMap 文档页的模拟（只给 gallery 用，不进包）：一夜的自动化——8 个 agent / 策略在 44 × 30 的格子上游走，
// 在跑的那几个身边的格子亮成「在跑」，走过留下「新改动」，偶尔出一次错；计数单调往上走，新动态推到最前。
// 随机数走 live-sim 的种子（固定 seed 7），同一个种子同一串画面；e2e 与截图默认暂停，用 window.__liveStep 步进。
import type { AgentCellState, AgentMapActivity, AgentMapAgent, AgentMapCounter } from '../src/index.ts'
import { chance, makeRng, pick, randomInt, type Rng } from './live-sim.ts'

export const SIM_COLS = 44
export const SIM_ROWS = 30
export const SIM_SEED = 7

const NAMES = ['grid-mm', 'trend-15m', 'basis-arb', 'rebalancer', 'news-scout', 'risk-guard', 'fill-audit', 'vol-carry']
const VERBS: Record<AgentCellState, readonly string[]> = {
  running: ['running', 'backtesting', 'rebalancing'],
  changed: ['patched', 'tuned', 'shipped'],
  error: ['failed on', 'halted at'],
  idle: ['parked', 'waiting on'],
}
const WHATS = [
  'BTC-PERP spread',
  '600519.XSHG sizing',
  'ETH basis curve',
  'risk limit v3',
  'fill slippage report',
  'CSI 300 rebalance',
  'funding-rate filter',
  'order throttle',
]

export type AgentMapSim = {
  grid: AgentCellState[][]
  agents: AgentMapAgent[]
  counters: AgentMapCounter[]
  activity: AgentMapActivity[]
  clock: number
  serial: number
}

const clampInt = (v: number, max: number) => Math.min(max - 1, Math.max(0, Math.round(v)))
const stamp = (clock: number) => {
  const minutes = 2 * 60 + 14 + clock
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

/** 起始画面：底图稀疏地撒一些旧改动，8 个参与者分散开。 */
export function startAgentMapSim(seed = SIM_SEED): AgentMapSim {
  const rng = makeRng(seed)
  const grid: AgentCellState[][] = Array.from({ length: SIM_ROWS }, () =>
    Array.from({ length: SIM_COLS }, (): AgentCellState => (chance(rng, 0.06) ? 'changed' : 'idle')),
  )
  const agents = NAMES.map((name, i): AgentMapAgent => ({
    id: name,
    name,
    x: 3 + randomInt(rng, SIM_COLS - 6),
    y: 2 + randomInt(rng, SIM_ROWS - 4),
    state: i % 3 === 2 ? 'idle' : 'running',
  }))
  for (const a of agents) paint(grid, a)
  return {
    grid,
    agents,
    counters: [
      { id: 'fixes', value: 1896, label: 'fixes' },
      { id: 'additions', value: 2550, label: 'additions' },
    ],
    activity: [
      { id: 'act-1', who: 'rebalancer', verb: 'shipped', what: 'CSI 300 rebalance', at: stamp(0) },
      { id: 'act-0', who: 'risk-guard', verb: 'tuned', what: 'risk limit v3', at: stamp(0) },
    ],
    clock: 0,
    serial: 2,
  }
}

/** 参与者身边 3 × 3 的格子按它的状态亮。 */
function paint(grid: AgentCellState[][], a: AgentMapAgent) {
  if (a.state === 'idle') return
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const row = grid[a.y + dy]
      if (row && a.x + dx >= 0 && a.x + dx < SIM_COLS) row[a.x + dx] = a.state
    }
}

/** 走一步：每个在跑的参与者走 1 到 3 格、身后留下「新改动」；状态偶尔切换；计数往上；约一半的步子来一条新动态。 */
export function advanceAgentMapSim(sim: AgentMapSim, rng: Rng): AgentMapSim {
  const grid = sim.grid.map((row) => row.map((s): AgentCellState => (s === 'running' ? 'changed' : s)))
  let fixes = 0
  let additions = 0
  const news: AgentMapActivity[] = []
  let serial = sim.serial
  const agents = sim.agents.map((a) => {
    let state = a.state
    if (chance(rng, 0.12)) state = state === 'running' ? 'idle' : 'running'
    if (state === 'error' && chance(rng, 0.5)) state = 'running'
    if (state === 'running' && chance(rng, 0.03)) state = 'error'
    const moves = state === 'running'
    const x = moves ? clampInt(a.x + (randomInt(rng, 7) - 3), SIM_COLS) : a.x
    const y = moves ? clampInt(a.y + (randomInt(rng, 5) - 2), SIM_ROWS) : a.y
    if (moves) {
      fixes += randomInt(rng, 4)
      additions += randomInt(rng, 9)
    }
    if (state !== a.state || (moves && chance(rng, 0.08))) {
      const verbState: AgentCellState = state === 'running' && a.state === 'running' ? 'changed' : state
      news.push({
        id: `act-${serial++}`,
        who: a.name,
        verb: pick(rng, VERBS[verbState]),
        what: pick(rng, WHATS),
        at: stamp(sim.clock + 1),
      })
    }
    return { ...a, x, y, state }
  })
  for (const a of agents) paint(grid, a)
  return {
    grid,
    agents,
    counters: sim.counters.map((c) => ({ ...c, value: c.value + (c.id === 'fixes' ? fixes : additions) })),
    activity: [...news.slice(0, 2), ...sim.activity].slice(0, 12),
    clock: sim.clock + 1,
    serial,
  }
}

// —— 最坏情况：20 个参与者挤在左上角、超长名字、空数据 ——
export const WORST_COLS = 40
export const WORST_ROWS = 24

/** 20 个参与者挤在左上 4 × 4 格里，名字有超长中文、带 *ST 的、emoji、一个字的。 */
export function worstAgents(): AgentMapAgent[] {
  const names = [
    '*ST 长江三峡能源装备制造股份有限公司（退市整理期）做市机器人',
    'a',
    'trend-follow-15m-btc-usdt-perp-binance-portfolio-margin',
    '风控',
    '🛰 news-scout',
    'X',
  ]
  const states: AgentCellState[] = ['running', 'changed', 'error', 'idle']
  return Array.from({ length: 20 }, (_, i) => ({
    id: `w${i}`,
    name: names[i % names.length]! + (i >= names.length ? ` #${i}` : ''),
    x: i % 4,
    y: Math.floor(i / 4) % 4,
    state: states[i % states.length]!,
  }))
}

/** 角上挤的那一块格子：(x, y, state) 列表写法，其余是空闲。 */
export function worstCells(): { x: number; y: number; state: AgentCellState }[] {
  return worstAgents().map((a) => ({ x: a.x, y: a.y, state: a.state }))
}

/** 超长、上 10 亿的计数。 */
export const WORST_COUNTERS: AgentMapCounter[] = [
  { id: 'fixes', value: 1234567890, label: 'fixes across every desk and every strategy sleeve' },
  { id: 'additions', value: 0, label: 'additions' },
  { id: 'errors', value: -3, label: '错误' },
]

/** 超长、超多的动态（只显示前 N 条）。 */
export const WORST_ACTIVITY: AgentMapActivity[] = Array.from({ length: 9 }, (_, i) => ({
  id: `wa-${i}`,
  who: i === 0 ? '*ST 长江三峡能源装备制造股份有限公司（退市整理期）做市机器人' : `w${i}`,
  verb: 'halted at',
  what: 'an extraordinarily long description of what happened that will never fit on one line of this card',
  at: '23:59:59',
}))
