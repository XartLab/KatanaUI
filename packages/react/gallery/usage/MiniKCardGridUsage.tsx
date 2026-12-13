// SPDX-License-Identifier: MIT
import { MiniKCardGrid } from '../../src/cn'

const series = (start: number, step: number) =>
  Array.from({ length: 30 }, (_, i) => {
    const open = start + i * step
    return {
      time: String(i + 1),
      volume: i % 7,
      open,
      high: open + 0.5,
      low: open - 0.2,
      close: open + (i % 3 === 2 ? -0.1 : 0.35),
    }
  })

export function MiniKCardGridUsage() {
  return (
    <MiniKCardGrid
      movingAverages
      volume
      columns={3}
      items={[
        { code: '600101', name: '*ST 示例超长简称控股集团股份有限公司', candles: series(12, 0.3), hitTime: '24' },
        { code: '600102', name: 'Example B', candles: series(29, -0.3) },
        { code: '000103', name: 'Example C', candles: [], price: null, change: null },
      ]}
      onSelect={() => {}}
      labels={{
        region: 'Picked stocks',
        card: (name, code, change, price, emptyText) =>
          [name, code, emptyText, price, change].filter(Boolean).join(' '),
        chart: (count) => `Last ${count} candles`,
        noCandles: 'No candles',
        empty: 'Nothing picked',
        unavailable: 'Not available',
      }}
    />
  )
}
