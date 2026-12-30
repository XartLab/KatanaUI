// SPDX-License-Identifier: MIT
import { BreakdownCard } from '../../src/quant'

// Example data: a made-up score breakdown, not a real stock. Every string is the caller's; the package has no language.
export function BreakdownCardUsage() {
  return (
    <BreakdownCard
      title="Example Tech"
      summary="Score 65 · from 4/5 items"
      table={{
        rows: [
          {
            key: 'momentum',
            label: 'Momentum',
            color: 'var(--series-2)',
            value: { raw: '+9.98%', score: '96', weight: '30%', contribution: '28.8' },
          },
          {
            key: 'turnover',
            label: 'Turnover',
            color: 'var(--series-5)',
            value: { raw: '18.42%', score: '82', weight: '15%', contribution: '12.3' },
          },
          {
            key: 'volume',
            label: 'Volume ratio',
            color: 'var(--series-other)',
            missing: 'Missing, not scored: no data',
          },
        ],
        heads: { raw: 'Raw', score: 'Score', weight: 'Weight', contribution: 'Contrib' },
      }}
      active="turnover"
      style={{ position: 'static' }}
      note="Missing items are not scored; their weight is spread over the others."
    />
  )
}
