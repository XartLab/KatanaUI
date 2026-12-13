// SPDX-License-Identifier: MIT
import { TurnoverForecast } from '../../src/cn'

export function TurnoverForecastUsage() {
  return (
    <TurnoverForecast
      yesterdayTotal={1.186e12}
      series={[
        { time: '09:31', today: 1e10, forecast: null, note: '样本不足' },
        { time: '10:42', today: 6.42e11, yesterdaySameTime: 5.81e11, forecast: 1.31e12 },
        { time: '11:30', today: 7e11, forecast: 1.28e12 },
      ]}
    />
  )
}
