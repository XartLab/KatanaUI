# NarrativeLede

研读复盘（Tufte 小多图纸面语法）开头那句话：调用方给片段（文字 / 数值 / 字高迷你线 / 上标注号），件负责衬线排版；颜色只上数字与异常。

## Provide

`*` marks a required prop.

### NarrativeLede

片段的写法见 LedeSegment。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `segments` * | `readonly LedeSegment[]` | — |  |
| `serif` | `boolean` | `true` | Use the serif text stack ("Noto Serif CJK SC", "Source Han Serif SC", serif); false uses the sans body stack. |
| `className` | `string` | — |  |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { NarrativeLede } from '@katana-ui/react/blocks'

export function NarrativeLedeUsage() {
  return (
    <div style={{ width: 600 }}>
      <NarrativeLede
        segments={[
          '14:27，盘中。上证 ',
          { kind: 'value', text: '3 412.58' },
          { kind: 'spark', values: [100, 99.8, 99.9, 99.6, 99.7, 100.1, 100.3, 100.42], label: '上证午后走高' },
          { kind: 'value', text: '+0.42%', tone: 'up' },
          '。五个策略里一个',
          { kind: 'value', text: '越限', tone: 'danger' },
          { kind: 'ref', id: 'lede-usage-note', mark: '1' },
          '。',
        ]}
      />
    </div>
  )
}
```

## States

- 默认：衬线 20px / 1.75。
- serif={false}：无衬线正文栈。

## Don't

- 不要用 warn 色调的小字：Paper 下不到 4.5:1，改用上标链到旁注。

## Composition

```
NarrativeLede（p）
  文字 · 数值（span）· 迷你线（role=img）· 上标（SidenoteRef）
```
