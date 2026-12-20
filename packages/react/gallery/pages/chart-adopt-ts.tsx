// SPDX-License-Identifier: MIT
// 图表契约接入 1（#288）：十个时间序列类的件在各自文档页上补的示例——三种状态、提示框两种模式、缺数据、十字线联动（联动的一方写读数）、
// 变矮三档、标注轨道的分类色、纵轴两种单位，以及每个件一组最坏情况（break-ui：长名字、20 条序列、整段缺数据、单个点、空、出错）。
// 最坏情况做成文档页上的示例，不做开发开关（docs/agents/ui-motion.md「界面技能」的本仓库取舍）。数据全是演示数据：固定种子合成或写死的数，不是行情与回测。
import { useState, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src'
import type { AnnotationEvent } from '../../src/lib/chart/chart-kit/annotation-track-model.ts'
import type { ChartErrorInfo } from '../../src/lib/chart/chart-kit/chart-status.ts'
import type { TooltipMode } from '../../src/lib/chart/chart-kit/tooltip-rows.ts'
import type { GapMode } from '../../src/lib/chart/series-geometry.ts'
import {
  BrushChart,
  EquityCurve,
  HorizonChart,
  KpiChart,
  QuantileLayers,
  Ridgeline,
  SeasonalChart,
  SlopeChart,
  UnderwaterChart,
  VintageSeries,
  type EquityCurveInputPoint,
  type HorizonRow,
  type VintageObservation,
} from '../../src/quant'
import { worstSeasonalYears, worstSeriesName, worstSeriesValues } from '../chart-worst-case'
import { DEMO_EQUITY, DEMO_RANGE, DEMO_UNDERWATER, dateText, duration, pct1 } from '../research-data'
import { Row } from './parts.tsx'

const DAY = 86_400_000
const T0 = Date.UTC(2026, 0, 5)
const dayText = (index: number) => new Date(T0 + index * DAY).toISOString().slice(5, 10)
const timesOf = (count: number) => Array.from({ length: count }, (_, i) => T0 + i * DAY)
const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }
export const LEGEND = { group: '序列', other: (count: number) => `其他（${count}）`, hint: 'Alt 加点只看这一项' }
export const WIDE = { width: '100%', maxWidth: 560 } as const
/** 格子标题不受 Row 左栏的定宽限制。 */
export const CAP = { width: 'auto', minWidth: 0 } as const

/** 整段缺数据：从 from 起 length 个点写成 null。 */
export const holed = (values: readonly (number | null)[], from: number, length: number): (number | null)[] =>
  values.map((value, i) => (i >= from && i < from + length ? null : value))

// —— 共用的小件 ——

export type Phase = 'data' | 'loading' | 'empty' | 'error'

/** 三种状态的切换：同一张图切成加载、空、出错，外框不跳。 */
export function usePhase(): [Phase, ReactNode] {
  const [phase, setPhase] = useState<Phase>('data')
  const picker = (
    <ToggleGroup
      size="sm"
      aria-label="图的状态"
      value={phase}
      onValueChange={(value) => value && setPhase(value as Phase)}
    >
      <ToggleGroupItem value="data">有数据</ToggleGroupItem>
      <ToggleGroupItem value="loading">加载</ToggleGroupItem>
      <ToggleGroupItem value="empty">空</ToggleGroupItem>
      <ToggleGroupItem value="error">出错</ToggleGroupItem>
    </ToggleGroup>
  )
  return [phase, picker]
}

export const errorOf = (onRetry: () => void = () => {}): ChartErrorInfo => ({
  title: '加载失败',
  description: '行情服务没有回应',
  detail: 'GET /api/series 502 Bad Gateway',
  retryLabel: '重试',
  onRetry,
})

/** 状态 props：按 phase 给 loading / error，空态由调用方把数据换成空。 */
export const statusOf = (phase: Phase) => ({
  loading: phase === 'loading',
  loadingText: '加载中',
  emptyText: '还没有数据',
  emptyDescription: '跑一次回测，这里会出现结果',
  error: phase === 'error' ? errorOf() : undefined,
})

function ModePicker({ mode, onChange }: { mode: TooltipMode; onChange: (mode: TooltipMode) => void }) {
  return (
    <ToggleGroup size="sm" aria-label="提示框模式" value={mode} onValueChange={(v) => v && onChange(v as TooltipMode)}>
      <ToggleGroupItem value="shared">shared</ToggleGroupItem>
      <ToggleGroupItem value="nearest">nearest</ToggleGroupItem>
    </ToggleGroup>
  )
}

export function GapPicker({ gap, onChange }: { gap: string; onChange: (gap: string) => void }) {
  return (
    <ToggleGroup size="sm" aria-label="缺数据的画法" value={gap} onValueChange={(v) => v && onChange(v)}>
      <ToggleGroupItem value="break">break</ToggleGroupItem>
      <ToggleGroupItem value="connect">connect</ToggleGroupItem>
      <ToggleGroupItem value="maxGap">maxGap: 2</ToggleGroupItem>
    </ToggleGroup>
  )
}
export const gapOf = (gap: string): GapMode => (gap === 'maxGap' ? { maxGap: 2 } : (gap as 'break' | 'connect'))

