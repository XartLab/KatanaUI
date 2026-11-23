// SPDX-License-Identifier: MIT
import { useState } from 'react'
import {
  formatPercentChange,
  SeasonalChart,
  slotDate,
  splitByYear,
  type SeasonalChartProps,
  type SeasonalSample,
} from '../../src/quant/index.ts'
import { Row } from './parts.tsx'
import { seeded } from './series.tsx'

// 季节性图（#147）的演示。下面所有数据都是固定种子合成的虚构日收盘（只取工作日），不是任何真实品种，页上与小标都写明。

const DAY = 86_400_000
const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

/** 从 fromYear 年初到 2026-11-20 的工作日收盘：1 到 4 月偏涨、9 月偏跌，让季节规律看得出来。 */
function demoCloses(seed: number, fromYear: number): SeasonalSample[] {
  const rand = seeded(seed)
  const out: SeasonalSample[] = []
  let price = 100
  for (let time = Date.UTC(fromYear, 0, 1); time <= Date.UTC(2026, 10, 20); time += DAY) {
    const at = new Date(time)
    if (at.getUTCDay() === 0 || at.getUTCDay() === 6) continue
    const month = at.getUTCMonth()
    const drift = month < 4 ? 0.0012 : month === 8 ? -0.0016 : 0.0002
    price *= 1 + drift + (rand() - 0.5) * 0.022
    out.push({ time, value: Number(price.toFixed(2)) })
  }
  return out
}

const SIX = splitByYear(demoCloses(147, 2021))
const ELEVEN = splitByYear(demoCloses(1470, 2016))

const common: Omit<SeasonalChartProps, 'years'> = {
  labels: {
    chart: '示例：某虚构品种的季节性，相对年初的涨跌幅',
    legend: '年份（点按开关）',
    months: MONTHS,
    month: '月份',
    empty: '没有数据',
  },
  formatDay: (day) => {
    const { month, date } = slotDate(day)
    return `${month + 1}月${date}日`
  },
  formatChange: (change) => formatPercentChange(change),
  formatAxis: (change) => formatPercentChange(change, 0),
  actionLabels: ACTIONS,
  tableLabel: '各年月末涨跌幅',
  badge: '演示数据',
  source: '来源 / 演示数据（虚构，固定种子合成）',
}

export function SeasonalChartDemo() {
  const [hidden, setHidden] = useState<readonly string[]>(['2016', '2017', '2018'])
  return (
    <>
      <p className="gal-note">
        演示数据：固定种子合成的虚构日收盘，不是任何真实品种。每年一条线，从这一年的年初基准（上一年最后一个收盘价）算涨跌幅；
        今年那条加粗，图例里写各年全年（今年是至今）的涨跌幅。点图例开关各年；在图上移动指针或按方向键读每一年同一天的涨跌幅。
      </p>
      <Row name="最近六年（今年加粗）">
        <div className="gal-wide" data-gallery-seasonal="six" style={{ maxWidth: 880 }}>
          <SeasonalChart {...common} years={SIX} />
        </div>
      </Row>
      <Row name="十一年：往年第 8 年起折进灰色；受控的 hidden，先关掉最早三年">
        <div className="gal-wide" data-gallery-seasonal="eleven" style={{ maxWidth: 880 }}>
          <SeasonalChart {...common} years={ELEVEN} hidden={hidden} onHiddenChange={setHidden} />
        </div>
      </Row>
      <Row name="没有数据">
        <div className="gal-wide" data-gallery-seasonal="empty" style={{ maxWidth: 880 }}>
          <SeasonalChart {...common} years={[]} />
        </div>
      </Row>
    </>
  )
}
