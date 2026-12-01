// SPDX-License-Identifier: MIT
// 图表契约接入 1（#288）：十个时间序列类的件接上三种状态、缺数据、双纵轴、标注轨道。单测只看静态结构（指针与联动的手感在文档站里亲手走）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vite-plus/test'
import { chartStatus } from '../lib/chart/chart-kit/chart-status.ts'
import { BrushChart } from './brush-chart.tsx'
import { EquityCurve, type EquityCurveInputPoint } from './equity-curve.tsx'
import { HorizonChart } from './horizon-chart.tsx'
import { KpiChart } from './kpi-chart.tsx'
import { QuantileLayers } from './quantile-layers.tsx'
import { Ridgeline } from './ridgeline.tsx'
import { SlopeChart } from './slope-chart.tsx'
import { UnderwaterChart } from './underwater-chart.tsx'

const actions = { group: 'Tools', table: 'Table', exportCsv: 'Export', fullscreen: 'Full screen' }
const view = { actionLabels: actions, tableLabel: 'Table', tableHead: ['x', 'y'] }
const ERROR = { title: 'Failed', description: 'No answer', retryLabel: 'Retry', onRetry: () => {} }

describe('chartStatus', () => {
  it('出错 > 加载 > 没数据；没给 emptyText 时没数据是 bare（照旧不画）', () => {
    expect(chartStatus({ error: ERROR, loading: true }, true)).toMatchObject({ state: 'error', covered: true })
    expect(chartStatus({ loading: true }, false)).toMatchObject({ state: 'loading', ready: false })
    expect(chartStatus({}, false)).toMatchObject({ state: 'empty', bare: true, covered: false })
    expect(chartStatus({ emptyText: 'None' }, false)).toMatchObject({ state: 'empty', bare: false, covered: true })
    expect(chartStatus({}, true)).toMatchObject({ state: null, ready: true })
  })
})

describe('KpiChart：纵轴单位', () => {
  const series = [
    { key: 'eq', label: 'Equity', values: [1, 2, 3], unit: 'USD' },
    { key: 'dd', label: 'Drawdown', values: [0, -0.1, -0.05], unit: '%' },
    // 键要跟别的测试不重：warnDroppedUnits 按「件名 + 被丢的键」在模块级去重，单测不隔离，撞键就不再警告。
    { key: 'sr-units-test', label: 'Sharpe', values: [1, 1.2, 1.1], unit: 'x' },
  ]
  it('第二种单位出右轴与单位字；第三种不画、开发时警告；不写单位时没有右轴', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const html = renderToStaticMarkup(
      <KpiChart title="t" label="l" labels={['a', 'b', 'c']} series={series} emptyText="none" />,
    )
    expect(html).toContain('data-axes="dual"')
    expect(html).toContain('data-slot="kpi-rtick"')
    expect(html.match(/data-slot="kpi-line"/g)).toHaveLength(2)
    expect(html).not.toContain('data-key="sr-units-test"')
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
    const plain = renderToStaticMarkup(
      <KpiChart
        title="t"
        label="l"
        labels={['a', 'b', 'c']}
        series={series.map(({ unit: _, ...line }) => line)}
        emptyText="none"
      />,
    )
    expect(plain).not.toContain('kpi-rtick')
    expect(plain.match(/data-slot="kpi-line"/g)).toHaveLength(3)
  })

  it('缺数据：被缺口隔开的单个点补圆点', () => {
    const html = renderToStaticMarkup(
      <KpiChart
        title="t"
        label="l"
        labels={['a', 'b', 'c', 'd', 'e']}
        series={[{ key: 'eq', label: 'Equity', values: [1, null, 3, null, 5] }]}
        emptyText="none"
      />,
    )
    expect(html).toContain('data-slot="kpi-lone"')
  })
})

const point = (equity: number | null, i: number): EquityCurveInputPoint => ({
  time: i * 1000,
  equity,
  drawdown: equity === null ? null : 0,
  title: `#${i}`,
  equityText: String(equity),
  drawdownText: '0',
})
const EQ_LABELS = {
  drawdown: 'DD',
  time: 'Time',
  scale: { group: 'Scale', linear: 'Lin', log: 'Log' },
  brush: { start: 's', end: 'e', window: 'w' },
  actions,
}
const eq = (extra: Partial<Parameters<typeof EquityCurve>[0]> = {}) =>
  renderToStaticMarkup(
    <EquityCurve
      points={[0, 1, 2, 3].map((i) => point(100 + i, i))}
      title="Equity"
      name="Equity"
      label="Curve"
      axis={String}
      formatTime={String}
      labels={EQ_LABELS}
      {...extra}
    />,
  )

