# Lettering

短拉丁串（`//`、K-03、SIM、KATANA）画成内联 SVG：按笔画骨架算出带斜接与切角的填充轮廓，不用字体文件，填色 currentColor。字形引擎 lib/lettering-engine.ts 移植自 XartLab/design-pipeline 的 lettering.cjs（MIT），默认笔画 0.17、字宽 0.60、切角 0.10（只切左上与右下）、字距 +40/1000 em；单测与原版逐字对账。

## Provide

`*` marks a required prop.

### Lettering

其余属性透传给 svg。参数都是相对字高的比例；glyphWidth 就是引擎的 width，chamferMode 是 chamfer_mode。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `text` * | `string` | — | Text to draw; letters A–Z (lower case is drawn as upper case), digits and // [ ] - . |
| `height` | `number` | `12` | Cap height in px; the SVG is this tall (a few glyphs such as , \| Q reach slightly outside). |
| `stroke` | `number` | — | Stroke width as a share of the cap height, 0.05–0.5. |
| `glyphWidth` | `number` | — | Base glyph width as a share of the cap height, 0.25–1.2 (0.45 is condensed); the engine calls it `width`. |
| `chamfer` | `number` | — | Corner cut on the centre line as a share of the cap height, 0–0.3; 0 is square. |
| `chamferMode` | `ChamferMode` | — | Which corners get the cut: all, diag (top-left and bottom-right only) or none. |
| `stencil` | `number` | — | Stencil gap as a share of the cap height, 0–0.2; 0 is off. |
| `tracking` | `number` | — | Extra advance in 1/1000 em (em = cap height), −200–1200. |
| `slant` | `number` | — | Horizontal shear, tan(angle), −0.4–0.4. |
| `sidebearing` | `number` | — | Side bearing as a share of the cap height, 0–0.3. |
| `decorative` | `boolean` | — | Decoration only: hidden from screen readers (no role, no label). |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Lettering } from '@katana-ui/react'

export function LetteringUsage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--k-content-primary-foreground)' }}>
      <Lettering text="KATANA" height={24} />
      <Lettering text="K-03" height={12} />
      <Lettering text="SIM" height={16} glyphWidth={0.46} stroke={0.15} chamfer={0.12} />
      <Lettering text="//" height={9} decorative />
    </div>
  )
}
```

## States

- 默认：role=img、aria-label 是原文；svg 宽 = 引擎算出的步进宽（含两侧边距 0.07H，不含最后一个字后的字距），高 = 字高。
- decorative：对读屏隐藏（HudTitle 的 `//` 用它）。
- 有画不出的字符（中文、emoji）：整串回退成普通文字，字号按字高 / 0.72 折算，并 console.warn 一次（同一组字符只一次）。
- 空串不渲染。
- 不换行、不缩放：放不下就溢出容器，宽由调用方按 width 留（单测与几何测试守着 svg 宽 = 引擎算出的宽）。

## Don't

- 不拿它排中文或长句：只画 A–Z、0–9 与 // [ ] - . : # % ! ? < > | _ , ; " & € 和空格，小写按大写画。
- 不当数据字：读数照旧用数字字体，它只做页名前缀、代号、品牌这类装饰性的短串。
- 字高不小于 9px：再小笔画糊成一团。

## Composition

```
Lettering（svg role=img）
  path × 笔画段数
```
