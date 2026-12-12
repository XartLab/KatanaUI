# CardExit

一列带 key 的卡：从 children 里拿掉一张，它先离场，再把自己的高度连同下方间距收到 0，下面的邻居补上来。四种离场：shrink 缩到 0.86 淡出、slide 右滑 0.6 卡宽淡出、collapse 直接折叠高度（内容上提 4px 淡出）、shatter 卡面换成 8px 点距的点阵向外飞散。卡面离场 --dur-exit，收高照「状态切换」的展开样板先量当前高度再收（--dur-exit / --ease-exit），碎点 --dur-gentle。离场全程总高度 = 原高 − p ×（卡高 + 间距），收完等于去掉那张的列表。

## Provide

`*` marks a required prop.

### CardExit

children 要带 key；离场中的卡 inert，不再响应点击。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | Keyed cards; remove one from the array to play its exit. |
| `variant` | `CardExitVariant` | `'shrink'` | How a removed card leaves: shrink, slide, collapse or shatter into dots. |
| `gap` | `number` | `DEFAULT_GAP` | Vertical gap between cards (px). |
| `onExited` | `(key: string) => void` | — | Called after a removed card has left and its neighbours closed the gap. |
| `still` | `{ itemKey: string; progress: number }` | — | Hold one card at a fixed exit progress (0–1) instead of playing: for docs and screenshots. |
| `className` | `string` | — | Extra class on the list. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, CardExit } from '@katana-ui/react'

const ITEMS = ['Design review', 'Build finished', 'New comment']

export function CardExitUsage() {
  const [items, setItems] = useState(ITEMS)
  return (
    <div style={{ width: 280 }}>
      <CardExit variant="shrink">
        {items.map((item) => (
          <div
            key={item}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              border: '1px solid var(--k-container-borderColor)',
              background: 'var(--k-container-primary-background)',
            }}
          >
            {item}
            <Button size="sm" variant="ghost" onClick={() => setItems((list) => list.filter((x) => x !== item))}>
              Dismiss
            </Button>
          </div>
        ))}
      </CardExit>
    </div>
  )
}
```

## States

- 离场（data-exiting）：卡面按 variant 走到终态。
- 补位（data-collapsing）：高度从量到的 px 收到 0，margin-block-end 收掉一个 gap；折叠没有前一段，直接收。
- 摘掉：到时候从 DOM 去掉并调 onExited(key)；同 key 再出现就是新卡。
- 减少动态效果：直接摘掉，邻居一帧到位。

## Don't

- 不要用在每秒变化的列表上（行情、日志流）：离场要两段 --dur-exit。
- 删除要能撤销时，配 Toast 的撤销，不要只靠动画让人看清删了什么。

## Composition

```
CardExit（div.k-card-exit，flex 列）
  div.k-card-exit-slot × 卡
    div.k-card-exit-body（children 的一项）
    div.k-card-exit-dots（aria-hidden，碎裂时）
```
