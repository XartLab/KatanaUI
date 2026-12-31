// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { ComparisonMatrix, type ComparisonMatrixProps, type ComparisonRow } from './index.ts'
import { comparisonColumn, comparisonValue, rowDiffers } from './comparison-model.ts'

const columns = [
  { id: 'current', label: 'Current' },
  { id: 'projected', label: 'Projected' },
  { id: 'target', label: 'Target', featured: true },
]
const row = (values: ComparisonRow['values']): ComparisonRow => ({ id: 'a', label: 'Asset', values })
const props: ComparisonMatrixProps = {
  label: 'Weights',
  labels: {
    feature: 'Instrument',
    differences: 'Only differences',
    empty: 'No rows',
    included: 'Included',
    excluded: 'Excluded',
  },
  columns,
  groups: [
    {
      id: 'group',
      label: 'Equities',
      rows: [
        row({ current: 0.12, projected: 0.13, target: 0.2 }),
        { id: 'flag', label: 'Included?', values: { current: true, projected: false, target: true } },
      ],
    },
  ],
}

describe('ComparisonMatrix', () => {
  it('compares the complete set of columns before display rounding, including columns hidden by the narrow picker', () => {
    expect(rowDiffers(row({ current: 0.12345, projected: 0.12345, target: 0.12346 }), columns)).toBe(true)
    expect(rowDiffers(row({ current: 0, projected: 0, target: 0, ignored: 2 }), columns)).toBe(false)
    expect(rowDiffers(row({ current: null, projected: 0, target: 0 }), columns)).toBe(true)
    expect(rowDiffers(row({ current: null, projected: undefined, target: NaN }), columns)).toBe(false)
    expect(rowDiffers(row({ current: false, projected: false, target: true }), columns)).toBe(true)
    expect(comparisonValue(row({}), 'constructor')).toBeNull()
  })
  it('prefers the selected column and falls back to the featured column when the data changes', () => {
    expect(comparisonColumn(columns, 'current')).toBe(columns[0])
    expect(comparisonColumn(columns, 'missing')).toBe(columns[2])
    expect(comparisonColumn(columns.slice(0, 2))).toBe(columns[0])
    expect(comparisonColumn([])).toBeUndefined()
  })
  it('exposes table semantics, grouped disclosure and the difference switch, and labels Boolean values', () => {
    const html = renderToStaticMarkup(<ComparisonMatrix {...props} />)
    expect(html).toContain('role="table"')
    expect(html).toContain('aria-label="Weights"')
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-label="Only differences"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('role="rowgroup"')
    expect(html).toContain('role="rowheader"')
    expect(html.match(/role="columnheader"/g)).toHaveLength(4)
    expect(html).toContain('>Included<')
    expect(html).toContain('>Excluded<')
  })
  it('links formatted values and a supplied row selection without overwriting the raw input', () => {
    const html = renderToStaticMarkup(
      <ComparisonMatrix
        {...props}
        selection={{ column: 'current', row: 'a' }}
        format={(value) => (typeof value === 'number' ? value * 100 + '%' : '—')}
        onSelect={() => {}}
      />,
    )
    expect(html).toContain('data-column="current" data-chosen="true"')
    expect(html).toContain('data-selected="true"')
    expect(html).toContain('>12%<')
    expect(props.groups[0].rows[0].values.current).toBe(0.12)
  })
  it('never makes up rows or values when there are no columns or groups', () => {
    expect(renderToStaticMarkup(<ComparisonMatrix {...props} columns={[]} />)).toContain('No rows')
    expect(renderToStaticMarkup(<ComparisonMatrix {...props} groups={[]} />)).toContain('No rows')
  })
})