export function Controls({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>{children}</div>
}

/** 变矮三档：同一张图放进 300 / 120 / 40 三个定高的外框（height='fill'）。 */
export function TierBoxes({ render }: { render: (height: number) => ReactNode }) {
  return (
    <div className="gal-stack" style={{ ...WIDE, gap: 12 }}>
      {[300, 120, 40].map((height) => (
        <div key={height} className="gal-stack" style={{ gap: 4, width: '100%' }}>
          <span className="gal-cap" style={CAP}>
            外框 {height}px
          </span>
          <div
            data-gallery-tier={height}
            style={{
              width: '100%',
              height,
              overflow: 'hidden',
              border: '1px dashed var(--k-separable-tertiary-borderColor)',
            }}
          >
            {render(height)}
          </div>
        </div>
      ))}
    </div>
  )
}

/** 最坏情况：一组固定的格子，每格一张图，标题写这一格压的是什么。 */
export function WorstCases({ cases }: { cases: readonly { name: string; node: ReactNode }[] }) {
  return (
    <div className="gal-stack" style={{ ...WIDE, gap: 16 }} data-gallery-worst="">
      {cases.map((item) => (
        <div key={item.name} className="gal-stack" style={{ gap: 4, width: '100%' }}>
          <span className="gal-cap" style={CAP}>
            {item.name}
          </span>
          {item.node}
        </div>
      ))}
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="gal-note">{children}</p>
}

// —— KpiChart ——

const KPI_N = 40
const KPI_TIMES = timesOf(KPI_N)
const KPI_LABELS = KPI_TIMES.map((_, i) => dayText(i))
const [KPI_A, KPI_B, KPI_C] = worstSeriesValues(3, KPI_N, 31)
const KPI_EQUITY = KPI_A!.map((v) => 100_000 + v * 1800)
const KPI_DD = KPI_EQUITY.map((v, i) => v / Math.max(...KPI_EQUITY.slice(0, i + 1)) - 1)
const KPI_SHARPE = KPI_C!.map((v) => 1 + v / 6)
const kpiSeries = (gap: boolean) => [
  { key: 'a', label: '双均线', values: gap ? holed(KPI_A!, 12, 6) : KPI_A!, format: (v: number) => v.toFixed(2) },
  { key: 'b', label: '突破', values: KPI_B!, format: (v: number) => v.toFixed(2) },
  { key: 'c', label: '均值回归', values: gap ? holed(KPI_C!, 25, 1) : KPI_C!, format: (v: number) => v.toFixed(2) },
]

export function KpiChartContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<TooltipMode>('nearest')
  const [gap, setGap] = useState('break')
  const worstNames = Array.from({ length: 20 }, (_, i) => worstSeriesName(i))
  const worstValues = worstSeriesValues(20, KPI_N, 9)
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <KpiChart
            title="三个策略（示例）"
            label="示例：KPI 图的三种状态"
            value="1.42"
            labels={KPI_LABELS}
            series={phase === 'empty' ? [] : kpiSeries(false)}
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="提示框与缺数据">
        <div className="gal-stack" style={WIDE}>
          <Controls>
            <ModePicker mode={mode} onChange={setMode} />
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <KpiChart
            title="三个策略（示例）"
            label="示例：提示框模式与缺数据"
            labels={KPI_LABELS}
            series={kpiSeries(true)}
            tooltipMode={mode}
            gaps={gapOf(gap)}
            legend={LEGEND}
            emptyText="还没有数据"
          />
          <Note>
            双均线第 13–18 天缺 6 个点，均值回归第 26 天缺 1 个点。nearest 只给离指针最近的一条；maxGap: 2 只连上 1
            个点的缺口。
          </Note>
        </div>
      </Row>
      <Row name="两种单位">
        <div className="gal-stack" style={WIDE}>
          <KpiChart
            title="权益与回撤（示例）"
            label="示例：左轴元、右轴百分比"
            labels={KPI_LABELS}
            series={[
              {
                key: 'eq',
                label: '权益',
                unit: '元',
                values: KPI_EQUITY,
                format: (v) => Math.round(v).toLocaleString('en-US'),
              },
              { key: 'dd', label: '回撤', unit: '%', values: KPI_DD, format: (v) => `${(v * 100).toFixed(1)}%` },
              { key: 'sr', label: '滚动夏普', unit: '倍', values: KPI_SHARPE, format: (v) => v.toFixed(2) },
            ]}
            emptyText="还没有数据"
          />
          <Note>
            第一种单位（元）在左轴、第二种（%）在右轴，两根轴顶上各写单位。第三种（倍，滚动夏普）不画，开发时控制台有一条警告。
          </Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={WIDE}>
          <KpiChart
            title="权益（示例）"
            label="示例：联动组里的第一张"
            labels={KPI_LABELS}
            times={KPI_TIMES}
            linkGroup="kpi-link-demo"
            series={[
              { key: 'eq', label: '权益', values: KPI_EQUITY, format: (v) => Math.round(v).toLocaleString('en-US') },
            ]}
            format={(v) => Math.round(v).toLocaleString('en-US')}
            height={120}
            emptyText="还没有数据"
          />
          <KpiChart
            title="回撤与夏普（示例）"
            label="示例：联动组里的第二张"
            labels={KPI_LABELS}
            times={KPI_TIMES}
            linkGroup="kpi-link-demo"
            scale="normalized"
            series={[
              { key: 'dd', label: '回撤', values: KPI_DD, format: (v) => `${(v * 100).toFixed(1)}%` },
              { key: 'sr', label: '滚动夏普', values: KPI_SHARPE, format: (v) => v.toFixed(2) },
            ]}
            height={120}
            emptyText="还没有数据"
          />
          <Note>在一张上移动指针：另一张同一时刻画线、圆点跟着走，左上角写那一天的读数，不出浮窗。</Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes
          render={() => (
            <KpiChart
              title="三个策略（示例）"
              label="示例：外框定高"
              labels={KPI_LABELS}
              series={kpiSeries(false)}
              legend={LEGEND}
              height="fill"
              emptyText="还没有数据"
            />
          )}
        />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 条序列，每条名字 40 个字',
              node: (
                <KpiChart
                  title={worstSeriesName(0)}
                  label="最坏情况：20 条序列"
                  labels={KPI_LABELS}
                  series={worstNames.map((name, i) => ({ key: name, label: name, values: worstValues[i]! }))}
                  legend={LEGEND}
                  emptyText="还没有数据"
                />
              ),
            },
            {
              name: '整段缺数据（中间 30 个点都是 null）',
              node: (
                <KpiChart
                  title="权益"
                  label="最坏情况：整段缺数据"
                  labels={KPI_LABELS}
                  series={[{ key: 'eq', label: '权益', values: holed(KPI_A!, 5, 30) }]}
                  emptyText="还没有数据"
                />
              ),
            },
            {
              name: '单个点',
              node: (
                <KpiChart
                  title="权益"
                  label="最坏情况：单个点"
                  labels={['01-05']}
                  series={[{ key: 'eq', label: '权益', values: [1.18] }]}
                  emptyText="还没有数据"
                />
              ),
            },
            {
              name: '全是 null（空态）',
              node: (
                <KpiChart
                  title="权益"
                  label="最坏情况：全是 null"
                  labels={KPI_LABELS}
                  series={[{ key: 'eq', label: '权益', values: KPI_A!.map(() => null) }]}
                  emptyText="还没有数据"
                  emptyDescription="这段时间这个账户没有成交"
                />
              ),
            },
            {
              name: '出错（原始错误很长）',
              node: (
                <KpiChart
                  title="权益"
                  label="最坏情况：出错"
                  labels={KPI_LABELS}
                  series={[]}
                  emptyText="还没有数据"
                  error={{
                    ...errorOf(),
                    detail:
                      'GET /api/v2/accounts/demo-account-0001/equity?from=2026-01-05&to=2026-02-13&interval=1d 504 Gateway Timeout (upstream: quote-gateway-ap-east-1b)',
                  }}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— SeasonalChart ——

const SEASONAL_LABELS = {
  chart: '季节性图',
  legend: '年份',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  empty: '没有数据',
  other: (count: number) => `其他（${count}）`,
  hint: 'Alt 加点只看这一年',
}
const SEASONAL_FOUR = worstSeasonalYears(4, 2022)
const SEASONAL_HOLED = SEASONAL_FOUR.map((entry, i) =>
  i === 3
    ? { ...entry, points: entry.points.map((p, k) => (k >= 20 && k < 32 ? { ...p, pct: null } : p)) }
    : i === 2
      ? { ...entry, points: entry.points.map((p, k) => (k === 40 ? { ...p, pct: null } : p)) }
      : entry,
)

export function SeasonalChartContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<TooltipMode>('nearest')
  const [gap, setGap] = useState('break')
  const { emptyText: _, ...status } = statusOf(phase)
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <SeasonalChart
            years={phase === 'empty' ? [] : SEASONAL_FOUR}
            labels={SEASONAL_LABELS}
            height={180}
            {...status}
          />
        </div>
      </Row>
      <Row name="提示框与缺数据">
        <div className="gal-stack" style={WIDE}>
          <Controls>
            <ModePicker mode={mode} onChange={setMode} />
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <SeasonalChart
            years={SEASONAL_HOLED}
            labels={SEASONAL_LABELS}
            height={180}
            tooltipMode={mode}
            gaps={gapOf(gap)}
          />
          <Note>2025 年 4 月到 6 月缺 12 个点，2024 年 8 月缺 1 个点。不接联动：横轴是一年里的第几天，不是时刻。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 年（第 8 年起折进「其他」）',
              node: <SeasonalChart years={worstSeasonalYears(20)} labels={SEASONAL_LABELS} height={180} />,
            },
            {
              name: '一年只剩两个有数的点，其余全是 null',
              node: (
                <SeasonalChart
                  years={[
                    {
                      year: 2026,
                      points: SEASONAL_FOUR[0]!.points.map((p, k) => (k === 3 || k === 50 ? p : { ...p, pct: null })),
                    },
                  ]}
                  labels={SEASONAL_LABELS}
                  height={180}
                />
              ),
            },
            {
              name: '每年只有一个点（空态）',
              node: (
                <SeasonalChart
                  years={[{ year: 2026, points: [{ day: 3, pct: 0 }] }]}
                  labels={SEASONAL_LABELS}
                  height={180}
                />
              ),
            },
            {
              name: '出错',
              node: <SeasonalChart years={[]} labels={SEASONAL_LABELS} height={180} error={errorOf()} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— EquityCurve 与 UnderwaterChart ——

const EQ_LABELS = {
  drawdown: '回撤',
  time: '时刻',
  scale: { group: '纵轴', linear: '线性', log: '对数' },
  brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
  actions: ACTIONS,
}
const UW_LABELS = {
  drawdown: '回撤',
  maxDrawdown: '最大回撤',
  fall: '前高到谷底',
  recovery: '恢复',
  notRecovered: '尚未恢复',
  noDrawdown: '没有回撤',
}
const thousands = (value: number) => Math.round(value).toLocaleString('en-US')
const WEEK = 7 * DAY
const atWeek = (weeks: number) => DEMO_RANGE[0] + weeks * WEEK
/** 事件：分类序号对应 series-1..7（同「图上事件标记」）；第 40 周同一时刻两类，圆点外一圈细环。 */
const EQ_EVENTS: AnnotationEvent[] = [
  { key: 'p1', time: atWeek(12), track: 'trade', label: '调仓：加了两只', category: 0 },
  { key: 'p2', time: atWeek(40), track: 'trade', label: '调仓：减仓', category: 0 },
  { key: 'p3', time: atWeek(40), track: 'trade', label: '风控：降杠杆', category: 1 },
  { key: 'p4', time: atWeek(40), track: 'trade', label: '风控：止损一只', category: 1 },
  { key: 'n1', time: atWeek(66), track: 'news', label: '政策：降准', category: 2 },
  { key: 'n2', time: atWeek(90), end: atWeek(104), track: 'news', label: '财报季', category: 3 },
]
const EQ_TRACKS = [
  { key: 'trade', label: '操作' },
  { key: 'news', label: '新闻' },
]
const nullPoint = (point: EquityCurveInputPoint): EquityCurveInputPoint => ({
  ...point,
  equity: null,
  drawdown: null,
  equityText: '—',
  drawdownText: '—',
})
const eqHoled = (from: number, length: number) =>
  DEMO_EQUITY.map((p, i) => (i >= from && i < from + length ? nullPoint(p) : p))

function equity(extra: Partial<Parameters<typeof EquityCurve>[0]> = {}) {
  return (
    <EquityCurve
      points={DEMO_EQUITY}
      title="权益曲线"
      name="权益"
      label="示例：权益曲线"
      axis={thousands}
      formatTime={dateText}
      labels={EQ_LABELS}
      {...extra}
    />
  )
}

export function underwater(extra: Partial<Parameters<typeof UnderwaterChart>[0]> = {}) {
  return (
    <UnderwaterChart
      points={DEMO_UNDERWATER}
      title="水下回撤"
      label="示例：水下回撤"
      xDomain={DEMO_RANGE}
      formatTime={dateText}
      formatPercent={pct1}
      formatDuration={duration}
      labels={UW_LABELS}
      actionLabels={ACTIONS}
      tableLabel="回撤表"
      tableHead={['日期', '回撤']}
      {...extra}
    />
  )
}

export function EquityCurveContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<TooltipMode>('shared')
  const bench = DEMO_EQUITY.map((_, i) => 100_000 + i * 220)
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 760 }}>
          <Controls>{picker}</Controls>
          {equity({ points: phase === 'empty' ? [] : DEMO_EQUITY, ...statusOf(phase) })}
        </div>
      </Row>
      <Row name="图例、提示框、标注轨道">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 760 }}>
          <Controls>
            <ModePicker mode={mode} onChange={setMode} />
          </Controls>
          {equity({
            benchmark: { name: '基准', values: bench },
            legend: LEGEND,
            tooltipMode: mode,
            annotations: { events: EQ_EVENTS, tracks: EQ_TRACKS, label: '事件轨道' },
          })}
          <Note>
            图例点「回撤」收起下区、点「基准」收起虚线；nearest
            只在权益与基准里挑离指针近的那条。事件轨道在回撤区与横轴之间，颜色是分类（series-1..4），第 40
            周两类合在一个圆里、外面一圈细环。
          </Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 760 }}>
          {equity({ linkGroup: 'eq-page-link' })}
          {underwater({ linkGroup: 'eq-page-link' })}
          <Note>在一张上移动指针：另一张同一时刻画线，左上角写那一刻的权益与回撤（不出浮窗）。</Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes
          render={() =>
            equity({
              height: 'fill',
              legend: LEGEND,
              annotations: { events: EQ_EVENTS, tracks: EQ_TRACKS, label: '事件轨道' },
            })
          }
        />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '名字 40 个字、整段缺数据（第 20 至 79 周）',
              node: equity({
                title: worstSeriesName(0),
                name: worstSeriesName(1),
                benchmark: { name: worstSeriesName(2), values: bench },
                points: eqHoled(20, 60),
                legend: LEGEND,
              }),
            },
            { name: '单个点', node: equity({ points: DEMO_EQUITY.slice(0, 1) }) },
            {
              name: '全是 null（空态）',
              node: equity({ points: eqHoled(0, DEMO_EQUITY.length), emptyText: '还没有成交' }),
            },
            { name: '出错', node: equity({ points: [], error: errorOf() }) },
          ]}
        />
      </Row>
    </>
  )
}

