// SPDX-License-Identifier: MIT
import { BreadthStrip } from '../../src/quant/breadth-strip.tsx'

export function BreadthStripUsage() {
  return (
    <div style={{ width: 400 }}>
      <BreadthStrip
        up={3127}
        down={1904}
        flat={211}
        limitUp={48}
        limitDown={6}
        halted={12}
        turnover={1.12e12}
        bar
        labels={{
          advanceDecline: '涨 / 跌',
          limits: '涨停 / 跌停',
          haltedTurnover: '停牌 · 成交',
          summary: '上涨 3127 家，下跌 1904 家；涨停 48，跌停 6；停牌 12，成交 1.12 万亿',
        }}
      />
    </div>
  )
}
