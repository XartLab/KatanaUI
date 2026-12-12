// SPDX-License-Identifier: MIT
import { HeatStrip } from '../../src/quotes'

// 演示数据：近 20 日每天的涨停只数（编的），最后一天是今天；null 是那天没数据。
const DAYS = [0, 1, 0, 2, 3, 2, 4, 6, 5, null, 7, 9, 6, 8, 11, 10, 12, 9, 13, 14]

export function HeatStripUsage() {
  return (
    <HeatStrip
      values={DAYS}
      label="近 20 日涨停热度，今天 14 只"
      cellTitle={(value, index) => `第 ${index + 1} 天 · ${value === null ? '无数据' : `${value} 只`}`}
    />
  )
}
