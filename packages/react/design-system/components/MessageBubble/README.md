# MessageBubble

对话气泡：圆角矩形加一条两段三次贝塞尔的尾巴，合成一条外轮廓，实色、玻璃（背景模糊 14px）、描边三种材质共用它。出现时从尾尖弹出——transform-origin 就在尾尖（盒外 7px、贴底），从 0.4 倍放大到原大（snappy 令牌曲线），不透明度先到（hover）；同一组里第 i 条晚 i 个 --stagger，写成动效描述经驱动层放，可定格、可审核。连续消息（first / middle / last）尾巴一侧挨着的圆角从 16 收到 4，只有最后一条带尾巴。

## Provide

`*` marks a required prop.

### MessageBubble

其余属性透传给根 div。轮廓按实际尺寸量（ResizeObserver），没量到前退回 border-radius。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | The message content: text, links, emoji or any inline node. |
| `side` | `BubbleSide` | `'start'` | start: the other party (tail bottom-left); end: you (tail bottom-right). |
| `material` | `MessageBubbleMaterial` | `'solid'` | solid fill, frosted glass, or a hairline outline. |
| `position` | `BubblePosition` | `'single'` | Place inside a run of consecutive messages; joined corners shrink and only the last one has a tail. |
| `tail` | `boolean` | `true` | Draw the tail on single / last bubbles (default true). |
| `appear` | `boolean` | `true` | Pop in from the tail tip on mount (default true). |
| `index` | `number` | `0` | Stagger step inside a group: the pop starts index × --stagger later. |
| `still` | `number` | — | Draw one fixed frame of the pop (0–1) instead of playing: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { MessageBubble } from '@katana-ui/react'

export function MessageBubbleUsage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: 320, padding: '0 8px' }}>
      <MessageBubble position="first">Are we still on for Friday?</MessageBubble>
      <MessageBubble index={1} position="last">
        I can bring the slides.
      </MessageBubble>
      <div style={{ alignSelf: 'flex-end', marginTop: 8 }}>
        <MessageBubble material="glass" side="end">
          Yes, see you then
        </MessageBubble>
      </div>
    </div>
  )
}
```

## States

- 弹出（data-appear）：挂上时播一次，换 key 重播；still 给定一帧（0–1）不播。
- 分组：first 下角小、middle 上下角小、last 上角小且带尾巴、single 四角都是 16 且带尾巴；tail=false 不画尾巴。
- 材质：solid 对方用 container-primary、自己用 actionable-bold；glass 半透明加模糊；outline 只描 1px 线（自己那侧是 --accent）。
- 减少动态效果：直接出现，不弹。

## Don't

- 不要把很长的段落塞进一个气泡：最宽 36ch，长内容用卡片。
- 玻璃材质不要放在纯色底上：看不出模糊，用实色。

## Composition

```
MessageBubble
  div.k-bubble-fill（aria-hidden，clip-path 轮廓）
  svg.k-bubble-line（aria-hidden，玻璃与描边）
  div.k-bubble-body（children）
```
