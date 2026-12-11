# DotReveal

AI 生图式的等待与出图：status 为 waiting 时，一片方点阵按从中心向外的余弦相位波明灭（每秒 0.8 圈、波长 9 格，不透明度 0.06–0.4）；变成 done 且图载好后，每格读出图的感知亮度（luma），阈值从 1.12 单调降到 −0.12，显影键越过阈值的点用图的颜色显影（软边 0.12）。默认 dark-first 从暗到亮（键 = 1 − 亮度，暗部先显、高光最后），bright-first 反过来；终点全部显影，再把原图 --dur-gentle 淡上来。显影时长 = --dur-enter × 1.5。格子用点阵场的 buildLattice。

## Provide

`*` marks a required prop.

### DotReveal

src 要同源或 data: 地址，才能读像素；读不了就跳过逐点、直接出图。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `src` * | `string` | — | The finished picture (same-origin or data: URL, so its pixels can be read). |
| `alt` * | `string` | — | Accessible description of the picture. |
| `status` * | `'waiting' \| 'done'` | — | waiting: the dot field breathes; done: develop the picture dot by dot. |
| `order` | `RevealOrder` | `'dark-first'` | dark-first (default): shadows develop first and highlights last; bright-first: the other way. |
| `pitch` | `number` | `DEFAULT_PITCH` | Dot pitch in CSS px (default 8). |
| `onRevealed` | `() => void` | — | Called once the picture is fully developed. |
| `still` | `DotRevealStill` | — | Draw one fixed frame instead of playing: for docs and screenshots. |
| `className` | `string` | — | Extra class on the frame. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, DotReveal } from '@katana-ui/react'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#26304a"/><circle cx="210" cy="110" r="40" fill="#f2c47a"/><path d="M0 160 L110 110 L200 160 L320 120 L320 200 L0 200Z" fill="#111"/></svg>',
  )

export function DotRevealUsage() {
  const [done, setDone] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 8, width: 320 }}>
      <Button size="sm" onClick={() => setDone((value) => !value)}>
        {done ? 'Generate again' : 'Finish'}
      </Button>
      <div style={{ height: 200 }}>
        <DotReveal alt="Sun over hills" className="h-full w-full" src={PICTURE} status={done ? 'done' : 'waiting'} />
      </div>
    </div>
  )
}
```

## States

- 等待（aria-busy）：相位波循环；屏外与标签页隐藏时停。
- 显影：阈值单调下降，显影的点数单调不减；order 定先暗后亮还是先亮后暗。
- 完成（data-revealed）：原图盖上，调 onRevealed。
- 减少动态效果：等待画 t = 0 的一帧，完成直接出图。

## Don't

- 不要拿它当进度条：波动不代表进度。
- 点距别小于 4：点太密，等待时像噪声。

## Composition

```
DotReveal（div[role=img]，aria-label=alt）
  canvas（aria-hidden）
  img（alt 空，原图）
```
