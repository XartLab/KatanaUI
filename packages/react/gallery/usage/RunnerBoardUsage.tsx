// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { RunnerBoard, type RunnerRow } from '../../src/blocks/runner-board/runner-board.tsx'

const line = (end: number, length: number) =>
  Array.from({ length }, (_, i) => Number((100 + ((end - 100) * i) / (length - 1) + 0.3 * Math.sin(i / 3)).toFixed(2)))

const rows: readonly RunnerRow[] = [
  {
    id: 's1',
    code: 'S-01',
    name: '打板-α',
    state: 'run',
    series: line(101.84, 48),
    pnl: 18420.5,
    pct: 1.84,
    capacity: 62,
  },
  {
    id: 's2',
    code: 'S-02',
    name: '均值回归-β',
    state: 'pause',
    series: line(99.68, 30),
    pnl: -3210,
    pct: -0.32,
    capacity: 18,
  },
  {
    id: 's3',
    code: 'S-03',
    name: '跨市套利-γ',
    state: 'breach',
    reason: '单笔超限额 · 已暂停',
    series: line(99.87, 48),
    pnl: -1284.2,
    pct: -0.13,
    capacity: 100,
  },
  { id: 's4', code: 'S-04', name: '尾盘择时-ε', state: 'standby', reason: '14:50 启动', pnl: null, pct: null },
]

export function RunnerBoardUsage() {
  const [focused, setFocused] = useState<string | null>('s1')
  return (
    <div style={{ width: 600 }}>
      <RunnerBoard
        rows={rows}
        label="策略运行板"
        points={60}
        baseline={100}
        labels={{
          states: { run: '运行', pause: '暂停', breach: '越限', standby: '待命' },
          noSeries: '尚未开始',
          empty: '还没有策略',
          capacity: (p) => `容量 ${p}%`,
        }}
        focusedId={focused}
        onFocusChange={setFocused}
      />
    </div>
  )
}
