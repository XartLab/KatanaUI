# ImageLoading

生成图的等待与出图，做法照 vibedesign.tips 024。等待时一片方点阵（点距 20px，居中）按九种图案之一呼吸：涟漪 ripple、fBm 呼吸 fbm（默认）、双螺旋 helix、静电颗粒 grain、螺旋臂 spiral、域扭曲 warp、正弦等离子 plasma、光带 band、雪花 snow；每点的亮度 v ∈ [0, 1] 由图案算，点半径 0.55px → 15% 点距、不透明度 0.1 → 1，靠边乘 0.45 + 0.55 × smoothstep(8, 72, 离边距离)。噪声是 4 个八度的值噪声 fBm（尺度 180px），时间轴按 period（默认 20 秒）绕回，原作里的角频率、扫带周期、雪的下落都取整到 period 里整圈，所以图案每 period 秒（除以呼吸倍数）精确重复一次。图解码完（image.decode）才出图：半调显影，每点取格内平均色，半径前一半按暗度先后长到半个点距（相切），后一半一起长到半对角线（铺满）；原图后一半从约 6.5px 的模糊对焦淡上来，同时从 1 + zoom（默认 10%）缩回原大。显影时长 = --dur-enter × revealMs / 1200（默认 1400ms），进度走 --ease-settle。各图案自带 024 的默认值（点距、点大小、尺度、呼吸、显影时长、放大）。

## Provide

`*` marks a required prop.

### ImageLoading

src 要同源或 data: 地址才能取色；读不了像素就跳过半调直接淡入。settings 只覆盖要改的几项，其余用该图案的默认值。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `src` * | `string` | — | The generated picture (same-origin or data: URL, so its pixels can be read). |
| `alt` * | `string` | — | Accessible description of the picture. |
| `status` * | `'waiting' \| 'done' \| 'error'` | — | waiting: the dots breathe; done: develop the picture once decoded; error: stop the dots where they are. |
| `pattern` | `LoadingPattern` | `'fbm'` | Which of the nine breathing patterns the dots follow (default fbm). |
| `settings` | `Partial<PatternSettings>` | — | Overrides on the pattern's own defaults (pitch, dot size, noise scale, breathing, reveal time, zoom). |
| `period` | `number` | `DEFAULT_PERIOD` | Seconds after which the pattern repeats exactly, at 100% breathing (default 20). |
| `order` | `RevealOrder` | `'dark-first'` | Which dots swell first in the halftone: dark-first (default) or bright-first. |
| `onRevealed` | `() => void` | — | Called once the picture is fully in. |
| `still` | `ImageLoadingStill` | — | Draw one fixed frame instead of playing: for docs and screenshots. |
| `className` | `string` | — | Extra class on the frame. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, ImageLoading } from '@katana-ui/react'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#26304a"/><circle cx="210" cy="110" r="40" fill="#f2c47a"/><path d="M0 160 L110 110 L200 160 L320 120 L320 200 L0 200Z" fill="#111"/></svg>',
  )

export function ImageLoadingUsage() {
  const [done, setDone] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 8, width: 320 }}>
      <Button size="sm" onClick={() => setDone((value) => !value)}>
        {done ? 'Generate again' : 'Finish'}
      </Button>
      <div style={{ height: 200 }}>
        <ImageLoading alt="Sun over hills" src={PICTURE} status={done ? 'done' : 'waiting'} />
      </div>
    </div>
  )
}
```

## States

- 等待（aria-busy）：点阵淡入（--dur-gentle）后按图案呼吸；屏外与标签页隐藏时停。
- 显影：进度 R 0 → 1，网点半径单调变大，R = 0.5 全部相切，R = 1 铺满；原图后一半对焦。
- 完成（data-revealed）：原图在上，调 onRevealed。
- 很快就好（data-fast）：离开始等不到 300ms 就解码完，不放点阵，原图 --dur-gentle 淡入。
- 出错（data-status=error）：点阵停在当前帧，说明与重试由调用方放在旁边。
- 减少动态效果：图案停在 t = 0，出图直接淡入，不放大。

## Don't

- 不要拿它当进度条：呼吸不代表进度。
- 一屏几十个同时等时别都用 warp：它一个点要算 6 次 fBm，用 fbm 或 grain。
- 框小于两个点距时看不出图案：小缩略图用 Skeleton。

## Composition

```
ImageLoading（div[role=img]，aria-label=alt）
  canvas（aria-hidden，点阵）
  img（alt 空，原图）
```
