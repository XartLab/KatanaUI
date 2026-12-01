// SPDX-License-Identifier: MIT
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { CalendarHeatmap } from './calendar-heatmap.tsx'
import { ConnectedScatter } from './connected-scatter.tsx'
import { DistributionBars } from './distribution-bars.tsx'
import { MaeMfeScatter } from './mae-mfe-scatter.tsx'
import { MarketHeatmap } from './market-heatmap.tsx'
import { ParallelAttempts } from './parallel-attempts.tsx'
import { ParamScatter } from './param-scatter.tsx'
import { ParamSurfaceHeatmap } from './param-surface-heatmap.tsx'
import { PeriodReturnsTable } from './period-returns-table.tsx'
import { RobustnessGate } from './robustness-gate.tsx'
import { ThemeHeatMatrix } from './theme-heat-matrix.tsx'

// 图表契约接入 2（XartLab/KatanaUI#289）：十一个件都能进三种状态；出错盖住加载与空；类别色的件用共用图例，热力类用共用色标图例。

const error = { title: 'Failed', detail: 'HTTP 502', retryLabel: 'Retry', onRetry: () => {} }
const actions = {
  actionLabels: { group: 'g', table: 't', exportCsv: 'e', fullscreen: 'f' },
  tableLabel: 't',
  tableHead: [],
}

/** 每个件的最小调用：empty 为真时给空数据。 */
const charts: Record<string, (empty: boolean, status: object) => ReactElement> = {
  ConnectedScatter: (empty, status) => (
    <ConnectedScatter
      {...actions}
      {...status}
      series={empty ? [] : [{ id: 'a', label: 'A', points: [{ x: 1, y: 2, label: 'p' }] }]}
      label="s"
      axes={{ x: 'x', y: 'y' }}
      emptyText="Empty"
    />
  ),
  MaeMfeScatter: (empty, status) => (
    <MaeMfeScatter
      {...actions}
      {...status}
      trades={empty ? [] : [{ id: 'T1', pnl: 1, pnlPct: 0.01, mae: -1, maePct: -0.01, mfe: 2, mfePct: 0.02 }]}
      label="m"
      formatAmount={String}
      formatPercent={String}
      labels={{
        axisGroup: 'a',
        mae: 'MAE',
        mfe: 'MFE',
        unitGroup: 'u',
        amount: '$',
        percent: '%',
        pnl: 'P',
        win: 'W',
        loss: 'L',
        meanWin: 'mw',
        meanLoss: 'ml',
        idle: 'i',
        empty: 'Empty',
      }}
    />
  ),
  ParamScatter: (empty, status) => (
    <ParamScatter
      {...actions}
      {...status}
      points={empty ? [] : [{ id: 'p', x: 1, y: 2, value: 1 }]}
      label="p"
      axes={{ x: 'x', y: 'y' }}
      valueName="v"
      bestLabel="b"
      jumpLabel="j"
      noValue="n"
      idle="i"
      emptyText="Empty"
    />
  ),
  DistributionBars: (empty, status) => (
    <DistributionBars
      {...status}
      bins={[{ key: 'a', label: 'a', count: empty ? null : 3, tone: 'up' }]}
      label="d"
      empty="Empty"
    />
  ),
  ParallelAttempts: (empty, status) => (
    <ParallelAttempts
      {...status}
      attempts={empty ? [] : [{ id: 'a', name: 'A', status: 'done', score: 1 }]}
      title="t"
      label="l"
      labels={{
        status: { queued: 'q', running: 'r', done: 'd', failed: 'f' },
        best: 'b',
        use: 'u',
        picked: 'p',
        counts: () => 'c',
        empty: 'Empty',
      }}
    />
  ),
  MarketHeatmap: (empty, status) => (
    <MarketHeatmap
      {...status}
      items={empty ? [] : [{ symbol: 'A', size: { cap: 1 }, value: { day: 1 } }]}
      sizeBy={[{ key: 'cap', label: 'Cap' }]}
      colorBy={[{ key: 'day', label: 'Day', unit: '%', step: 1 }]}
      labels={{
        sizeBy: 's',
        colorBy: 'c',
        view: 'v',
        grouped: 'g',
        flat: 'f',
        all: 'a',
        other: 'o',
        price: 'p',
        group: 'g',
        summary: { count: 'n', up: 'u', down: 'd' },
        segment: (range) => range,
        list: 'l',
        empty: 'Empty',
      }}
    />
  ),
  CalendarHeatmap: (empty, status) => (
    <CalendarHeatmap
      {...status}
      days={empty ? [] : [{ date: '2026-10-01', value: 5 }]}
      month="2026-10"
      weekdayLabels={['s', 'm', 't', 'w', 't', 'f', 's']}
      monthLabels={Array.from({ length: 12 }, (_, i) => String(i))}
      weekLabel={String}
      closedLabel="c"
      formatValue={String}
      describe={() => 'd'}
      label="c"
      legend={{ down: 'D', up: 'U' }}
      actionLabels={actions.actionLabels}
      tableHeads={{ date: 'd', value: 'v' }}
      emptyText="Empty"
    />
  ),
  ParamSurfaceHeatmap: (empty, status) => (
    <ParamSurfaceHeatmap
      {...status}
      points={empty ? [] : [{ id: 'a', params: { f: 1, s: 2 }, metrics: { m: 1 } }]}
      params={[
        { key: 'f', name: 'F' },
        { key: 's', name: 'S' },
      ]}
      metrics={[{ key: 'm', name: 'M', format: String, goal: 'max' }]}
      label="p"
      formatRatio={String}
      labels={{
        xAxis: 'x',
        yAxis: 'y',
        metric: 'm',
        slice: 's',
        best: 'b',
        spike: 's',
        cell: 'c',
        neighborhood: 'n',
        neighbors: 'n',
        mean: 'm',
        variance: 'v',
        retention: 'r',
        noValue: 'n',
        missing: 'm',
        idle: 'i',
        empty: 'Empty',
      }}
    />
  ),
  ThemeHeatMatrix: (empty, status) => (
    <ThemeHeatMatrix
      {...status}
      dates={['d1']}
      rows={empty ? [] : [{ id: 'a', name: 'A', cells: [{ count: 3, rank: 1 }] }]}
      labels={{
        grid: 'g',
        theme: 't',
        rank: String,
        cell: () => 'c',
        legend: { low: 'lo', high: 'hi' },
        empty: 'Empty',
      }}
    />
  ),
  PeriodReturnsTable: (empty, status) => (
    <PeriodReturnsTable
      {...status}
      samples={empty ? [] : [{ time: Date.UTC(2025, 0, 2), value: 0.01 }]}
      label="p"
      formatPercent={String}
      formatPeriod={() => 'p'}
      labels={{
        unitGroup: 'u',
        month: 'm',
        quarter: 'q',
        week: 'w',
        year: 'y',
        total: 't',
        monthNames: Array.from({ length: 12 }, (_, i) => String(i)),
        quarterNames: ['1', '2', '3', '4'],
        weekName: String,
        idle: 'i',
        empty: 'Empty',
      }}
    />
  ),
  RobustnessGate: (empty, status) => (
    <RobustnessGate
      {...status}
      checks={empty ? [] : [{ id: 'a', name: 'A', value: 1, threshold: 0, op: 'gte' }]}
      label="r"
      labels={{
        measured: 'm',
        threshold: 't',
        result: 'r',
        pass: 'p',
        fail: 'f',
        unknown: 'u',
        open: 'OPEN',
        closed: 'CLOSED',
        summary: () => 's',
        empty: 'Empty',
      }}
    />
  ),
}

