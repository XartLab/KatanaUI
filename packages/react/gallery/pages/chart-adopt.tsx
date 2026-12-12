// SPDX-License-Identifier: MIT
// 图表契约接入 2（#289）在各件文档页上的示例：三种状态、共用图例 / 色标图例、变矮三档、最坏情况。各件原有的演示函数末尾各引一段，这里集中写，免得散在十个页文件里。
// 全部是演示数据（固定种子合成或写死），不是行情，也不是回测结果。
import type { ReactNode } from 'react'
import {
  CalendarHeatmap,
  ConnectedScatter,
  DistributionBars,
  MaeMfeScatter,
  MarketHeatmap,
  ParallelAttempts,
  ParamScatter,
  ParamSurfaceHeatmap,
  PeriodReturnsTable,
  RobustnessGate,
  ThemeHeatMatrix,
  type PeriodUnit,
} from '../../src/quant'
import { PhaseRow, TierBox } from '../chart-contract-kit'
import {
  SINGLE_SURFACE,
  WORST_ATTEMPTS,
  WORST_BINS,
  WORST_CALENDAR,
  WORST_CHECKS,
  WORST_HEATMAP,
  WORST_PARAM_POINTS,
  WORST_RETURNS,
  WORST_SCATTER,
  WORST_SURFACE,
  WORST_THEME_DATES,
  WORST_THEME_ROWS,
  WORST_TRADES,
} from '../chart-worst-case-mx'
import { DEMO_EXCURSIONS, DEMO_RETURNS, DEMO_SURFACE, money, pct1, pct2, ratio0 } from '../research-data'
import { CAL_DAYS, CAL_PROPS } from '../usage/CalendarHeatmapUsage'
import { ATTEMPTS } from '../usage/ParallelAttemptsUsage'
import { GRID } from '../usage/ParamScatterUsage'
import { DEMO_CHECKS } from '../usage/RobustnessGateUsage'
import { HEAT_DATES, HEAT_ROWS } from '../usage/ThemeHeatMatrixUsage'
import { Row } from './parts'
import { DIST_BINS, HEAT_COLOR, HEAT_LABELS, HEAT_SIZE, STOCKS } from './quant'

const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }
const LEGEND = { group: '轨迹', other: (n: number) => `其他（${n}）`, hint: 'Alt 加点或长按只看这一项' }

/** 一段最坏情况：一句话说清压的是什么，下面并排一宽一窄（360 是常见的侧栏面板宽）。 */
function Worst({ note, children }: { note: string; children: (width: number) => ReactNode }) {
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">{note}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start', width: '100%' }}>
        <div style={{ flex: '1 1 480px', minWidth: 0, maxWidth: 720 }} data-testid="worst-wide">
          {children(720)}
        </div>
        <div style={{ flex: '0 0 360px', width: 360, maxWidth: '100%' }} data-testid="worst-narrow">
          {children(360)}
        </div>
      </div>
    </div>
  )
}

// ———————————————————————— 连线散点

const SCATTER_BASE = {
  actionLabels: ACTIONS,
  tableLabel: '轨迹点表',
  tableHead: ['轨迹', '时间点', '波动', '收益'],
  axes: { x: '年化波动（%）', y: '年化收益（%）' },
  formatX: (v: number) => `${v} %`,
  formatY: (v: number) => `${v} %`,
  idle: '悬停或用方向键选一个月',
  emptyText: '这段时间没有轨迹',
}

