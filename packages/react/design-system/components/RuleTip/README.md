# RuleTip

悬停或键盘聚焦一个规则徽记，弹出一张几行的卡：名字（加粗）、规则原文（等宽，任意处折行，可原样贴进筛选）、出处或说明一句、口径小字。底座是 Tooltip（同一套 500ms 延时与择边），只把内容排成竖的几行，最宽 360px。搬自 KATANAview #2995（竞价评分）。

## Provide

`*` marks a required prop.

### RuleTip

children 是触发元素，经 TooltipTrigger asChild 合并上去，不多包一层；它要自带读屏名，且能聚焦（Tag 要加 tabIndex={0}）。note、basis 不给（或空串）就不画那一行。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `name` * | `string` | — | Rule name, shown bold on the first line. |
| `expression` * | `string` | — | The rule as written (a filter expression); monospace and wraps anywhere. |
| `note` | `string` | — | Source or a one-line explanation, in secondary text; omitted when not given. |
| `basis` | `string` | — | Basis in small print, e.g. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | Which side the card opens on, bottom by default; it moves to another side when there is no room. |
| `children` * | `ReactElement` | — | The trigger (a tag, a badge, a button); the card's events are merged onto it, no wrapper is added. |
| `className` | `string` | — | Extra class names on the card. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { RuleTip, Tag } from '@katana-ui/react'

export function RuleTipUsage() {
  return (
    <RuleTip
      name="Gap up on volume"
      expression="open / prev_close > 1.02 && auction_volume / avg_volume_5d > 0.08"
      note="From the auction screener preset"
      basis="Rule score · not backtested"
    >
      {/* The trigger keeps its own name and must be focusable. */}
      <Tag tabIndex={0}>Gap up</Tag>
    </RuleTip>
  )
}
```

## States

- 关闭：只有触发元素。
- 悬停停 500ms 或键盘聚焦立即出卡，默认在下方、左边对齐触发元素；放不下自动换边。
- 卡里四行纵向排、行距 2px、左对齐，层次是名字 > 原文 ≈ 说明 > 口径：名字 data 12px、600 字重、一级墨色；原文 caption 11px 等宽；说明 caption 11px 正文墨色；口径 caption 11px 次级墨色。说明不比原文大（用户审图 2026-12-22）。
- 卡带 k-tip 钩子类（应用的浏览器测试按它找提示框）。

## Don't

- 一句话的提示用 Tooltip；卡里要放链接或按钮用 RichPopover 或 HoverCard（提示框不能聚焦）。
- 不要把规则只放在卡里：卡可以错过，规则名要在触发元素上。

## Composition

```
RuleTip
  Tooltip
    TooltipTrigger asChild（你的元素）
    TooltipContent.k-tip.k-rule-tip
      名字 · 原文（code） · 说明 · 口径
```

## Keyboard

- `Tab`：聚焦触发元素时出卡
- `Esc`：收起
