# SliceStack

俯视像素切片从下往上叠（sprite stacking）：第 i 层上移 i × 间距，整叠按 angle 旋转，看起来有体积；explode 0→1 把每层额外拉开 explodeGap，结构一层层摊开。切片是字符行，`.` 与空格透明，其余字符查调色板（CSS 颜色或令牌名）；每层按高度明暗 0.62→1，合拢时每层画「间距取整」份填缝、拆满只画一份。prepareSlices + drawSliceStack / drawSliceShadow 可画进任意 2D 画布，风场草地的旋翼机就是这样同步画上去的。

## Provide

`*` marks a required prop.

### SliceStack

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `layers` * | `readonly SliceLayer[]` | — | Slices from bottom to top; each is rows of characters, `.` or space is empty. |
| `palette` * | `Readonly<Record<string, string>>` | — | Character → CSS colour or custom property name. |
| `pose` | `{ angle?: number; scale?: number; explode?: number; explodeGap?: number }` | — | The pose: `angle` facing in radians (0 points right), `scale` CSS px per pixel, `explode` 0 stacked to 1 fully pulled apart, `explodeGap` extra px between layers when fully exploded (defaults to 4 × scale). |
| `variant` | `'shadow' \| 'flat'` | `'shadow'` | `shadow` (default) draws a soft silhouette shadow under the stack; `flat` does not. |
| `className` | `string` | — | Extra classes for the canvas. |
| `style` | `CSSProperties` | — | Inline styles merged over the computed canvas size. |
| `label` | `string` | — | Accessible name; without it the drawing is decorative. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SliceStack } from '@katana-ui/react'
import { TILTROTOR, TILTROTOR_PALETTE } from '../assets/tiltrotor.ts'

export function SliceStackUsage() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'end' }}>
      <SliceStack pose={{ angle: -0.5, scale: 2 }} label="Tiltrotor" layers={TILTROTOR} palette={TILTROTOR_PALETTE} />
      <SliceStack
        pose={{ angle: -0.5, scale: 2, explode: 1, explodeGap: 5 }}
        layers={TILTROTOR}
        palette={TILTROTOR_PALETTE}
      />
    </div>
  )
}
```

## States

- 静态：属性（切片、调色板、朝向、缩放、拆层）变了重画一次，不自己动。
- 画布按 DPR（封顶 2）出像素，关闭平滑，像素边是硬的。
- 有 label 时 role=img 带读屏名，没有时 aria-hidden。

## Don't

- 不要拿它画数据：它只摆模型。
- 切片别超过约 64 层：每层合拢时要画好几份。

## Composition

```
SliceStack
  canvas（2D）
```