export function ConnectedScatterContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 共用图例">
        <PhaseRow
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 720 }}>
              <ConnectedScatter
                {...SCATTER_BASE}
                {...status}
                series={empty ? [] : WORST_SCATTER.slice(0, 3)}
                label="示例：三条轨迹，共用图例"
                legend={LEGEND}
              />
            </div>
          )}
        />
      </Row>
      <Row name="变矮三档（height='fill'）">
        <TierBox>
          <ConnectedScatter
            {...SCATTER_BASE}
            series={WORST_SCATTER.slice(0, 3)}
            label="示例：填满外框"
            legend={LEGEND}
            height="fill"
          />
        </TierBox>
      </Row>
      <Row name="最坏情况">
        <Worst note="12 条轨迹（第 8 条起折进「其他」，点开能逐条操作）、每条名字 40 个字只差末尾、每条 60 个点、一条只有一个点、一个波动 180% 的极端点。">
          {() => (
            <ConnectedScatter
              {...SCATTER_BASE}
              series={WORST_SCATTER}
              label="示例：最坏情况的连线散点"
              legend={LEGEND}
            />
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— MAE / MFE

const MM_LABELS = {
  axisGroup: '横轴',
  mae: '最大浮亏 MAE',
  mfe: '最大浮盈 MFE',
  unitGroup: '单位',
  amount: '金额',
  percent: '百分比',
  pnl: '最终盈亏',
  win: '盈利',
  loss: '亏损',
  meanWin: '盈利单平均',
  meanLoss: '亏损单平均',
  idle: '移到一个点上，看这一笔',
  empty: '这段时间没有平仓的交易',
}
const MM_BASE = {
  formatAmount: money,
  formatPercent: pct1,
  labels: MM_LABELS,
  actionLabels: ACTIONS,
  tableLabel: 'MAE / MFE 逐笔表',
  tableHead: ['交易', '偏移', '最终盈亏', '结果'],
  legend: { group: '赢亏', hint: 'Alt 加点或长按只看这一类' },
}

export function MaeMfeContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 共用图例（赢 / 亏可开关）">
        <PhaseRow
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 720 }}>
              <MaeMfeScatter {...MM_BASE} {...status} trades={empty ? [] : DEMO_EXCURSIONS} label="示例：共用图例" />
            </div>
          )}
        />
      </Row>
      <Row name="变矮三档（height='fill'）">
        <TierBox>
          <MaeMfeScatter {...MM_BASE} trades={DEMO_EXCURSIONS} label="示例：填满外框" height="fill" />
        </TierBox>
      </Row>
      <Row name="最坏情况">
        <Worst note="3,000 笔，几乎全是赢单，外加一笔 −95% 的爆仓单把两根轴都拉开；金额到百万。">
          {() => <MaeMfeScatter {...MM_BASE} trades={WORST_TRADES} label="示例：最坏情况的 MAE 散点" />}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 参数散点

const PS_BASE = {
  actionLabels: ACTIONS,
  tableLabel: '参数网格表',
  tableHead: ['组合', '快线', '慢线', '目标值'],
  axes: { x: '快线周期', y: '慢线周期' },
  bestLabel: '最优',
  jumpLabel: '跳到最优',
  noValue: '没有结果',
  idle: '点一个点，看这组参数',
  emptyText: '还没有优化结果',
}

