# SlashWipe

transitionKey 一变，6 条 45°（// 的角度）斜带从左上到右下错峰盖满，盖满那一刻换内容，再朝同一方向让开；条数与方向可调。每段时长读 --dur-gentle（约 0.5 秒），曲线是 hover 的先快后缓；覆盖面积随进度单调。不用 WebGL，SVG 多边形画。

## Provide

`*` marks a required prop.

### SlashWipe

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | Content after the transition; swapped when the bands fully cover the box. |
| `transitionKey` * | `string \| number` | — | When this value changes, the wipe plays and children replaces the old content. |
| `bands` | `number` | `DEFAULT_BANDS` | Number of 45° bands, 1–24. |
| `direction` | `SlashDirection` | `'right'` | right sweeps from the top-left corner to the bottom-right; left the other way. |
| `color` | `string` | `'var(--accent)'` | Band colour: any CSS colour or var(--token). |
| `onRest` | `() => void` | — | Called once the new content is in place and the bands are gone. |
| `className` | `string` | — | Extra classes for the wrapper. |
| `still` | `{ phase: SlashPhase; progress: number }` | — | Draw one fixed frame (phase and progress 0–1) instead of playing: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SlashWipe } from '@katana-ui/react'

export function SlashWipeUsage() {
  const [page, setPage] = useState(1)
  return (
    <>
      <Button onClick={() => setPage((value) => (value % 3) + 1)}>Next chapter</Button>
      <SlashWipe transitionKey={page}>
        <div style={{ padding: 16 }}>Chapter {page}</div>
      </SlashWipe>
    </>
  )
}
```

## States

- 静止：不画斜带。
- 盖入（data-transitioning=in）：相邻两条带起步错开单条时长的 0.35。
- 让开（data-transitioning=out）：新内容已换上。
- 减少动态效果或标签页隐藏：直接换内容。

## Don't

- 不要用在频繁切换的小块内容上：一次要两段 --dur-gentle。
- 斜带颜色不要用正文色：盖满时整块变成一种色，用强调色或面板色。

## Composition

```
SlashWipe
  div（内容层）
  svg（aria-hidden，斜带，播放时才有）
```
