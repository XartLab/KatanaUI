# FluidGradient

种子梯度噪声做两层域扭曲（f(p + k·q(p + k·r(p)))），时间只平移采样坐标，所以同种子同时刻永远同一帧。颜色只取 2–4 个语义 token（预设 graphite（默认，只用灰）/ ember（加一点强调色），或自传 --token 名；状态色有含义，不拿来当装饰），分段 smoothstep 插值，输出永远在调色点之间。canvas2d 每 6px 一个采样、浏览器放大，30 帧封顶；屏外与标签页隐藏时停。灵感：vibedesign.tips 流体渐变。

## Provide

`*` marks a required prop.

### FluidGradient

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `palette` | `FluidPreset \| readonly FluidToken[]` | `'graphite'` | A preset name, or 2–4 semantic colour tokens (custom property names) from low to high. |
| `seed` | `number` | `1` | Field seed: the same seed and time always draw the same frame. |
| `warp` | `number` | `1.6` | Warp strength, 0–4; 0 is plain noise, higher curls more. |
| `scale` | `number` | `0.9` | Noise periods across the short side, 0.3–4; higher is busier. |
| `speed` | `number` | `1` | Flow speed multiplier. |
| `paused` | `boolean` | `false` | Freezes the flow on the current frame. |
| `children` | `ReactNode` | — | Foreground content, painted above the field. |
| `className` | `string` | — | Extra classes for the positioned wrapper. |
| `still` | `{ time: number }` | — | Draw the frame at this field time instead of flowing: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { FluidGradient } from '@katana-ui/react'

export function FluidGradientUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--k-container-border)' }}>
      <FluidGradient className="h-full w-full" seed={4} still={{ time: 2 }}>
        <div style={{ padding: 16 }}>Fluid 04</div>
      </FluidGradient>
    </div>
  )
}
```

## States

- 运行：场时间每秒前进 0.12 × speed。
- 暂停（paused）或屏外：停在当前帧。
- still：画指定时刻的一帧，不动。
- 减少动态效果：画 t = 0 的一帧。
- 换主题：重新取 token 色。

## Don't

- 不要在上面直接放小字而不加底：亮暗交界处对比不够。
- 不要用颜色表示数据：图案是种子生成的装饰。

## Composition

```
FluidGradient
  canvas（aria-hidden）
  div（children）
```
