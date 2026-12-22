// SPDX-License-Identifier: MIT
import { IntradayChart } from '../../src/cn'
import { demoMinutes } from './preview-chart-demo-data.ts'

// Example data: made up with a closed formula, not market data. Every text is passed in: the package ships none.
const minutes = demoMinutes({ base: 12.34, seed: 2 })

export function IntradayChartUsage() {
  return (
    <div style={{ width: 480 }}>
      <IntradayChart
        minutes={minutes}
        base={12.34}
        height={220}
        labels={{ chart: '示例股票今天的分时', price: '价', average: '均价', volume: '量' }}
      />
    </div>
  )
}
