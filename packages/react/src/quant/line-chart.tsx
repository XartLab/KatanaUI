// SPDX-License-Identifier: MIT
// 通用折线图（#543）：功能与键位改自 Arc 的 line-chart（github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，
// main @ f2e04c3，见 NOTICE 第 12 条）；外壳与绘图区见 xy-chart.tsx、xy-plot.tsx。
import { kpiCount } from './kpi-chart-model.ts'
import { XyChart, type XyChartProps, type LinePlotOptions } from './xy-chart.tsx'
import type { LineSeries } from './xy-model.ts'

export type LineChartProps = XyChartProps<LineSeries, LinePlotOptions>

/** PageUp / PageDown 走六分之一（取自 Arc）。 */
export function LineChart({ series, ...rest }: LineChartProps) {
  return (
    <XyChart
      {...rest}
      slot="line-chart"
      page={Math.max(1, Math.round(kpiCount(series) / 6))}
      series={series.map(({ variant = 'solid', ...line }) => ({
        ...line,
        mark: variant === 'solid' ? 'line' : variant,
      }))}
    />
  )
}
