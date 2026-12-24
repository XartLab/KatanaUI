# CopyButton

复制代码、订单号、直链的按钮。成功时图标画成勾、字换成「已复制」，1.8 秒后复原；失败时换成警示图标。按钮宽度全程不变。改自 Arc copy-button（MIT）。

## Provide

`*` marks a required prop.

### CopyButton

外壳是 Button，写剪贴板用 copyText。onResult 拿到 CopyResult，可以交给 useCopyFeedback。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` * | `string` | — | The text written to the clipboard. |
| `labels` * | `CopyButtonLabels` | — | Texts (required). |
| `variant` | `'default' \| 'ghost' \| 'icon'` | `'default'` | default is the bordered button, ghost has no surface, icon shows only the glyph. |
| `size` | `'sm' \| 'md'` | `'sm'` | Height of the text variants: md 30px, sm 26px (default). |
| `disabled` | `boolean` | — | Disables the button. |
| `onResult` | `(result: CopyResult) => void` | — | Called with the outcome of every copy; pass it on to useCopyFeedback to show a toast with the reason. |
| `className` | `string` | — | Extra class name on the button. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { CopyButton } from '@katana-ui/react'

export function CopyButtonUsage() {
  return (
    <>
      <CopyButton value="600519" labels={{ copy: '复制代码', copied: '已复制', failed: '复制失败' }} />
      <CopyButton
        variant="icon"
        value="2026122400001738"
        labels={{ copy: '复制订单号', copied: '已复制', failed: '复制失败' }}
      />
    </>
  )
}
```

## States

- 静止：复制图标加字。
- 成功（data-copy-state=copied）：绿勾，字换成 labels.copied，读屏播报一次。
- 失败（data-copy-state=failed）：红色警示图标，字换成 labels.failed。
- 连着复制：勾重画，重新计时。
- 禁用：同 Button。

## Don't

- 复制图片用 copyImage 加 CopyToast。
- 一行里有几个图标复制钮时，labels.copy 要写明复制什么。

## Composition

```
CopyButton
  Button
    图标
    三个词叠在一格
  span.sr-only[role=status]
```

## Keyboard

- `Enter / Space`：复制
