# HudReadout

一组「标签 / 值 / 涨跌」读数：值比标签大两档以上（lg 28px 窄体），列宽按 reserve 预留、值变位数不挪列；值有 renderValue 槽换显示字体。

## Provide

`*` marks a required prop.

### HudReadout

每个读数的字段见 HudReadoutItem。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` * | `readonly HudReadoutItem[]` | — |  |
| `label` * | `string` | — | Accessible name of the group (required). |
| `layout` | `'rows' \| 'columns'` | `'rows'` | rows: label left, value and change right (one per line); columns: one readout per column. |
| `size` | `'md' \| 'lg'` | `'lg'` | md: value 15px; lg (default): value 28px condensed. |
| `formatValue` | `(value: number, item: HudReadoutItem) => string` | `defaultValue` | Value text; defaults to a price with 2 decimals. |
| `formatDelta` | `(value: number, item: HudReadoutItem) => string` | `defaultDelta` | Change text; defaults to formatPercentChange. |
| `renderValue` | `(text: string, item: HudReadoutItem) => ReactNode` | — | Draws the value text (for display lettering); receives the formatted text. |
| `deltaReserve` | `string` | — | Widest change text to reserve; defaults to formatDelta(-99.99). |
| `className` | `string` | — |  |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HudReadout } from '@katana-ui/react/blocks'

export function HudReadoutUsage() {
  return (
    <div style={{ width: 400, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <HudReadout
        label="指数"
        items={[
          { key: 'sh', label: '上证指数', value: 3412.58, delta: 0.42, reserve: 99999.99 },
          { key: 'sz', label: '深证成指', value: 10986.31, delta: -0.18, reserve: 99999.99 },
          { key: 'cy', label: '创业板指', value: 2241.07, delta: 1.36, reserve: 99999.99 },
        ]}
      />
      <HudReadout
        label="账户"
        layout="columns"
        size="md"
        items={[
          { key: 'eq', label: '权益', value: 1024310.5, reserve: 9999999.99 },
          { key: 'pnl', label: '当日盈亏', value: 20628.9, delta: 2.05, reserve: -9999999.99 },
        ]}
      />
    </div>
  )
}
```

## States

- 默认：值主前景色，涨跌按正负上涨跌色，零是次要色。
- 值变了：原地换字，方向底色闪一次 240ms。
- 取不到：值或涨跌写「—」。

## Don't

- 不要不给 reserve 就放会跳位数的值：列会挪。

## Composition

```
HudReadout（dl）
  每个读数（div）：dt 标签 · dd 值（占位层 + 值）· dd 涨跌（占位层 + 涨跌）
```