export function ParamScatterContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 色标图例">
        <PhaseRow
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 720 }}>
              <ParamScatter
                {...PS_BASE}
                {...status}
                points={empty ? [] : GRID}
                label="示例：三种状态"
                valueName="夏普比率"
                formatValue={(v) => v.toFixed(2)}
              />
            </div>
          )}
        />
      </Row>
      <Row name="变矮三档（height='fill'）">
        <TierBox>
          <ParamScatter
            {...PS_BASE}
            points={GRID}
            label="示例：填满外框"
            valueName="夏普比率"
            formatValue={(v) => v.toFixed(2)}
            height="fill"
          />
        </TierBox>
      </Row>
      <Row name="最坏情况">
        <Worst note="2,000 组参数（50 × 40），三成没有结果；目标值从 −308.50 到 98,765.43（一个极端值），色标的两端与中点照写全，不截断。">
          {() => (
            <ParamScatter
              {...PS_BASE}
              points={WORST_PARAM_POINTS}
              label="示例：最坏情况的参数散点"
              valueName="样本外净利润（含手续费与滑点）"
              formatValue={(v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            />
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 分布柱

export function DistributionContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          emptyDescription="收盘后更新"
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 560 }}>
              <DistributionBars
                {...status}
                bins={empty ? DIST_BINS.map((bin) => ({ ...bin, count: null })) : DIST_BINS}
                label="示例：三种状态"
                totals={{ up: '涨', muted: '平', down: '跌' }}
                empty="还没有分布数据"
              />
            </div>
          )}
        />
      </Row>
      <Row name="变矮三档（height='fill'）">
        <TierBox heights={[200, 120, 40]}>
          <DistributionBars
            bins={DIST_BINS}
            label="示例：填满外框"
            totals={{ up: '涨', muted: '平', down: '跌' }}
            height="fill"
          />
        </TierBox>
      </Row>
      <Row name="最坏情况">
        <Worst note="一档 12,345 家、旁边几档 0 与 1 家（1 家也画 1px）、一档停牌没有数、档名「*ST 退市整理」「涨停（含一字板）」放不下就截断，悬停出全名。">
          {() => (
            <DistributionBars
              bins={WORST_BINS}
              label="示例：最坏情况的分布柱"
              totals={{ up: '涨', muted: '平', down: '跌' }}
            />
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 并行尝试

const PA_LABELS = {
  status: { queued: '排队', running: '运行中', done: '跑完', failed: '失败' },
  best: '最优',
  use: '用这组',
  picked: '已选',
  counts: (c: Record<'queued' | 'running' | 'done' | 'failed', number>) =>
    `${c.done} 跑完 · ${c.running} 运行 · ${c.failed} 失败 · ${c.queued} 排队`,
  empty: '还没有参数组',
}

export function ParallelAttemptsContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 760 }}>
              <ParallelAttempts
                {...status}
                title="参数扫描"
                label="示例：三种状态"
                attempts={empty ? [] : ATTEMPTS}
                formatScore={(s) => s.toFixed(2)}
                labels={PA_LABELS}
              />
            </div>
          )}
        />
      </Row>
      <Row name="最坏情况">
        <Worst note="24 组，名字 40 个字、参数说明一长串、分数有 −3.21 与 1,234,567.89、失败原因很长；窄面板里行换成两行。">
          {() => (
            <ParallelAttempts
              title="参数扫描（最坏情况）"
              task="多因子动量 · 样本外 2019-03 → 2026-11 · 分数是样本外夏普"
              label="示例：最坏情况的并行尝试"
              attempts={WORST_ATTEMPTS}
              formatScore={(s) => s.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              formatTook={(ms) => `${Math.round(ms / 60000)} 分`}
              labels={PA_LABELS}
            />
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 市场热力图

// 函数而不是常量：quant.tsx 也引这个文件（循环引用），模块初始化时它的常量还没赋值。
const mheatBase = () => ({ sizeBy: HEAT_SIZE, colorBy: HEAT_COLOR, labels: { ...HEAT_LABELS, empty: '没有行情' } })

export function MarketHeatmapContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          emptyDescription="换一个数据集再看"
          render={(status, empty) => (
            <div style={{ display: 'flex', width: '100%', maxWidth: 760, height: 420 }}>
              <MarketHeatmap {...mheatBase()} {...status} items={empty ? [] : STOCKS} />
            </div>
          )}
        />
      </Row>
      <Row name="变矮三档（外框定高）">
        <TierBox heights={[420, 140, 44]} width={760}>
          <MarketHeatmap {...mheatBase()} items={STOCKS} />
        </TierBox>
      </Row>
      <Row name="最坏情况">
        <Worst note="600 只：*ST 前缀与超长中文简称、涨跌停 ±10% 与 ±20%（落在最外一档）、停牌没有数（灰格）、币价 0.00012345、一只市值 0；行业名超长。窄面板里色标只留两端与中点的数。">
          {() => (
            <div style={{ display: 'flex', height: 480 }}>
              <MarketHeatmap {...mheatBase()} items={WORST_HEATMAP} />
            </div>
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 收益日历

const CAL_BASE = { ...CAL_PROPS, label: '示例收益日历', emptyText: '这个月没有收益数据' }

export function CalendarContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 色标图例">
        <PhaseRow
          emptyDescription="账户这个月没有持仓"
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 620 }}>
              <CalendarHeatmap {...CAL_BASE} {...status} days={empty ? [] : CAL_DAYS} month="2026-10" />
            </div>
          )}
        />
      </Row>
      <Row name="换手视图：顺序色标（0 · 一半 · 最大）">
        <div className="gal-wide" style={{ maxWidth: 620 }}>
          <CalendarHeatmap {...CAL_BASE} days={CAL_DAYS} month="2026-10" view="turnover" />
        </div>
      </Row>
      <Row name="最坏情况">
        <Worst note="一个月里 ±1,234,567 的极值、连续五天停牌没有数、周末休市。格只有 34px 高、窄面板里约 40px 宽，格里的数用缩写（+1.23M），全数在读数行与读屏名里。">
          {() => (
            <CalendarHeatmap
              {...CAL_BASE}
              days={WORST_CALENDAR}
              month="2026-11"
              formatValue={(v) =>
                (v > 0 ? '+' : '') + v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })
              }
            />
          )}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 参数曲面

