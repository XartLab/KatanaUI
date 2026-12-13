// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 1：情绪与梯队件（#433）的文档页示例：每件一组常规用法加一组最坏情况（break-ui：超长中文简称、*ST、负数与零、涨跌停、停牌缺值、空列表）。
// 功能对照 TSP（D04–D06、E03–E08）与复盘吧（Z41），样子全是我们自己的件。下面的数都是写死或闭式公式编出来的演示数据，不是行情。
import { useState } from 'react'
import { SentimentCycle, SeriesExplorer, type SentimentDay, type SeriesPoint } from '../../src/blocks'
import {
  MarketPulse,
  SENTIMENT_RINGS,
  SentimentGauge,
  changeStats,
  deltaText,
  levelSegments,
  levelShares,
  sentimentLevel,
  sentimentLevelStates,
  signedChange,
} from '../../src/cn'
import {
  CalendarHeatmap,
  LimitLadder,
  RadarChart,
  type CalendarDay,
  type DownLadderLabels,
  type LadderLevel,
} from '../../src/quant'
import { DemoCenter } from '../usage/RadarChartUsage.tsx'
import { LADDER_LABELS, LADDER_LEVELS } from './quant.tsx'
import { Row } from './parts.tsx'

const NOTE = '演示数据：写死或闭式公式编出来的示例，不是行情；口径（分数、阶段、同一时刻）都由调用方给，件不取数。'
const LEVELS = ['冰点', '低迷', '中性', '升温', '高潮'] as const

// ---- 1 情绪雷达（TSP D06）：RadarChart + level（跟 SentimentGauge 同一套五档） ----

const DIMS = [
  ['index', '指数'],
  ['profit', '赚钱'],
  ['money', '资金'],
  ['speculation', '投机'],
  ['resilience', '抗跌'],
  ['mainline', '主线'],
] as const
const radarAxes = (values: readonly (number | null)[], names: readonly string[] = DIMS.map(([, n]) => n)) =>
  DIMS.map(([key], i) => ({ key, label: names[i] ?? key, value: values[i] ?? null }))
const YESTERDAY = { index: 49, profit: 55, money: 52, speculation: 61, resilience: 47, mainline: 50 }

function SentimentRadar({ score, values, label }: { score: number | null; values: (number | null)[]; label: string }) {
  const level = sentimentLevel(score)
  return (
    <RadarChart
      label={label}
      axes={radarAxes(values)}
      rings={SENTIMENT_RINGS}
      level={level}
      seriesLabel="今日"
      compare={{ label: '昨日', values: YESTERDAY }}
      center={
        <DemoCenter
          score={score === null ? '—' : String(Math.round(score))}
          level={level === null ? '—' : LEVELS[level]}
        />
      }
    />
  )
}

export function SentimentRadarDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 情绪雷达（#433）：刻度环 rings={'{SENTIMENT_RINGS}'}（20 / 40 / 60 / 80 / 100，就是色带的档边），level 取
        sentimentLevel(总分)，多边形用情绪温度色带同一档的颜色；昨日叠一条虚线对照。
      </p>
      <Row name="情绪雷达：今天 / 昨天两层，跟情绪温度同一套档位">
        <div
          className="gal-wide"
          data-gallery-sentiment-radar="main"
          style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}
        >
          <div style={{ width: 360 }}>
            <SentimentRadar score={62} values={[58, 71, 46, 83, 39, 64]} label="情绪雷达 · 升温" />
          </div>
          <div style={{ width: 300 }}>
            <SentimentGauge score={62} basis="示例口径 · 规则评分 · 未历史校准" />
          </div>
        </div>
      </Row>
      <Row name="最坏情况：冰点全 0、高潮全 100、总分取不到、缺一维">
        <div
          className="gal-grid"
          data-gallery-sentiment-radar="worst"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 16,
            width: '100%',
            maxWidth: 760,
          }}
        >
          <SentimentRadar score={0} values={[0, 0, 0, 0, 0, 0]} label="冰点 · 全 0" />
          <SentimentRadar score={100} values={[100, 100, 100, 100, 100, 100]} label="高潮 · 全 100" />
          <SentimentRadar score={null} values={[58, null, 46, 83, null, 64]} label="总分取不到" />
          <SentimentRadar score={-12} values={[-5, 130, 46, 83, 39, 64]} label="越界的数（按边算）" />
        </div>
      </Row>
    </>
  )
}

// ---- 2 档位时间轴与日历热力（TSP E03–E05） ----