export function UnderwaterChartContract() {
  const [phase, picker] = usePhase()
  const [gap, setGap] = useState('break')
  const holed = DEMO_UNDERWATER.map((p, i) => ((i >= 30 && i < 38) || i === 70 ? { ...p, drawdown: null } : p))
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 760 }}>
          <Controls>{picker}</Controls>
          {underwater({ points: phase === 'empty' ? [] : DEMO_UNDERWATER, ...statusOf(phase) })}
        </div>
      </Row>
      <Row name="缺数据">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 760 }}>
          <Controls>
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          {underwater({ points: holed, gaps: gapOf(gap) })}
          <Note>
            第 30 至 37 周缺 8 个点、第 70 周缺 1
            个。最大回撤段只在有数的点里找。只有一条序列，提示框两种模式结果相同，不另设。
          </Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes render={() => underwater({ height: 'fill' })} />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '标题 40 个字、整段缺数据（中间 60 周）',
              node: underwater({
                title: worstSeriesName(3),
                points: DEMO_UNDERWATER.map((p, i) => (i >= 20 && i < 80 ? { ...p, drawdown: null } : p)),
              }),
            },
            { name: '单个点', node: underwater({ points: DEMO_UNDERWATER.slice(5, 6), xDomain: undefined }) },
            { name: '空', node: underwater({ points: [], emptyText: '还没有回撤数据' }) },
            { name: '出错', node: underwater({ points: [], error: errorOf() }) },
          ]}
        />
      </Row>
    </>
  )
}