const SURFACE_BASE = {
  params: [
    { key: 'fast', name: '快线周期' },
    { key: 'slow', name: '慢线周期' },
    { key: 'stop', name: '止损 %' },
  ],
  metrics: [
    { key: 'sharpe', name: '夏普比率', format: (v: number) => v.toFixed(2), goal: 'max' as const },
    { key: 'net', name: '净利润', format: money, goal: 'max' as const },
  ],
  formatRatio: ratio0,
  labels: {
    xAxis: '横轴',
    yAxis: '纵轴',
    metric: '目标值',
    slice: '固定',
    best: '最优',
    spike: '孤峰',
    cell: '这一格',
    neighborhood: '最优格的邻域',
    neighbors: '邻格数',
    mean: '邻域均值',
    variance: '邻域方差',
    retention: '保留率',
    noValue: '没有结果',
    missing: '没有这组参数',
    idle: '移到一格上看',
    empty: '没有优化结果',
  },
}

export function ParamSurfaceContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 色标图例（跨 0 时 −上限 · 0 · +上限）">
        <PhaseRow
          emptyDescription="先跑一次参数扫描"
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 820 }}>
              <ParamSurfaceHeatmap
                {...SURFACE_BASE}
                {...status}
                points={empty ? [] : DEMO_SURFACE}
                label="示例：三种状态"
              />
            </div>
          )}
        />
      </Row>
      <Row name="最坏情况：45 × 30 格、一成空洞、一格 87.65 的极端值">
        <div className="gal-wide" style={{ maxWidth: 820 }}>
          <ParamSurfaceHeatmap
            {...SURFACE_BASE}
            params={SURFACE_BASE.params.slice(0, 2)}
            points={WORST_SURFACE}
            label="示例：最坏情况的参数曲面"
          />
        </div>
      </Row>
      <Row name="最坏情况：只有一格">
        <div className="gal-wide" style={{ maxWidth: 360 }}>
          <ParamSurfaceHeatmap
            {...SURFACE_BASE}
            params={SURFACE_BASE.params.slice(0, 2)}
            points={SINGLE_SURFACE}
            label="示例：只有一格"
          />
        </div>
      </Row>
    </>
  )
}

// ———————————————————————— 题材热度

