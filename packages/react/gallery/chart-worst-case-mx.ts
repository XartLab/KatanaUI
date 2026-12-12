// SPDX-License-Identifier: MIT
// 图表契约接入 2（#289）的最坏情况数据：散点、分布、热力、矩阵类各一份，做成各件文档页里的示例（break-ui：真实会遇到的最坏值，不是乱码；不做开发开关）。
// 全部固定种子，每次一样。名字照 chart-worst-case 的做法：四十个字、只在末尾几个字不同；行情类带 *ST 前缀与超长中文简称、涨跌停、停牌缺值。演示数据，不是行情。
import type {
  Attempt,
  CalendarDay,
  ExcursionTrade,
  HeatmapItem,
  ParamPoint,
  ReturnSample,
  RobustnessCheck,
  ScatterSeries,
  SurfacePoint,
  ThemeHeatRow,
} from '../src/quant'
import { worstSeriesName } from './chart-worst-case'

/** 固定种子的伪随机（mulberry32）。 */
function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 连线散点：12 条轨迹（第 8 条起折进「其他」）、每条 60 个点，名字 40 个字；第 12 条只有一个点；有一个极端点（波动 180%）。 */
export const WORST_SCATTER: readonly ScatterSeries[] = Array.from({ length: 12 }, (_, s) => {
  const next = random(300 + s)
  const name = worstSeriesName(s)
  const count = s === 11 ? 1 : 60
  let x = 10 + s
  let y = 5
  return {
    id: `w${s}`,
    label: name,
    points: Array.from({ length: count }, (_, i) => {
      x = Math.max(0.5, x + (next() - 0.5) * 2)
      y += (next() - 0.48) * 1.5
      const extreme = s === 3 && i === 40
      const px = extreme ? 180 : +x.toFixed(2)
      return { x: px, y: +y.toFixed(2), label: `${name} 第 ${i + 1} 月：波动 ${px} %，收益 ${y.toFixed(2)} %` }
    }),
  }
})

/** 参数散点：2,000 组参数（50 × 40），目标值从 −308.50 到 98,765.43（一个极端值，量纲极不对称），三成没有结果。 */
export const WORST_PARAM_POINTS: readonly ParamPoint[] = (() => {
  const next = random(41)
  const out: ParamPoint[] = []
  for (let fast = 1; fast <= 50; fast += 1)
    for (let slow = 10; slow < 410; slow += 10) {
      const r = next()
      out.push({
        id: `f${fast}-s${slow}`,
        x: fast,
        y: slow,
        value: r < 0.3 ? null : fast === 50 && slow === 400 ? 98_765.43 : +((next() - 0.2) * 1_543.2).toFixed(2),
      })
    }
  return out
})()

/** MAE / MFE：3,000 笔，全是赢单之外加一笔 −95% 的爆仓单（横轴、纵轴都被它拉开）。 */
export const WORST_TRADES: readonly ExcursionTrade[] = (() => {
  const next = random(57)
  return Array.from({ length: 3000 }, (_, i) => {
    if (i === 1234)
      return { id: `T${i + 1}`, pnl: -950_000, pnlPct: -0.95, mae: -960_000, maePct: -0.96, mfe: 1200, mfePct: 0.0012 }
    const pnlPct = +(next() * 0.04 + 0.0005).toFixed(4)
    const maePct = -+(next() * 0.02).toFixed(4)
    const mfePct = +(pnlPct + next() * 0.02).toFixed(4)
    return {
      id: `T${i + 1}`,
      pnl: Math.round(pnlPct * 1e6),
      pnlPct,
      mae: Math.round(maePct * 1e6),
      maePct,
      mfe: Math.round(mfePct * 1e6),
      mfePct,
    }
  })
})()