const DAY = 86_400_000
const T0 = Date.UTC(2026, 8, 1)
const tradingDays = (() => {
  const out: number[] = []
  for (let t = T0; out.length < 70; t += DAY) {
    const wd = new Date(t).getUTCDay()
    if (wd !== 0 && wd !== 6) out.push(t)
  }
  return out
})()
const SCORES: (number | null)[] = tradingDays.map((_, i) =>
  i === 33 || i === 34 ? null : Math.round(50 + 38 * Math.sin(i / 7.5) + 8 * Math.sin(i / 2.1)),
)
const SX_POINTS: SeriesPoint[] = tradingDays.map((at, i) => ({
  at,
  values: SCORES[i] === null ? ({} as Record<string, number>) : { score: SCORES[i]! },
}))
const SHARES = levelShares(SCORES, 20)

const SX_LABELS = {
  chart: '情绪分走势',
  ranges: '区间',
  metrics: '指标',
  compare: '对比上一期',
  previous: '上一期',
  table: '情绪分明细',
  time: '日期',
  empty: '没有数据',
  spark: (metric: string) => `${metric}走势（演示）`,
  limit: '限额',
  source: '来源 / 演示数据（闭式公式）',
  actions: { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
  brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
}
const dayText = (at: number) => new Date(at).toISOString().slice(5, 10)

function LevelSeries({
  points,
  scores,
  label,
}: {
  points: readonly SeriesPoint[]
  scores: (number | null)[]
  label: string
}) {
  const ats = points.map((p) => p.at)
  const segments = levelSegments(scores, ats)
  const last = scores.findLast((s) => s !== null) ?? null
  const current = sentimentLevel(last)
  return (
    <SeriesExplorer
      points={points}
      series={[{ key: 'score', label: '情绪分', kind: 'line' }]}
      ranges={[{ key: 'all', label: '全部', months: null }]}
      kpis={[{ key: 'score', label: '情绪分', series: 'score', reduce: 'last', format: (v) => String(Math.round(v)) }]}
      columns={[
        { key: 'score', label: '情绪分', text: (p) => (p.values.score === undefined ? '—' : String(p.values.score)) },
      ]}
      labels={{ ...SX_LABELS, chart: label }}
      formatAt={dayText}
      formatValue={(v) => String(Math.round(v))}
      formatChange={(r) => `${r > 0 ? '+' : ''}${(r * 100).toFixed(1)}%`}
      chartHeight={180}
      regimes={{
        label: '情绪档位',
        backdrop: true,
        states: sentimentLevelStates(LEVELS, levelShares(scores, 20)),
        segments,
        current: current === null ? undefined : String(current),
        labels: { current: '当前' },
      }}
    />
  )
}

const CAL_DAYS: CalendarDay[] = (() => {
  const out: CalendarDay[] = []
  const at = new Map(tradingDays.map((t, i) => [t, i]))
  for (let t = T0; t <= tradingDays.at(-1)!; t += DAY) {
    const date = new Date(t).toISOString().slice(0, 10)
    const i = at.get(t)
    if (i === undefined) out.push({ date, value: null, open: false })
    else out.push({ date, value: SCORES[i] ?? null, level: sentimentLevel(SCORES[i]) })
  }
  return out
})()
const CAL_PROPS = {
  weekdayLabels: ['日', '一', '二', '三', '四', '五', '六'],
  monthLabels: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
  weekLabel: (week: number) => `W${week}`,
  closedLabel: '休',
  formatValue: (value: number) => String(value),
  describe: (date: string, value: number | null) =>
    `${date} 情绪分 ${value === null ? '—' : value}${value === null ? '' : ` ${LEVELS[sentimentLevel(value)!]}`}`,
  actionLabels: { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
  tableHeads: { date: '日期', value: '情绪分' },
} as const

export function LevelTimelineDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 序列图按档位画背景色带（#433）：levelSegments(分数, 时间) 并出档位段，regimes 加 backdrop
        把段淡淡铺在线后面（12%）， 时间轴下照旧是带与图例，图例写近 20 日各档占比；第 34、35
        天分数缺，那两天没有段、线断开。
      </p>
      <Row name="序列图 · 档位背景色带（regimes.backdrop）">
        <div className="gal-wide" data-gallery-level-series="main" style={{ maxWidth: 760 }}>
          <LevelSeries points={SX_POINTS} scores={SCORES} label="情绪分 · 档位背景" />
        </div>
      </Row>
    </>
  )
}

