// SPDX-License-Identifier: MIT
// 改自 SmoothUI collapsible（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
import { ChevronDown } from 'lucide-react'
import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel,
  CollapsibleTrigger as CollapsibleButton,
} from '@ui-sdk/react/collapsible'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { legacyState, part } from '../lib/legacy-attrs.ts'
import { focusRingInset } from '../lib/focus.ts'
import { chain, keyboardInstant } from '../lib/continuity.ts'

const instant = keyboardInstant('[data-slot="collapsible"]')

// 折叠单项：一个标题行加一块可收起的内容（成组的用 Accordion）。内容高度从 0 长出来、下面的内容被推开（过渡与手风琴共用，在 theme/motion.css「折叠」，高度变量来自 UI SDK 的 --collapsible-panel-height），
// 箭头在展开时翻过来。原件把收起的内容留在 DOM 里并标 inert；我们跟 Accordion 一样让它卸载（UI SDK 默认不 keepMounted），效果相同，少一份常驻节点。
function Collapsible({ ...props }: ComponentProps<typeof CollapsibleRoot>) {
  return <CollapsibleRoot render={part('div', { slot: 'collapsible', state: legacyState.open })} {...props} />
}

function CollapsibleTrigger({
  className,
  children,
  onKeyDown,
  onPointerDown,
  ...props
}: Omit<ComponentProps<typeof CollapsibleButton>, 'children'> & {
  /** The heading's content. */
  children?: ReactNode
}) {
  return (
    <CollapsibleButton
      render={part('button', { slot: 'collapsible-trigger', state: legacyState.open, nativeDisabled: true })}
      onKeyDown={chain(onKeyDown, instant.onKeyDown)}
      onPointerDown={chain(onPointerDown, instant.onPointerDown)}
      className={cn(
        'k-text-body flex min-h-9 w-full cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-control)] py-2 text-left text-(color:--k-content-body-foreground)',
        'transition-colors duration-(--dur-hover) ease-(--ease-hover) enabled:hover:text-(color:--k-content-primary-foreground) disabled:cursor-not-allowed disabled:opacity-45',
        '[&[data-state=open]]:text-(color:--k-content-primary-foreground) [&[data-state=open]>svg]:rotate-180',
        focusRingInset,
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none size-[13px] shrink-0 text-(color:--k-content-secondary-foreground) transition-transform duration-(--dur-snappy) ease-(--ease-snappy)"
      />
    </CollapsibleButton>
  )
}

function CollapsibleContent({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePanel>, 'children'> & {
  /** The panel's content. */
  children?: ReactNode
}) {
  return (
    <CollapsiblePanel
      render={part('div', { slot: 'collapsible-content', state: legacyState.open })}
      className="k-text-body overflow-hidden"
      {...props}
    >
      <div className={cn('pt-0 pb-3', className)}>{children}</div>
    </CollapsiblePanel>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
