# WindField

一片定向草丝被风吹弯：风场 = 底风（带沿风向传播的阵风）+ 一对反向旋转的旋翼涡（Rankine 涡，核内线性、核外 1/r，带下洗外流，中心速度为 0）。旋翼对按 16 秒的飞行时间线走：原地起转、爬升、横向 8 字、悬停、降落；飞高了、舱前倾了，打到地面的风眼变弱变大；涡旋到了水上，水面以它为圆心起同心波。onFrame 每帧回传飞行状态，演示页的旋翼机（SliceStack 切片叠层）就在里面同步画，悬停时拆层。弯折按 tanh 饱和、梢的位移最多 0.9 倍草长，沿草按 s² 分布。风场按 6px 网格在 CPU 算、着色器双线性插值后弯草，草再多 CPU 也只算格点；WebGL2 一根草一个实例，默认每 100 px² 3 根，上限 10 万根；画面是时间的纯函数，同种子同时刻同一张。适用封面、空状态、加载页的底；只当底，不承载数据。

## Provide

`*` marks a required prop.

### WindField

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Foreground content, painted above the field. |
| `className` | `string` | — | Extra classes for the positioned wrapper. |
| `colors` | `readonly [string, string, string] \| readonly [string, string, string, string]` | `DEFAULT_COLORS` | Colours as CSS colours or custom property names: strand root, strand tip, water. |
| `scene` | `{ density?: number; length?: number; seed?: number; speed?: number; wind?: number }` | — | The scene: `density` strands per 100 px² (total capped at 100,000), `length` strand length in px before the depth taper, `seed` layout seed (same seed and size plant the same strands), `speed` time multiplier (1 runs one full loop every 16 seconds), `wind` ambient wind speed in px/s blowing left to right with travelling gusts. |
| `features` | `{ flowers?: number; rotors?: boolean; stream?: boolean }` | — | What's drawn over the strands: `flowers` share of strands (0–1) that carry a flower head in the fourth colour, `rotors` the counter-rotating rotor pair sweeping a figure eight, `stream` a winding stream cut through the field (the rotors raise ripples on it). |
| `onFrame` | `(frame: WindFrame) => void` | — | Called after every drawn frame with the flight and rotor state, to sync an overlay such as the aircraft. |
| `paused` | `boolean` | `false` | Freezes the wind on the current frame. |
| `still` | `{ time: number }` | — | Draw the frame at this time (seconds) instead of running: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { WindField } from '@katana-ui/react'

export function WindFieldUsage() {
  return (
    <div style={{ position: 'relative', height: 200, border: '1px solid var(--line-100)' }}>
      <WindField className="h-full w-full" scene={{ seed: 3 }} still={{ time: 0.8 }}>
        <div style={{ padding: 16 }}>Downwash 02</div>
      </WindField>
    </div>
  )
}
```

## States

- 运行：时间按 dt × speed 前进，16 秒一个周期，回到起点没有接缝。
- 暂停（paused）或屏外：停在当前时刻。still={ time }：画那一时刻，不动。
- 减少动态效果：画 t = 0 的一帧，不动。
- 尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素，按新尺寸重新种草（同种子同布局）。
- 没有 WebGL2：不画，只留 children。

## Don't

- 不要拿草的朝向或疏密表示数据：风场是装饰。
- 一屏不要放多个在跑的：每个都要一份 WebGL 上下文，每帧还要算一遍风场网格。

## Composition

```
WindField
  canvas（aria-hidden，WebGL2）
  div（children）
```
