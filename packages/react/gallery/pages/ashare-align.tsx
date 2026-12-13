// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 1（#433）：情绪雷达、档位日历与序列背景带、阶段条、今昨对比、梯队五项的演示与最坏情况（break-ui：超长中文简称、*ST、负数与零、
// 涨跌停、停牌缺值、空列表）。功能取自 tick-stock-panel 与复盘吧，样子照我们的组件库。数都是编出来的，不是行情。
import { useLayoutEffect } from 'react'
import { SentimentStageBar, SeriesExplorer, levelRegimes, stageStreak, type SeriesPoint } from '../../src/blocks'
import { MarketPulse, SentimentGauge } from '../../src/cn'
import { bandLevel } from '../../src/lib/level-band.ts'
import { CalendarHeatmap, LimitLadder, RadarChart, type CalendarDay, type LadderLevel } from '../../src/quant'
import { CAL_PROPS } from '../usage/CalendarHeatmapUsage.tsx'
import { DemoCenter } from '../usage/RadarChartUsage.tsx'
import { CYCLE_STAGES, STAGE_BAR_LABELS } from '../usage/SentimentStageBarUsage.tsx'

export const SENTIMENT_LEVELS = ['冰点', '低迷', '中性', '升温', '高潮'] as const

function useCnUpdown() {
  useLayoutEffect(() => {
    const root = document.documentElement
    const before = root.dataset.updown
    root.dataset.updown = 'cn'
    return () => {
      if (before === undefined) delete root.dataset.updown
      else root.dataset.updown = before
    }
  }, [])
}

/** 闭式公式的情绪分：0 到 100 上下摆，第 i 天。 */
const scoreAt = (i: number) => Math.round(50 + 38 * Math.sin(i / 6.5) + ((i * 7) % 11) - 5)

// ── 情绪雷达 ──
const AXES = ['指数', '赚钱', '资金', '投机', '抗跌', '主线']
const KEYS = ['index', 'profit', 'money', 'speculation', 'resilience', 'mainline']

export function SentimentRadarDemo() {
  const today = [58, 81, 46, 93, 12, 64]
  const yesterday = { index: 49, profit: 55, money: 52, speculation: 61, resilience: 47, mainline: 50 }
  return (
    <>
      <p className="gal-note">
        情绪雷达（#433）：给了 levels（情绪温度的五档），刻度环落在 20 / 40 / 60 / 80 /
        100，每根轴的读数与顶点按所在档着色，读数行写档名；今昨两层对照照旧。
      </p>
      <div className="gal-wide" data-testid="sentiment-radar" style={{ maxWidth: 440 }}>
        <RadarChart
          label="示例：六维情绪"
          axes={today.map((value, i) => ({ key: KEYS[i]!, label: AXES[i]!, value }))}
          levels={SENTIMENT_LEVELS}
          seriesLabel="今日"
          compare={{ label: '昨日', values: yesterday }}
          center={<DemoCenter score="59" level="中性" />}
          idle="悬停或用方向键看一根轴"
        />
      </div>
      <p className="gal-note">最坏情况：超长中文维度名、负数与零、超过 100、缺数（停牌、没算出来）。</p>
      <div className="gal-wide" data-testid="sentiment-radar-worst" style={{ maxWidth: 440 }}>
        <RadarChart
          label="最坏情况：六维情绪"
          axes={[
            { key: 'a', label: '上证指数与深证成指加权综合', value: -12 },
            { key: 'b', label: '赚钱', value: 0 },
            { key: 'c', label: '北向与两融资金合计', value: 140 },
            { key: 'd', label: '投机', value: null },
            { key: 'e', label: '抗跌', value: 100 },
            { key: 'f', label: '主线', value: 19.99 },
          ]}
          levels={SENTIMENT_LEVELS}
          idle="缺数的轴写「—」"
        />
      </div>
    </>
  )
}

