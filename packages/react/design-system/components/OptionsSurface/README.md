# OptionsSurface

到期日按行、行权价按列。参考 Elia Kuratli 的期权矩阵，选中两腿时联动展示调用方给出的净成本、风险指标与到期损益。

## Provide

`*` marks a required prop.

### OptionsSurface

到期日按行、行权价按列。参考 Elia Kuratli 的期权矩阵，选中两腿时联动展示调用方给出的净成本、风险指标与到期损益。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `heading` * | `ReactNode` | — | Instrument and spot quote. |
| `expiries` * | `readonly string[]` | — | Unique expiry labels in row order. |
| `strikes` * | `readonly string[]` | — | Unique strike labels in column order. |
| `modes` * | `readonly { label: string values: readonly (readonly (number \| null)[])[] format: (value: number) => string }[]` | — | Named metrics with expiry-by-strike values and a formatter. |
| `labels` * | `{ grid: string; mode: string; payoff: string; empty: string }` | — | Localized grid, mode, payoff and empty labels. |
| `inspect` * | `(selection: SurfaceSelection) => { payoff: readonly number[]; summary: ReactNode }` | — | Returns one payoff per strike and a summary for the previewed legs. |
| `onSelect` | `(selection: SurfaceSelection) => void` | — | Confirms a valid selection on release, Enter or Space. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { OptionsSurface } from '@katana-ui/react/blocks'

const strikes = Array.from({ length: 25 }, (_, i) => String(130 + 5 * i))
const expiries = [
  '12/31',
  '01/08',
  '01/15',
  '01/22',
  '01/29',
  '02/19',
  '03/19',
  '04/16',
  '06/18',
  '09/17',
  '12/17',
  '01/28',
]
const modes = ['当日', '变化', '相对估值'].map((label, m) => ({
  label,
  format: (v: number) => v.toFixed(1) + (m ? ' 点' : '%'),
  values: expiries.map((_, y) =>
    strikes.map((_, x) => {
      if (x === 1 && y === 2) return null
      const skew = (x - 13) ** 2 / (9 + y)
      return [
        30 + skew + 5 * Math.cos(y * 0.6 + x * 0.15),
        (x - 12) * Math.exp(-y / 4) + Math.sin(x),
        4 * Math.cos(x * 0.35 + y * 0.24),
      ][m]
    }),
  ),
}))

export function OptionsSurfaceUsage() {
  const [showCase, setShowCase] = useState(false)
  const [selection, setSelection] = useState('横拖组合价差，或按 Shift + 左右键扩选')
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 670 }}>
      <OptionsSurface
        heading="NVDA　187.42　+1.84%"
        labels={{ grid: '到期日与行权价', mode: '显示指标', payoff: '到期损益', empty: '暂无报价' }}
        {...{ strikes, expiries, modes }}
        onSelect={({ row, start, end }) =>
          setSelection('已选 ' + expiries[row] + ' · ' + strikes[start] + (start === end ? '' : ' / ' + strikes[end]))
        }
        inspect={({ row, start, end }) => {
          const spread = start !== end
          const side = start < 12 ? -1 : 1
          const leg = (x: number, spot: number) => Math.max(0, side * (spot - Number(strikes[x])))
          const premium = (x: number) =>
            leg(x, 187.42) + (row + 3) * Math.exp(-Math.abs(187.42 - Number(strikes[x])) / 24)
          const cost = premium(start) - (spread ? premium(end) : 0)
          const net = (fn: (x: number) => number) => (fn(start) - (spread ? fn(end) : 0)).toFixed(2)
          return {
            payoff: strikes.map((s) => leg(start, +s) - (spread ? leg(end, +s) : 0) - cost),
            summary: (
              <>
                <span>
                  <small>{expiries[row]}</small>
                  {strikes[start]}
                  {spread ? ' / ' + strikes[end] : ''} {side === 1 ? '认购' : '认沽'}
                  {spread ? '价差' : ''}
                </span>
                <span>
                  <small>净成本</small>
                  {cost.toFixed(2)}
                </span>
                <span>
                  <small>Delta</small>
                  {net((x) => side / (1 + Math.exp((side * (x - 12)) / 3)))}
                </span>
                <span>
                  <small>Theta</small>
                  {net((x) => -premium(x) / 100)}
                </span>
                <span>
                  <small>Vega</small>
                  {net((x) => Math.exp(-Math.abs(12 - x) / 8) * 0.3)}
                </span>
              </>
            ),
          }
        }}
      />
      <p className="gal-note">模拟数据 · {selection}</p>
      <details onToggle={(e) => setShowCase(e.currentTarget.open)}>
        <summary>缺失报价与宽行权价表</summary>
        {showCase && <OptionsSurfaceWorst />}
      </details>
    </div>
  )
}

export function OptionsSurfaceWorst() {
  const labels = { grid: '多期限报价', mode: '曲面指标', payoff: '到期损益', empty: '未收到期权报价' }
  const levels = Array.from({ length: 64 }, (_, i) => String(10000 + 100 * i))
  const dates = ['2026-12-31', '2027-01-08', '2027-01-15', '2027-02-19']
  const values = dates.map((_, row) =>
    levels.map((_, col) => (row === 1 || col % 5 === 0 ? null : (col - 32) * (row + 1))),
  )
  const inspect = ({ row, end }: { row: number; end: number }) => ({
    payoff: [],
    summary: dates[row] + ' · ' + levels[end],
  })
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 360 }}>
      <OptionsSurface heading="报价" labels={labels} modes={[]} expiries={[]} strikes={[]} inspect={inspect} />
      <OptionsSurface
        heading="指数期权 · 64 档行权价"
        labels={labels}
        strikes={levels}
        expiries={dates}
        modes={[{ label: '变化', values, format: (v) => v + ' 点' }]}
        inspect={inspect}
      />
    </div>
  )
}
```

## States

- 方向键走格，Shift + 左右键扩选，回车或空格确认。
- 空数据展示调用方提供的空态。

## Don't

- 不要把预览当作下单。缺值显示破折号，不触发选中。

## Composition

```
OptionsSurface
  期权波动率曲面与联动读数
```

## Keyboard

- `键盘`：方向键走格，Shift + 左右键扩选，回车或空格确认。
