# MentionInput

多行输入框，打 @ 在光标处开候选（品种、策略各成一组），选中后成为一整块带 id 的提及。AiPromptInput 传 mentions 就用它。行为照 Arc 免费仓库的 mention-input，底座是 UI SDK 的 TokenInput 与 TriggerMenu。

## Provide

`*` marks a required prop.

### MentionInput

sources 是 { type, label, trigger?, items }，type 只用英文字母、数字、_ 与 -，items 给数组或查询函数；值是文字与提及交替的数组。onSubmit 给了，Enter 就是提交。其余 div 属性透传到根上。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the field. |
| `value` | `TokenInputValue` | — | Text and mentions in order (controlled). |
| `defaultValue` | `TokenInputValue` | — | Starting text and mentions (uncontrolled). |
| `onValueChange` | `(value: TokenInputValue) => void` | — | Called with the new value after typing, inserting or deleting. |
| `onSubmit` | `(value: TokenInputValue) => void` | — | Called on Enter; Shift+Enter starts a line. |
| `sources` * | `readonly MentionSource[]` | — | What can be mentioned, by kind. |
| `labels` * | `MentionInputLabels` | — | Texts: count (required), loading and empty. |
| `variant` | `'field' \| 'bare'` | `'field'` | field draws the input box; bare leaves the box to the container, such as AiPromptInput. |

### mentionsToText

值写成一段字，提及写成 [@名字](类别:id)。

### mentionsFromText

上面那段字读回成值。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { MentionInput, type MentionSource, type MentionValue } from '@katana-ui/react'

const SOURCES: MentionSource[] = [
  {
    type: 'symbol',
    label: 'Symbols',
    items: [
      { id: 'AAPL', label: 'Apple', description: 'AAPL' },
      { id: 'NVDA', label: 'NVIDIA', description: 'NVDA' },
    ],
  },
  { type: 'strategy', label: 'Strategies', items: [{ id: 'momentum-20', label: '20-day momentum' }] },
]

export function MentionInputUsage() {
  const [value, setValue] = useState<MentionValue>(['Compare ', { type: 'symbol', value: 'AAPL', label: 'Apple' }, ' '])
  return (
    <div style={{ width: 360 }}>
      <MentionInput
        label="Note"
        placeholder="Type @ to mention a symbol or strategy"
        value={value}
        onValueChange={setValue}
        sources={SOURCES}
        labels={{ count: (count) => `${count} matches`, empty: 'No match' }}
      />
    </div>
  )
}
```

## States

- 空：显示 placeholder。
- 候选打开：第一行高亮，命中的字加粗；没有匹配时写 labels.empty，不传就收起。
- 超过 8 行：框不再长高，里面滚。
- 禁用：整框半透明。

## Don't

- 不要把全市场几千个品种一次塞进数组：给查询函数。
- 不要自己从文字里认名字：读值里的提及。

## Composition

```
MentionInput
  div role=textbox（文字与提及）
  div（候选弹层）
    div role=listbox
      div role=group（一类来源）
        div role=option × n
```

## Keyboard

- `@`：开候选；接着打字过滤（名字、代码、别名）
- `↑ ↓`：移动高亮，首尾相接
- `Enter / Tab`：插入高亮的那一个
- `Esc`：收起候选；Ctrl + Space 再打开
- `Backspace`：光标紧跟提及时：整块删掉
- `← →`：一下跨过整块提及
- `Enter`：候选关着：给了 onSubmit 就提交；Shift + Enter 换行
