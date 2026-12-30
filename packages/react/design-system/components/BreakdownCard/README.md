# BreakdownCard

一项得分是怎么来的（#484，来自 KATANAview #2856 的 LeaderCard）：标题行左边名字、右边总分与口径；一张「项 / 原值 / 分 / 权重 / 贡献」的小表，行首色块跟贡献条同色，当前段那一行高亮；缺的项整行写调用方给的那句（如「缺，不进分：数据源没有量比」），告警色，色块空心；卡底一行注释。数字列等宽数字、右对齐，项名超过 10em 省略号截断。固定定位、不接指针；给 anchor（一个元素）就自己量、用 placeBreakdownCard 贴着它放（默认下方 8px，放不下翻面，再平移回视窗四边 16px 以内），不给就照 style 的 left / top。数与文字都由调用方算好传进来。

## Provide

`*` marks a required prop.

### BreakdownCard

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` * | `string` | — | Heading on the left, e.g. |
| `summary` * | `string` | — | Heading on the right, e.g. |
| `table` * | `{ rows: readonly BreakdownRow[]; heads: BreakdownValues }` | — | The table: rows in the bar's order, and column headings for the four number columns. |
| `active` | `string \| null` | `null` | Key of the row to highlight (the segment under the pointer or keyboard). |
| `note` | `string` | — | Footnote under the table. |
| `placement` | `{ anchor?: Element \| null; side?: Side; id?: string }` | — | Where to sit: `anchor` is the element to sit next to (the card measures it and itself and places itself with `placeBreakdownCard`, fixed, 16 px inside the viewport), `side` the preferred side of the anchor, `id` for `aria-describedby` on the bar. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Inline style on the root element. |

### placeBreakdownCard(anchor, size, viewport, side?)

纯函数：锚点矩形（视窗坐标）、卡的宽高、视窗宽高 → { left, top, side }；规则同 lib/overlay-room（16px 边距、8px 间距、先翻面再平移）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BreakdownCard } from '@katana-ui/react/quant'

// Example data: a made-up score breakdown, not a real stock. Every string is the caller's; the package has no language.
export function BreakdownCardUsage() {
  return (
    <BreakdownCard
      title="Example Tech"
      summary="Score 65 · from 4/5 items"
      table={{
        rows: [
          {
            key: 'momentum',
            label: 'Momentum',
            color: 'var(--series-2)',
            value: { raw: '+9.98%', score: '96', weight: '30%', contribution: '28.8' },
          },
          {
            key: 'turnover',
            label: 'Turnover',
            color: 'var(--series-5)',
            value: { raw: '18.42%', score: '82', weight: '15%', contribution: '12.3' },
          },
          {
            key: 'volume',
            label: 'Volume ratio',
            color: 'var(--series-other)',
            missing: 'Missing, not scored: no data',
          },
        ],
        heads: { raw: 'Raw', score: 'Score', weight: 'Weight', contribution: 'Contrib' },
      }}
      active="turnover"
      style={{ position: 'static' }}
      note="Missing items are not scored; their weight is spread over the others."
    />
  )
}
```

## States

- 常规：每行「色块 项名 | 原值 分 权重 贡献」。
- 当前段：data-state="active" 那一行底色 --k-selectable-background-selected，字换主文字色。
- 缺项：原因跨四个数字列，告警色；色块空心；项名不压暗（对比度要 ≥ 4.5）。
- 贴着锚点：data-side 写最后放在哪一侧（bottom / top / left / right）。

## Don't

- 不要在卡里放可点的东西：它不接指针、跟着指针换内容。
- 不要在包外再拼「缺，不进分：」前缀之外的格式化：原值、分、权重都由调用方写好，卡只负责对齐。
- 放在有 transform 或 overflow 裁切的容器里时，用 createPortal 挂到 body：固定定位会被它们带偏。

## Composition

```
BreakdownCard（role="tooltip"）
  标题行（名字 · 总分与口径）
  表（表头：原值 / 分 / 权重 / 贡献）
    行 × n（色块 项名 | 四个数，或缺的原因）
  注释（可选）
```
