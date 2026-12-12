# ScrollCards

滚动驱动的五种卡片交互：stack 堆叠（下面的每压一张缩 0.05、上提 10px）、fan 扇形展开（相邻 9°）、depth 景深推进（z 间距 260px，越远越糊，每段 4px）、carousel 竖滚横走、parallax 视差错层（第 i 层速度 1 + 0.4i）。滚动进度 P → transform 是纯函数；支持滚动时间线时采样成关键帧交给 ScrollTimeline（合成线程跑），不支持时用 IntersectionObserver 只在可见时听滚动。每张卡占 0.6 个框高的滚动距离。

## Provide

`*` marks a required prop.

### ScrollCards

容器是可聚焦的 region（label 必填），方向键与翻页键滚动。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | The cards, in order. |
| `mode` | `ScrollCardsMode` | `'stack'` | How scroll progress maps to the cards: stack, fan, depth, carousel or parallax. |
| `height` | `number` | `DEFAULT_HEIGHT` | Height of the scrolling box (px). |
| `cardWidth` | `number` | `DEFAULT_CARD` | Card width (px). |
| `label` * | `string` | — | Accessible name of the scroll region (it is focusable so arrow keys scroll it). |
| `still` | `number` | — | Pin the scroll progress (0–1) instead of following the scroll: for docs and screenshots. |
| `className` | `string` | — | Extra class on the scroll container. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ScrollCards } from '@katana-ui/react'

const PHOTOS = ['Mist', 'Coast', 'Ridge', 'Old town']

export function ScrollCardsUsage() {
  return (
    <ScrollCards cardWidth={180} height={240} label="Album" mode="stack">
      {PHOTOS.map((name) => (
        <div
          key={name}
          style={{
            height: 140,
            padding: 12,
            borderRadius: 'var(--radius-overlay)',
            border: '1px solid var(--k-container-borderColor)',
            background: 'var(--k-container-primary-background)',
          }}
        >
          {name}
        </div>
      ))}
    </ScrollCards>
  )
}
```

## States

- 滚动：卡随 P 走，P = 0 时第一张在位，P = 1 时最后一张在位（fan 是全部张开）。
- still：钉在给定进度，不跟滚动。
- 减少动态效果：不做映射，卡按普通竖排列出来。

## Don't

- 不要把要读的长文放进卡里：卡在动，读不住。
- 一页别放好几个同时滚：滚动区域套滚动区域，手势会被抢。

## Composition

```
ScrollCards（div[role=region]，自己滚）
  div.k-scroll-cards-track（滚动长度）
    div.k-scroll-cards-stage（吸顶舞台）
      div.k-scroll-card × children
```

## Keyboard

- `↑ / ↓`：滚动
- `PageUp / PageDown`：翻一屏
