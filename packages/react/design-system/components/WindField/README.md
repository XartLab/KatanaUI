# WindField

一片定向草丝被风吹弯：风场 = 底风（带沿风向传播的阵风）+ 一对反向旋转的旋翼涡（Rankine 涡，核内线性、核外 1/r，带下洗外流，中心速度为 0）。旋翼对 16 秒走完一圈横向 8 字，掠过河道时水面以两个旋翼为圆心起同心波。弯折按 tanh 饱和、梢的位移最多 0.9 倍草长，沿草按 s² 分布。风场按 6px 网格在 CPU 算、着色器双线性插值后弯草，草再多 CPU 也只算格点；WebGL2 一根草一个实例，默认每 100 px² 3 根，上限 10 万根；画面是时间的纯函数，同种子同时刻同一张。适用封面、空状态、加载页的底；只当底，不承载数据。

## Provide

`*` marks a required prop.

### WindField

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { WindField } from '@katana-ui/react'

export function WindFieldUsage() {
  return (
    <div style={{ position: 'relative', height: 200, border: '1px solid var(--line-100)' }}>
      <WindField className="h-full w-full" seed={3} still={{ time: 2 }}>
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
- 一屏不要放多个在跑的：每帧要给每根草算一次风。

## Composition

```
WindField
  canvas（aria-hidden，WebGL2）
  div（children）
```