// ── 档位日历 ──
const LEVEL_DAYS: CalendarDay[] = (() => {
  const out: CalendarDay[] = []
  let i = 0
  for (let ms = Date.UTC(2026, 8, 1); ms <= Date.UTC(2026, 10, 30); ms += 86_400_000) {
    const weekday = new Date(ms).getUTCDay()
    const date = new Date(ms).toISOString().slice(0, 10)
    if (weekday === 0 || weekday === 6 || (date >= '2026-10-01' && date <= '2026-10-07'))
      out.push({ date, value: null, open: false })
    else out.push({ date, value: date === '2026-11-12' ? null : scoreAt(i++) })
  }
  return out
})()

const LEVEL_CAL = {
  ...CAL_PROPS,
  formatValue: (value: number) => String(Math.round(value)),
  describe: (date: string, value: number | null) =>
    `${date}  ${value === null ? '休市或没有数据' : `${Math.round(value)} ${SENTIMENT_LEVELS[bandLevel(value)!]}`}`,
  levels: { names: SENTIMENT_LEVELS, lastDays: 20, shareLabel: (n: number) => `近 ${n} 个交易日各档占比` },
}

export function LevelCalendarDemo() {
  return (
    <>
      <p className="gal-note">
        档位视图（view="level"，#433）：格子按当天情绪分所在的档着色，下面一条近 20 个交易日各档的占比（合计
        100%）。11-12 没算出来，留空写「·」。
      </p>
      <div className="gal-wide" data-testid="calendar-level" style={{ maxWidth: 620 }}>
        <CalendarHeatmap {...LEVEL_CAL} days={LEVEL_DAYS} month="2026-11" view="level" label="示例情绪日历 2026-11" />
      </div>
      <div className="gal-wide" data-testid="calendar-level-year" style={{ maxWidth: 860 }}>
        <CalendarHeatmap {...LEVEL_CAL} days={LEVEL_DAYS} mode="year" view="level" label="示例：三个月的情绪档位" />
      </div>
      <p className="gal-note">最坏情况：整月停牌缺值（占比写「—」）、分数越界（−8、130 按边落档）。</p>
      <div className="gal-wide" data-testid="calendar-level-worst" style={{ maxWidth: 620 }}>
        <CalendarHeatmap
          {...LEVEL_CAL}
          days={[
            { date: '2026-12-01', value: null },
            { date: '2026-12-02', value: null },
            { date: '2026-12-03', value: null },
          ]}
          month="2026-12"
          view="level"
          label="缺值"
        />
        <CalendarHeatmap
          {...LEVEL_CAL}
          days={[
            { date: '2026-12-01', value: -8 },
            { date: '2026-12-02', value: 0 },
            { date: '2026-12-03', value: 130 },
          ]}
          month="2026-12"
          view="level"
          label="越界"
        />
      </div>
    </>
  )
}

// ── 序列背景带 ──
const SX_DAYS = 40
const SX_POINTS: SeriesPoint[] = Array.from({ length: SX_DAYS }, (_, i) => ({
  at: Date.UTC(2026, 9, 1) + i * 86_400_000,
  values: i === 17 ? ({} as Record<string, number>) : { score: scoreAt(i) },
}))
const SX_LEVELS = SX_POINTS.map((point) => bandLevel(point.values.score ?? null))
const SX_REGIMES = levelRegimes(
  SX_LEVELS,
  SX_POINTS.map((point) => point.at),
  SENTIMENT_LEVELS,
)

