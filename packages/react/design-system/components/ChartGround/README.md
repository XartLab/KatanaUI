# ChartGround

一块带刻度的网格地面：主格（短边的 0.29）分 4 个次格，主格线上每个次格一根刻度，主格交点有十字标；可选针孔相机透视（倾角 tilt、视角 fov，焦距 f = 短边/2 ÷ tan(fov/2)），远处的平行线汇到灭点，地平线下渐隐。地面沿纵深缓慢平移、按主格距回绕。适用封面、空状态、加载页的底。

## Provide

`*` marks a required prop.

### ChartGround

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Foreground content, painted above the ground. |
| `className` | `string` | — | Extra classes for the positioned wrapper. |
| `fov` | `number` | `0` | Lens angle over the short side in degrees, 0–110; 0 is an orthographic view. |
| `paused` | `boolean` | `false` | Freezes the drift on the current frame. |
| `pitch` | `number` | `DEFAULT_PITCH` | Major grid pitch as a share of the short side, 0.08–1. |
| `speed` | `number` | `1` | Drift speed multiplier; 1 moves the ground one major pitch every 20 seconds. |
| `subdivisions` | `number` | `DEFAULT_SUBDIVISIONS` | Minor cells per major cell, 1–10. |
| `tilt` | `number` | `0` | How far the ground leans back in degrees, 0–80; 0 looks straight down. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ChartGround } from '@katana-ui/react'

export function ChartGroundUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--line-100)' }}>
      <ChartGround className="h-full w-full" fov={50} paused tilt={62}>
        <div style={{ padding: 16 }}>Sector grid</div>
      </ChartGround>
    </div>
  )
}
```

## States

- 正视（tilt 0、fov 0）：平面方格。
- 透视：灭点在中心上方 f·cot(tilt) 处；fov 0 而 tilt 大于 0 是正交斜视，线保持平行。
- 运行：每秒平移 1/20 个主格距（speed 1）；暂停、屏外、减少动态效果时停（减少动态效果停在平移 0）。

## Don't

- 不要把格子当坐标轴读数：它没有刻度值。
- 不要倾角拉到 80° 又配大视角：地平线贴近中心，远处全是密线。

## Composition

```
ChartGround
  canvas（aria-hidden）
  div（children）
```
