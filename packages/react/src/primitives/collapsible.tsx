// SPDX-License-Identifier: MIT
// 改自 SmoothUI collapsible（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
import { ChevronDown } from 'lucide-react'
import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel,
  CollapsibleTrigger as CollapsibleButton,
} from '@ui-sdk/react/collapsible'
import type { ComponentProps, ElementType, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { legacyState, part } from '../lib/legacy-attrs.ts'
import { focusRingInset } from '../lib/focus.ts'
import { chain, keyboardInstant } from '../lib/continuity.ts'

// 宿主是根（根的 data-slot 可换，所以按 data-collapsible 找）。
const instant = keyboardInstant('[data-collapsible]')

// 折叠单项：一个标题行加一块可收起的内容（成组的用 Accordion）。内容高度从 0 长出来、下面的内容被推开（过渡与手风琴共用，在 theme/motion.css「折叠」，高度变量来自 UI SDK 的 --collapsible-panel-height），
// 箭头在展开时翻过来。原件把收起的内容留在 DOM 里并标 inert；我们跟 Accordion 一样让它卸载（UI SDK 默认不 keepMounted），效果相同，少一份常驻节点。
const root = () => ({ 'data-collapsible': '' })

// 展开收起全库只有这一套（#353，文档站「设计决策 · 状态切换」）：自己画触发处的件（树的分支、卡片里的「详情」、推理过程）也用这里的根与内容，
// 拿同一套测量高度、可中途掉头、键盘触发直接到位。as 换根的标签（树里是 li）；slot 换根的 data-slot（键盘即时的宿主按它找）。
function Collapsible({
  as = 'div',
  slot = 'collapsible',
  ...props
}: Omit<ComponentProps<typeof CollapsibleRoot>, 'slot'> & {
  /** Element the root renders (default div; li inside a tree). */
  as?: ElementType
  /** data-slot of the root (default collapsible). */
  slot?: string
}) {
  return <CollapsibleRoot render={part(as, { slot, state: legacyState.open, extra: root })} {...props} />
}

function CollapsibleTrigger({
  className,
  children,
  onKeyDown,
  onPointerDown,
  bare = false,
  slot = 'collapsible-trigger',
  ...props
}: Omit<ComponentProps<typeof CollapsibleButton>, 'children' | 'slot'> & {
  /** The heading's content. */
  children?: ReactNode
  /** No styles and no chevron of its own: the caller draws the trigger (keeps aria and keyboard-instant). 不带样子与箭头，调用方自己画。 */
  bare?: boolean
  /** data-slot of a bare trigger (default collapsible-trigger); lets a component keep its own slot name. */
  slot?: string
}) {
  if (bare)
    return (
      <CollapsibleButton
        render={part('button', { slot, state: legacyState.open, nativeDisabled: true })}
        onKeyDown={chain(onKeyDown, instant.onKeyDown)}
        onPointerDown={chain(onPointerDown, instant.onPointerDown)}
        className={className}
        {...props}
      >
        {children}
      </CollapsibleButton>
    )
  return (
    <CollapsibleButton
      render={part('button', { slot: 'collapsible-trigger', state: legacyState.open, nativeDisabled: true })}
      onKeyDown={chain(onKeyDown, instant.onKeyDown)}
      onPointerDown={chain(onPointerDown, instant.onPointerDown)}
      className={cn(
        'k-text-body flex min-h-9 w-full cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-control)] py-2 text-left text-(color:--k-content-body-foreground)',
        'transition-colors duration-150 enabled:hover:text-(color:--k-content-primary-foreground) disabled:cursor-not-allowed disabled:opacity-45',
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
  bare = false,
  as = 'div',
  ...props
}: Omit<ComponentProps<typeof CollapsiblePanel>, 'children'> & {
  /** The panel's content. */
  children?: ReactNode
  /**
   * No type style, padding or inner wrapper: className goes on the panel itself and children sit right inside it.
   * 不带字号、内边距与里层包裹：className 落在面板本身，子元素直接放进去（每个子元素晚 40ms 淡入，theme/motion.css）。
   */
  bare?: boolean
  /** Element the panel renders (default div; ul for a tree group). */
  as?: ElementType
}) {
  return (
    <CollapsiblePanel
      render={part(as, { slot: 'collapsible-content', state: legacyState.open })}
      className={bare ? cn('overflow-hidden', className) : 'k-text-body overflow-hidden'}
      {...props}
    >
      {bare ? children : <div className={cn('pt-0 pb-3', className)}>{children}</div>}
    </CollapsiblePanel>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
