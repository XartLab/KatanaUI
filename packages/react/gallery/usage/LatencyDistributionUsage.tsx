// SPDX-License-Identifier: MIT
import { LatencyDistribution } from '../../src/blocks'
export function LatencyDistributionUsage() {
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 680 }}>
      <LatencyDistribution
        label="回报耗时"
        rows={[
          { id: 'a', label: 'OKX', samples: [10, 16, 17, 19, 24] },
          { id: 'b', label: 'Bybit', samples: [11, 14, 16, 19, 84] },
          { id: 'c', label: 'Binance', samples: [] },
        ]}
        empty="—"
      />
      <p className="gal-note">模拟回报 · 从左到右为最小值、第一四分位、中位数、第三四分位和最大值。右列为中位数。</p>
    </div>
  )
}
