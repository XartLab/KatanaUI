# ShockwaveRing

点击处（或 trigger 变化时的 origin）放出一道或几道圆环：半径走 hover 曲线（先快后缓），单环时长读 --dur-settle；厚度 w = w0·√(r0/r)、强度 I = √(r0/r)，环面积 2πrw 乘强度恒为 π·w0²（能量守恒），最后 15% 整体淡出。多重环相邻错开 0.22、能量按 1/(i+1) 递减。可选折射：环经过时内容按 feDisplacementMap 扭动，位移 14px × 当前最强一环的强度。灵感：vibedesign.tips 冲击波光环。

## Provide

`*` marks a required prop.

### ShockwaveRing

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Content the waves play over. |
| `rings` | `number` | `1` | Rings per wave, 1–4; later rings start later and carry less energy. |
| `thickness` | `number` | `DEFAULT_THICKNESS` | Starting thickness in px (the ring is born as a dot of this radius). |
| `maxRadius` | `number` | — | Final radius in px; defaults to the distance from the origin to the farthest corner. |
| `color` | `string` | `'var(--accent)'` | Ring colour: any CSS colour or var(--token). |
| `refract` | `boolean` | `false` | Distort the content under the wave (SVG displacement map). |
| `clickable` | `boolean` | `true` | Fire a wave from a pointer press on the area. |
| `trigger` | `string \| number` | — | When this value changes, a wave fires from origin. |
| `origin` | `[number, number]` | `CENTER` | Where trigger waves start, as fractions of the box (0–1). |
| `onWave` | `() => void` | — | Called when a wave starts. |
| `className` | `string` | — | Extra classes for the wrapper. |
| `still` | `{ progress: number; origin?: [number, number] }` | — | Draw one fixed frame (overall progress 0–1) instead of playing: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, ShockwaveRing } from '@katana-ui/react'

export function ShockwaveRingUsage() {
  const [pulse, setPulse] = useState(0)
  return (
    <>
      <Button onClick={() => setPulse((value) => value + 1)}>Send pulse</Button>
      <ShockwaveRing rings={3} trigger={pulse}>
        <div style={{ height: 120, display: 'grid', placeItems: 'center' }}>Click anywhere</div>
      </ShockwaveRing>
    </>
  )
}
```

## States

- 静止：不画环。
- 播放（data-active）：环从半径 w0 的实心点长出，到 maxRadius（默认到最远角）时淡完。
- 折射（refract）：只在有环时给内容挂滤镜，关掉时内容不经滤镜。
- 减少动态效果或标签页隐藏：不放环，onWave 照常回调。

## Don't

- 不要拿它当点击的唯一反馈：减少动态效果时没有环，按钮自己的按下态要在。
- 不要在会滚动的长列表每一行上挂：每道波都是一个 SVG 重绘循环。

## Composition

```
ShockwaveRing
  div（内容层，折射时挂滤镜）
  svg（aria-hidden，环）
```
