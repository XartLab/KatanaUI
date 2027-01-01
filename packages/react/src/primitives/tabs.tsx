// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-11 用 `shadcn add` 生成（#1777），行为底座是 Radix；
// 拷进来以后归我们改：样子（尺寸、颜色、动效）按 OpenMarket 实测样式与我们的 token 重写（决策记录 0049）。
import { cva, type VariantProps } from 'class-variance-authority'
import { Tabs as TabsRoot, TabsList as TabsListRoot, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'
import {
  createContext,
  use,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { cn } from '../lib/cn.ts'
import { part, legacyState } from '../lib/legacy-attrs.ts'
import { rovingKeys } from '../lib/roving-keys.ts'
import { mergeRefs } from './menu-parts.tsx'
import type { SlotOverride } from '../lib/slot-name.ts'
import { focusRingInset } from '../lib/focus.ts'
import { stableWeight } from '../lib/stable-weight.tsx'
import { chain, keyboardInstant } from '../lib/continuity.ts'

// 宿主是页签根自己（data-slot 可被调用方换名，所以用 currentTarget 而不是固定的 data-slot）。
const instant = keyboardInstant('*')

// 页签：外观照现有的小号分段（OpenMarket pill-container：2px 内边 · 圆角 8 · 4% 白底，选中块圆角 6），
// 选中块是一块跟着当前页签滑的底（tabs-pill，位置量出来写在行内，弹簧走 --ease-snappy，见 theme/motion.css）。
// 选中项的字用 --seg-on-ink（对容器底 ≥ 3:1，#477），未选中的用 ink-200（ink-300 压在 4–5% 白的底上只有 4.4:1，#473）。
// 悬停提亮只给未选中的：选中项悬停时 enabled:hover 的特异性比 data-[state=active] 高，字会从 --seg-on-ink 掉成主文字色，压在选中块上对比度比静止态低（#221）。
// line 变体没有底块，选中项底下一道强调色的线（tabs-line，跟底块一样量出来、滑过去）。只做横排。
// 内容切换带方向：往右边的页签走，新内容从右边 8px 滑进来，往左反之（theme/sui-motion.css，读 UI SDK 的 data-activation-direction）；方向键切换不播（data-instant）。
/** bare：不带间距，样子全由调用方的类名给（应用里自带皮肤的页签条，#1797 把 Base UI 的 Tabs 换过来时外观原样保留）。 */
// 页签列要知道是不是自动激活与排列方向：方向键走到的页签自动选中（默认）或只移焦点（manual），竖排走上下键。
const TabsContext = createContext<{ activation: 'automatic' | 'manual'; orientation: 'horizontal' | 'vertical' }>({
  activation: 'automatic',
  orientation: 'horizontal',
})

function Tabs({
  className,
  bare,
  activationMode,
  onValueChange,
  onKeyDownCapture,
  onPointerDownCapture,
  'data-slot': slot = 'tabs',
  ...props
}: Omit<ComponentProps<typeof TabsRoot>, 'activation' | 'value' | 'defaultValue' | 'onValueChange'> & {
  /** Skip the skin. */
  bare?: boolean
  /** The selected tab's value (controlled). */
  value?: string
  /** The selected tab's value at first (uncontrolled). */
  defaultValue?: string
  /** Called with the chosen tab's value. */
  onValueChange?: (value: string) => void
  /** automatic (default): arrow keys select as they move; manual: they only move focus, Enter or Space selects. */
  activationMode?: 'automatic' | 'manual'
} & SlotOverride) {
  const tabsContext = useMemo(
    () => ({
      activation: activationMode ?? ('automatic' as const),
      orientation: props.orientation === 'vertical' ? ('vertical' as const) : ('horizontal' as const),
    }),
    [activationMode, props.orientation],
  )
  return (
    <TabsContext value={tabsContext}>
      <TabsRoot
        render={part('div', { slot })}
        // 键盘切换即时：捕获阶段记下是键盘还是指针（UI SDK 在页签上处理方向键，冒泡不一定到得了列表）。
        onKeyDownCapture={chain(onKeyDownCapture, instant.onKeyDown)}
        onPointerDownCapture={chain(onPointerDownCapture, instant.onPointerDown)}
        activation={activationMode}
        onValueChange={(next) => {
          if (next !== null) onValueChange?.(next)
        }}
        className={cn(!bare && 'flex flex-col gap-2', className)}
        {...props}
      />
    </TabsContext>
  )
}

const tabsListVariants = cva('group/tabs-list relative', {
  variants: {
    /** joined：连到下方内容；用 data-tab-frame 包住标签和关闭键，让选中层覆盖整项。 */
    variant: {
      default:
        'inline-flex h-[calc(var(--k-size-row)+4px)] w-fit max-w-full min-w-0 items-center justify-center gap-0.5 rounded-[var(--radius-control)] bg-(--k-selectable-subtle-groupBackground) p-0.5',
      line: 'inline-flex h-[calc(var(--k-size-row)+4px)] w-fit max-w-full min-w-0 items-center justify-center gap-1 border-b border-(color:--k-container-subtle-borderColor)',
      // 不带皮肤，样子由调用方的类名给。
      joined: 'flex items-end',
      bare: '',
    },
  },
  defaultVariants: { variant: 'default' },
})

type Pill = { left: number; top: number; width: number; height: number }

function TabsList({
  className,
  variant = 'default',
  children,
  'data-slot': slot = 'tabs-list',
  onKeyDown,
  ...props
}: Omit<ComponentProps<typeof TabsListRoot>, 'children'> &
  VariantProps<typeof tabsListVariants> &
  SlotOverride & {
    /** The tab triggers. */
    children?: ReactNode
  }) {
  const { ref, ...rest } = props
  const list = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs(list, ref), [ref])
  const { activation, orientation } = use(TabsContext)
  // 当前页签的位置与大小：量出来给底块用。换页签时页签上的 aria-selected 跟着变，所以盯着这个属性；列表变宽变窄也重量。
  const [pill, setPill] = useState<Pill | null>(null)
  useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const joined = variant === 'joined'
    const place = () => {
      // 认 role 与 aria-selected，不认 data-slot：调用方用 SlotOverride 换了页签的 data-slot 时底块 / 底线也得在（#333 审查）。
      // 只认这一列自己的页签，不认嵌在内容里的另一组。
      const active = [...element.querySelectorAll<HTMLElement>('[role="tab"][aria-selected="true"]')].find(
        (tab) => tab.closest('[role="tablist"]') === element,
      )
      const frame = joined ? active?.closest<HTMLElement>('[data-tab-frame]') : null
      const target = frame && element.contains(frame) ? frame : active
      setPill(
        target
          ? { left: target.offsetLeft, top: target.offsetTop, width: target.offsetWidth, height: target.offsetHeight }
          : null,
      )
    }
    place()
    const size = new ResizeObserver(place)
    // 前面的标签改名也会推移当前项，滚动容器本身的宽度可能没变。
    const observeItems = () => {
      size.disconnect()
      size.observe(element)
      if (joined) {
        for (const child of element.children) {
          if (!child.matches('[data-slot="tabs-pill"]')) size.observe(child)
        }
      }
    }
    observeItems()
    const states = new MutationObserver((changes) => {
      if (joined && changes.some((change) => change.target === element)) observeItems()
      place()
    })
    states.observe(element, { attributes: true, attributeFilter: ['aria-selected'], subtree: true, childList: joined })
    return () => {
      states.disconnect()
      size.disconnect()
    }
  }, [variant])
  return (
    <TabsListRoot
      ref={mergedRef}
      render={part('div', { slot, extra: (p) => ({ 'aria-orientation': p['data-orientation'] }) })}
      data-variant={variant}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const resolved =
          list.current?.getAttribute('aria-orientation') ?? list.current?.dataset.orientation ?? orientation
        rovingKeys(list.current, event, {
          items: (root) =>
            [...root.querySelectorAll<HTMLElement>('[role="tab"]')].filter(
              (tab) => tab.closest('[role="tablist"]') === root,
            ),
          axis: resolved === 'vertical' ? 'vertical' : 'horizontal',
          activate: activation === 'automatic',
        })
      }}
      className={cn(tabsListVariants({ variant }), className)}
      {...rest}
    >
      {(variant === 'default' || variant === 'joined') && pill ? (
        <span
          aria-hidden="true"
          data-slot="tabs-pill"
          className="pointer-events-none absolute top-0 left-0 rounded-[var(--radius-control)] bg-(--seg-on-bg)"
          style={{ width: pill.width, height: pill.height, translate: `${pill.left}px ${pill.top}px` }}
        />
      ) : null}
      {variant === 'line' && pill ? (
        // 线型的底线也是一条跟着滑的线（连续性 2026-12-06）：以前每个页签各画一道、换页签时旧的淡出新的淡入，像闪了一下；
        // 现在同一条线滑过去，眼睛跟得上「从哪到哪」。1px 宽按 scale 拉到页签宽（平的色条，scale 不走样，也不重排）；
        // 位置压在列表那道线上（页签底边往下 1px，与改前的 after: -bottom-px 一致）。
        <span
          aria-hidden="true"
          data-slot="tabs-line"
          className="pointer-events-none absolute top-0 left-0 h-0.5 w-px origin-top-left bg-(--k-selectable-bold-background-selected)"
          style={{ scale: `${pill.width} 1`, translate: `${pill.left}px ${pill.top + pill.height - 1}px` }}
        />
      ) : null}
      {children}
    </TabsListRoot>
  )
}

