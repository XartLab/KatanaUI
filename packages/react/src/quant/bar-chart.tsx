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
      series={series.map((bar) => ({ ...bar, mark: 'bar' }))}
    />
  )
}
