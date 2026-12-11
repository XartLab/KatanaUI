// SPDX-License-Identifier: MIT
// 场景数据自己的不变量（#347 S1）：组件的性质检查拿场景当输入之前，先保证场景本身没编错。返回违反的条目，空数组就是全过。

import { toTicks } from './rules.ts'
import type { Scenario, ScenarioBar } from './types.ts'

const prices = (bar: ScenarioBar) => [bar.open, bar.high, bar.low, bar.close]

export function checkScenario(s: Scenario): string[] {
  const out: string[] = []
  const { decimals, allowNegative } = s.instrument
  const onGrid = (v: number) => Math.abs(v * 10 ** decimals - toTicks(v, decimals)) < 1e-6
  s.bars.forEach((bar, i) => {
    const at = `#${i}`
    const prev = s.bars[i - 1]
    if (prev && bar.time <= prev.time) out.push(`${at} 时间没有严格递增`)
    if (prev && bar.tradingDay < prev.tradingDay) out.push(`${at} 交易日倒退`)
    if (!Number.isInteger(bar.volume) || bar.volume < 0) out.push(`${at} 量不是非负整数`)
    const values = prices(bar)
    const nulls = values.filter((v) => v === null).length
    if (nulls !== 0 && nulls !== 4) out.push(`${at} 价格一部分缺值`)
    if (bar.phase === 'halted') {
      if (nulls !== 4) out.push(`${at} 停牌却有价格`)
      if (bar.volume !== 0) out.push(`${at} 停牌却有量`)
      return
    }
    if (nulls === 4) {
      out.push(`${at} 没停牌却缺价格`)
      return
    }
    const [o, h, l, c] = values as [number, number, number, number]
    if (!(l <= Math.min(o, c) && h >= Math.max(o, c))) out.push(`${at} 高低价包不住开收`)
    for (const v of values as number[]) {
      if (!Number.isFinite(v)) out.push(`${at} 价格不是有限数`)
      else if (!onGrid(v)) out.push(`${at} 价格 ${v} 不在最小变动价位上`)
      if (!allowNegative && v <= 0) out.push(`${at} 价格 ${v} 不是正数`)
    }
    if (bar.band) {
      const [down, up] = bar.band
      if (l < down || h > up) out.push(`${at} 越出涨跌停 [${down}, ${up}]`)
      const expected = c === up ? 'up' : c === down ? 'down' : null
      if (bar.limit !== expected) out.push(`${at} limit 标记应为 ${expected}`)
    } else if (bar.limit !== null) out.push(`${at} 没有涨跌停却标了 limit`)
    if (bar.phase === 'auction' && h !== l) out.push(`${at} 集合竞价只有一个参考价`)
  })
  for (const event of s.events)
    if (!(event.index >= 0 && event.index < s.bars.length)) out.push(`事件 ${event.kind} 的下标 ${event.index} 越界`)
  return out
}
