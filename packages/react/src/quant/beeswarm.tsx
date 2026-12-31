// SPDX-License-Identifier: MIT
import { useMemo, useRef, useState } from 'react'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { chartTierOf, chartTierParts } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { useElementWidth } from '../lib/chart/chart-kit/use-element-width.ts'
import { cn } from '../lib/cn.ts'
import { useItemLink, type DataLinkConfig } from '../lib/data-link.ts'
import { clamp } from '../lib/num.ts'
import { useSwarmControls, type SwarmInteraction } from './beeswarm-controls.ts'
import {
  inSwarmRange,
  selectedItems,
  swarmLayout,
  type BeeswarmCategory,
  type BeeswarmDatum,
  type BeeswarmMetric,
  type SwarmGrouping,
  type SwarmLayout,
} from './beeswarm-model.ts'
import { useSwarmMotion } from './beeswarm-motion.ts'

export type { BeeswarmCategory, BeeswarmDatum, BeeswarmMetric } from './beeswarm-model.ts'

export type BeeswarmProps = {
  /** Share dot selection and numeric brushes with this group. */
  dataLink?: DataLinkConfig
  /** Accessible name for the plot and data table. */
  label: string
  /** Each observation needs a stable, unique id. */
  data: readonly BeeswarmDatum[]
  /** Choose a numeric measure and its value and tick formatters. */
  metrics: readonly BeeswarmMetric[]
  /** Active metric key. Changing this clears the brush. */
  metric: string
  /** Colors are assigned from the full category order. */
  categories: readonly BeeswarmCategory[]
  /** Split into rows with a common value axis. */
  grouping?: SwarmGrouping
  /** Configure the plot height, legend, empty label and summary. */
  presentation?: {
    /** Height of the plot in pixels, excluding the optional legend and summary. */
    height?: number
    variant?: 'compact' | 'full'
    legend?: 'hidden' | 'visible'
    emptyLabel?: string
    summarize?: (items: BeeswarmDatum[], brushed: boolean) => string
    className?: string
  }
  /** Pass brush: null to clear a controlled selection. Range endpoints are inclusive. */
  interaction?: SwarmInteraction
}

function valueText(item: BeeswarmDatum, metric: BeeswarmMetric) {
  const value = item.values[metric.key]
  return Number.isFinite(value) ? (metric.format ?? String)(value!) : '—'
}

function SwarmAxes({ layout }: { layout: SwarmLayout }) {
  const { gutter, width, plotHeight, rows, ticks } = layout
  return (
    <>
      {ticks.map(({ x, center, label, value }) => (
        <g key={value}>
          <line className="k-ck-grid" x1={x} x2={x} y2={plotHeight} />
          <text x={center} y={(plotHeight + layout.height) / 2} textAnchor="middle">
            {label}
          </text>
        </g>
      ))}
      {rows.map((row, i) => (
        <line
          key={row.label}
          className="k-beeswarm-base"
          x1={gutter}
          x2={width}
          y1={(i + 1) * layout.rowHeight}
          y2={(i + 1) * layout.rowHeight}
        />
      ))}
    </>
  )
}