/** 分布柱：一档 12,345 家、几档 0 与 1 家、一档停牌没有数；档名有「*ST 退市整理」这种长的。 */
export const WORST_BINS = [
  { key: 'w0', label: '*ST 退市整理', count: 1, tone: 'down' },
  { key: 'w1', label: '跌停', count: 0, tone: 'down' },
  { key: 'w2', label: '-10%~-7%', count: null, tone: 'down' },
  { key: 'w3', label: '-7%~-3%', count: 12_345, tone: 'down' },
  { key: 'w4', label: '平', count: 0, tone: 'muted' },
  { key: 'w5', label: '+3%~+7%', count: 1, tone: 'up' },
  { key: 'w6', label: '涨停（含一字板）', count: 9_876, tone: 'up' },
] as const

/** 并行尝试：24 组，名字与参数说明都长，分数有负数与七位数，几组失败的原因很长。 */
export const WORST_ATTEMPTS: readonly Attempt[] = Array.from({ length: 24 }, (_, i) => {
  const status = i % 7 === 3 ? 'failed' : i % 5 === 4 ? 'running' : i % 11 === 10 ? 'queued' : 'done'
  return {
    id: `wa${i}`,
    name: worstSeriesName(i),
    approach: `fast=${i + 3} slow=${(i + 3) * 7} stop=${(1 + i / 10).toFixed(1)} trail=0.35 atr=14 regime=hmm-3state`,
    status,
    progress: status === 'running' ? (i % 10) / 10 : status === 'failed' ? 0.42 : undefined,
    step: status === 'running' ? `第 ${(i % 8) + 1} / 8 年 · 2019-03-15 → 2026-11-30` : undefined,
    score: status === 'done' ? (i === 0 ? 1_234_567.89 : i === 1 ? -3.21 : +(1 + i / 37).toFixed(4)) : undefined,
    note:
      status === 'failed'
        ? '2025-03-17 日 K 缺 3 根（000001.SZ、600519.SH、300750.SZ），复权因子对不上，停在这里'
        : undefined,
    took: status === 'done' ? 3_600_000 + i * 1000 : undefined,
  }
})

const ST_NAMES = ['*ST 东方海洋智能装备', '*ST 退市长江新能源', 'ST 华北高速公路股份', '示例超长中文简称科技集团']

/** 市场热力图：600 只，名字有 *ST 前缀与超长简称；涨跌停（±10%、±20%）、停牌（没有数）、一只 0 市值。 */
export const WORST_HEATMAP: readonly HeatmapItem[] = (() => {
  const next = random(77)
  const groups = ['银行', '示例超长行业名：半导体设备与材料', '白酒', '军工', '医药']
  return Array.from({ length: 600 }, (_, i) => {
    const r = next()
    const day =
      i % 50 === 0 ? 10 : i % 50 === 1 ? -10 : i % 97 === 2 ? 20 : i % 89 === 3 ? -20 : +((r - 0.5) * 8).toFixed(2)
    return {
      symbol: String(600000 + i).padStart(6, '0'),
      name: i < 40 ? `${ST_NAMES[i % ST_NAMES.length]}${i}` : `示例${i}`,
      group: groups[i % groups.length],
      price: i === 7 ? 0.00012345 : 2 + next() * 1800,
      size: { cap: i === 9 ? 0 : 1e9 * Math.exp(next() * 5), turnover: 1e7 * Math.exp(next() * 5) },
      value: { day: i % 61 === 5 ? null : day, week: i % 61 === 5 ? null : +((next() - 0.5) * 30).toFixed(2) },
    }
  })
})()

/** 收益日历：一个月里有 ±1,234,567 的极值、连着五天停牌没有数、几天休市。 */
export const WORST_CALENDAR: readonly CalendarDay[] = (() => {
  const next = random(91)
  return Array.from({ length: 30 }, (_, i) => {
    const date = `2026-11-${String(i + 1).padStart(2, '0')}`
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
    if (weekday === 0 || weekday === 6) return { date, value: null, open: false }
    if (i >= 10 && i < 15) return { date, value: null }
    const value = i === 3 ? 1_234_567 : i === 4 ? -1_234_567 : Math.round((next() - 0.5) * 4000)
    return { date, value }
  })
})()

