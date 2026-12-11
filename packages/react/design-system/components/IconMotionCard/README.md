# IconMotionCard

一张可选的工具卡，图标由调用方给（任意描边 SVG）。挂上时、悬停或聚焦时图标描边绘入：每条几何的 stroke-dasharray = getTotalLength()，dashoffset 从长度降到 0，gentle 令牌曲线，第 i 条晚 0.25 段；写成动效描述经驱动层（GSAP）放，可定格、可审核。点一下切换选中（aria-pressed）：描边换 --accent、底换 selectable-selected、右上角出勾（--dur-hover 淡入、snappy 放大）。outline、solid、ghost 三种底；draw 选 mount / hover / both / none。按下走 k-press-flat。

## Provide

`*` marks a required prop.

### IconMotionCard

根是 button（type=button）；selected 受控，或 defaultSelected 不受控。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `icon` * | `ReactNode` | — | A stroked SVG icon (e.g. |
| `label` * | `ReactNode` | — | Card title. |
| `description` | `ReactNode` | — | One line under the title. |
| `variant` | `IconMotionCardVariant` | `'outline'` | Card surface: outline, solid or ghost. |
| `draw` | `IconMotionCardDraw` | `'both'` | When to draw the icon in. |
| `selected` | `boolean` | — | Controlled selected state. |
| `defaultSelected` | `boolean` | `false` | Initial selection when uncontrolled. |
| `onSelectedChange` | `(selected: boolean) => void` | — | Called with the new selection when the card is clicked. |
| `still` | `number` | — | Hold the draw-in at a fixed progress (0–1): for docs and screenshots. |
| `className` | `string` | — | Extra class on the card. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Layers, PenTool } from 'lucide-react'
import { useState } from 'react'
import { IconMotionCard } from '@katana-ui/react'

export function IconMotionCardUsage() {
  const [picked, setPicked] = useState('Layers')
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <IconMotionCard
        description="Pen and paths"
        icon={<PenTool />}
        label="Vector"
        onSelectedChange={() => setPicked('Vector')}
        selected={picked === 'Vector'}
      />
      <IconMotionCard
        description="Groups and masks"
        icon={<Layers />}
        label="Layers"
        onSelectedChange={() => setPicked('Layers')}
        selected={picked === 'Layers'}
      />
    </div>
  )
}
```

## States

- 绘入（data-draw=run）：先瞬间藏起再画，错峰 0.25 段。
- 悬停：底提亮、边变 --line-200，draw 含 hover 时重画一遍。
- 选中（aria-pressed=true）：--accent 边、图标变强调色、角标出现。
- 减少动态效果：不绘入，图标直接画完。

## Don't

- 图标要是描边的：纯填充的图标没有描边可画，只会直接出现。
- 不要一屏放几十张都在 hover 时重画：扫过去满屏在动。

## Composition

```
IconMotionCard（button[aria-pressed]）
  span.k-icon-card-icon（aria-hidden，icon）
  span.k-icon-card-text
    span.k-icon-card-label
    span.k-icon-card-desc
  svg.k-icon-card-check（aria-hidden）
```

## Keyboard

- `Enter`：切换选中
- `Space`：切换选中
