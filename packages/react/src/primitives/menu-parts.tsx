// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-13 随 context-menu 一起用 `shadcn add` 生成（#1797），行为底座是 Radix；
// 拷进来以后归我们改：下拉菜单与右键菜单共用的皮肤和零件在这里，两个文件各管自己的 Radix 底座（决策记录 0049）。
import { ChevronRightIcon } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type DragEventHandler,
  type KeyboardEventHandler,
  type PointerEventHandler,
  type ReactNode,
  type Ref,
} from 'react'
import { CascadeController } from './cascade-controller.ts'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'
import { OVERLAY_OFFSET } from '../lib/overlay-room.ts'

// 菜单的样子：照 OpenMarket tb-interval-dropdown / tb-panels（2026-10-05 实测）。容器圆角 overlay · 6px 内边 · 7% 白边 · 0 16 48 + 0 2 8 阴影；
// 行 30 高 · 圆角 6 · 12.5px，悬停 4% 白，子菜单展开 7% 白；分组小标题 10px 大写字距；快捷键是 kbd 方块。动效是我们的：从触发处轻升（theme/motion.css）。
// 类名里的 k-pop* 是钩子（浏览器测试与深色主题的样式按它找），本身没有规则；对齐列的规则在 theme/menu.css。
//
// 二级菜单的规矩是 #1832 定的，内建在这里，调用方不用再传：
//   - 位置：开在父项右边（Radix 的 SubContent 固定 side=right、align=start），sideOffset 2：跟父菜单是接在一起的两层，不是「离触发器 8px」那一条（顶层菜单离触发器 8px，#382）；
//     alignOffset -7 = 容器 6px 内边 + 1px 边，把二级菜单往上抬这么多，两个第一项才对齐。
//   - 悬停（#250 改，照 kubai《999 个小技巧》002 级联菜单，https://vibedesign.tips/002-cascade-menu/ ，数值照 issue 抄录的原文，2026-11-26）：
//     停在父项上 220ms 开（离开取消，触摸点一下立即开，拖着东西经过 420ms）；离开父项斜着移向子菜单走安全三角
//     （顶点是最近两次 pointermove 里较早的点、随移动更新，连到子菜单近边的上下两角，且指针在父菜单靠子菜单一侧 min(90px, max(56px, 父宽 43%)) 内才护），
//     三角里经过的行不亮、不开自己的子菜单；停在三角里某一行最多护 1200ms（每 80ms 复查），离开三角或满 1.2s 才切换；
//     指针落到不在三角里的普通行：行马上亮，开着的子菜单 220ms 才收（Radix 的 focus-outside 由控制器挡住）；指针进了子菜单保护全解除；滑出父项、所有层与安全区 360ms 后才收子菜单，回来取消。时间集中在 cascade-model.ts 的 CASCADE_TIMING。
//     以前（#1832）用 Radix 默认：停 100ms 开、pointer grace 300ms，是 @radix-ui/react-menu 2.2.1 dist/index.mjs 的 MenuSubTrigger 写死的值（2026-11-13 读），
//     配不了，所以悬停开合由 cascade-controller.ts 在父菜单的 Content 上接管（捕获阶段抢在菜单项前处理 pointermove）；Radix 的键盘、焦点、两层上限不动。
//   - 键盘：→ / Enter / Space 打开，← 关闭回到父项（Radix 的 SUB_OPEN_KEYS / SUB_CLOSE_KEYS）。
//   - 层数：最多两层（顶层 + 一个子菜单），不做三层（decisions.md 2026-11-13）。组件不拦着，调用方守这条。
//   - 箭头：父项行尾 ChevronRight 13px，ink-300；全应用统一用它，不手写文字 ›。

export const MENU_SIDE_OFFSET = OVERLAY_OFFSET
export const SUBMENU_SIDE_OFFSET = 2
export const SUBMENU_ALIGN_OFFSET = -7

/** 可用高度取 Radix Popper 给的 --radix-popper-available-height（Radix 菜单）或 UI SDK 写在内容上的 --available-height（Popover 的 menu 皮肤），都已扣 16px 边距与固定栏（lib/overlay-room.ts）；放不下内部滚动，截断边渐隐（k-fade，#382）。 */
export const menuContainerClass =
  'k-pop k-fade k-mat-overlay k-text-body z-50 max-h-[var(--radix-popper-available-height,var(--available-height))] min-w-[180px] overflow-x-hidden overflow-y-auto p-1.5 leading-none text-(color:--k-content-body-foreground) outline-0'

/**
 * Menu row skin without the disabled state; rows whose library writes data-disabled="false" on enabled rows (cmdk) add their own.
 * 行的皮肤（不含禁用态）：cmdk 在可用的行上也写 data-disabled="false"，`data-[disabled]` 会把每一行都画成禁用（命令面板的行因此只有 2.67:1，G1 修），所以禁用态分开写。
 */
