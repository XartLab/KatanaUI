// SPDX-License-Identifier: MIT
import { HeatTerrain, type MatrixHeatColumn, type MatrixHeatRow } from '../../src/quant'

// Example data: made up (limit-ups by theme and day), not market data.
const COLUMNS: MatrixHeatColumn[] = ['11-20', '11-21', '11-24', '11-25', '11-26'].map((day) => ({
  id: day,
  label: day,
}))
const COUNTS: readonly (readonly [string, readonly (number | null)[]])[] = [
  ['Robotics', [3, 6, 11, 14, 9]],
  ['Compute', [8, 7, 4, 2, 3]],
  ['Pharma', [0, 1, 1, 3, 5]],
  ['Batteries', [2, 2, 0, null, 1]],
  ['Consumer', [1, 0, 2, 2, 7]],
  ['Shipping', [4, 1, 0, 0, 0]],
]
const ROWS: MatrixHeatRow[] = COUNTS.map(([label, counts]) => ({
  id: label,
  label,
  cells: counts.map((value) => (value === null ? { value, reason: 'No data that day' } : { value })),
}))

export function HeatTerrainUsage() {
  return (
    <HeatTerrain
      view="terrain"
      columns={COLUMNS}
      rows={ROWS}
      labels={{ chart: 'Limit-ups by theme and day (example data)', value: 'Limit-ups' }}
    />
  )
}
