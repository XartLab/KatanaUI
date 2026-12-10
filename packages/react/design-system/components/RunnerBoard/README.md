# RunnerBoard

日常 HUD（终末地左线终端语法）里一屏看清谁在跑：一行一个策略——编号、名、灯 + 固定词（运行 / 暂停 / 越限 / 待命）+ 原因、同一时间轴的迷你线、盈亏与百分比、行底容量条。强调色只表焦点，越限另有危险色标记。

## Provide

`*` marks a required prop.

### RunnerBoard

行的字段见 RunnerRow；文字全在 labels。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rows` * | `readonly RunnerRow[]` | — |  |
| `label` * | `string` | — | Accessible name of the board (required). |
| `labels` * | `RunnerBoardLabels` | — |  |
| `points` | `number` | — | Number of points on the shared time axis (e.g. |
| `baseline` | `number` | — | Reference value drawn as a dashed line in every mini line (e.g. |
| `formatPnl` | `(value: number) => string` | `signedPrice` | P&L text; defaults to a signed price with 2 decimals. |
| `formatPct` | `(value: number) => string` | `formatPercentChange` | Percent text; defaults to formatPercentChange. |
| `focusedId` | `string \| null` | `null` | The focused row (2px accent bar on the left). |
| `onFocusChange` | `(id: string) => void` | — | Given: the board is a listbox (arrow keys, Home / End, click) and reports the focused row. |
| `height` | `number` | — | Viewport height in px: rows outside it are not rendered (virtual list, for thousands of rows). |
| `sparkWidth` | `number` | `96` | Width of the mini line in px. |
| `numsWidth` | `number` | `128` | Width of the P&L column in px; fixed so every row's columns line up (default fits -9,999,999.99 at 15px). |
| `className` | `string` | — |  |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { RunnerBoard, type RunnerRow } from '@katana-ui/react/blocks'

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
```

## States

- 运行：绿灯 + 正文色的词；暂停：熄灯；待命：空心灯，原因写启动时间；越限：红灯、词与原因危险色、左侧 2px 危险色标记、迷你线与容量条危险色。
- 焦点行：左边 2px 强调色条（inset 阴影，不推内容）；悬停底色 selectable-hover。
- 没有序列：迷你线位置写 labels.noSeries，盈亏写「—」；没有行：写 labels.empty。
- 四种状态行高都是 56px；给 height 时虚拟滚动。

## Don't

- 不要用强调色表达状态或涨跌。
- 不要省掉状态词只留灯。

## Composition

```
RunnerBoard（listbox | list）
  每行（option | listitem，56px）：越限标记 · 编号 · 名 + 上标 / 灯 + 词 + 原因 · 迷你线（基准虚线）· 盈亏 / 百分比 · 容量条（meter）
```

## Keyboard

- `↑ / ↓`：上一行 / 下一行（给了 onFocusChange）
- `Home / End`：第一行 / 最后一行
- `PageUp / PageDown`：翻一屏
