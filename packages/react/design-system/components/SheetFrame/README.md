# SheetFrame

页面级的图纸外框：四角十字对位标记（十字加 r=3 的圆，中心压在外框角上），正文槽，底边标题栏——标题与副标题在左，字段（图号、页码、文件号……）在右一格一项，值用 LCD 等宽字、tabular 数字。外观只由 variant 定（default 一道细边、double 内缩 5px 再一道、bare 不画边），尺寸三档只改内距与标记：small 12 / 10px、default 16 / 12px、large 24 / 16px（标题换 title 字号）。文字全由调用方传，页码用 sheetNumber(2, 3) 得「02 / 03」。

## Provide

`*` marks a required prop.

### SheetFrame

7 个 props，零值即默认：title、subtitle、fields（{ label, value }[]）、variant、size、children、className。根是 section，读屏名取 title。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` * | `ReactNode` | — | Sheet title; also the accessible name of the sheet. |
| `subtitle` | `ReactNode` | — | Line under the title (scale, units). |
| `fields` | `readonly SheetFrameField[]` | `[]` | Fields on the right of the title block, one cell each, in display order. |
| `variant` | `SheetFrameVariant` | `'default'` | Look: default one hairline border, double an extra inner line, bare no border. |
| `size` | `SheetFrameSize` | `'default'` | Padding and mark size: small, default or large. |
| `children` | `ReactNode` | — | Body of the sheet. |
| `className` | `string` | — | Extra class name on the root. |

### sheetNumber(index, total)

补零到总页数的位数、至少两位：sheetNumber(2, 3) = 「02 / 03」，sheetNumber(12, 128) = 「012 / 128」；不是正整数时原样写。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SheetFrame, sheetNumber } from '@katana-ui/react'

export function SheetFrameUsage() {
  return (
    <div style={{ width: 360, padding: 8 }}>
      <SheetFrame
        title="Bracket · front view"
        subtitle="Scale 1:2 · mm"
        fields={[
          { label: 'DWG', value: 'KT-0460-02' },
          { label: 'Sheet', value: sheetNumber(2, 3) },
        ]}
      >
        <p>Drawing goes here.</p>
      </SheetFrame>
    </div>
  )
}
```

## States

- default：1px 外边（separable primary），标题栏上一道同色分隔线，字段之间 1px secondary 竖线。
- double：外边内再画一道 secondary 细线（outline，内缩 5px），不占布局。
- bare：外边透明，只留对位标记与标题栏分隔线。
- 窄容器：标题折行（overflow-wrap: anywhere），字段整格换行，字段值不折行、不截断。
- 标记的中心压在外框角上、往外伸出半个标记（5–8px）：外层要留出这块空，或别给外层 overflow: hidden。

## Don't

- 不要在包里或调用处写死「SHEET」「DWG NO.」这类英文套话：字段名由调用方按界面语言传。
- 不要拿它当普通卡片（用 Panel / Card）：它是整页或整张图的外框。

## Composition

```
SheetFrame（section[aria-labelledby=标题]）
  svg.k-sheet-mark × 4（aria-hidden）
  div.k-sheet-body（children）
  footer.k-sheet-titleblock
    div.k-sheet-heading（p.k-sheet-title、p.k-sheet-subtitle）
    dl.k-sheet-fields
      div.k-sheet-field × 字段（dt 字段名、dd 值）
```
