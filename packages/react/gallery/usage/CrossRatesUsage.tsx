// SPDX-License-Identifier: MIT
import { CrossRates } from '../../src/quotes'

// 演示数据，不是行情。
export function CrossRatesUsage() {
  return (
    <CrossRates
      currencies={['EUR', 'USD', 'JPY']}
      rates={[
        { base: 'EUR', quote: 'USD', rate: 1.0845, changePct: 0.21 },
        { base: 'EUR', quote: 'JPY', rate: 163.91, changePct: -0.42 },
        { base: 'USD', quote: 'EUR', rate: 0.92209, changePct: -0.21 },
        { base: 'USD', quote: 'JPY', rate: 151.14, changePct: -0.63 },
        { base: 'JPY', quote: 'EUR', rate: 0.0061009, changePct: 0.42 },
        { base: 'JPY', quote: 'USD', rate: 0.0066164, changePct: 0.63 },
      ]}
      labels={{
        grid: 'Cross rates',
        corner: 'Base / Quote',
        cell: (base, quote, rate, change) => `${base}/${quote} ${rate}, ${change}`,
        empty: 'No currencies',
      }}
    />
  )
}
