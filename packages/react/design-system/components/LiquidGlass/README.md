# LiquidGlass

背后取色的玻璃面板：backdrop-filter 先 blur(2px) saturate(1.8)，最后接折射滤镜 url(#…)。折射只在一圈边上：边宽默认 min(44, 短边 / 3.5)，不小于 4；高度场 h(x) = (1 − (1 − x)^4)^(1/4)（x = 离边距离 / 边宽），法线角 α = atan(h′)，光从正上射入按斯涅尔定律 sin α = 1.5 · sin β 偏折 α − β；位移 = 最大位移 · tan(α − β) / tan(α₀ − β₀)，最外沿正好是最大位移（默认 0.75 × 边宽），往里单调减到平面处为 0，方向沿轮廓法线朝里。位移图按像素中心算成 PNG（红 = 横、绿 = 纵、128 不动），feImage + feDisplacementMap（scale = 255 × 最大位移 / 127）；角用同一个超椭圆，跟 corner-shape 对齐。文字下有一层 surface-overlay 着色，不透明度取「背后纯黑或纯白都达到 4.5:1」的最小值（WCAG 2 相对亮度，sRGB 按通道合成），在运行时从 token 算。高光边是 1px 渐变环，光从左上。只有 Chromium 画 backdrop-filter 里的 url()，其余浏览器、短边 < 32px 退成 blur(14px) saturate(1.6) 的普通模糊玻璃。出处：vibedesign.tips 010 Liquid glass。

## Provide

`*` marks a required prop.

### LiquidGlass

其余属性透传给根 div。位移图按实际尺寸量（ResizeObserver），尺寸变了重算；解码完才接上滤镜。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `radius` | `number` | `DEFAULT_RADIUS` | Corner radius in px (default 24). |
| `n` | `number` | `DEFAULT_EXPONENT` | Superellipse exponent of the corners, shared by the CSS corner and the refraction map (default 2^1.25). |
| `padding` | `number` | `DEFAULT_PADDING` | Inner padding in px (default 16). |
| `bezel` | `number` | — | Width of the refracting rim in px (default min(44, short side / 3.5), at least 4). |
| `refraction` | `number` | — | Largest refraction shift in px, reached at the outer edge (default 0.75 × bezel). |
| `ior` | `number` | `DEFAULT_IOR` | Index of refraction of the glass (default 1.5). |
| `blur` | `number` | `DEFAULT_BLUR` | Backdrop blur in px under the lens (default 2; the plain-glass fallback adds 12). |
| `legibility` | `number` | `4.5` | Minimum text contrast the tint layer guarantees on any backdrop (default 4.5; 0 turns the tint off). |
| `lens` | `LiquidGlassLens` | `'auto'` | 'auto' refracts where the browser can; 'off' always draws plain frosted glass. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { LiquidGlass } from '@katana-ui/react'

const BACKDROP = {
  display: 'grid',
  placeItems: 'center',
  padding: 32,
  background:
    'repeating-linear-gradient(45deg, var(--k-content-secondary-foreground) 0 6px, var(--k-container-primary-background) 6px 18px)',
}

export function LiquidGlassUsage() {
  return (
    <div style={BACKDROP}>
      <LiquidGlass style={{ width: 240 }}>
        <strong>Liquid glass</strong>
        <div>The rim bends what is behind it.</div>
      </LiquidGlass>
    </div>
  )
}
```

## States

- 折射（data-lens=on）：Chromium，位移图解码完成。
- 退化（data-lens=fallback）：不支持 url() 背景滤镜、短边 < 32px、图还没解码好，普通模糊玻璃。
- 关（data-lens=off）：lens="off"，始终普通模糊玻璃。
- 减少透明度（prefers-reduced-transparency）：去掉背景滤镜，着色层不透明；强制颜色模式加 1px CanvasText 边。

## Don't

- 不要放在纯色底上：背后没有东西可取色，只是一块灰。
- 不要放在会动或带 will-change 的层里（菜单、动画面板）：Chrome 可能把位移图本身画出来（tip 010）。
- 不要把 legibility 关掉再放正文：0 只给纯装饰的玻璃用。

## Composition

```
LiquidGlass（div，backdrop-filter）
  svg.k-lglass-defs（aria-hidden，filter：feImage + feDisplacementMap，折射时）
  span.k-lglass-tint（aria-hidden，可读性着色）
  span.k-lglass-rim（aria-hidden，高光边）
  div.k-lglass-body（children）
```
