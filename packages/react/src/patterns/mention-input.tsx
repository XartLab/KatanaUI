// SPDX-License-Identifier: MIT
// 改自 Arc mention-input（https://github.com/kuratlielia/uiarc ，registry/components/mention-input，MIT，Copyright (c) 2026 Elia Kuratli；v2 提交 f2e04c3）
// 照原件：打 @ 在光标处开列表，↑ ↓ 首尾相接、Enter / Tab 插入、Esc 收起；提及是一整块，光标跨过它、退格一次删掉、撤销能找回；值是文本加结构化的提及；行数封顶后滚。
// 行为底座是 UI SDK 的 TokenInput + TriggerMenu，没有搬原件的镜像文本框。相对原件：来源不限人和频道，由调用方给（品种、策略），同一个 @ 可带几类并分组；
// @ 前面不要求空格（中文句子）；去掉高度与高亮块的弹簧。
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  type Token,
  type TokenInputValue,
} from '@ui-sdk/react/token-input'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@ui-sdk/react/trigger-menu'
import { useMemo, type ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { OVERLAY_EDGE, OVERLAY_OFFSET } from '../lib/overlay-room.ts'
import { menuContainerClass, menuGroupLabelClass, menuRowBaseClass } from '../primitives/menu-parts.tsx'
import { triggerOf, triggersOf, type MentionRow, type MentionSource } from './mention-input-model.ts'
import { matchRanges, queryTokens } from './tag-combobox-model.ts'
import { Highlighted } from './tag-combobox.tsx'

export { fromText as mentionsFromText, toText as mentionsToText } from '@ui-sdk/react/token-input'
export type { MentionItem, MentionSource } from './mention-input-model.ts'
export type { Token as Mention, TokenInputValue as MentionValue } from '@ui-sdk/react/token-input'

export type MentionInputLabels = {
  /** Announced as the list narrows, such as "3 matches, up and down to choose". */
  count: (count: number) => string
  /** Announced while a search function is running. */
  loading?: string
  /** Shown when nothing matches; without it the list closes instead. */
  empty?: string
}

export type MentionInputProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'onSubmit' | 'children'> &
  Pick<ComponentProps<'textarea'>, 'disabled' | 'placeholder' | 'name'> & {
    /** Accessible name of the field. */
    label: string
    /** Text and mentions in order (controlled). */
    value?: TokenInputValue
    /** Starting text and mentions (uncontrolled). */
    defaultValue?: TokenInputValue
    /** Called with the new value after typing, inserting or deleting. */
    onValueChange?: (value: TokenInputValue) => void
    /** Called on Enter; Shift+Enter starts a line. Without it Enter starts a line, or submits the form around the field. */
    onSubmit?: (value: TokenInputValue) => void
    /** What can be mentioned, by kind. */
    sources: readonly MentionSource[]
    /** Texts: count (required), loading and empty. */
    labels: MentionInputLabels
    /** field draws the input box; bare leaves the box to the container, such as AiPromptInput. */
    variant?: 'field' | 'bare'
  }

/** Multi-line text field where typing @ inserts symbols, strategies and other references as whole pieces. */
export function MentionInput({
  label,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  sources,
  labels,
  variant = 'field',
  disabled,
  placeholder,
  name,
  className,
  ...props
}: MentionInputProps) {
  const triggers = useMemo(() => triggersOf(sources), [sources])
  const row = (item: MentionRow, query: string) => (
    <TriggerMenuItem
      key={item.value}
      value={item.value}
      label={item.label}
      keywords={item.keywords}
      className={cn(menuRowBaseClass, 'k-mention-row')}
    >
      {item.item.prefix ? (
        <span aria-hidden="true" className="k-mention-prefix">
          {item.item.prefix}
        </span>
      ) : null}
      <span className="k-mention-label">
        <Highlighted text={item.label} ranges={matchRanges(item.label, queryTokens(query))} />
      </span>
      {item.item.description ? <span className="k-mention-desc">{item.item.description}</span> : null}
    </TriggerMenuItem>
  )
  const token = (mention: Token) => (
    <TokenInputToken className="k-mention-token">
      {triggerOf(sources, mention.type)}
      {mention.label}
    </TokenInputToken>
  )
  return (
    <div
      data-slot="mention-input"
      data-variant={variant}
      data-disabled={disabled ? '' : undefined}
      {...props}
      className={cn('k-mention', className)}
    >
      <TokenInput
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        onSubmit={onSubmit && ((next) => onSubmit(next))}
        disabled={disabled}
        name={name}
        renderToken={token}
        getTokenDescription={(mention) => sources.find((source) => source.type === mention.type)?.label ?? mention.type}
      >
        <TokenInputEditor aria-label={label} placeholder={placeholder} className="k-mention-editor k-text-body" />
        <TriggerMenu triggers={triggers}>
          <TriggerMenuStatus className="sr-only">
            {(state) => (state.loading ? labels.loading : state.open ? labels.count(state.count) : null)}
          </TriggerMenuStatus>
          <TriggerMenuContent
            sideOffset={OVERLAY_OFFSET}
            collisionPadding={OVERLAY_EDGE}
            aria-label={label}
            className={cn(menuContainerClass, 'k-mention-pop')}
          >
            {labels.empty ? (
              <TriggerMenuEmpty className="k-mention-empty">
                {(state) => (state.loading ? labels.loading : state.empty ? labels.empty : null)}
              </TriggerMenuEmpty>
            ) : null}
            <TriggerMenuList aria-label={label}>
              {(state) =>
                state.items.map((entry) => {
                  if (typeof entry === 'string' || !('items' in entry))
                    return typeof entry === 'object' && 'value' in entry ? row(entry as MentionRow, state.query) : null
                  return (
                    <TriggerMenuGroup key={entry.label}>
                      <TriggerMenuGroupLabel className={menuGroupLabelClass}>{entry.label}</TriggerMenuGroupLabel>
                      {entry.items.map((item) => row(item as MentionRow, state.query))}
                    </TriggerMenuGroup>
                  )
                })
              }
            </TriggerMenuList>
          </TriggerMenuContent>
        </TriggerMenu>
      </TokenInput>
    </div>
  )
}