// —— BrushChart ——

const BRUSH_N = 120
const BRUSH_VALUES = worstSeriesValues(1, BRUSH_N, 41)[0]!.map((v) => 1000 + v * 20)
const BRUSH_TIMES = timesOf(BRUSH_N)
const brushProps = {
  label: '示例权益',
  formatX: dayText,
  formatValue: (v: number) => v.toFixed(0),
  labels: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
  actionLabels: ACTIONS,
  tableLabel: '示例权益的表格视图',
  tableHead: ['日期', '权益'],
}

export function BrushChartContract() {
  const [phase, picker] = usePhase()
  const [gap, setGap] = useState('break')
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <BrushChart {...brushProps} values={phase === 'empty' ? [] : BRUSH_VALUES} {...statusOf(phase)} />
        </div>
      </Row>
      <Row name="缺数据">
        <div className="gal-stack" style={WIDE}>
          <Controls>
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <BrushChart
            {...brushProps}
            values={holed(holed(BRUSH_VALUES, 30, 10), 80, 2)}
            gaps={gapOf(gap)}
            defaultValue={[20, 100]}
          />
          <Note>第 31 至 40 天缺 10 个点、第 81 至 82 天缺 2 个；主图与概览条用同一种画法。</Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={WIDE}>
          <BrushChart
            {...brushProps}
            values={BRUSH_VALUES}
            times={BRUSH_TIMES}
            linkGroup="brush-link-demo"
            height={120}
          />
          <BrushChart
            {...brushProps}
            label="示例基准"
            values={worstSeriesValues(1, BRUSH_N, 43)[0]!.map((v) => 1000 + v * 12)}
            times={BRUSH_TIMES}
            linkGroup="brush-link-demo"
            height={120}
          />
          <Note>联动的是时刻：一张拖了窗口、另一张没拖，时刻落在窗口外的那张不画线也不写读数。</Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes render={() => <BrushChart {...brushProps} values={BRUSH_VALUES} height="fill" />} />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '名字 40 个字、整段缺数据（中间 80 个点）',
              node: <BrushChart {...brushProps} label={worstSeriesName(4)} values={holed(BRUSH_VALUES, 20, 80)} />,
            },
            { name: '单个点', node: <BrushChart {...brushProps} values={[1000]} minSpan={1} /> },
            { name: '空', node: <BrushChart {...brushProps} values={[]} emptyText="还没有数据" /> },
            { name: '出错', node: <BrushChart {...brushProps} values={[]} error={errorOf()} /> },
          ]}
        />
      </Row>
    </>
  )
}