/** 参数曲面：45 × 30 的格（格里不写数，只看色），一成空洞；目标值跨 0，有一格极端。 */
export const WORST_SURFACE: readonly SurfacePoint[] = (() => {
  const next = random(123)
  const out: SurfacePoint[] = []
  for (let fast = 1; fast <= 45; fast += 1)
    for (let slow = 10; slow <= 300; slow += 10) {
      if (next() < 0.1) continue
      const sharpe = fast === 44 && slow === 290 ? 87.65 : +((next() - 0.45) * 3).toFixed(2)
      out.push({ id: `${fast}-${slow}`, params: { fast, slow }, metrics: { sharpe, net: Math.round(sharpe * 1e5) } })
    }
  return out
})()

/** 只有一格的参数曲面。 */
export const SINGLE_SURFACE: readonly SurfacePoint[] = [
  { id: 'one', params: { fast: 10, slow: 60 }, metrics: { sharpe: 1.23, net: 123_456 } },
]

/** 题材热度：十二个题材（名字最长二十个字）、十天，只数到 999，有整列没有数据。 */
export const WORST_THEME_DATES: readonly string[] = Array.from(
  { length: 10 },
  (_, i) => `11-${String(i + 17).padStart(2, '0')}`,
)
export const WORST_THEME_ROWS: readonly ThemeHeatRow[] = Array.from({ length: 12 }, (_, r) => {
  const next = random(200 + r)
  return {
    id: `wt${r}`,
    name: r === 0 ? '示例人形机器人与具身智能产业链核心零部件' : r === 1 ? '*ST 摘帽' : `示例题材${r}`,
    cells: WORST_THEME_DATES.map((_, c) =>
      c === 4 ? null : { count: r === 0 && c === 9 ? 999 : Math.round(next() * 60), rank: ((r + c) % 12) + 1 },
    ),
  }
})

/** 周期收益：一年里只有一笔样本（单个格），另一年有 +350% 与 −95% 的极端月。 */
export const WORST_RETURNS: readonly ReturnSample[] = [
  { time: Date.UTC(2024, 5, 14), value: 0.0123 },
  { time: Date.UTC(2025, 0, 10), value: 3.5 },
  { time: Date.UTC(2025, 1, 12), value: -0.95 },
  { time: Date.UTC(2025, 2, 12), value: 0 },
  ...Array.from({ length: 120 }, (_, i) => ({ time: Date.UTC(2025, 3, 1) + i * 86_400_000 * 2, value: 0.0001 })),
]

/** 稳健性门：十条，名字长、值有没测出来的、有七位数与极小数。 */
export const WORST_CHECKS: readonly RobustnessCheck[] = [
  {
    id: 'long',
    name: '样本外（2025-01 → 2026-11）分年度最大回撤的最大值，按日频净值、含手续费与滑点',
    value: 0.4321,
    threshold: 0.25,
    op: 'lte',
    format: (v) => `${(v * 100).toFixed(2)}%`,
    hint: '每年各算一次最大回撤，取最大的那一年',
  },
  {
    id: 'big',
    name: '样本外交易笔数',
    value: 1_234_567,
    threshold: 100,
    op: 'gte',
    format: (v) => v.toLocaleString('en-US'),
  },
  {
    id: 'tiny',
    name: '单笔平均滑点',
    value: 0.00000123,
    threshold: 0.0005,
    op: 'lte',
    format: (v) => v.toExponential(2),
  },
  { id: 'null', name: '容量估计（按 ADV 5%）', value: null, threshold: 5e7, op: 'gte' },
  {
    id: 'neg',
    name: '样本外年化收益',
    value: -0.37,
    threshold: 0,
    op: 'gt',
    format: (v) => `${(v * 100).toFixed(1)}%`,
  },
  ...Array.from({ length: 5 }, (_, i) => ({
    id: `r${i}`,
    name: worstSeriesName(i),
    value: 0.5 + i / 10,
    threshold: 0.6,
    op: 'gte' as const,
    format: (v: number) => v.toFixed(2),
  })),
]