describe('EquityCurve', () => {
  it('出错盖在上区，不画线与概览条；没点但给了 emptyText 是空态', () => {
    const html = eq({ error: ERROR })
    expect(html).toContain('data-state="error"')
    expect(html).not.toContain('data-slot="equity-line"')
    expect(html).not.toContain('brush-strip')
    expect(eq({ points: [], emptyText: 'No runs' })).toContain('No runs')
    expect(eq({ points: [] })).toBe('')
  })

  it('共用图例替换头上的静态图例；标注轨道在回撤区与横轴之间', () => {
    const html = eq({
      legend: { group: 'Series' },
      annotations: { label: 'Events', events: [{ key: 'a', time: 1000, label: 'Deploy', category: 1 }] },
    })
    expect(html).toContain('data-slot="chart-legend"')
    expect(html).not.toContain('k-eq-key-line')
    const dd = html.indexOf('data-slot="equity-drawdown"')
    const ann = html.indexOf('data-slot="annotation-track"')
    const axis = html.indexOf('k-eq-xaxis')
    expect(dd).toBeLessThan(ann)
    expect(ann).toBeLessThan(axis)
    expect(html).toContain('--k-ann-cat:var(--series-2)')
  })
})

describe('其余几件的状态与缺数据', () => {
  it('UnderwaterChart：drawdown 为 null 时断开，最大回撤只在有数的点里找', () => {
    const html = renderToStaticMarkup(
      <UnderwaterChart
        {...view}
        points={[
          { time: 0, drawdown: 0 },
          { time: 1, drawdown: -0.1 },
          { time: 2, drawdown: null },
          { time: 3, drawdown: -0.3 },
          { time: 4, drawdown: 0 },
        ]}
        title="UW"
        label="UW"
        formatTime={String}
        formatPercent={String}
        formatDuration={String}
        labels={{
          drawdown: 'DD',
          maxDrawdown: 'Max',
          fall: 'Fall',
          recovery: 'Rec',
          notRecovered: 'Open',
          noDrawdown: 'None',
        }}
      />,
    )
    expect(html).toContain('Max -0.3')
    expect(html).not.toMatch(/NaN/)
  })

  it('BrushChart：加载时没有线与概览条；null 不出 NaN', () => {
    const props = {
      ...view,
      label: 'B',
      formatX: String,
      formatValue: String,
      labels: { start: 's', end: 'e', window: 'w' },
    }
    expect(renderToStaticMarkup(<BrushChart {...props} values={[1, 2, 3]} loading />)).not.toContain('brush-strip')
    expect(renderToStaticMarkup(<BrushChart {...props} values={[1, null, 3, 4]} />)).not.toMatch(/NaN/)
  })

  it('HorizonChart、QuantileLayers、Ridgeline、SlopeChart：出错都盖上状态', () => {
    const hz = renderToStaticMarkup(
      <HorizonChart
        actionLabels={actions}
        tableLabel="t"
        tableXHead="x"
        rows={[]}
        label="H"
        formatValue={String}
        error={ERROR}
      />,
    )
    expect(hz).toContain('data-state="error"')
    const ql = renderToStaticMarkup(
      <QuantileLayers
        layers={[{ rank: 1, label: 'Q1', points: [null, 0.1, null] }]}
        longShort={[null, null, null]}
        longShortLabel="LS"
        labels={{
          chart: 'c',
          actions,
          x: 'x',
          layers: 'l',
          table: 't',
          monotonicPass: 'ok',
          monotonicFail: 'no',
          monotonic: 'm',
          tooMany: 'many',
        }}
        formatValue={String}
        formatX={String}
        stats={[]}
      />,
    )
    expect(ql).toContain('data-slot="quantile-lone"')
    expect(
      renderToStaticMarkup(<Ridgeline {...view} groups={[]} label="R" describe={() => ''} error={ERROR} />),
    ).toContain('data-state="error"')
    expect(
      renderToStaticMarkup(
        <SlopeChart
          {...view}
          items={[]}
          label="S"
          columns={{ before: 'a', after: 'b' }}
          describe={() => ''}
          emptyText="None"
        />,
      ),
    ).toContain('None')
  })
})
