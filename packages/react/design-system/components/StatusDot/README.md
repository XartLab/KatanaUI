# StatusDot

连接、策略运行、在线状态的一枚小记号加一段字。五种状态各有自己的形状：实心、横杠、月牙、菱形、空心，不单靠颜色。换状态时形状原地变过去。改自 Arc status-dot（MIT）。

## Provide

`*` marks a required prop.

### StatusDot

其余属性透传给根上的 span；要播报状态变化就传 role="status"。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `status` * | `StatusDotStatus` | — | Preset that sets the color and the shape together. |
| `label` * | `string` | — | Text of the status (required; the package ships no text). |
| `variant` | `'text' \| 'mark'` | `'text'` | text (default) writes the label beside the mark; mark draws only the mark and keeps the label for screen readers. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Mark size: sm 8px, md 10px (default), lg 12px. |
| `mark` | `StatusDotMark` | `STATUS_DOT_MARKS[status]` | Color and shape for a status outside the presets; overrides the preset. |
| `live` | `boolean` | `false` | Breathe a slow halo while the status is live; use it on one mark, not on every row. |
| `reserve` | `readonly string[]` | — | Other labels this mark can show; the widest one holds the room so a change moves nothing beside it. |

### STATUS_DOT_MARKS

五种状态对应的颜色与形状。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { StatusDot } from '@katana-ui/react'

export function StatusDotUsage() {
  return (
    <>
      <StatusDot status="online" label="行情已连接" />
      <StatusDot status="degraded" label="延迟 820ms" />
      <StatusDot status="offline" label="已断开" />
      <StatusDot status="busy" label="策略出错" />
      <StatusDot status="away" label="策略已暂停" />
    </>
  )
}
```

## States

- online 绿实心、busy 红底横杠、away 黄月牙、degraded 黄菱形、offline 灰空心。
- mark：预设之外的状态自己给颜色与形状。
- live：一圈光慢慢外扩，2.8 秒一次；默认关，减少动态效果时不动。
- variant="mark"：只画记号，字留给读屏。
- 字太长就换行，记号对着第一行。

## Don't

- 不要给列表里每一行都开 live，只给最要紧的那一个。
- 面板上的硬件灯、联动组颜色用 Led；带读数与重取的用 FreshnessBadge。

## Composition

```
StatusDot
  span.k-sdot-mark（光圈与形状，aria-hidden）
  span.k-sdot-label（字，reserve 占宽）
```