export function LevelCalendarDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 日历按档位着色（#433）：view="level"，每天给 level（sentimentLevel 算），格色是情绪温度色带同一档混 40%
        格底； levelShare 在日历下画近 N 个有档位的交易日各档占比（整数，相加 100），休市与没档位的天不算。近 20 日：
        {LEVELS.map((n, i) => `${n} ${SHARES.percents[i]}%`).join(' · ')}
      </p>
      <Row name="月历 · 档位着色与近 20 日占比">
        <div className="gal-wide" data-gallery-level-calendar="month" style={{ maxWidth: 620 }}>
          <CalendarHeatmap
            {...CAL_PROPS}
            days={CAL_DAYS}
            month="2026-10"
            today="2026-10-30"
            view="level"
            levelNames={LEVELS}
            levelShare={{ days: 20, label: '近 20 日' }}
            label="情绪档位日历 2026-10（演示）"
          />
        </div>
      </Row>
      <Row name="最坏情况：整月没有档位（停算）、只有一档、年视图">
        <div
          className="gal-grid"
          data-gallery-level-calendar="worst"
          style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 620 }}
        >
          <CalendarHeatmap
            {...CAL_PROPS}
            days={CAL_DAYS.map((d) => ({ ...d, level: null }))}
            month="2026-10"
            view="level"
            levelNames={LEVELS}
            levelShare={{ days: 20, label: '近 20 日' }}
            label="没有档位"
          />
          <CalendarHeatmap
            {...CAL_PROPS}
            days={CAL_DAYS.map((d) => (d.open === false ? d : { ...d, level: 0 }))}
            month="2026-09"
            view="level"
            levelNames={LEVELS}
            levelShare={{ days: 20, label: '近 20 日' }}
            label="整月冰点"
          />
          <CalendarHeatmap
            {...CAL_PROPS}
            days={CAL_DAYS}
            mode="year"
            view="level"
            levelNames={LEVELS}
            label="情绪档位 · 年视图"
          />
        </div>
      </Row>
    </>
  )
}

// ---- 3 情绪周期阶段条（TSP E06 / E07）：SentimentCycle 的 stats ----

const PHASES = [
  { id: 'ice', name: '冰点', tone: 'neutral' },
  { id: 'ignite', name: '启动', tone: 'ok' },
  { id: 'rally', name: '主升', tone: 'ok' },
  { id: 'climax', name: '高潮', tone: 'danger' },
  { id: 'ebb', name: '退潮', tone: 'warn' },
  { id: 'repair', name: '修复', tone: 'neutral' },
] as const
const PHASE_RUN = [
  ['repair', 6],
  ['ice', 2],
  ['ignite', 3],
  ['rally', 5],
  ['ebb', 2],
  ['repair', 4],
  ['ignite', 2],
  ['rally', 6],
] as const
const PHASE_DAYS: SentimentDay[] = PHASE_RUN.flatMap(([stage, n]) => Array.from({ length: n }, () => stage)).map(
  (stage, i) => ({
    date: dayText(tradingDays[i]!),
    score: Math.round(50 + 30 * Math.sin(i / 4)),
    stage,
  }),
)
const CYCLE_LABELS = {
  title: '情绪周期（演示数据）',
  score: '情绪分',
  gauge: '情绪温度',
  trend: '近 30 日',
  band: '情绪阶段',
  metrics: '情绪分项',
  current: '当前',
  empty: '没有情绪数据',
  streak: (n: number) => `第 ${n} 天`,
  average: (avg: string, max: number, segments: number) => `${segments} 段 · 均 ${avg} 天 · 最长 ${max} 天`,
  overAverage: '本段已超过平均',
  next: '往常之后',
}

export function CycleStatsDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 阶段条（#433）：六个阶段（冰点 / 启动 / 主升 / 高潮 / 退潮 / 修复）由调用方判、按天传，件只画；stats
        在阶段名下写本段第几天、 平均与最长段长、超均值提示、往常之后转去哪（口径照
        TSP「当前阶段的历史规律」），阶段带的图例写各阶段占的天数比例。
      </p>
      <Row name="阶段规律（stats）">
        <div className="gal-wide" data-gallery-cycle-stats="main" style={{ maxWidth: 720 }}>
          <SentimentCycle days={PHASE_DAYS} stages={PHASES} labels={CYCLE_LABELS} stats />
        </div>
      </Row>
      <Row name="最坏情况：只有一天、一直一个阶段、阶段名超长">
        <div
          className="gal-grid"
          data-gallery-cycle-stats="worst"
          style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 720 }}
        >
          <SentimentCycle days={PHASE_DAYS.slice(0, 1)} stages={PHASES} labels={CYCLE_LABELS} stats />
          <SentimentCycle
            days={PHASE_DAYS.map((d) => ({ ...d, stage: 'ice' }))}
            stages={PHASES}
            labels={CYCLE_LABELS}
            stats
          />
          <SentimentCycle
            days={PHASE_DAYS}
            stages={PHASES.map((p) => ({ ...p, name: `${p.name}（沪深京三市全市场口径的超长阶段名）` }))}
            labels={CYCLE_LABELS}
            stats
          />
        </div>
      </Row>
    </>
  )
}

