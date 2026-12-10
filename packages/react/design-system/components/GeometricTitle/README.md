# GeometricTitle

几何工业字标题：字形由笔画骨架加粗、斜接、切角算出（Lettering 引擎），不用字体文件；按笔画（stroke）或逐字（char）硬切进场，第 i 个单位晚 i × --stagger（30ms）出现。默认笔画 0.2 字高、字距 0、对角切角 0.1。适用封面、章节页的短标题，一到三个词。

## Provide

`*` marks a required prop.

### GeometricTitle

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `text` * | `string` | — | Title text: A–Z (lower case drawn as upper case), digits, space and the lettering punctuation. |
| `height` | `number` | `32` | Cap height in px. |
| `reveal` | `GeometricTitleReveal` | `'stroke'` | stroke cuts in one stroke at a time, char one glyph at a time, none shows it at once. |
| `replayKey` | `string \| number` | — | Change this to play the entrance again (the text changing also replays it). |
| `stroke` | `number` | `TITLE_STROKE` | Stroke width as a share of the cap height, 0.05–0.5. |
| `glyphWidth` | `number` | — | Base glyph width as a share of the cap height, 0.25–1.2. |
| `chamfer` | `number` | — | Corner cut as a share of the cap height, 0–0.3. |
| `chamferMode` | `ChamferMode` | — | Which corners get the cut. |
| `stencil` | `number` | — | Stencil gap as a share of the cap height, 0–0.2; 0 is off. |
| `tracking` | `number` | `TITLE_TRACKING` | Extra advance in 1/1000 em, −200–1200. |
| `slant` | `number` | — | Horizontal shear, tan(angle), −0.4–0.4. |
| `className` | `string` | — | Extra class names; the letters are painted in currentColor. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { GeometricTitle } from '@katana-ui/react'

export function GeometricTitleUsage() {
  return (
    <>
      <GeometricTitle height={36} text="NEW REGION" />
      <GeometricTitle height={20} reveal="char" stencil={0.06} text="SECTOR 07 // ONLINE" />
    </>
  )
}
```

## States

- 进场：挂上、text 或 replayKey 变了时播一遍；reveal="none" 直接出现。
- 减少动态效果：整串一帧出现。
- 有画不出的字符（汉字、emoji）：整串回退成普通文字并警告一次。

## Don't

- 不要用来排正文或汉字标题：字形只有拉丁大写、数字与常用符号。
- 不要逐笔进场很长的串：40 笔就是 1.2 秒。

## Composition

```
GeometricTitle
  svg（role=img，aria-label=原文）
    g × 字
      path × 笔画
```
