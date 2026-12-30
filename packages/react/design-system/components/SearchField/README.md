# SearchField

统一的搜索框：放大镜在前，清除钮在后且位置常驻，Esc 先清空再放行。外框就是 InputGroup，高 30 或 26。改自 Arc 免费仓库的 search-field。

## Provide

`*` marks a required prop.

### SearchField

value 受控或 defaultValue 非受控；labels.clear 不传就不画清除钮；trailing 放条数。其余 input 属性（placeholder、disabled、onKeyDown、ref）透传给输入框，className 在外框上。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the field; also the placeholder unless one is given. |
| `value` | `string` | — | The query (controlled). |
| `defaultValue` | `string` | `''` | Starting query (uncontrolled). |
| `onValueChange` | `(value: string) => void` | — | Called with the new query while typing and when it is cleared. |
| `labels` | `SearchFieldLabels` | — | Texts: clear. |
| `size` | `'sm' \| 'md'` | `'md'` | Height: md is 30px (the default), sm is 26px. |
| `trailing` | `ReactNode` | — | Content before the clear button, such as a match count. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SearchField } from '@katana-ui/react'

export function SearchFieldUsage() {
  const [query, setQuery] = useState('600519')
  return (
    <div style={{ width: 240 }}>
      <SearchField label="Search symbols" value={query} onValueChange={setQuery} labels={{ clear: 'Clear search' }} />
    </div>
  )
}
```

## States

- 空：占位写 label，清除钮透明但占着位。
- 有字：清除钮淡入。
- 禁用、只读：清除钮点不动。

## Don't

- 不要再手拼放大镜加 Input type=search：用这一件。
- 不要把提交按钮放进来：过滤是边打边生效的。

## Composition

```
SearchField
  InputGroup
    svg（放大镜）
    input type=search
    trailing · button（清除）
```

## Keyboard

- `Esc`：有字时清空；空着时交给外层（关弹层）