export const menuRowBaseClass = cn(
  'k-pop-item relative flex h-(--k-size-base) cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-inner)] px-2 whitespace-nowrap text-(color:--k-content-body-foreground) select-none',
  'transition-[background-color,color] duration-(--dur-hover) ease-(--ease-hover) data-[highlighted]:bg-(--k-selectable-subtle-background-hover) data-[highlighted]:text-(color:--k-content-primary-foreground)',
  '[&_svg]:shrink-0',
  focusRingInset,
)

export const menuRowClass = cn(
  menuRowBaseClass,
  // 禁用的行仍收指针事件（它的 title 要能悬停出来），只是不高亮、不可选：Radix 自己不让禁用项取焦点；Radix 只在禁用时写 data-disabled。
  'data-[disabled]:cursor-default data-[disabled]:bg-transparent data-[disabled]:text-(color:--k-content-secondary-foreground) data-[disabled]:opacity-60',
)

/** 单选 / 勾选行：勾选列在左，文字靠左（快捷键与提示由里面的 ml-auto 推到右端）。 */
export const menuCheckRowClass = cn(
  menuRowClass,
  'justify-start data-[state=checked]:font-semibold data-[state=checked]:text-(color:--k-content-primary-foreground)',
)

/** 分组小标题：是文字，用 ink-200（10px 的 ink-300 落在弹层底 bg-400 上是 4.45:1，过不了 axe 的 4.5，#1832）。 */
export const menuGroupLabelClass =
  'k-pop-group k-text-micro px-2 pt-2 pb-1 leading-normal text-(color:--k-content-body-foreground) uppercase'

export const menuSeparatorClass = 'k-pop-sep -mx-1.5 my-1 h-px bg-(--k-overlay-borderColor)'

/** 行里的文字（带图标时图标在它前面）：占满剩下的宽，把快捷键、提示推到右端。 */
export function MenuItemLabel({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="menu-label" className={cn('k-pop-label flex flex-1 items-center gap-2', className)} {...props} />
  )
}

/** 图标列：固定 16px 宽，没有图标的行文字缩进同样的量（theme/menu.css）。 */
export function MenuItemIcon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="menu-icon"
      className={cn('k-pop-icon inline-grid w-4 flex-none place-items-center', className)}
      {...props}
    />
  )
}

/** 行尾的小字提示（「未实装」之类）。 */
export function MenuItemHint({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="menu-hint"
      className={cn('k-pop-hint inline-flex gap-1 text-(color:--k-content-body-foreground)', className)}
      {...props}
    />
  )
}

/** 勾选列：固定 10px 宽，勾是强调色；没有勾的行不占这一列（theme/menu.css 把它们的文字对齐过来）。 */
export function MenuCheckColumn({ children }: { children: ReactNode }) {
  return (
    <span
      data-slot="menu-check"
      aria-hidden="true"
      className="k-pop-check flex w-[10px] flex-none items-center justify-center text-(color:--k-content-primary-foreground) [font-size:var(--text-caption-size)]"
    >
      {children}
    </span>
  )
}

/** 快捷键方块：照 OpenMarket tb-panels__key。20 高 · 圆角 4 · 6% 白底 12% 白边 · 10.5px 500。 */
export function MenuShortcut({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="menu-shortcut"
      className={cn(
        'k-kbd k-text-caption ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-md)] border border-(color:--k-content-kbd-borderColor) bg-(--k-content-kbd-background) px-1 leading-none font-normal text-(color:--k-content-body-foreground)',
        className,
      )}
      {...props}
    />
  )
}

/** 二级触发器行尾的箭头：全应用统一用它（ChevronRight 13px，ink-300）。 */
export function SubmenuArrow() {
  return (
    <span
      aria-hidden="true"
      data-slot="menu-more"
      className="k-pop-more ml-auto inline-flex text-(color:--k-content-secondary-foreground)"
    >
      <ChevronRightIcon className="size-[13px]" />
    </span>
  )
}

/**
 * 二级菜单的开合由我们自己持有（Radix 的 Sub 支持受控），为的是 Esc：二级开着时 Esc 只收这一级、焦点回父项，不收整串菜单（#1832）。
 * Radix 的 SubContent 在 Esc 上调的是根菜单的 onClose（整串关），没有只关一级的选项；它自己的「← 关闭并回到父项」只在焦点
 * 落在二级里、且按键冒得到 SubContent 时才生效（面板目录的搜索框会截住按键），也不管指针悬停打开、焦点还在父项上的情形。
 * 所以 Esc 走 SubContent 的 onEscapeKeyDown：preventDefault 挡住 Radix 的整串关，自己把这一级 open 置 false 并把焦点还给父项。
 * @radix-ui/react-menu 2.2.1 dist/index.mjs 的 MenuSubContent / DismissableLayer，2026-11-13 读。
 */