describe.each(Object.entries(charts))('%s 的三种状态', (_name, render) => {
  it('有数据、没状态：不出状态层', () => {
    expect(renderToStaticMarkup(render(false, {}))).not.toContain('data-slot="chart-state"')
  })

  it('空：状态层写空文字与说明，是 role=status', () => {
    const html = renderToStaticMarkup(render(true, { emptyDescription: 'Try later' }))
    expect(html).toContain('data-state="empty"')
    expect(html).toContain('Empty')
    expect(html).toContain('Try later')
  })

  it('加载：根上立刻有 aria-busy（标记 200ms 后才出，所以首帧没有状态层）', () => {
    const html = renderToStaticMarkup(render(false, { loading: true, loadingText: 'Loading' }))
    expect(html).toContain('aria-busy="true"')
    expect(html).not.toContain('data-state="empty"')
  })

  it('出错：盖住加载与空，role=alert，带原始错误与重试钮', () => {
    const html = renderToStaticMarkup(render(true, { loading: true, error }))
    expect(html).toContain('role="alert"')
    expect(html).toContain('HTTP 502')
    expect(html).toContain('chart-state-retry')
  })
})

describe('图例与色标', () => {
  it('热力、矩阵类与参数散点用共用的色标图例', () => {
    for (const name of [
      'ParamScatter',
      'MarketHeatmap',
      'CalendarHeatmap',
      'ParamSurfaceHeatmap',
      'ThemeHeatMatrix',
      'PeriodReturnsTable',
    ])
      expect(renderToStaticMarkup(charts[name]!(false, {})), name).toMatch(/class="k-cscale/)
  })

  it('稳健性门在加载与出错时不写结论', () => {
    expect(renderToStaticMarkup(charts.RobustnessGate!(false, {}))).toContain('OPEN')
    expect(renderToStaticMarkup(charts.RobustnessGate!(false, { loading: true }))).not.toMatch(/OPEN|CLOSED/)
  })

  it('连线散点给了 legend 用共用图例，没数据时不画图例', () => {
    const legend = { group: 'Paths' }
    const withData = renderToStaticMarkup(
      <ConnectedScatter
        {...actions}
        series={[{ id: 'a', label: 'A', points: [{ x: 1, y: 2, label: 'p' }] }]}
        label="s"
        axes={{ x: 'x', y: 'y' }}
        legend={legend}
      />,
    )
    expect(withData).toContain('data-slot="chart-legend"')
    const loading = renderToStaticMarkup(
      <ConnectedScatter
        {...actions}
        series={[{ id: 'a', label: 'A', points: [{ x: 1, y: 2, label: 'p' }] }]}
        label="s"
        axes={{ x: 'x', y: 'y' }}
        legend={legend}
        loading
      />,
    )
    expect(loading).not.toContain('data-slot="chart-legend"')
  })

  it('MAE 散点给了 legend：赢亏两项，圆与方的色块', () => {
    const html = renderToStaticMarkup(charts.MaeMfeScatter!(false, { legend: { group: 'Kinds' } }) as ReactElement)
    expect(html).toContain('data-slot="chart-legend"')
    expect(html).toContain('data-swatch="dot"')
    expect(html).toContain('data-swatch="square"')
  })
})