const THEME_LABELS = {
  grid: '题材热度矩阵（演示数据）',
  theme: '题材',
  rank: (n: number) => `#${n}`,
  cell: (row: { name: string }, date: string, count: number | null, rank: number | null) =>
    count === null ? `${row.name} ${date}：没有数据` : `${row.name} ${date}：涨停 ${count} 只，第 ${rank}`,
  legend: { low: '少', high: '多' },
  empty: '没有题材数据',
}

export function ThemeHeatContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 色标图例">
        <PhaseRow
          emptyDescription="开盘后更新"
          render={(status, empty) => (
            <div style={{ width: '100%', maxWidth: 560 }}>
              <ThemeHeatMatrix {...status} dates={HEAT_DATES} rows={empty ? [] : HEAT_ROWS} labels={THEME_LABELS} />
            </div>
          )}
        />
      </Row>
      <Row name="最坏情况">
        <Worst note="十二个题材、十天，题材名最长二十个字（截断，悬停出全名）、一格 999 只、有一整天没有数据。">
          {() => <ThemeHeatMatrix dates={WORST_THEME_DATES} rows={WORST_THEME_ROWS} labels={THEME_LABELS} />}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 周期收益

const MONTHS = ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月']
const PR_BASE = {
  utcOffsetMinutes: 480,
  formatPercent: pct2,
  formatPeriod: (year: number, unit: PeriodUnit, column: number) =>
    unit === 'month' ? `${year} 年 ${MONTHS[column]}` : `${year} 年第 ${column + 1} 期`,
  labels: {
    unitGroup: '周期',
    month: '月',
    quarter: '季',
    week: '周',
    year: '年',
    total: '全年',
    monthNames: MONTHS,
    quarterNames: ['Q1', 'Q2', 'Q3', 'Q4'],
    weekName: (week: number) => `${week}`,
    idle: '移到一格上，看这个周期的收益',
    empty: '没有收益数据',
  },
}

export function PeriodReturnsContract() {
  return (
    <>
      <Row name="图表契约：三种状态 + 色标图例">
        <PhaseRow
          emptyDescription="这个账户还没有成交"
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 760 }}>
              <PeriodReturnsTable {...PR_BASE} {...status} samples={empty ? [] : DEMO_RETURNS} label="示例：三种状态" />
            </div>
          )}
        />
      </Row>
      <Row name="最坏情况">
        <Worst note="一年里只有一笔样本（只有一格有色）、另一年有 +350% 与 −95% 的月；色标两端写 ±350%。">
          {() => <PeriodReturnsTable {...PR_BASE} samples={WORST_RETURNS} label="示例：最坏情况的周期收益" />}
        </Worst>
      </Row>
    </>
  )
}

// ———————————————————————— 稳健性门

const GATE_LABELS = {
  measured: '实测值',
  threshold: '阈值',
  result: '结果',
  pass: '通过',
  fail: '未通过',
  unknown: '未测出',
  open: '过门',
  closed: '未过门',
  summary: (passed: number, total: number) => `${passed} / ${total} 通过`,
  empty: '没有判定条',
}

export function RobustnessContract() {
  return (
    <>
      <Row name="图表契约：三种状态（加载、出错时不下结论）">
        <PhaseRow
          emptyDescription="在策略设置里加判定条"
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 720 }}>
              <RobustnessGate
                {...status}
                title="上线前稳健性检查"
                label="示例：三种状态"
                checks={empty ? [] : DEMO_CHECKS}
                labels={GATE_LABELS}
              />
            </div>
          )}
        />
      </Row>
      <Row name="最坏情况">
        <Worst note="十条：名字一长句、值有 1,234,567 与 1.23e-6、一条没测出来、一条负数；窄面板里每行换成两行。">
          {() => (
            <RobustnessGate
              title="上线前稳健性检查（最坏情况）"
              label="示例：最坏情况"
              checks={WORST_CHECKS}
              labels={GATE_LABELS}
            />
          )}
        </Worst>
      </Row>
    </>
  )
}