export type SubState = {
  open: boolean
  setOpen: (open: boolean) => void
  trigger: HTMLElement | null
  setTrigger: (element: HTMLElement | null) => void
}
export const SubStateContext = createContext<SubState | null>(null)

/** 父菜单的级联控制器：Content 提供，Sub 与 SubContent 取用（没有就是没有悬停接管，行为退回 Radix 默认）。 */
export const CascadeContext = createContext<CascadeController | null>(null)

/** 把几个 ref 合成一个（React 19 的 ref 是普通属性，Content 要同时给调用方的 ref 与控制器的挂载回调）。 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    }
  }
}

/** 父菜单容器（DropdownMenuContent、ContextMenuContent）用：建一个控制器，返回它与要并进 Content 的属性。 */
export function useCascade(
  props: {
    ref?: Ref<HTMLDivElement>
    onPointerMoveCapture?: PointerEventHandler<HTMLDivElement>
    onDragOverCapture?: DragEventHandler<HTMLDivElement>
    onKeyDownCapture?: KeyboardEventHandler<HTMLDivElement>
  },
  /** 另一个要挂到内容上的 ref（DropdownMenuContent 的 morph 量位置用），要稳定。 */
  extraRef?: Ref<HTMLDivElement>,
) {
  const [controller] = useState(() => new CascadeController())
  // 稳定的 ref 函数：每次渲染换一个会让 React 先卸后装，控制器的计时与保护就被清掉。
  const ref = useMemo(() => mergeRefs(props.ref, extraRef, controller.attach), [props.ref, extraRef, controller])
  return {
    controller,
    contentProps: {
      ref,
      // 捕获阶段：抢在 Radix 的菜单项之前；我们处理了就 preventDefault，Radix 的 composeEventHandlers 看到 defaultPrevented 就不再聚焦这一行。
      onPointerMoveCapture: ((event) => {
        props.onPointerMoveCapture?.(event)
        if (!event.defaultPrevented && controller.move(event)) event.preventDefault()
      }) satisfies PointerEventHandler<HTMLDivElement>,
      onDragOverCapture: ((event) => {
        props.onDragOverCapture?.(event)
        controller.dragOver(event.target)
      }) satisfies DragEventHandler<HTMLDivElement>,
      onKeyDownCapture: ((event) => {
        props.onKeyDownCapture?.(event)
        controller.keyboard()
      }) satisfies KeyboardEventHandler<HTMLDivElement>,
    },
  }
}

/** Sub 的开合：调用方没传 open 就自己持有；onOpenChange 照常通知；并向父菜单的控制器登记（悬停开合由它安排）。 */
export function useSubState({
  open,
  defaultOpen = false,
  onOpenChange,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const cascade = useContext(CascadeContext)
  const [inner, setInner] = useState(defaultOpen)
  const [trigger, setTriggerState] = useState<HTMLElement | null>(null)
  const current = open ?? inner
  // 控制器的计时到点时要读「现在开没开」「怎么开合」：放进 ref，在 effect 里同步，不在渲染里写。
  const openRef = useRef(current)
  const changeRef = useRef(onOpenChange)
  const triggerRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    openRef.current = current
    changeRef.current = onOpenChange
  })
  const setOpen = useCallback((next: boolean) => {
    setInner(next)
    changeRef.current?.(next)
  }, [])
  const setTrigger = useCallback((element: HTMLElement | null) => {
    triggerRef.current = element
    setTriggerState(element)
  }, [])
  useEffect(
    () => cascade?.register({ trigger: () => triggerRef.current, isOpen: () => openRef.current, setOpen }),
    [cascade, setOpen],
  )
  return {
    open: current,
    onOpenChange: setOpen,
    state: { open: current, setOpen, trigger, setTrigger } satisfies SubState,
  }
}

/**
 * SubContent 的 onEscapeKeyDown：只收这一级，焦点回父项。这一级已经在收起（淡出 120ms 内它仍是最上层）时再按 Esc，放行给 Radix：
 * 收整串菜单，不然快按两下 Esc 第二下被收起中的二级吞掉，上一级留着。
 */
export function closeSubOnEscape(sub: SubState | null, event: KeyboardEvent) {
  if (!sub?.open) return
  event.preventDefault()
  sub.setOpen(false)
  sub.trigger?.focus()
}

/**
 * 菜单收起时 Radix 把焦点还给触发器。选中的那一项若已经把焦点放到别处（打开聊天面板并聚焦输入框、开对话框……），就别再抢回来。
 * 焦点还在菜单里或在 body 上（Esc、点外面）时照 Radix 的默认走。
 */
export function keepMovedFocus(handler?: (event: Event) => void) {
  return (event: Event) => {
    handler?.(event)
    if (event.defaultPrevented) return
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body && !active.closest('[role="menu"]')) {
      event.preventDefault()
    }
  }
}
