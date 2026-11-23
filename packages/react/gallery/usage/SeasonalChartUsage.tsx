// SPDX-License-Identifier: MIT
import { formatPercentChange, SeasonalChart, slotDate, splitByYear, type SeasonalSample } from '../../src/quant'

const DAY = 86_400_000

// 演示数据：固定种子合成的虚构日收盘（2021-01-04 到 2026-11-20 的工作日），不是任何真实品种。
// 1 到 4 月偏涨、9 月偏跌，是为了让季节规律看得出来。
const SAMPLES: SeasonalSample[] = (() => {
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const out: SeasonalSample[] = []
  let price = 100
  for (let time = Date.UTC(2021, 0, 4); time <= Date.UTC(2026, 10, 20); time += DAY) {
    const at = new Date(time)
    if (at.getUTCDay() === 0 || at.getUTCDay() === 6) continue
    const month = at.getUTCMonth()
    const drift = month < 4 ? 0.0012 : month === 8 ? -0.0015 : 0.0002
    price *= 1 + drift + (rand() - 0.5) * 0.02
    out.push({ time, value: Number(price.toFixed(2)) })
  }
  return out
})()

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

export function SeasonalChartUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 880 }}>
      <SeasonalChart
        years={splitByYear(SAMPLES)}
        labels={{
          chart: '示例：某虚构品种的季节性，相对年初的涨跌幅',
          legend: '年份（点按开关）',
          months: MONTHS,
          month: '月份',
          empty: '没有数据',
        }}
        formatDay={(day) => {
          const { month, date } = slotDate(day)
          return `${month + 1}月${date}日`
        }}
        formatChange={(change) => formatPercentChange(change)}
        formatAxis={(change) => formatPercentChange(change, 0)}
        actionLabels={{ group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }}
        tableLabel="各年月末涨跌幅"
        badge="演示数据"
        source="来源 / 演示数据（虚构，固定种子合成）"
      />
    </div>
  )
}
