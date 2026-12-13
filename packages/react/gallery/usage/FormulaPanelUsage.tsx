// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { FormulaPanel, type FormulaItem } from '../../src/cn'

const formulas: FormulaItem[] = [
  {
    id: 'macd',
    group: '趋势',
    name: 'MACD 金叉',
    count: 18,
    delta: 3,
    trend: [6, 8, 12, 9, 15, 18],
    description: '示例甲的指标读数与筛选阈值',
    conditions: [
      { name: 'DIF', actual: 0.31, operator: '上穿', threshold: 'DEA 0.28', status: 'pass' },
      { name: '量比', actual: 1.2, operator: '≥', threshold: 1.5, status: 'fail' },
      { name: '前日成交额', actual: null, operator: '>', threshold: 0, status: 'missing' },
    ],
  },
  {
    id: 'break',
    group: '趋势',
    name: '60 日新高放量突破',
    count: 0,
    delta: -8,
    trend: [3, 7, 5, 9, 8, 0],
    conditions: [{ name: '涨幅', actual: '0.00%', operator: '≥', threshold: '2%', status: 'fail' }],
  },
  {
    id: 'rsi',
    group: '波段',
    name: 'RSI 超卖回升',
    count: 7,
    delta: 0,
    trend: [12, 9, null, 4, 7, 7],
    conditions: [
      { name: 'RSI14', actual: 24, operator: '<', threshold: 30, status: 'pass' },
      { name: '涨幅', actual: '-1.25%', operator: '>', threshold: '1%', status: 'fail' },
    ],
  },
  {
    id: 'range',
    group: '区间',
    name: '近二十个交易日区间下沿支撑确认',
    count: null,
    delta: null,
    trend: [],
    conditions: [],
  },
]

export function FormulaPanelUsage() {
  const [value, setValue] = useState('macd')
  return <FormulaPanel items={formulas} value={value} onValueChange={setValue} />
}
