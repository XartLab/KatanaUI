// SPDX-License-Identifier: MIT
import { seriesColor } from '../lib/chart/chart-kit/series-colors.ts'
import { useMemo, useState } from 'react'

export type StreamgraphProps = {
  /** Accessible chart title. */
  label: string
  /** Shared time labels, at least two. */
  ticks: readonly string[]
  /** Uniquely named layers with one nonnegative amount per tick. */
  series: readonly { name: string; values: readonly number[]; color?: string }[]
  /** Center the stream or stack from zero. */
  offset?: 'center' | 'zero'
  /** Format a single layer value. */
  format?: (value: number) => string
  /** Message for missing series or an incomplete time axis. */
  empty: string
}

// 上下边界用同一组水平切线，相邻层共享曲线，窄峰不会穿过邻层。
function edge(values: number[], reverse = false) {
  const step = 1000 / (values.length - 1)
  const points = values.map((y, i) => ({ x: i * step, y }))
  if (reverse) points.reverse()
  return points
    .map(({ x, y }, i) => {
      const prev = points[i - 1]
      if (!prev) return (reverse ? 'L' : 'M') + x + ',' + y
      const mid = (prev.x + x) / 2
      return 'C' + mid + ',' + prev.y + ' ' + mid + ',' + y + ' ' + x + ',' + y
    })
    .join('')
}

/** 参考 https://uiarc.dev/components/streamgraph 。同一时间轴上各层的非负贡献。 */
export function Streamgraph({ label, ticks, series, offset = 'center', format = String, empty }: StreamgraphProps) {
  const [hidden, setHidden] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const paths = useMemo(() => {
    const layers = series.map((s) =>
      ticks.map((_, i) => {
        const v = s.values[i]
        return hidden.includes(s.name) || !Number.isFinite(v) || v <= 0 ? 0 : v
      }),
    )
    const totals = ticks.map((_, i) => layers.reduce((sum, layer) => sum + layer[i], 0))
    const peak = totals.reduce((a, b) => Math.max(a, b), 0) || 1
    let base = totals.map((n) => (offset === 'zero' ? 200 : 100 + 100 * (n / peak)))
    return layers.map((layer) => {
      const bottom = base
      base = layer.map((n, i) => bottom[i] - 200 * (n / peak))
      return edge(base) + edge(bottom, true) + 'Z'
    })
  }, [series, ticks, hidden, offset])
  if (ticks.length < 2 || !series.length) return <p role="status">{empty}</p>
  const at = Math.max(0, Math.min(cursor ?? ticks.length - 1, ticks.length - 1))
  const color = (i: number) => series[i].color ?? seriesColor(i)
  const read = (i: number) => {
    const n = series[i].values[at]
    return Number.isFinite(n) && n >= 0 ? format(n) : '—'
  }
  return (
    <section className="k-stream">
      <header>
        <b>{label}</b>
        <span>{ticks[at]}</span>
      </header>
      <svg
        viewBox="0 0 1000 200"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          setCursor(Math.round(((e.clientX - box.left) / box.width) * (ticks.length - 1)))
        }}
        onPointerLeave={() => {
          setFocus(null)
        }}
      >
        {paths.map((d, i) => (
          <path
            pointerEvents={hidden.includes(series[i].name) ? 'none' : 'visiblePainted'}
            key={series[i].name}
            d={d}
            fill={color(i)}
            opacity={focus && focus !== series[i].name ? 0.35 : 1}
            onPointerEnter={() => setFocus(series[i].name)}
            onPointerLeave={() => setFocus(null)}
          />
        ))}
        <line
          x1={(1000 * at) / (ticks.length - 1)}
          x2={(1000 * at) / (ticks.length - 1)}
          y1="0"
          y2="200"
          stroke="currentColor"
          strokeDasharray="4 3"
          pointerEvents="none"
        />
      </svg>
      <input
        type="range"
        min={0}
        max={ticks.length - 1}
        value={at}
        aria-label={label}
        aria-valuetext={[
          ticks[at],
          ...series.flatMap((s, i) => (hidden.includes(s.name) ? [] : [s.name + ' ' + read(i)])),
        ].join(' · ')}
        onChange={(e) => setCursor(e.currentTarget.valueAsNumber)}
      />
      <header>
        <span>{ticks[0]}</span>
        <span>{ticks.at(-1)}</span>
      </header>
      <footer>
        {series.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            className="k-press"
            aria-pressed={!hidden.includes(name)}
            onClick={() => setHidden(hidden.includes(name) ? hidden.filter((n) => n !== name) : [...hidden, name])}
          >
            <i style={{ background: color(i) }} />
            {name}
            <b>{hidden.includes(name) ? '—' : read(i)}</b>
          </button>
        ))}
      </footer>
    </section>
  )
}
