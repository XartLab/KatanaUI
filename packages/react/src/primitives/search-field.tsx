// SPDX-License-Identifier: MIT
// 改自 Arc search-field（https://github.com/kuratlielia/uiarc ，registry/components/search-field，MIT，Copyright (c) 2026 Elia Kuratli；v2 提交 f2e04c3）
// 行为照原件：放大镜在前、清除钮占位常驻（有字没字框宽不变）、清除后焦点回输入框。
// 我们加的：Esc 先清空再放行（弹层里第一下清字、第二下才关），输入法组字时不管；外框复用 InputGroup。
import { Search, X } from 'lucide-react'
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'
import { isImeKey } from '../lib/ime.ts'
import { assignRef } from '../lib/scroll-dismiss.ts'
import { Input } from './input.tsx'
import { InputGroup, InputGroupAddon } from './input-group.tsx'

export type SearchFieldLabels = {
  /** Accessible name of the clear button; without it no button is drawn. */
  clear?: string
}

export type SearchFieldProps = Omit<
  ComponentProps<'input'>,
  'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'children'
> & {
  /** Accessible name of the field; also the placeholder unless one is given. */
  label: string
  /** The query (controlled). */
  value?: string
  /** Starting query (uncontrolled). */
  defaultValue?: string
  /** Called with the new query while typing and when it is cleared. */
  onValueChange?: (value: string) => void
  /** Texts: clear. */
  labels?: SearchFieldLabels
  /** Height: md is 30px (the default), sm is 26px. */
  size?: 'sm' | 'md'
  /** Content before the clear button, such as a match count. */
  trailing?: ReactNode
}

/** Search box with a magnifier, a clear button in a reserved slot, and Escape to clear. */
export function SearchField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  labels,
  size = 'md',
  trailing,
  className,
  onKeyDown,
  ref,
  ...props
}: SearchFieldProps) {
  const [inner, setInner] = useState(defaultValue)
  const input = useRef<HTMLInputElement | null>(null)
  const query = value ?? inner
  const locked = Boolean(props.disabled || props.readOnly)
  const update = (next: string) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Escape' || query === '' || locked || isImeKey(event)) return
    event.preventDefault()
    event.stopPropagation()
    update('')
  }
  return (
    <InputGroup data-size={size} className={cn(size === 'sm' && 'h-[26px]', className)}>
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <Input
        placeholder={label}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        {...props}
        ref={(node) => {
          input.current = node
          return assignRef(ref, node)
        }}
        type="search"
        size={size}
        aria-label={label}
        value={query}
        onChange={(event) => update(event.currentTarget.value)}
        onKeyDown={keyDown}
        className="px-1.5 [&::-webkit-search-cancel-button]:hidden"
      />
      {trailing !== undefined || labels?.clear ? (
        <InputGroupAddon align="end" className="pr-1">
          {trailing}
          {labels?.clear ? (
            <button
              type="button"
              data-slot="search-field-clear"
              aria-label={labels.clear}
              inert={query === '' || locked}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                update('')
                input.current?.focus()
              }}
              className={cn(
                'k-press-flat grid size-5 cursor-pointer place-items-center rounded-[var(--radius-inner)] border-0 bg-transparent p-0 text-(color:--k-content-secondary-foreground)',
                'transition-[opacity,color] duration-(--dur-hover) ease-(--ease-hover) hover:text-(color:--k-content-primary-foreground) inert:opacity-0',
                focusRingInset,
              )}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}