// —— HorizonChart ——

const HZ_N = 48
const HZ_TIMES = timesOf(HZ_N)
const hzRows = (count: number, names?: (i: number) => string): HorizonRow[] =>
  worstSeriesValues(count, HZ_N, 51).map((values, i) => ({
    key: `r${i}`,
    label: names ? names(i) : (['AAA', 'BBB', 'CCC', 'DDD'][i] ?? `R${i}`),
    values: values.map((v) => +(v / 3).toFixed(3)),
  }))
const HZ_ROWS = hzRows(4)
const pctText = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
const hzProps = {
  label: '示例：日内收益',
  formatValue: pctText,
  formatX: (i: number) => dayText(i),
  actionLabels: ACTIONS,
  tableLabel: '日内收益（表格视图）',
  tableXHead: '时点',
}

export function HorizonChartContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<TooltipMode>('shared')
  const [gap, setGap] = useState('break')
  const holedRows = HZ_ROWS.map((row, i) =>
    i === 1
      ? { ...row, values: holed(row.values as number[], 10, 8) }
      : i === 2
        ? { ...row, values: holed(row.values as number[], 30, 1) }
        : row,
  )
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <HorizonChart {...hzProps} rows={phase === 'empty' ? [] : HZ_ROWS} {...statusOf(phase)} />
        </div>
      </Row>
      <Row name="提示框与缺数据">
        <div className="gal-stack" style={WIDE}>
          <Controls>
            <ModePicker mode={mode} onChange={setMode} />
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <HorizonChart {...hzProps} rows={holedRows} tooltipMode={mode} gaps={gapOf(gap)} />
          <Note>BBB 缺 8 个点、CCC 缺 1 个；缺的那格右边一列写「—」。shared 在指针那一行出一个窗，列出全部行。</Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={WIDE}>
          <HorizonChart {...hzProps} rows={HZ_ROWS.slice(0, 2)} times={HZ_TIMES} linkGroup="hz-link-demo" />
          <HorizonChart {...hzProps} rows={HZ_ROWS.slice(2)} times={HZ_TIMES} linkGroup="hz-link-demo" />
          <Note>联动的一方不出窗：每行画线，右边一列与读数行就是那一刻的值（右边一列本来就是这张图的读数位）。</Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 行，每行名字 40 个字',
              node: <HorizonChart {...hzProps} rows={hzRows(20, worstSeriesName)} rowHeight={16} />,
            },
            {
              name: '一行整段缺数据（中间 40 个点）',
              node: (
                <HorizonChart
                  {...hzProps}
                  rows={[{ ...HZ_ROWS[0]!, values: holed(HZ_ROWS[0]!.values as number[], 4, 40) }, HZ_ROWS[1]!]}
                />
              ),
            },
            { name: '单个点', node: <HorizonChart {...hzProps} rows={[{ key: 'a', label: 'AAA', values: [1.2] }]} /> },
            { name: '空', node: <HorizonChart {...hzProps} rows={[]} emptyText="还没有数据" /> },
            { name: '出错', node: <HorizonChart {...hzProps} rows={[]} error={errorOf()} /> },
          ]}
        />
      </Row>
    </>
  )
}

