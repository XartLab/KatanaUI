# LatencyDistribution

按场所比较回报耗时，箱体用四分位数，须线到最小值和最大值。

## Provide

`*` marks a required prop.

### LatencyDistribution

每一行传入同一种时间单位的观测值。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible heading for the shared scale. |
| `rows` * | `readonly { id: string; label: string; samples: readonly number[] }[]` | — | Per-source samples in milliseconds. |
| `empty` * | `string` | — | Explanation for a row without valid samples. |
| `format` | `(value: number) => string` | `(v) => v.toFixed(1) + ' ms'` | Format the five-number summary and the median. |
| `onSelect` | `(id: string) => void` | — | Select the source by id. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { LatencyDistribution } from '@katana-ui/react/blocks'
export function LatencyDistributionUsage() {
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 680 }}>
      <LatencyDistribution
        label="回报耗时"
        rows={[
          { id: 'a', label: 'OKX', samples: [10, 16, 17, 19, 24] },
          { id: 'b', label: 'Bybit', samples: [11, 14, 16, 19, 84] },
          { id: 'c', label: 'Binance', samples: [] },
        ]}
        empty="—"
      />
      <p className="gal-note">模拟回报 · 从左到右为最小值、第一四分位、中位数、第三四分位和最大值。右列为中位数。</p>
    </div>
  )
}
```

## States

- 无观测值显示空态。

## Don't

- 不把缺回报算零。

## Composition

```
LatencyDistribution
```

## Keyboard

- `回车`：选择场所。