export function LevelBackdropDemo() {
  return (
    <>
      <p className="gal-note">
        背景色带（regimes.backdrop，#433）：情绪分按档并成段（levelRegimes），段色 12% 铺在图背后，图下的状态带照旧；第
        18 天没算出来，线断开、带留空。
      </p>
      <div className="gal-wide" data-testid="series-level-backdrop" style={{ maxWidth: 760 }}>
        <SeriesExplorer
          points={SX_POINTS}
          series={[{ key: 'score', label: '情绪分', kind: 'line' }]}
          ranges={[{ key: 'all', label: '全部', months: null }]}
          kpis={[
            { key: 'score', label: '情绪分', series: 'score', reduce: 'last', format: (v) => String(Math.round(v)) },
          ]}
          columns={[]}
          labels={{
            chart: '情绪分',
            ranges: '区间',
            metrics: '指标',
            compare: '对比上一期',
            previous: '上一期',
            table: '情绪分明细',
            time: '日期',
            empty: '没有数据',
            spark: (metric: string) => `${metric}走势（演示）`,
            limit: '限额',
            actions: { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
            brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
          }}
          formatAt={(at) => new Date(at).toISOString().slice(5, 10)}
          formatValue={(v) => String(Math.round(v))}
          formatChange={(r) => `${r > 0 ? '+' : ''}${(r * 100).toFixed(1)}%`}
          regimes={{ ...SX_REGIMES, label: '情绪档位', backdrop: true }}
          chartHeight={180}
        />
      </div>
    </>
  )
}

// ── 阶段条 ──
export function StageBarWorstDemo() {
  const long = CYCLE_STAGES.map((stage, i) =>
    i === 2 ? { ...stage, name: '主线题材加速主升期（含高标接力）' } : stage,
  )
  const streak = stageStreak(['ice', 'ice', 'ignite', 'rally', 'rally', 'rally'])
  return (
    <>
      <p className="gal-note">
        最坏情况：超长阶段名（省略，悬停全名）、今天没有阶段（全淡、不写天数）、没有阶段（空态）、窄格。
      </p>
      <div className="gal-stack" data-testid="sentiment-stage-bar-worst" style={{ maxWidth: 640 }}>
        <SentimentStageBar
          stages={long}
          current={streak!.stage}
          days={streak!.days}
          transitions={[
            { stage: 'climax', count: 3, percent: 60 },
            { stage: 'ebb', count: 2, percent: 40 },
          ]}
          labels={STAGE_BAR_LABELS}
        />
        <SentimentStageBar stages={CYCLE_STAGES} current={null} labels={STAGE_BAR_LABELS} />
        <SentimentStageBar stages={[]} current={null} labels={STAGE_BAR_LABELS} />
        <div style={{ width: 240 }}>
          <SentimentStageBar stages={CYCLE_STAGES} current="ebb" days={12} labels={STAGE_BAR_LABELS} />
        </div>
      </div>
    </>
  )
}

// ── 今昨对比 ──
export function PulseCompareDemo() {
  useCnUpdown()
  return (
    <>
      <p className="gal-note">
        今昨对比（#433）：给了 yesterday（同一时刻的口径由调用方定），五个大数下面写「昨
        n」与变化量，按增减取涨跌色；平均涨跌、中位涨跌给了才出现。
      </p>
      <div className="gal-wide" data-testid="market-pulse-compare" style={{ maxWidth: 1180 }}>
        <MarketPulse
          counts={{ rising: 1302, falling: 3839, limitUp: 58, limitDown: 12, flat: 131 }}
          yesterday={{ rising: 2410, falling: 2701, limitUp: 41, limitDown: 12, flat: 160 }}
          readings={{
            nonStLimitUp: 52,
            broken: 17,
            highestBoard: 6,
            avgChange: -0.87,
            medianChange: -1.12,
            turnover: 1.218e12,
          }}
        />
      </div>
      <p className="gal-note">
        最坏情况：昨日缺值（停牌、没记录）、全是 0、跌停家数上千、平均涨跌在跌停附近、中位涨跌是 0。
      </p>
      <div className="gal-wide" data-testid="market-pulse-compare-worst" style={{ maxWidth: 1180 }}>
        <MarketPulse
          counts={{ rising: 0, falling: 5103, limitUp: 0, limitDown: 1287, flat: 0 }}
          yesterday={{ rising: { value: null, reason: '示例：昨日未记录' }, falling: 5103, limitUp: 3, flat: 0 }}
          readings={{ avgChange: -9.98, medianChange: 0 }}
        />
      </div>
    </>
  )
}

export function GaugeDeltaDemo() {
  return (
    <>
      <p className="gal-note">
        变化列（delta，#433）：今昨对比多一列今日 − 昨日（封率是百分点），按增减取涨跌色；持平写 0
        不着色，昨日缺值写「—」。
      </p>
      <div className="gal-wide" data-testid="sentiment-delta" style={{ maxWidth: 300 }}>
        <SentimentGauge
          score={62}
          delta
          today={{ limitUp: 30, limitDown: 62, sealRate: 62.5, broken: 10 }}
          yesterday={{ limitUp: 30, limitDown: 68, sealRate: 48, broken: { value: null, reason: '示例：昨日未记录' } }}
        />
      </div>
    </>
  )
}

// ── 梯队五项 ──
const FIVE_LABELS = {
  board: '板',
  promoted: (done: number, total: number) => `晋级 ${done}/${total}`,
  count: (n: number) => `${n} 只`,
  status: { sealed: '封住', broken: '炸板', down: '跌停', none: '没涨停' },
  columns: { name: '名称', change: '涨跌幅', firstSeal: '首封', sealAmount: '封单额', opens: '开板', industry: '行业' },
  summary: {
    sealed: '涨停',
    highest: '最高板',
    firstBoard: '首板',
    ge2: '2 板以上',
    promoteRate: '晋级率',
    completeness: '梯队完整度',
  },
  percentileTitle: (p: number) => `近 60 个交易日分位 ${p}`,
  list: '连板天梯',
  empty: '这一天没有涨停',
}

const item = (code: string, name: string, change: number, status: 'sealed' | 'broken' | 'down' | 'none') => ({
  code,
  name,
  change,
  status,
  industry: '示例',
})

const FIVE_LEVELS: readonly LadderLevel[] = [
  { board: 6, promoted: [1, 1], items: [item('600001', '示例龙头', 10, 'sealed')] },
  { board: 4, promoted: [1, 3], items: [item('600002', '示例电力', 10.01, 'sealed')] },
  {
    board: 3,
    promoted: [2, 5],
    items: [item('300004', '示例机器人', 19.98, 'sealed'), item('002005', '示例医药', 10.02, 'sealed')],
  },
  {
    board: 2,
    promoted: [4, 11],
    items: [item('000011', '示例算力', 10, 'sealed'), item('601012', '示例港口', 5.4, 'broken')],
  },
  {
    board: 1,
    promoted: [9, 40],
    items: [
      item('000008', '示例半导体', 10.03, 'sealed'),
      item('002009', '示例食品', 10, 'sealed'),
      item('600010', '示例零售', 2.3, 'none'),
    ],
  },
]

const PAST = (base: number, swing: number) =>
  Array.from({ length: 59 }, (_, i) => Math.max(0, Math.round(base + swing * Math.sin(i / 4))))

export function LadderFiveDemo() {
  useCnUpdown()
  return (
    <>
      <p className="gal-note">
        梯队五项（#433）：summary 给了 firstBoard / ge2 / completeness 的名字才多出这几项；给了 history（往日最高板、2
        板以上、晋级率），读数后写历史分位 P83（样本含今天不少于 20 天）。这里 5 板断档，梯队完整度 4/5 = 80%。
      </p>
      <div className="gal-wide" data-testid="limit-ladder-five" style={{ maxWidth: 640 }}>
        <LimitLadder
          levels={FIVE_LEVELS}
          labels={FIVE_LABELS}
          locale="zh-CN"
          history={{ highest: PAST(4, 2), ge2: PAST(9, 5), promoteRate: PAST(28, 12) }}
        />
      </div>
      <p className="gal-note">
        最坏情况：超长中文简称与 *ST、只有首板（完整度不适用写「—」）、全是炸板与跌停（封住 0）、历史不到 20
        天（不写分位）、空列表。
      </p>
      <div className="gal-stack" data-testid="limit-ladder-five-worst" style={{ maxWidth: 640 }}>
        <LimitLadder
          levels={[
            {
              board: 1,
              promoted: [0, 0],
              items: [
                item('600999', '*ST 示例新能源汽车动力电池材料', 5.01, 'sealed'),
                item('000999', '*ST示例', -5, 'down'),
                item('300999', '示例创业板超长简称科技股份', 20, 'broken'),
              ],
            },
          ]}
          labels={FIVE_LABELS}
          locale="zh-CN"
          history={{ highest: [1, 2, 3], ge2: [0, 1], promoteRate: [null, 10] }}
        />
        <LimitLadder levels={[]} labels={FIVE_LABELS} />
      </div>
    </>
  )
}