// —— VintageSeries ——

const pad2 = (n: number) => String(n).padStart(2, '0')
const month = (at: number) => `${new Date(at).getUTCFullYear()}-${pad2(new Date(at).getUTCMonth() + 1)}`
const vintageObs = (count: number, from = 2025): VintageObservation[] =>
  Array.from({ length: count }, (_, i) => {
    const period = Date.UTC(from, i + 1, 0)
    const truth = 2.4 + Math.sin(i / 2)
    return {
      period,
      releases: [
        { at: period + 14 * DAY, value: +(truth + 0.3).toFixed(2), note: '首次发布' },
        { at: period + 45 * DAY, value: +truth.toFixed(2), note: '第二次修订' },
      ],
    }
  })
const VINTAGE_LABELS = {
  chart: '示例：某虚构指标同比',
  mode: '看哪条线',
  known: '当时已知值',
  latest: '最新修订值',
  both: '两条都看',
  revisions: '修订幅度（最新 − 首次）',
  revision: '累计修订',
  notYet: '还没发布',
  stats: { revised: '修订过的期', meanAbs: '平均绝对修订', bias: '平均修订方向', largest: '最大一次' },
  empty: '没有数据',
}
const vintageProps = {
  labels: VINTAGE_LABELS,
  formatPeriod: month,
  formatAt: (at: number) => new Date(at).toISOString().slice(0, 10),
  formatValue: (value: number) => `${value.toFixed(2)}%`,
  formatDelta: (delta: number) => `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`,
  actionLabels: ACTIONS,
  tableLabel: '发布值明细表',
  tableHead: ['统计期', '发布时刻', '值', '较上次', '较首次'],
}

