# ContourField

固定种子的地形高度场（四个八度的梯度噪声加域扭曲），用行进方块切出 13 条等高线，等级相位缓慢漂移，线像呼吸一样收放；可叠细方格，可把一条等级标成强调色。同种子永远同一片地形；canvas 画，屏外与标签页隐藏时停。适用标题卡、空状态、封面的底；只当底，不承载数据。

## Provide

`*` marks a required prop.

### ContourField

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `accentLevel` | `number` | — | Index of the one level drawn in the accent colour (0 = lowest); leave out for none. |
| `children` | `ReactNode` | — | Foreground content, painted above the field. |
| `className` | `string` | — | Extra classes for the positioned wrapper. |
| `grid` | `boolean` | `true` | Draw the thin square grid above the lines (pitch 0.29 of the short side). |
| `levels` | `number` | `DEFAULT_LEVELS` | Number of contour levels across the field's range, 2–60. |
| `paused` | `boolean` | `false` | Freezes the drift on the current frame. |
| `scale` | `number` | `DEFAULT_SCALE` | Feature size as a share of the short side, 0.1–2; smaller is busier. |
| `seed` | `number` | `DEFAULT_SEED` | Terrain seed: the same seed always draws the same land. |
| `speed` | `number` | `1` | Drift speed multiplier; 1 moves the levels by one level spacing every 40 seconds. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ContourField } from '@katana-ui/react'

export function ContourFieldUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--line-100)' }}>
      <ContourField accentLevel={7} className="h-full w-full" paused seed={7}>
        <div style={{ padding: 16 }}>Survey 07</div>
      </ContourField>
    </div>
  )
}
```

## States

- 运行：等级相位每秒移动 1/40 个等级间距（speed 1），周期 1，循环没有接缝。
- 暂停（paused）或屏外：停在当前相位。
- 减少动态效果：画相位 0 的一帧，不动。
- 尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素，高度场按新短边重新采样。

## Don't

- 不要在它上面直接放小字而不加底：线密处对比不够。
- 不要拿线的疏密表示数据：地形是种子生成的装饰。

## Composition

```
ContourField
  canvas（aria-hidden）
  div（children）
```
