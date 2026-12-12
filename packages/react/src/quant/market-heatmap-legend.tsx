// SPDX-License-Identifier: MIT
// MarketHeatmap 的图例：七档色块与各档的值；悬停或聚焦一档预览（其余格子变暗），点一档隐藏这一档的格子。
// 从 market-heatmap.tsx 拆出（G5）；#289 起画法交给共用的色标图例（lib/chart/chart-kit/chart-scale-legend），这里只把七档换成它的数据。
// data-slot 仍是 heatmap-legend / heatmap-segment / heatmap-swatch：useInkContrast 按 heatmap-swatch 的真实底色算格内字色。
// 色块不传颜色：样式表按 data-step 给 --mheat-bg（跟格子同一条规则，classic / mono 由 data-scheme 换）。
import { ChartScaleLegend } from '../lib/chart/chart-kit/chart-scale-legend.tsx'
import { formatLegend, formatRange, HEAT_STEPS, stepCenter } from './market-heatmap-model.ts'
import type { HeatmapColorBy, HeatmapScheme, MarketHeatmapLabels } from './market-heatmap-types.ts'

export type HeatmapLegendProps = {
  color: HeatmapColorBy
  /** 一档的宽（指标的单位）。 */
  unit: number
  hiddenSteps: ReadonlySet<number>
  labels: MarketHeatmapLabels
  scheme?: HeatmapScheme
  onPreview: (step: number | null) => void
  onToggle: (step: number) => void
}

export function HeatmapLegend({ color, unit, hiddenSteps, labels, scheme, onPreview, onToggle }: HeatmapLegendProps) {
  const texts = HEAT_STEPS.map((step) => formatLegend(stepCenter(step, unit), color))
  return (
    <ChartScaleLegend
      // 七档以 0 为中心对称（档 0 是中性段）：classic 是正负的发散色，mono 是同一个意思的灰阶。
      kind={scheme === 'mono' ? 'sequential' : 'diverging'}
      label={color.label}
      steps={HEAT_STEPS.map((step) => ({
        key: String(step),
        range: formatRange(step, unit, color),
        hidden: hiddenSteps.has(step),
      }))}
      stepLabels={texts}
      ticks={{ min: texts[0], mid: texts[3], max: texts[6] }}
      stepLabel={(step) => labels.segment(step.range ?? step.key)}
      onPreview={(key) => onPreview(key === null ? null : Number(key))}
      onToggle={(key) => onToggle(Number(key))}
      width="fill"
      slots={{ root: 'heatmap-legend', step: 'heatmap-segment', swatch: 'heatmap-swatch' }}
    />
  )
}
