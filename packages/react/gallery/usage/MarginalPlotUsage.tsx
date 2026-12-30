// SPDX-License-Identifier: MIT
import { MarginalPlot, type MarginalPlotLabels } from '../../src/index'
import { DEMO } from '../marginal-plot-data.ts'

export const MARGINAL_LABELS: MarginalPlotLabels = {
  plot: '二维格，方向键移动准线',
  x: 'x',
  y: 'y',
  value: '值',
  xProjection: '沿 y 求和',
  yProjection: '沿 x 求和',
  view: '视图',
  raster: '格子',
  contour: '等高线',
  missing: '缺值',
  formatX: (v) => v.toFixed(2),
  formatY: (v) => v.toFixed(2),
  formatValue: (v) => v.toFixed(2),
}

export function MarginalPlotUsage() {
  return (
    <div style={{ width: 480 }}>
      <MarginalPlot data={DEMO} labels={MARGINAL_LABELS} />
    </div>
  )
}