/** Packed distribution with one stable dot per observation, a shared value axis and an inclusive range brush. */
export function Beeswarm({
  label,
  data,
  metrics,
  metric,
  categories,
  grouping,
  presentation = {},
  interaction: supplied = {},
  dataLink,
}: BeeswarmProps) {
  const linked = useItemLink(dataLink, data)
  const sharedBrush = linked.state.brush
  const interaction: SwarmInteraction = !linked.enabled
    ? supplied
    : {
        ...supplied,
        selectedId: supplied.selectedId === undefined ? linked.selected?.id : supplied.selectedId,
        brush:
          supplied.brush !== undefined
            ? supplied.brush
            : sharedBrush?.field === metric
              ? [sharedBrush.from, sharedBrush.to]
              : null,
        onSelect(item) {
          linked.pick(item)
          supplied.onSelect?.(item)
        },
        onBrushChange(range, selected) {
          if (range || sharedBrush?.field === metric)
            linked.select({ brush: range ? { field: metric, from: range[0], to: range[1] } : null })
          supplied.onBrushChange?.(range, selected)
        },
      }
  const plot = useRef<HTMLDivElement>(null)
  const layer = useRef<SVGGElement>(null)
  const width = useElementWidth(plot, 612) || 612
  const compact = presentation.variant === 'compact'
  const height =
    presentation.height && Number.isFinite(presentation.height) ? Math.max(1, presentation.height) : compact ? 120 : 288
  const tier = chartTierOf(height)
  const current = metrics.find((m) => m.key === metric)
  const [excluded, setExcluded] = useState<readonly string[]>(interaction.defaultHiddenCategories ?? [])
  const hidden = interaction.hiddenCategories ?? excluded
  const [highlight, setHighlight] = useState<string | null>(null)
  const layout = useMemo(
    () => swarmLayout(data, current, grouping, hidden, width, height),
    [data, current, grouping, hidden, width, height],
  )
  const poses = useSwarmMotion(layer, layout.all, width)
  const { brush, active, dragging, handlers } = useSwarmControls(layout, metric, interaction, poses)
  const palette = assignSeries(categories.map((category) => category.key))
  const names = new Map(categories.map((category) => [category.key, category.label]))
  for (const category of categories) {
    if (category.color) palette[category.key] = category.color
  }
  const color = (key: string) => (Object.hasOwn(palette, key) ? palette[key] : 'var(--series-other)')
  const legend = presentation.legend ? presentation.legend === 'visible' : !compact && chartTierParts(tier).legend
  const summary = presentation.summarize?.(selectedItems(layout.dots, brush), !!brush)
  const start = brush && layout.position(brush[0])
  const end = brush && layout.position(brush[1])
  const title = current?.label && current.label !== label ? label + ' · ' + current.label : label
  const activeCategory = active && (names.get(active.item.category) ?? active.item.category)
  const activeLabel =
    active && [...new Set([active.item.label, activeCategory, active.row].filter(Boolean))].join(' · ')

  function toggle(key: string) {
    const next = hidden.includes(key) ? hidden.filter((id) => id !== key) : [...hidden, key]
    if (interaction.hiddenCategories === undefined) setExcluded(next)
    interaction.onHiddenCategoriesChange?.(next)
  }

  return (
    <figure
      className={cn('k-beeswarm', presentation.className)}
      aria-label={title}
      data-variant={compact ? 'compact' : 'full'}
    >
      {(legend || summary !== undefined) && (
        <figcaption>
          {legend &&
            categories.map(({ key, label: name }) => (
              <button
                className="k-press-flat"
                type="button"
                key={key}
                aria-pressed={!hidden.includes(key)}
                onClick={() => toggle(key)}
                onPointerEnter={() => setHighlight(key)}
                onPointerLeave={() => setHighlight(null)}
                onFocus={() => setHighlight(key)}
                onBlur={() => setHighlight(null)}
              >
                <i style={{ background: color(key) }} />
                <span>{name}</span>
                <span>{layout.counts.get(key) ?? 0}</span>
              </button>
            ))}
          {summary !== undefined && (
            <output aria-live="polite" aria-atomic="true">
              {summary}
            </output>
          )}
        </figcaption>
      )}
      <div
        ref={plot}
        role="group"
        aria-label={title}
        tabIndex={0}
        data-slot="beeswarm"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Shift+ArrowLeft Shift+ArrowRight Home End Escape"
        className="k-beeswarm-plot"
        style={{ height }}
        data-dragging={dragging || undefined}
        {...handlers}
      >
        <svg width="100%" height={height} viewBox={'0 0 ' + width + ' ' + height} aria-hidden="true">
          {layout.axes && layout.dots.length > 0 && <SwarmAxes layout={layout} />}
          {start !== null && end !== null && (
            <rect className="k-beeswarm-brush" x={start} width={Math.max(1, end - start)} height={layout.plotHeight} />
          )}
          <g ref={layer}>
            {layout.all.map((dot) => {
              const { item } = dot
              const dim =
                (highlight !== null && !hidden.includes(highlight) && item.category !== highlight) ||
                !inSwarmRange(dot.value, brush) ||
                (linked.active && !linked.matches(item))
              const focused = active?.item.id === item.id || interaction.selectedId === item.id
              return (
                <circle
                  key={item.id}
                  data-id={item.id}
                  data-category={item.category}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.r}
                  fill={color(item.category)}
                  data-dim={(dim && !focused) || undefined}
                  data-active={(focused && dot.r > 0) || undefined}
                  stroke={focused && dot.r > 0 ? color(item.category) : undefined}
                />
              )
            })}
          </g>
        </svg>
        {layout.gutter > 0 &&
          layout.rows.map(({ label: name, y }) => (
            <span key={name} className="k-beeswarm-row" title={name} style={{ top: y, width: layout.gutter }}>
              {name}
            </span>
          ))}
        <ChartState
          state={layout.dots.length ? null : 'empty'}
          title={presentation.emptyLabel ?? '—'}
          tier={tier}
          size={tier === 'full' ? 'normal' : 'mini'}
        />
        {active && current && (
          <LcdTooltip
            side="auto"
            title={activeLabel}
            className="k-beeswarm-tip"
            style={{
              left: active.x,
              top: 0,
              translate: `0 ${clamp(active.y, 0, Math.max(0, height - 32 - 18 * metrics.length))}px`,
            }}
            rows={[current, ...metrics.filter((m) => m.key !== metric)].map((m) => ({
              key: m.key,
              label: m.label,
              value: valueText(active.item, m),
              swatch: m === current ? color(active.item.category) : undefined,
            }))}
          />
        )}
      </div>
      <div className="k-beeswarm-data">
        <span aria-live="polite" aria-atomic="true">
          {active && current && [activeLabel, current.label, valueText(active.item, current)].join(' · ')}
        </span>
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{label}</th>
              {metrics.map((m) => (
                <th key={m.key} scope="col">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {layout.all.map(({ item, row }) => (
              <tr key={item.id}>
                <th scope="row">
                  {[...new Set([item.label, names.get(item.category) ?? item.category, row].filter(Boolean))].join(
                    ' · ',
                  )}
                </th>
                {metrics.map((m) => (
                  <td key={m.key}>{valueText(item, m)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
