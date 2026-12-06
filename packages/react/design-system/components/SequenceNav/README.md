# SequenceNav

「列表名 ‹ 第 n / N 只 ›」：在一串有序的东西里前后切（品种详情按自选此刻的顺序切上一只 / 下一只）。到头停住、那一边的钮变灰，不循环。caption 字号，钮 24 见方。搬自 KATANAview #2722。

## Provide

`*` marks a required prop.

### SequenceNav

件只管第几个（从 1 数）、一共几个，onChange 给新位置，调用方换成自己的东西。文字全在 labels：count(position, total) 写计数，position 为 null 表示当前这只不在序列里。快捷键（如 [ 与 ]）由调用方接，提示文字放 labels.previousHint / nextHint。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `position` * | `number \| null` | — | Current position, counting from 1; null (or anything outside 1..total) means the current item is not in the sequence. |
| `total` * | `number` | — | How many items the sequence has. |
| `onChange` * | `(position: number) => void` | — | Called with the position the user moved to (always within 1..total). |
| `name` | `string` | — | Name of the sequence shown on the left (the list name); truncated with a tooltip when it does not fit. |
| `labels` * | `SequenceNavLabels` | — | All visible and spoken text (required). |
| `className` | `string` | — | Extra classes for the root element. |

### sequenceAt

位置在 1..total 里就原样返回，否则（含空序列、小数）是 null。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SequenceNav } from '@katana-ui/react'

const SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'TSLA']

export function SequenceNavUsage() {
  const [position, setPosition] = useState(2)
  return (
    <div style={{ width: 280 }}>
      <SequenceNav
        name="Watchlist"
        position={position}
        total={SYMBOLS.length}
        onChange={setPosition}
        labels={{
          nav: 'Switch symbols in Watchlist',
          previous: 'Previous symbol',
          next: 'Next symbol',
          count: (at, total) => (at === null ? `– / ${total}` : `${SYMBOLS[at - 1]} · ${at} / ${total}`),
        }}
      />
    </div>
  )
}
```

## States

- 中间：两个钮都能点，计数是主墨色、等宽数字。
- 第一只：上一只变灰（35% 不透明度、不响应指针），仍能聚焦，焦点不会掉；最后一只同理。
- 只有一只、空序列、位置越界：两个钮都变灰，计数写 labels.count(null, total)。
- 列表名放不下时省略号截断，悬停看全名（title）。
- 计数格按「位置与总数同位数」的最宽写法预留宽度（隐形叠一份 count(total, total)）：从 9 到 10、99 到 100，钮的位置不动，连点不落空。

## Don't

- 不要首尾循环：到头停住，用户看得出已经到底。
- 要列页码、跳到任意页的用 Pagination。
- 不要给计数加动效：连按时它每下都变。

## Composition

```
SequenceNav（nav）
  列表名（span，可选）
  Button（上一只）
  计数（span，aria-live=polite）
  Button（下一只）
```

## Keyboard

- `Tab`：走到上一只、下一只
- `Enter / Space`：切到上一只或下一只；到头的钮按了不动
