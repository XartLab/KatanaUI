// SPDX-License-Identifier: MIT
// 通用柱状图（#543）：功能与键位改自 Arc 的 bar-chart（github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，
// main @ f2e04c3，见 NOTICE 第 12 条）；外壳与绘图区见 xy-chart.tsx、xy-plot.tsx。
import { kpiCount } from './kpi-chart-model.ts'
import { XyChart, type XyChartProps, type XyPlotOptions } from './xy-chart.tsx'
import type { BarSeries } from './xy-model.ts'

export type BarChartProps = XyChartProps<BarSeries, XyPlotOptions>

/** PageUp / PageDown 走七格（一周，取自 Arc）。 */
export function BarChart({ series, ...rest }: BarChartProps) {
  return (
    <XyChart
      {...rest}
      slot="bar-chart"
      page={Math.max(1, Math.min(7, kpiCount(series)))}
      // 柱只有一根纵轴（#543 审查去掉了 unit）：类型上没有 unit，但 KpiSeries 这类带 unit 的对象照样能传进来，
      // 这里丢掉它，不让 unitAxes 分出右轴（柱只按左轴画，右组会画出绘图区，#549 审查）。
      series={series.map(({ unit: _, ...bar }: BarSeries & { unit?: string }) => ({ ...bar, mark: 'bar' }))}
    />
  )
}
