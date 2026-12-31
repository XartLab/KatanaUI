// SPDX-License-Identifier: MIT
// 改自 Arc search-field（https://github.com/kuratlielia/uiarc ，registry/components/search-field，MIT，Copyright (c) 2026 Elia Kuratli；v2 提交 f2e04c3）
// 并吸收 ELY-NSH-Shadcn-Components 0016 SearchField（https://github.com/ELY-Open-Source/ELY-NSH-Shadcn-Components ，MIT，Copyright (c) 2026 ELY Open Source；提交 8a171ab）的变体、三档高度、回车提交与整块禁用衰减。
// 行为：放大镜在前、清除钮占位常驻（有字没字框宽不变）、清除后焦点回输入框；Esc 先清空再放行（输入法组字时不管）；Enter 触发 onSubmit；↑ ↓ 进入下方列表（按 aria-controls 或 ghost 紧邻兄弟）。外框复用 InputGroup。
import { Search, X } from 'lucide-react'
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'
import { isImeKey } from '../lib/ime.ts'
import { assignRef } from '../lib/scroll-dismiss.ts'
import { Input } from './input.tsx'
import { InputGroup, InputGroupAddon } from './input-group.tsx'

/** Visual style of SearchField: standalone box or flush first row of a list. */
export type SearchFieldVariant = 'outline' | 'ghost'

/** Height of SearchField: sm is 26px, md is 30px (default), lg is 36px. */
export type SearchFieldSize = 'sm' | 'md' | 'lg'

export type SearchFieldLabels = {
  /** Accessible name of the clear button; without a non-empty string no button is drawn. */
  clear?: string
}

export type SearchFieldProps = Omit<
  ComponentProps<'input'>,
  'type' | 'size' | 'value' | 'onChange' | 'onSubmit' | 'children'
> & {
  /** Accessible name of the field; also the placeholder unless one is given. */
  label: string
  /** The query (controlled). */
  value?: string
  /** Called with the new query while typing and when it is cleared. */
  onValueChange?: (value: string) => void
  /** Called on Enter with the current query; ignored during IME composition or when disabled/readOnly. */
  onSubmit?: (value: string) => void
  /** Look: outline is a standalone field box (default); ghost is a flush first row over a hairline border. */
  variant?: SearchFieldVariant
  /** Height: sm is 26px, md is 30px (the default), lg is 36px. */
  size?: SearchFieldSize
  /** Texts: clear. */
  labels?: SearchFieldLabels
  /** Content before the clear button, such as a match count. */
  trailing?: ReactNode
}

const ARIA_ITEM_SELECTOR = '[role="option"], [role="menuitem"], [role="treeitem"]'
const FALLBACK_ITEM_SELECTOR = '[role="row"][tabindex], button, a[href], [tabindex]'

const isVisiblyFocusable = (node: HTMLElement): boolean => {
  if (typeof node.checkVisibility === 'function') {
    return node.checkVisibility({ checkVisibilityCSS: true, contentVisibilityAuto: true })
  }
  const style = getComputedStyle(node)
  return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse'
}

const isUsableItem = (node: HTMLElement, allowNegativeTabIndex: boolean): boolean => {
  if (node.matches(':disabled') || node.getAttribute('aria-disabled') === 'true') return false
  if (node.hasAttribute('hidden') || node.closest('[hidden], [inert], [aria-hidden="true"]')) return false
  if (!isVisiblyFocusable(node)) return false
  const tabIndexAttr = node.getAttribute('tabindex')
  if (allowNegativeTabIndex) return node.tabIndex >= 0 || tabIndexAttr !== null
  return tabIndexAttr !== '-1' && node.tabIndex >= 0
}

const findListTargets = (root: Element | null): HTMLElement[] => {
  if (!root) return []
  const ariaItems = [...root.querySelectorAll<HTMLElement>(ARIA_ITEM_SELECTOR)].filter((node) =>
    isUsableItem(node, true),
  )
  if (ariaItems.length > 0) return ariaItems
  return [...root.querySelectorAll<HTMLElement>(FALLBACK_ITEM_SELECTOR)].filter((node) => isUsableItem(node, false))
}

const resolveListContainer = (
  controls: string | undefined,
  variant: SearchFieldVariant,
  group: HTMLElement | null,
): Element | null => {
  if (controls) {
    for (const id of controls.trim().split(/\s+/)) {
      const target = id ? document.getElementById(id) : null
      if (target) return target
    }
  }
  return variant === 'ghost' ? (group?.nextElementSibling ?? null) : null
}

/** Search box with outline/ghost looks, three heights, clear button, Escape to clear, Enter submit, and Arrow keys into the list below. */
export function SearchField({
  label,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  variant = 'outline',
  size = 'md',
  labels,
  trailing,
  className,
  onKeyDown,
  ref,
  ...props
}: SearchFieldProps) {
  const [inner, setInner] = useState(() => (defaultValue == null ? '' : String(defaultValue)))
  const group = useRef<HTMLDivElement | null>(null)
  const input = useRef<HTMLInputElement | null>(null)
  const query = value ?? inner
  const locked = Boolean(props.disabled || props.readOnly)
  const clearLabel = labels?.clear?.trim() ? labels.clear : undefined
  const update = (next: string) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || isImeKey(event)) return
    const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
    if (event.key === 'Escape') {
      if (query === '' || locked) return
      event.preventDefault()
      event.stopPropagation()
      update('')
      return
    }
    if (event.key === 'Enter') {
      if (locked || modified || !onSubmit) return
      event.preventDefault()
      onSubmit(query)
      return
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !props.disabled && !modified) {
      const list = resolveListContainer(props['aria-controls'], variant, group.current)
      const targets = findListTargets(list)
      if (targets.length === 0) return
      event.preventDefault()
      const target = event.key === 'ArrowDown' ? targets[0] : targets.at(-1)
      target?.focus()
    }
  }
  return (
    <InputGroup
      ref={group}
      data-variant={variant}
      data-size={size}
      className={cn(
        size === 'sm' && 'h-[26px]',
        size === 'lg' && 'h-[36px]',
        variant === 'ghost' &&
          'rounded-none border-0 border-b border-(color:--k-separable-primary-borderColor) bg-transparent has-[[data-slot=input]:focus]:border-(color:--k-editable-borderColor-active)',
        className,
      )}
    >
      <InputGroupAddon className={cn(size === 'lg' && 'pl-2.5 [&_svg]:size-[14px]')}>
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
        size={size === 'sm' ? 'sm' : 'md'}
        aria-label={label}
        value={query}
        onChange={(event) => update(event.currentTarget.value)}
        onKeyDown={keyDown}
        className={cn(
          size === 'lg' ? 'px-2' : 'px-1.5',
          'disabled:opacity-100 [&::-webkit-search-cancel-button]:hidden',
        )}
      />
      {trailing !== undefined || clearLabel ? (
        <InputGroupAddon align="end" className={cn(size === 'lg' ? 'pr-1.5' : 'pr-1')}>
          {trailing}
          {clearLabel ? (
            <button
              type="button"
              data-slot="search-field-clear"
              aria-label={clearLabel}
              inert={query === '' || locked}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                update('')
                input.current?.focus()
              }}
              className={cn(
                'k-press-flat grid cursor-pointer place-items-center rounded-[var(--radius-inner)] border-0 bg-transparent p-0 text-(color:--k-content-secondary-foreground)',
                size === 'lg' ? 'size-6' : 'size-5',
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
