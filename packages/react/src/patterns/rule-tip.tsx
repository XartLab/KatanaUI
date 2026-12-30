// SPDX-License-Identifier: MIT
// 规则提示卡（#537）：悬停或键盘聚焦一个规则徽记，弹出一张几行的卡：名字（加粗）、规则原文（等宽，可原样贴进分析工具的 filter）、出处或说明一句、口径小字。
// 搬自 KATANAview #2995 的 src/analysis/adapters/AuctionRuleTip.tsx 与 auction-score.css 的 .kc-as-tip*（同一作者，按 KatanaUI #537 以 MIT 收进来）；
// 收进来时改了：note、basis 改成可选，缺的（含空串）不画；名字与文案都由调用方传；side 可选（默认 bottom）；卡上给一句 aria-label，读屏按「名字, 原文, 说明, 口径」读，不把几段粘成一串。
// 为什么不用 Tooltip 的一行字：四样东西挤成一行读不清。底座就是 primitives/tooltip（同一套 500ms 延时、放不下自动择边、Esc 收起、键盘聚焦即出），只把内容排成竖的几行。
// 保留 k-tip 钩子类：KATANAview 的浏览器测试按 .k-tip 找提示框。皮肤在 ../theme/rule-tip.css。
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { EnsureTooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.tsx'

export type RuleTipProps = {
  /**
   * Rule name, shown bold on the first line.
   * 规则名，第一行加粗。
   */
  name: string
  /**
   * The rule as written (a filter expression); monospace and wraps anywhere.
   * 规则原文（筛选表达式），等宽，可在任意处折行。
   */
  expression: string
  /**
   * Source or a one-line explanation, in secondary text; omitted when not given.
   * 出处或一句说明（次级字色）；不给不画。
   */
  note?: string
  /**
   * Basis in small print, e.g. "Rule score · not backtested"; omitted when not given.
   * 口径小字（如「规则评分 · 未历史校准」）；不给不画。
   */
  basis?: string
  /**
   * Which side the card opens on, bottom by default; it moves to another side when there is no room.
   * 卡出在哪一边，默认下方；放不下时自动换边。
   */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /**
   * The trigger (a tag, a badge, a button); the card's events are merged onto it, no wrapper is added. It needs its own accessible name.
   * 触发元素（标签、徽记、按钮）；事件合并到它身上，不多包一层。它要自带读屏名。
   */
  children: ReactElement
  /** Extra class names on the card. */
  className?: string
}

/** A hover card for a rule badge: name, the rule's expression in monospace, a note and the basis in small print. */
export function RuleTip({ name, expression, note, basis, side = 'bottom', children, className }: RuleTipProps) {
  const spoken = [name, expression, note, basis].filter(Boolean).join(', ')
  return (
    <EnsureTooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent className={cn('k-tip k-rule-tip', className)} side={side} align="start" aria-label={spoken}>
          <span className="k-rule-tip-name">{name}</span>
          {expression ? <code className="k-rule-tip-code">{expression}</code> : null}
          {note ? <span className="k-rule-tip-note">{note}</span> : null}
          {basis ? <span className="k-rule-tip-basis">{basis}</span> : null}
        </TooltipContent>
      </Tooltip>
    </EnsureTooltipProvider>
  )
}
