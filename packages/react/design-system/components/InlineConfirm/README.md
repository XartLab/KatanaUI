# InlineConfirm

不开对话框的二次确认：在按钮下面展开一块，标题一句、影响逐条、末尾一句能不能恢复，最后「取消」「确认」。左边 2px 危险色细线，不加框。展开时焦点落在取消上，Esc 等于取消，关上后焦点回到打开前的按钮。搬自 KATANAview 1083262 的 src/ui/InlineConfirm.tsx。

## Provide

`*` marks a required prop.

### InlineConfirm

一直挂着、切 open 才有测量高度的展开与收起（Collapsible 那一套）；条件挂载（{show && <InlineConfirm/>}）也行，只是直接出现。按钮文案、标题、条目都由调用方给，包里没有字。focusOnOpen 只给文档这类不是用户点开的展示关掉。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `content` * | `{ title: ReactNode; items: readonly ReactNode[]; note?: ReactNode }` | — | What the block says: `title` is one sentence naming what will happen (also the accessible name of the block), `items` what it affects, one per line, `note` a closing sentence, usually whether it can be undone. |
| `labels` * | `{ confirmLabel: string; cancelLabel: string }` | — | Text of the two buttons: `confirmLabel` the destructive action, `cancelLabel` the one that takes focus when the block opens. |
| `onConfirm` * | `() => void` | — | Called when the confirm button is pressed. |
| `onCancel` * | `() => void` | — | Called when the cancel button is pressed or Escape is pressed inside the block. |
| `open` | `boolean` | `true` | Whether the block is shown (default true). |
| `focusOnOpen` | `boolean` | `true` | Move focus to Cancel when the block opens, and give it back when it closes (default true). |
| `className` | `string` | — | Extra class on the block. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, InlineConfirm } from '@katana-ui/react'

// Keep it mounted and toggle `open` to get the measured expand; focus returns to the trigger when it closes.
export function InlineConfirmUsage() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 6, width: 300, justifyItems: 'start' }}>
      <Button size="sm" variant="danger" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Clear dataset
      </Button>
      <InlineConfirm
        open={open}
        content={{
          title: 'Clear “CSI 300 · 1m bars”?',
          items: ['Deletes 41,280 bars (2025-01 to 2025-12)', 'Backtests that use it will need a re-fetch'],
          note: 'This cannot be undone.',
        }}
        labels={{ confirmLabel: 'Clear 41,280 bars', cancelLabel: 'Cancel' }}
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </div>
  )
}
```

## States

- 展开：高度从 0 长到内容高（--dur-snappy），内容晚 40ms 淡入并从上方 4px 落到位；收起走 --dur-exit；键盘（Tab 到触发按钮按 Enter、在块里按 Esc 或 Enter）触发的直接到位。
- 左边 2px 细线 --k-status-danger-foreground，细线到字 12px；标题 data 档 600 主墨色，条目次级墨色、圆点列表、行距 2px，末句 caption 档 warn 色。
- 按钮：sm 档，取消在前（默认外观）、确认在后（danger）；窄了换行，左对齐。
- 超长标题、无空格的网址按字断行（overflow-wrap: anywhere），不截断：确认前每个字都要读得到。

## Don't

- 不要用它确认能撤销的动作：直接做，再给一条带撤销的 Toast。
- 不要把确认按钮写成「确定」：写动作和数量（「清除 41,280 根」）。
- 不要在块里放输入框（要输入名字才能删的那种）：那是 AlertDialog。
- 确认之后的结果不要写在块里：块收起，结果交给旁边的 OpStatus 或 Toast。

## Composition

```
InlineConfirm（Collapsible 根，data-slot=inline-confirm）
  CollapsibleContent（bare，测量高度）
    div role=alertdialog（aria-labelledby 标题，aria-describedby 条目与末句）
      标题（p）
      影响（ul）
      末句（p）
      Button 取消 · Button 确认（danger）
```

## Keyboard

- `（打开时）`：焦点落在「取消」上，误按 Enter 不会执行
- `Tab / Shift+Tab`：在取消与确认之间走
- `Esc`：取消（只关这一块，不往外冒）
