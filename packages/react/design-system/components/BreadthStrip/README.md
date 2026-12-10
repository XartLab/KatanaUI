# BreadthStrip

A 股 HUD 的一行市场宽度：涨 / 跌家数、涨停 / 跌停、停牌 · 成交额，可选涨平跌比例条；文字全由 labels。

## Provide

`*` marks a required prop.

### BreadthStrip

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `up` * | `number \| null` | — | Number of rising stocks. |
| `down` * | `number \| null` | — | Number of falling stocks. |
| `flat` | `number \| null` | — | Number of flat stocks (only in the ratio bar). |
| `limitUp` * | `number \| null` | — | Limit-up count. |
| `limitDown` * | `number \| null` | — | Limit-down count. |
| `halted` * | `number \| null` | — | Halted count. |
| `turnover` * | `number \| null` | — | Turnover in yuan. |
| `labels` * | `BreadthStripLabels` | — |  |
| `formatTurnover` | `(value: number) => string` | `turnoverText` | Turnover text; defaults to 万 / 亿 (formatCnAmount), and 万亿 from 1e12. |
| `bar` | `boolean` | `false` | Draw a 2px up / flat / down ratio bar under the numbers. |
| `className` | `string` | — |  |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BreadthStrip } from '@katana-ui/react/quant'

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
```

## States

- 默认：三组读数。
- bar：数下面 2px 比例条。
- 取不到：写「—」次要色，比例条不画。

## Don't

- 不要在件里写死红涨绿跌：跟根上的 data-updown 走。

## Composition

```
BreadthStrip（role=img）
  三组：标签 · 数
  比例条（可选）
```