export function VintageSeriesContract() {
  const [phase, picker] = usePhase()
  const { emptyText: _, ...status } = statusOf(phase)
  const obs = vintageObs(12)
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 880 }}>
          <Controls>{picker}</Controls>
          <VintageSeries {...vintageProps} observations={phase === 'empty' ? [] : obs} chartHeight={180} {...status} />
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={{ ...WIDE, maxWidth: 880 }}>
          <VintageSeries {...vintageProps} observations={obs} chartHeight={140} linkGroup="vs-link-demo" />
          <VintageSeries
            {...vintageProps}
            observations={obs.map((o) => ({
              ...o,
              releases: o.releases.map((r) => ({ ...r, value: r.value * 1.4 - 1 })),
            }))}
            chartHeight={140}
            linkGroup="vs-link-demo"
          />
          <Note>按统计期（period 的时刻）对齐；联动的一方在左上角写当时已知值与最新修订值。</Note>
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes render={() => <VintageSeries {...vintageProps} observations={obs} chartHeight="fill" />} />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '120 期（发布点超过 72 期不画点）',
              node: <VintageSeries {...vintageProps} observations={vintageObs(120, 2016)} chartHeight={160} />,
            },
            {
              name: '单个期',
              node: <VintageSeries {...vintageProps} observations={vintageObs(1)} chartHeight={160} />,
            },
            { name: '空', node: <VintageSeries {...vintageProps} observations={[]} chartHeight={160} /> },
            {
              name: '出错',
              node: <VintageSeries {...vintageProps} observations={[]} chartHeight={160} error={errorOf()} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

// —— QuantileLayers ——

const QL_N = 31
const QL_TIMES = Array.from({ length: QL_N }, (_, i) => Date.UTC(2024, i, 1))
const qlX = (i: number) => `${2024 + Math.floor(i / 12)}-${pad2(1 + (i % 12))}`
const qlLayers = (count: number, names?: (i: number) => string) =>
  worstSeriesValues(count, QL_N, 61).map((values, i) => ({
    rank: i + 1,
    label: names ? names(i) : `Q${i + 1}`,
    points: values.map((v, k) => +(v * 1.5 + (i - (count - 1) / 2) * k * 0.4).toFixed(2)),
  }))
const QL_LABELS = {
  chart: '示例：因子分层累计收益',
  actions: ACTIONS,
  x: '日期',
  layers: '分层',
  table: '分层累计收益表',
  monotonicPass: '通过',
  monotonicFail: '未通过',
  monotonic: '单调性',
  tooMany: '分层多于 10，不画线。',
}
const lsOf = (layers: { points: readonly (number | null)[] }[]) =>
  layers.at(-1)!.points.map((v, i) => {
    const low = layers[0]!.points[i]
    return v === null || low === null || low === undefined ? null : +(v - low).toFixed(2)
  })
const qlProps = {
  longShortLabel: 'Q5−Q1',
  labels: QL_LABELS,
  formatValue: (value: number) => ({ value: value.toFixed(1), unit: '%' }),
  formatX: qlX,
  stats: [{ key: 'n', label: '样本', value: '31 期' }],
  height: 200,
}

export function QuantileLayersContract() {
  const [phase, picker] = usePhase()
  const [mode, setMode] = useState<TooltipMode>('nearest')
  const [gap, setGap] = useState('break')
  const layers = qlLayers(5)
  const holedLayers = layers.map((layer, i) =>
    i === 2
      ? { ...layer, points: holed(layer.points, 8, 6) }
      : i === 4
        ? { ...layer, points: holed(layer.points, 20, 1) }
        : layer,
  )
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <QuantileLayers
            {...qlProps}
            layers={phase === 'empty' ? [] : layers}
            longShort={phase === 'empty' ? [] : lsOf(layers)}
            {...statusOf(phase)}
          />
        </div>
      </Row>
      <Row name="提示框与缺数据">
        <div className="gal-stack" style={WIDE}>
          <Controls>
            <ModePicker mode={mode} onChange={setMode} />
            <GapPicker gap={gap} onChange={setGap} />
          </Controls>
          <QuantileLayers
            {...qlProps}
            layers={holedLayers}
            longShort={lsOf(holedLayers)}
            tooltipMode={mode}
            gaps={gapOf(gap)}
          />
          <Note>Q3 缺 6 期、Q5 缺 1 期（多空差跟着缺）。分层是序数，不用共用图例，层按钮管悬停与锁定。</Note>
        </div>
      </Row>
      <Row name="十字线联动">
        <div className="gal-stack" style={WIDE}>
          <QuantileLayers
            {...qlProps}
            layers={layers}
            longShort={lsOf(layers)}
            times={QL_TIMES}
            linkGroup="ql-link-demo"
            height={150}
          />
          <KpiChart
            title="多空差（示例）"
            label="示例：和分层图联动"
            labels={QL_TIMES.map((_, i) => qlX(i))}
            times={QL_TIMES}
            linkGroup="ql-link-demo"
            series={[{ key: 'ls', label: 'Q5−Q1', values: lsOf(layers), format: (v) => `${v.toFixed(1)}%` }]}
            height={100}
            emptyText="还没有数据"
          />
        </div>
      </Row>
      <Row name="变矮三档">
        <TierBoxes
          render={() => <QuantileLayers {...qlProps} layers={layers} longShort={lsOf(layers)} height="fill" />}
        />
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '10 层，每层名字 40 个字',
              node: (
                <QuantileLayers {...qlProps} layers={qlLayers(10, worstSeriesName)} longShort={lsOf(qlLayers(10))} />
              ),
            },
            {
              name: '整段缺数据（中间 20 期）',
              node: (
                <QuantileLayers
                  {...qlProps}
                  layers={layers.map((layer) => ({ ...layer, points: holed(layer.points, 5, 20) }))}
                  longShort={holed(lsOf(layers) as number[], 5, 20)}
                />
              ),
            },
            {
              name: '单个点',
              node: (
                <QuantileLayers
                  {...qlProps}
                  layers={layers.map((layer) => ({ ...layer, points: layer.points.slice(0, 1) }))}
                  longShort={[0]}
                />
              ),
            },
            { name: '空', node: <QuantileLayers {...qlProps} layers={[]} longShort={[]} emptyText="还没有分层结果" /> },
            { name: '出错', node: <QuantileLayers {...qlProps} layers={[]} longShort={[]} error={errorOf()} /> },
          ]}
        />
      </Row>
    </>
  )
}

