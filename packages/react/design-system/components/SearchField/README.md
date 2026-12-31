# SearchField

统一的搜索框：支持独立框（outline）与列表首行（ghost）两种样子、sm/md/lg 三档高度（26/30/36px），带常驻占位清除钮、Esc 清空、Enter 提交与 ↑↓ 进入下方列表。改自 Arc search-field 与 ELY 0016 SearchField。

## Provide

`*` marks a required prop.

### SearchField

value 受控或继承 input 的 defaultValue 非受控；variant 选 outline（默认）或 ghost（列表首行）；size 选 sm 26 / md 30 / lg 36；onSubmit 接回车提交；labels.clear 不传或空白时不画清除钮；trailing 放条数。其余 input 属性（aria-controls、placeholder、disabled、onKeyDown、ref）透传给输入框，className 在外框上。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the field; also the placeholder unless one is given. |
| `value` | `string` | — | The query (controlled). |
| `onValueChange` | `(value: string) => void` | — | Called with the new query while typing and when it is cleared. |
| `onSubmit` | `(value: string) => void` | — | Called on Enter with the current query; ignored during IME composition or when disabled/readOnly. |
| `variant` | `SearchFieldVariant` | `'outline'` | Look: outline is a standalone field box (default); ghost is a flush first row over a hairline border. |
| `size` | `SearchFieldSize` | `'md'` | Height: sm is 26px, md is 30px (the default), lg is 36px. |
| `labels` | `SearchFieldLabels` | — | Texts: clear. |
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
      <SearchField label="搜索品种" value={query} onValueChange={setQuery} labels={{ clear: '清空搜索' }} />
    </div>
  )
}
```

## States

- 空：占位写 label，清除钮透明但占着位。
- 有字：清除钮淡入。
- 列表首行（ghost）：无外框与圆角，只画底部分隔线，聚焦时底线提亮。
- 禁用、只读：整框统一变淡，清除钮点不动。

## Don't

- 不要再手拼放大镜加 Input type=search：用这一件。
- 不要把提交按钮塞进框内：需要提交时用 onSubmit 接回车。

## Composition

```
SearchField
  InputGroup（outline | ghost）
    svg（放大镜）
    input type=search
    trailing · button（清除）
```

## Keyboard

- `Esc`：有字时清空；空着时交给外层（关弹层）
- `Enter`：传了 onSubmit 时提交当前词（输入法组字与禁用态跳过）
- `↓ / ↑`：进入下方列表的第一项 / 最后一项（经 aria-controls 或 ghost 紧邻兄弟）
