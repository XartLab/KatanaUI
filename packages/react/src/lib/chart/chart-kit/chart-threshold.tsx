// SPDX-License-Identifier: MIT
// 图上的阈值（#283，图表契约「阈值」；规则取自 Dynatrace Strato 数据可视化规范的阈值一节，2026-12-02 读，只取规则，不取代码与样子）：
// 点阈值：1px 虚线，指针悬停变实线，右端标数值；区间阈值：一条带，用点阵 / 斜线纹理（读 CSS 变量，同 DotFill），不用实色面，上下沿各一条细边。
// 颜色走 lib/severity（statusColor）。在可见范围之外的阈值不画线与带，在上沿或下沿留一个带数值的记号。
// 分两块因为一块在 <svg> 里（线与带，跟着 viewBox 拉伸），一块是 HTML 叠层（数值文字，不拉伸）；两块吃同一份 layoutThresholds 的结果。样式在 theme/chart-threshold.css。
import type { CSSProperties } from 'react'
import { statusColor, type Severity } from '../../severity.ts'
import { PLOT_W } from '../series-geometry.ts'
import type { ThresholdItem } from './chart-threshold-model.ts'
import { DotFill, useDotId } from './dot-fill.tsx'

const TONES: readonly Severity[] = ['neutral', 'ok', 'warn', 'danger']

const colorOf = (tone: Severity): CSSProperties => ({ ['--th-color' as string]: statusColor(tone) })

/** <svg> 里的部分：区间带与点阈值的线。 */
export function ChartThresholdMarks({ items }: { items: readonly ThresholdItem[] }) {
  const id = useDotId('th')
  const used = TONES.filter((tone) => items.some((item) => item.kind === 'range' && item.tone === tone))
  return (
    <>
      {used.length > 0 && (
        <defs>
          {used.map((tone) => (
            <DotFill
              key={tone}
              id={`${id}-${tone}`}
              color={`color-mix(in srgb, ${statusColor(tone)} 60%, transparent)`}
            />
          ))}
        </defs>
      )}
      {items.map((item) => {
        if (item.placement !== 'inside') return null
        if (item.kind === 'range') {
          const height = Math.max(1, item.bottom - item.top)
          return (
            <g
              key={item.key}
              className="k-th-band"
              data-slot="chart-threshold"
              data-key={item.key}
              data-kind="range"
              data-tone={item.tone}
              data-clipped={item.clipped ? '' : undefined}
              style={colorOf(item.tone)}
            >
              <rect
                className="k-th-fill"
                x={0}
                y={item.top}
                width={PLOT_W}
                height={height}
                fill={`url(#${id}-${item.tone})`}
              />
              <line className="k-th-edge" x1={0} x2={PLOT_W} y1={item.top} y2={item.top} />
              <line className="k-th-edge" x1={0} x2={PLOT_W} y1={item.bottom} y2={item.bottom} />
            </g>
          )
        }
        return (
          <g
            key={item.key}
            className="k-th"
            data-slot="chart-threshold"
            data-key={item.key}
            data-kind="point"
            data-tone={item.tone}
            style={colorOf(item.tone)}
          >
            <line className="k-th-dash" x1={0} x2={PLOT_W} y1={item.top} y2={item.top} />
            <line className="k-th-solid" x1={0} x2={PLOT_W} y1={item.top} y2={item.top} />
            <line className="k-th-hit" x1={0} x2={PLOT_W} y1={item.top} y2={item.top} />
          </g>
        )
      })}
    </>
  )
}

/** HTML 叠层：右端的数值；可见范围之外的在上沿或下沿画一个带三角的记号。放在与 <svg> 同一个定位父级里。 */
export function ChartThresholdLabels({ items }: { items: readonly ThresholdItem[] }) {
  return (
    <>
      {items.map((item) => {
        if (item.label === undefined && item.placement === 'inside') return null
        const edge = item.placement !== 'inside'
        const style: CSSProperties = {
          ...colorOf(item.tone),
          ...(edge ? { ['--th-slot' as string]: item.slot } : { top: item.labelTop }),
        }
        return (
          <span
            key={item.key}
            className="k-th-label"
            data-slot="chart-threshold-label"
            data-key={item.key}
            data-kind={item.kind}
            data-tone={item.tone}
            data-edge={edge ? item.placement : undefined}
            style={style}
          >
            {item.label}
          </span>
        )
      })}
    </>
  )
}
