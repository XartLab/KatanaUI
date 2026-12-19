# Tag

小标签的底座：语气 × 尺寸（sm、md）× 填充或描边。语气分两类：状态（Severity 的 neutral、ok、warn、danger，加 info）读 --k-status-*；涨跌（up、down，#468）读 --pnl-up-text / --pnl-down-text，跟最近的 data-updown 换红涨绿跌或绿涨红跌。可选 maxWidth：超出截断加省略号，全名进 title。BadgeGroup 的上标徽标、EstimateBadge 的估算标记、MoveFeed 的类型徽记都是它。

## Provide

`*` marks a required prop.

### Tag

其余属性透传给 span。填充：字取 foreground、底取 background（涨跌是字色 10%）；outlined：底透明、1px 边取字色。sm 是 micro 字号、行高 1，md 是 caption 500。maxWidth 收 px 数或任意 CSS 长度（'7em'）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `tone` | `TagTone` | `'neutral'` | Tone of the text, and of the fill or the edge: neutral (default), ok, warn, danger, info, or the direction tones up and down. |
| `size` | `TagSize` | `'md'` | sm is micro text with line height 1 (marks after a symbol name); md is caption text (inline marks). |
| `outlined` | `boolean` | `false` | Draw a 1px edge in the text color on a transparent fill instead of a tinted fill. |
| `maxWidth` | `number \| string` | — | Widest the tag may get (px number or any CSS length, e.g. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Tag } from '@katana-ui/react'

export function TagUsage() {
  return (
    <>
      <Tag>Delayed</Tag>
      <Tag tone="ok">Filled</Tag>
      <Tag tone="warn" outlined>
        Estimated
      </Tag>
      <Tag tone="danger" size="sm">
        ST
      </Tag>
    </>
  )
}
```

## States

- neutral（默认）、ok、warn、danger、info 五种状态语气。
- up、down 两种涨跌语气：字是 --pnl-up-text / --pnl-down-text（涨跌色的小字版，就是各主题的 status-ok / status-danger，Paper、Dim 上比画图的涨跌色深 / 浅一档，小字过 4.5:1），底是字色 10%；外面某层写了 data-updown="cn" 就是红涨绿跌，没写或 intl 是绿涨红跌。
- maxWidth：字超出就截断加省略号（overflow: clip，基线不动，跟旁边的字对齐）；children 是纯文本时全名进 title，自己给了 title 用自己的。
- 填充（默认）或描边（outlined）。
- sm：品种名后的上标；md：行内标记。

## Don't

- 不要只靠颜色说语气：字本身要说清（「估算」「停牌」）。
- 不要拿它做按钮或可删的筛选项：它不可交互，可点的用 Button、可删的用 ChipGroup。
- 不要写死颜色：只有这七种语气，要别的颜色说明语气不对。
- 不要拿 up / down 标不是方向的东西：价格告警、提示这类用 info 或 warn（KATANAview #2849 设计评审：告警混在涨停、炸板里染了涨色就读不出是告警）。

## Composition

```
Tag（span）
```