// ---- 4 今昨对比读数（复盘吧 Z41、TSP D04 / D05）：MarketPulse 的 previous 与平均 / 中位涨跌，SentimentGauge 读数的昨日与变化量 ----

const CHANGES = Array.from({ length: 41 }, (_, i) =>
  i === 7 || i === 19 ? null : Math.round((Math.sin(i * 1.7) * 6 + i / 10 - 1.5) * 100) / 100,
)
const STATS = changeStats(CHANGES)!

export function PulsePreviousDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} previous 传昨日同一时刻口径的五个家数（今天 10:30 对昨天 10:30，口径由调用方给），每个大数下多一行「昨 x
        · 变化量」； 变化量带号、不上涨跌色。readings 加平均涨跌、中位涨跌（changeStats 算，停牌不计），正负上涨跌色。
      </p>
      <Row name="今昨对比（previous）与平均 / 中位涨跌">
        <div className="gal-wide" data-gallery-pulse-previous="main" style={{ maxWidth: 1100 }}>
          <MarketPulse
            counts={{ rising: 3412, falling: 1688, limitUp: 72, limitDown: 6, flat: 203 }}
            previous={{ rising: 2105, falling: 2991, limitUp: 41, limitDown: 18, flat: 210 }}
            readings={{
              nonStLimitUp: 66,
              broken: 14,
              highestBoard: 6,
              avgChange: STATS.mean,
              medianChange: STATS.median,
            }}
          />
        </div>
      </Row>
      <Row name="最坏情况：昨日取不到、全是零、跌停潮（平均 −9.98%）">
        <div
          className="gal-grid"
          data-gallery-pulse-previous="worst"
          style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 1100 }}
        >
          <MarketPulse
            counts={{ rising: 0, falling: 0, limitUp: 0, limitDown: 0, flat: 0 }}
            previous={{ rising: { value: null, reason: '示例：昨日没存档' }, falling: null, limitUp: 0, limitDown: 0 }}
            readings={{ avgChange: 0, medianChange: null }}
          />
          <MarketPulse
            counts={{ rising: 12, falling: 5188, limitUp: 1, limitDown: 4102, flat: 3 }}
            previous={{ rising: 4980, falling: 201, limitUp: 133, limitDown: 0, flat: 17 }}
            readings={{ avgChange: -9.98, medianChange: -10.01, highestBoard: { value: null, reason: '示例：停牌' } }}
          />
        </div>
      </Row>
    </>
  )
}

export function GaugePreviousDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 小读数加昨日与变化量（#433）：previous 写在数下面一行，change 带号，正负上涨跌色、零与取不到不上色。
      </p>
      <Row name="情绪温度的小读数：昨日与变化量（signedChange、deltaText）">
        <div className="gal-wide" data-gallery-gauge-previous="main" style={{ maxWidth: 340 }}>
          <SentimentGauge
            score={62}
            readouts={[
              {
                id: 'up',
                label: '涨停',
                value: 72,
                unit: '家',
                previous: 41,
                change: { value: signedChange(72, 41), text: deltaText(signedChange(72, 41)) },
              },
              {
                id: 'down',
                label: '跌停',
                value: 6,
                unit: '家',
                previous: 18,
                change: { value: signedChange(6, 18), text: deltaText(signedChange(6, 18)) },
              },
              {
                id: 'height',
                label: '*ST 最高连板',
                value: 6,
                unit: '板',
                previous: '—',
                change: { value: null, text: deltaText(null) },
              },
              {
                id: 'flat',
                label: '封率',
                value: '0.0',
                unit: '%',
                previous: '0.0%',
                change: { value: 0, text: deltaText(0, 1) },
              },
            ]}
          />
        </div>
      </Row>
    </>
  )
}

// ---- 5 梯队五项（TSP E08）：LimitLadder 的首板宽度、2 板以上、梯队完整度与历史分位 ----

