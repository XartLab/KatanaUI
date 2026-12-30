// SPDX-License-Identifier: MIT
// Talos Analytics, brochure p.13: horizontal dealer round trip distributions, on one shared scale.
export type LatencyDistributionProps = {
  /** Accessible heading for the shared scale. */
  label: string
  /** Per-source samples in milliseconds. Negative or non-finite values are ignored. */
  rows: readonly { id: string; label: string; samples: readonly number[] }[]
  /** Explanation for a row without valid samples. */
  empty: string
  /** Format the five-number summary and the median. */
  format?: (value: number) => string
  /** Select the source by id. */
  onSelect?: (id: string) => void
}

function quantile(values: number[], q: number) {
  const p = (values.length - 1) * q
  const a = values[Math.floor(p)]
  return a + (values[Math.ceil(p)] - a) * (p - Math.floor(p))
}

/** Min, quartiles, median and max. All rows share the same millisecond scale. */
export function LatencyDistribution({
  label,
  rows,
  empty,
  format = (v) => v.toFixed(1) + ' ms',
  onSelect,
}: LatencyDistributionProps) {
  const series = rows.map((row) => ({
    ...row,
    samples: row.samples.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b),
  }))
  const max = series.reduce((m, row) => Math.max(m, row.samples.at(-1) ?? 0), 0)
  if (!series.some((s) => s.samples.length)) return <span role="status">{empty}</span>
  const x = (v: number) => 2 + (196 * v) / (max || 1)
  return (
    <div className="k-latency" role="group" aria-label={label}>
      {series.map(({ id, label: name, samples }) => {
        const values = samples.length ? [0, 0.25, 0.5, 0.75, 1].map((q) => quantile(samples, q)) : []
        const [lo, q1, median, q3, hi] = values.map(x)
        const text = values.length ? values.map(format).join(' · ') : empty
        const readout = values.length ? format(values[2]) : empty
        const details = text + ' (n=' + samples.length + ')'
        return (
          <button
            className="k-press-flat"
            key={id}
            type="button"
            title={name + ' · ' + details}
            aria-label={name + ' ' + readout}
            aria-description={details}
            disabled={!onSelect}
            onClick={() => onSelect?.(id)}
          >
            <span>{name}</span>
            {values.length ? (
              <svg aria-hidden="true" viewBox="0 0 200 24" preserveAspectRatio="none">
                <path stroke="currentColor" d={'M' + lo + ' 12H' + hi + 'M' + lo + ' 6v12M' + hi + ' 6v12'} />
                <rect
                  x={q1}
                  y="3"
                  width={q3 - q1}
                  height="18"
                  fill="currentColor"
                  fillOpacity=".4"
                  stroke="currentColor"
                />
                <path stroke="currentColor" strokeWidth="2" d={'M' + median + ' 2v20'} />
              </svg>
            ) : (
              <span />
            )}
            <b>{readout}</b>
          </button>
        )
      })}
    </div>
  )
}
