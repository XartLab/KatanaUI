# BookCard

像书一样翻开的卡：封面绕书脊（左 / 右 / 上）转 θ，露出内页内容槽。θ 走 gentle 令牌曲线；书脊折痕 ∝ (1 − cos θ)/2（最深 0.55）单调变深，封面投在内页的影 ∝ (1 + cos θ)/2（最深 0.5）单调变浅，封面明暗按 1 − |cos θ|；过 90° 看到封面背面。悬停（精细指针）翻开，点按或回车切换；翻过 90° 后整本平移 −cos θ/2 个宽度，摊开的书仍居中（center 关掉）。灵感：vibedesign.tips 书一样翻开的卡片。

## Provide

`*` marks a required prop.

### BookCard

封面是 button（aria-expanded）；合上时内页 inert。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `cover` * | `ReactNode` | — | Front of the cover. |
| `children` * | `ReactNode` | — | Inside page: shown when the cover opens. |
| `back` | `ReactNode` | — | Inside of the cover, seen once it turns past 90°. |
| `label` * | `string` | — | Accessible name of the cover button. |
| `hinge` | `BookCardHinge` | `'left'` | Which edge the spine is on. |
| `openAngle` | `number` | `BOOK_MAX_ANGLE` | How far the cover opens, degrees (0–180). |
| `trigger` | `'hover' \| 'press'` | `'hover'` | hover opens on pointer hover (fine pointers only) as well as on press; press opens on press only. |
| `open` | `boolean` | — | Controlled open state. |
| `defaultOpen` | `boolean` | `false` | Open state on first render. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when a press or hover asks to open or close. |
| `center` | `boolean` | `true` | Shift the whole card while it opens so the spread book stays centred on its original box. |
| `perspective` | `number` | `1000` | CSS perspective, px. |
| `className` | `string` | — | Extra classes for the root (set the size here). |
| `still` | `{ angle: number }` | — | Freeze the cover at this angle, degrees: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BookCard } from '@katana-ui/react'

export function BookCardUsage() {
  return (
    <BookCard cover={<div style={{ padding: 16 }}>Field notes</div>} label="Open field notes">
      <div style={{ padding: 16 }}>Page one: the inside of the card.</div>
    </BookCard>
  )
}
```

## States

- 合上：θ = 0，内页被盖住且不可聚焦。
- 翻开：θ = openAngle（默认 160°），内页可交互。
- still：定格在给定角度。
- 减少动态效果：开合直接到位。

## Don't

- 内页不要放提交类操作：悬停翻开时指针一离开就合上。
- 封面不要放可点的东西：整块封面是一个按钮。

## Composition

```
BookCard
  div（内页，children）
    div（投影）
  div（书脊折痕）
  button（封面）
    span（正面，cover）
    span（背面，back）
```

## Keyboard

- `Enter / Space`：在封面上切换开合