const BREADTH_LABELS = {
  ...LADDER_LABELS,
  summary: { ...LADDER_LABELS.summary, firstBoard: '首板', twoPlus: '2 板以上', completeness: '完整度' },
  percentileTitle: (p: number, n: number) => `近 ${n} 日分位 P${p}`,
}
const HISTORY = {
  firstBoard: Array.from({ length: 60 }, (_, i) => i % 5),
  completeness: Array.from({ length: 60 }, (_, i) => (i % 5) / 4),
  highest: Array.from({ length: 60 }, (_, i) => 3 + Math.round(3 + 3 * Math.sin(i / 5))),
  twoPlus: Array.from({ length: 60 }, (_, i) => Math.round(12 + 9 * Math.sin(i / 6))),
  promoteRate: Array.from({ length: 60 }, (_, i) => Math.round(25 + 14 * Math.sin(i / 4))),
}
const WORST_LEVELS: LadderLevel[] = [
  {
    board: 9,
    promoted: [1, 1],
    items: [
      {
        code: '600999',
        name: '*ST沪深京三市全市场超长中文简称示例股份有限公司',
        change: 5,
        status: 'sealed',
        sealAmount: 0,
      },
    ],
  },
  {
    board: 2,
    promoted: [0, 7],
    items: [
      { code: '000002', name: '*ST示例', change: -5, status: 'down' },
      { code: '000003', name: '示例停牌', change: 0, status: 'none' },
    ],
  },
  { board: 1, items: [{ code: '000004', name: '示例炸板', change: 3.3, status: 'broken' }] },
]

const DOWN_LABELS: DownLadderLabels = {
  ...LADDER_LABELS,
  board: '连跌',
  firstDown: '首跌',
  status: { ...LADDER_LABELS.status, none: '未跌停', priedOpen: '翘板', stopped: '止跌' },
  summary: { down: '跌停家数', highest: '最高连跌', opened: '撬开过', priedOpen: '翘板', stopped: '止跌' },
  list: '跌停梯队',
  empty: '这一天没有跌停',
}

const DOWN_LEVELS: LadderLevel[] = [
  {
    board: 1,
    items: [
      {
        code: '600021',
        name: '示例工业',
        change: -10,
        status: 'down',
        opens: 0,
        firstSeal: '10:32',
        sealAmount: 3.6e7,
      },
      { code: '600022', name: '示例物流', change: -6.15, status: 'priedOpen', opens: 1 },
      { code: '600023', name: '示例港务', change: 0, status: 'stopped' },
    ],
  },
  {
    board: 3,
    items: [
      {
        code: '000020',
        name: '*ST示例超长中文简称股份有限公司',
        change: -5,
        status: 'down',
        opens: 3,
        firstSeal: '09:25',
        sealAmount: 1.2e8,
      },
    ],
  },
]

export function DownLadderDemo() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <LimitLadder
      direction="down"
      levels={DOWN_LEVELS}
      labels={DOWN_LABELS}
      locale="zh-CN"
      selected={selected}
      onSelect={(item) => setSelected(item.code)}
    />
  )
}

export function UpLadderDemo() {
  return <LimitLadder levels={LADDER_LEVELS} labels={BREADTH_LABELS} history={HISTORY} locale="zh-CN" />
}

export function LadderBreadthDemo() {
  return (
    <>
      <p className="gal-note">
        {NOTE} 汇总读数多三项（labels.summary 给了名字才画）：首板（1 板封住的只数）、2 板以上、梯队完整度（2
        到最高板之间有封住的票的档数 ÷（高度 − 1），高度不到 3 写「—」）。五项各取至少 20 天历史，含并列。完整度传
        0.75，晋级率传 75，都表示 75%。
      </p>
      <Row name="梯队五项：首板、2 板以上、完整度与历史分位">
        <div className="gal-wide" data-gallery-ladder-breadth="main" style={{ maxWidth: 640 }}>
          <UpLadderDemo />
        </div>
      </Row>
      <Row name="跌停梯队 · 连续跌停天数与状态由调用方给">
        <div className="gal-wide" data-gallery-ladder-down="main" style={{ maxWidth: 640 }}>
          <DownLadderDemo />
          <p className="gal-note">仍在跌停的两只中，一只撬开过三次，按一家计。翘板和止跌各一家，单独列出。</p>
        </div>
      </Row>
      <Row name="最坏情况：断档的 9 连板（*ST 超长名、封单 0）、2 板全军覆没、样本不够 20 天、空列表">
        <div
          className="gal-grid"
          data-gallery-ladder-breadth="worst"
          style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 640 }}
        >
          <LimitLadder
            levels={WORST_LEVELS}
            labels={BREADTH_LABELS}
            history={{
              highest: HISTORY.highest.slice(0, 12),
              twoPlus: HISTORY.twoPlus,
              promoteRate: [],
              firstBoard: HISTORY.firstBoard.slice(0, 19),
              completeness: [null],
            }}
            locale="zh-CN"
          />
          <LimitLadder levels={[]} labels={BREADTH_LABELS} history={HISTORY} />
        </div>
      </Row>
    </>
  )
}
