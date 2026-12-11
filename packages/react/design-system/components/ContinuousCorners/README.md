# ContinuousCorners

超椭圆角的面：每个角是 |x/R|^n + |y/R|^n = 1 的一段，n = 2 就是普通圆角，n = 4 是 squircle，默认 n = 2^1.25 ≈ 2.38（接近 iOS 的连续圆角，即 corner-shape: superellipse(1.25)）。Chrome / Edge 139+ 用原生 corner-shape: superellipse(log2 n)；其余浏览器量尺寸（ResizeObserver）后用 clip-path: path() 裁，每角 24 段折线。边框是沿同一条曲线的描边路径（往里缩半个线宽），不用 border。嵌套照 r = max(0, R − p)：内层不给 radius 时取外层圆角减外层内距，两层角心重合；R 大于短边一半时同 CSS 夹到一半。出处：vibedesign.tips 004 Continuous corners。

## Provide

`*` marks a required prop.

### ContinuousCorners

其余属性透传给根 div。根上的 --k-in-cc-inner-radius 是内层圆角（R − padding），普通子元素也能直接用。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `radius` | `number` | — | Corner radius in px; inside another ContinuousCorners it defaults to the parent's radius minus its padding (default 16 at top level). |
| `n` | `number` | `DEFAULT_EXPONENT` | Superellipse exponent n in \|x\|^n + \|y\|^n = 1: 2 is a plain rounded rectangle, 4 a squircle (default 2^1.25, close to iOS). |
| `padding` | `number` | `0` | Inner padding in px; nested ContinuousCorners use it to work out their own radius. |
| `stroke` | `number` | `0` | Border width in px, drawn as a stroke along the same curve (default 0, no border). |
| `render` | `ContinuousCornersRender` | `'auto'` | 'auto' uses native corner-shape where supported; 'path' always clips with a measured clip-path. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ContinuousCorners } from '@katana-ui/react'

export function ContinuousCornersUsage() {
  return (
    <ContinuousCorners padding={12} radius={28} stroke={1} style={{ width: 280 }}>
      <ContinuousCorners stroke={1} style={{ padding: 12, background: 'var(--k-container-secondary-background)' }}>
        Inner radius = 28 − 12 = 16
      </ContinuousCorners>
    </ContinuousCorners>
  )
}
```

## States

- 原生（data-mode=native）：border-radius + corner-shape，不量尺寸；有边框时才量。
- 裁剪（data-mode=path）：量到尺寸后挂 data-measured，clip-path 接管；量到之前用普通 border-radius 顶着。
- 嵌套：没给 radius 的内层读外层的 R 与 padding；R ≤ p 时内层是直角（0），不为负。

## Don't

- 胶囊与圆形不要用它：全圆的东西保持 round。
- 裁剪模式会裁掉外投影与焦点环：要外投影的件用原生模式的浏览器，或把投影放到外层。
- 内距、间距、圆角守 4px 网格（tip 004），同一层的框用同一个圆角。

## Composition

```
ContinuousCorners（div，原生 corner-shape 或 clip-path）
  children
  svg.k-cc-stroke（aria-hidden，描边，stroke > 0 时）
```