// —— Ridgeline 与 SlopeChart（只接三种状态） ——

const ridgeView = { actionLabels: ACTIONS, tableLabel: '分布表', tableHead: ['分组', '说明'] }
const ridgeGroups = (count: number, names?: (i: number) => string) =>
  worstSeriesValues(count, 200, 71).map((values, i) => ({
    id: `g${i}`,
    label: names ? names(i) : `第 ${i + 1} 层`,
    values: values.map((v) => v / 4 + i * 0.3),
  }))
const describeRidge = (group: { label: string }, stats: { median: number; n: number }) =>
  `${group.label}：中位数 ${stats.median.toFixed(2)} %，${stats.n} 个`

export function RidgelineContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <Ridgeline
            {...ridgeView}
            groups={phase === 'empty' ? [] : ridgeGroups(4)}
            label="示例：分层收益分布"
            describe={describeRidge}
            {...statusOf(phase)}
          />
          <Note>
            只接三种状态：每条左侧直接写名字（不用图例），没有提示窗（读数行写整句），图按宽度等比缩放（没有定高外框，不分三档），横轴是数值不是时刻（不联动）。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 组，每组名字 40 个字',
              node: (
                <Ridgeline
                  {...ridgeView}
                  groups={ridgeGroups(20, worstSeriesName)}
                  label="最坏情况"
                  describe={describeRidge}
                  rowHeight={20}
                />
              ),
            },
            {
              name: '一组只有一个数',
              node: (
                <Ridgeline
                  {...ridgeView}
                  groups={[{ id: 'one', label: '只有一个', values: [0.4] }, ...ridgeGroups(2)]}
                  label="最坏情况：单个数"
                  describe={describeRidge}
                />
              ),
            },
            {
              name: '空',
              node: (
                <Ridgeline {...ridgeView} groups={[]} label="空" describe={describeRidge} emptyText="还没有分布数据" />
              ),
            },
            {
              name: '出错',
              node: <Ridgeline {...ridgeView} groups={[]} label="出错" describe={describeRidge} error={errorOf()} />,
            },
          ]}
        />
      </Row>
    </>
  )
}

const slopeView = { actionLabels: ACTIONS, tableLabel: '前后对比表', tableHead: ['名称', '前', '后', '说明'] }
const slopeItems = (count: number, names?: (i: number) => string) =>
  worstSeriesValues(1, count * 2, 81)[0]!.reduce<{ id: string; label: string; before: number; after: number }[]>(
    (out, _, i, all) =>
      i % 2 === 0
        ? [
            ...out,
            {
              id: `s${i}`,
              label: names ? names(i / 2) : `示例 ${i / 2 + 1}`,
              before: +(10 + all[i]!).toFixed(1),
              after: +(10 + all[i + 1]!).toFixed(1),
            },
          ]
        : out,
    [],
  )
const describeSlope = (item: { label: string; before: number; after: number }, change: number) =>
  `${item.label}：${item.before}% 到 ${item.after}%，变化 ${change.toFixed(1)}`

export function SlopeChartContract() {
  const [phase, picker] = usePhase()
  return (
    <>
      <Row name="三种状态">
        <div className="gal-stack" style={WIDE}>
          <Controls>{picker}</Controls>
          <SlopeChart
            {...slopeView}
            items={phase === 'empty' ? [] : slopeItems(6)}
            label="示例：再平衡前后权重"
            columns={{ before: '调整前', after: '调整后' }}
            formatValue={(v) => `${v} %`}
            describe={describeSlope}
            {...statusOf(phase)}
          />
          <Note>
            只接三种状态：两侧直接写名字、没有提示窗、图按宽度等比缩放、只有前后两个值（缺一个画不出斜线）、没有时间轴。
          </Note>
        </div>
      </Row>
      <Row name="最坏情况">
        <WorstCases
          cases={[
            {
              name: '20 项，每项名字 40 个字',
              node: (
                <SlopeChart
                  {...slopeView}
                  items={slopeItems(20, worstSeriesName)}
                  label="最坏情况"
                  columns={{ before: '调整前', after: '调整后' }}
                  formatValue={(v) => `${v} %`}
                  describe={describeSlope}
                />
              ),
            },
            {
              name: '单项',
              node: (
                <SlopeChart
                  {...slopeView}
                  items={slopeItems(1)}
                  label="单项"
                  columns={{ before: '调整前', after: '调整后' }}
                  describe={describeSlope}
                />
              ),
            },
            {
              name: '空',
              node: (
                <SlopeChart
                  {...slopeView}
                  items={[]}
                  label="空"
                  columns={{ before: '调整前', after: '调整后' }}
                  describe={describeSlope}
                  emptyText="这次再平衡没有调整"
                />
              ),
            },
            {
              name: '出错',
              node: (
                <SlopeChart
                  {...slopeView}
                  items={[]}
                  label="出错"
                  columns={{ before: '调整前', after: '调整后' }}
                  describe={describeSlope}
                  error={errorOf()}
                />
              ),
            },
          ]}
        />
      </Row>
    </>
  )
}
