# SegmentCounter

七段或十四段数码，不用字体：每段是一个多边形，前倾 tan 10°（0.176），没亮的段留 0.08 的淡影，可加横向百叶。值变了只切换亮灭不同的段：cut 同一帧切完，sequential 按 --stagger（30ms）一段一段切；不做连续插值。十四段多了 A–Z 与 + / *。

## Provide

`*` marks a required prop.

### SegmentCounter

读屏读真实文字（sr-only，live 可设 polite）；svg 是 aria-hidden。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` * | `string \| number` | — | The value shown; numbers are drawn with String(value). |
| `segments` | `SegmentMode` | `7` | 7 draws digits, minus, underscore, colon and point; 14 adds A–Z and + / *. |
| `height` | `number` | `32` | Digit height in px. |
| `transition` | `SegmentTransition` | `'cut'` | cut switches every changed segment in one frame; sequential switches them one after another, one --stagger apart. |
| `ghost` | `number` | `DEFAULT_GHOST` | Opacity of the unlit segments, 0–1; 0 hides them. |
| `slats` | `number` | `0` | Horizontal louvre slats across the digit height; 0 is none. |
| `shape` | `Partial<SegmentShape>` | — | Glyph shape overrides (shares of the digit height); slant is tan of the lean. |
| `live` | `'off' \| 'polite' \| 'assertive'` | `'off'` | Announce changes to screen readers: polite or assertive; off (default) keeps quiet. |
| `className` | `string` | — | Extra class names for the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SegmentCounter } from '@katana-ui/react'

export function SegmentCounterUsage() {
  const [count, setCount] = useState(1289)
  return (
    <>
      <SegmentCounter height={40} transition="sequential" value={count} live="polite" />
      <SegmentCounter height={28} segments={14} value="K-03" />
      <Button onClick={() => setCount((value) => value + 7)}>Add 7</Button>
    </>
  )
}
```

## States

- 静止：亮段不透明，暗段透明度 ghost。
- 变值（cut）：差异段同一帧切换，其余段不动。
- 变值（sequential）：第 i 个差异段晚 i × 30ms 切换；减少动态效果时 --stagger 为 0，同一帧切完。
- 画不出的字符：那一格全暗。

## Don't

- 不要用它显示长句：十四段的字母只适合短代号。
- 每秒变好几次的值不要用 sequential：一轮还没切完下一轮就来了。

## Composition

```
SegmentCounter
  span.sr-only（aria-live 可选）
  svg（aria-hidden）
    path.k-seg × 段数
```
