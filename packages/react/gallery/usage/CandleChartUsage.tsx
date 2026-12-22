// SPDX-License-Identifier: MIT
import { CandleChart } from '../../src/cn'
import { demoCandles } from './preview-chart-demo-data.ts'

// Example data: made up with a closed formula, not market data. Every text is passed in: the package ships none.
const candles = demoCandles({ count: 120, start: 12.34 })

export function CandleChartUsage() {
  return (
    <div style={{ width: 480 }}>
      <CandleChart
        candles={candles}
        count={60}
        height={220}
        labels={{
          chart: '示例股票近 60 个交易日的日 K',
          open: '开',
          high: '高',
          low: '低',
          close: '收',
          volume: '量',
          average: (period) => `MA${period}`,
        }}
      />
    </div>
  )
}
