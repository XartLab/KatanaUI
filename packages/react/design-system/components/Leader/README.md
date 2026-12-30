# Leader

从锚点（r=2 实心圆点）拉一条折线到标签：先斜到「肩」，再平 8px 到标签，标签离线端 4px。Leader 是一条，标签那一端由调用方给（在锚点右边就往右写，否则往左）；Leaders 是一组：量每个标签的宽高（getBBox），交给纯函数 layoutLeaders 排开——左右各一列（左列右对齐到左侧锚点最左 x − 12，右列左对齐到右侧锚点最右 x + 12），两列横向会相交时退成一列；列内按标签中线对锚点排序，前推、后推各一遍，相邻间隔 4px。标签框两两不相交、全在 bounds 里，总高放不下的按排序靠后的先藏，个数写在 data-overflow 上。

## Provide

`*` marks a required prop.

### Leader

anchor、at（标签那一端）、label（null 画「—」）、aria-label。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `anchor` * | `readonly [number, number]` | — | Anchor point (a small filled dot). |
| `at` * | `readonly [number, number]` | — | Label end of the line; the label is written outward from here. |
| `label` * | `string \| null` | — | Label text; null draws a dash. |
| `aria-label` | `string` | — | Accessible name; defaults to the label. |
| `className` | `string` | — | Extra class name on the group. |

### Leaders

items（{ id, anchor, label, side?, aria-label? }，id 要唯一）、bounds（标签框只能放的矩形）、aria-label（这一组的读屏名）、layout（gap 默认 12、spacing 默认 4）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` * | `readonly LeadersItem[]` | — | The leaders; ids must be unique. |
| `bounds` * | `LeaderBounds` | — | Labels are kept inside this rectangle. |
| `aria-label` * | `string` | — | Accessible name of the group. |
| `layout` | `LeaderLayoutOptions` | — | Gap to the anchors and spacing between labels. |
| `className` | `string` | — | Extra class name on the group. |

### layoutLeaders(items, bounds, options?)

纯函数：items 带量好的 width / height，返回同次序的 { id, x, y, width, height, side, hidden }。与输入次序无关（排序键 期望 y、锚点 x、id），同样输入同样输出；性质测试在 src/katana/leader-model.test.ts（fast-check，每条 300 例）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Leader, Leaders } from '@katana-ui/react'

export function LeaderUsage() {
  return (
    <svg width={320} height={110} viewBox="0 0 320 110" role="img" aria-label="Leader example">
      <Leaders
        aria-label="Callouts"
        bounds={{ x: 0, y: 0, width: 320, height: 80 }}
        items={[
          { id: 'a', anchor: [120, 40], label: 'A datum' },
          { id: 'b', anchor: [124, 44], label: 'B chamfer' },
          { id: 'c', anchor: [200, 40], label: 'C Ø 8 thru' },
        ]}
      />
      <Leader anchor={[40, 100]} at={[90, 90]} label="single" />
    </svg>
  )
}
```

## States

- side 省略或 auto：锚点在 bounds 左半边放左列，右半边放右列；给了 left / right 就照给的。
- 挤在一处：同列的标签竖向错开，第一条中线对着锚点，后面的往下排；排到底就整体往上推。
- 放不下：比 bounds 宽，或这一列总高放不下的那几条不画；data-overflow 写个数。

## Don't

- 不要拿它代替图例：几条以上同类的标注用 ChartLegend。
- 标签不要放整句说明：长说明放在图下面，引线只写编号或短名。

## Composition

```
Leaders（g[role=group]，aria-label，data-overflow）
  Leader × 条（g[role=img]，aria-label）
    polyline.k-leader-line
    circle.k-leader-dot
    text.k-leader-label
```