function TabsTrigger({
  className,
  bare,
  children,
  'data-slot': slot = 'tabs-trigger',
  ...props
}: ComponentProps<typeof TabsTab> &
  SlotOverride & {
    /** Skip the skin. */
    bare?: boolean
  }) {
  return (
    <TabsTab
      render={part('button', { slot, state: legacyState.tab })}
      className={cn(
        !bare && [
          'k-text-data relative inline-flex h-(--k-size-row) min-w-0 max-w-full cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2 leading-none whitespace-nowrap text-(color:--k-content-body-foreground)',
          // 按下只下沉、不画高光（k-press-flat，theme/press.css，用户 2026-12-06 定，取代缩到 0.96）。
          'k-press-flat enabled:not-data-disabled:data-[state=inactive]:hover:text-(color:--k-content-primary-foreground)',
          'data-[state=active]:font-semibold data-[state=active]:text-(--seg-on-ink)',
          'group-data-[variant=line]/tabs-list:data-[state=active]:text-(color:--k-content-primary-foreground)',
          // UI SDK 的禁用页签是 aria-disabled + data-disabled，没有原生 disabled，所以 disabled: 之外再认 data-disabled。
          'disabled:cursor-not-allowed disabled:opacity-30 data-disabled:cursor-not-allowed data-disabled:opacity-30',
          '[&_svg]:pointer-events-none [&_svg]:size-[13px] [&_svg]:shrink-0',
          focusRingInset,
        ],
        className,
      )}
      {...props}
    >
      {/* 选中项字重变粗，字宽跟着变；按粗体占位，切换时不推开旁边的页签（kubai 028）。bare 的皮肤归调用方，原样放。 */}
      {bare || typeof children === 'function' ? children : stableWeight(children)}
    </TabsTab>
  )
}

function TabsContent({
  className,
  forceMount,
  ...props
}: ComponentProps<typeof TabsPanel> & {
  /** Keep the panel in the page while it isn't selected (hidden then). */
  forceMount?: true
}) {
  return (
    <TabsPanel
      render={part('div', { slot: 'tabs-content', state: legacyState.tab })}
      keepMounted={forceMount}
      className={cn('flex-1 outline-0', className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
