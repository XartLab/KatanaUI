// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { LatencyDistribution } from './latency-distribution.tsx'
it('同一标尺呈现中位数和样本数，缺数据不算零', () => {
  const body = renderToStaticMarkup(
    <LatencyDistribution
      rows={[
        { id: 'a', label: 'A', samples: [9, -1, 5, 1, NaN, 3] },
        { id: 'b', label: 'B', samples: [] },
      ]}
      label="RTT"
      empty="—"
    />,
  )
  expect(body).toContain('1.0 ms · 2.5 ms · 4.0 ms · 6.0 ms · 9.0 ms (n=4)')
  expect(body).toContain('B · — (n=0)')
})
