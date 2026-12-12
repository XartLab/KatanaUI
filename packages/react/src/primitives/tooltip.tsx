// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-11 用 `shadcn add` 生成（#1777），行为底座是 Radix；
// 拷进来以后归我们改：样子（尺寸、颜色、动效）按 OpenMarket 实测样式与我们的 token 重写（决策记录 0049）。
import {
  Tooltip as TooltipRoot,
  TooltipArrow,
  TooltipContent as TooltipPanel,
  TooltipTrigger as TooltipButton,
} from '@ui-sdk/react/tooltip'
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { OVERLAY_OFFSET, useOverlayRoom, type Side } from '../lib/overlay-room.ts'
import { childrenOf, partRender, slotOf } from '../lib/radix-compat.tsx'

// 提示：照 OpenMarket q-tooltip。6px 8px 内边 · 圆角 6 · 最深底 + 细边 · 0 2 10 阴影；默认没有小箭头（arrow 打开后箭头始终对准触发器中心）。离触发器 8px（#382）。
// 内容里有快捷键键帽（.k-kbd）时压成浅色块：照 OpenMarket 提示里的 kbd。
// 提示的外观类单独导出一份：应用里有不经过 React 的地方（图表的 Vega 悬停提示）要画同样的框。
// 悬停时间在这里统一（#251 批 A，kubai Vibe Design Tips 025「悬停时间」）：停 500ms 才出，扫过一排按钮不弹；
// 出了以后 400ms 内移到邻居立即出、原地换字；按下触发器就收。件里（Toolbar、DecimalField 等）不再自带常量。
// 旧版默认延迟 0（注释写「等 700ms 反而像卡了」）：Toolbar / DecimalField 又各写 500 加 skip 0，三套手感不一，扫过工具条一路弹或一闪一闪，所以改成一条规则。
// 悬停卡（hover-card.tsx）是另一回事，维持 700 / 300；触屏没有悬停，不做方案（桌面工作台）。
const tooltipContentClass = [
  'k-text-data z-60 inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-(color:--k-separable-tertiary-borderColor) bg-(--k-surface-sunken-background) px-2 py-1.5 leading-[1.3] font-normal text-(color:--k-content-body-foreground)',
  'shadow-(--k-overlay-tooltip-shadow)',
  '[&_.k-kbd]:border-transparent [&_.k-kbd]:bg-(--k-content-primary-foreground) [&_.k-kbd]:font-semibold [&_.k-kbd]:text-(color:--k-surface-sunken-background)',
].join(' ')

/** UI SDK 的 side 还收 start / end / inline-*（跟书写方向走）；择优只按物理四边算，按当前书写方向折成物理边（文档站只用左到右）。 */
const sideOf = (side: NonNullable<ComponentProps<typeof TooltipPanel>['side']>): Side =>
  side === 'start' || side === 'inline-start' ? 'left' : side === 'end' || side === 'inline-end' ? 'right' : side

// 行为底座是 UI SDK 的 Tooltip（#263 从 Radix 换来）：邻居之间的「立即出」它自己记（全局，不要 Provider），所以 TooltipProvider 只剩「给里面的提示定默认延迟」，
// skipDelayDuration 保留这个名字但不再起作用（UI SDK 的预热时长是它自己定的）。
const InsideProvider = createContext(false)
const DelayContext = createContext<number>(500)

/** 首个提示停多久才出（毫秒）。出处：kubai Vibe Design Tips 025；与 TradingView 工具栏一致（#720）。 */
const TOOLTIP_DELAY_MS = 500
/** 提示出过以后，多久内移到邻居立即出（毫秒，Radix 的 skipDelayDuration）。出处：kubai Vibe Design Tips 025；UI SDK 自己管这段，这个常量只留作文档。 */
const TOOLTIP_SKIP_MS = 400

function TooltipProvider({
  delayDuration = TOOLTIP_DELAY_MS,
  children,
}: {
  /** Milliseconds the pointer rests before a tooltip inside opens. */
  delayDuration?: number
  /** Kept for compatibility; UI SDK decides how long the next tooltip opens at once. */
  skipDelayDuration?: number
  /** The content. */
  children?: ReactNode
}) {
  return (
    <InsideProvider.Provider value>
      <DelayContext value={delayDuration}>{children}</DelayContext>
    </InsideProvider.Provider>
  )
}

/** 已经在 TooltipProvider 里就直接用外层那个；不在就自己包一层。给「一排按钮可能共用、也可能单独用」的件。 */
function EnsureTooltipProvider({ children }: { children: ReactNode }) {
  return useContext(InsideProvider) ? children : <TooltipProvider>{children}</TooltipProvider>
}

/** 现在这个位置上生效的悬停延迟（毫秒）：外层 TooltipProvider 给的，没有就是默认。 */
export const useTooltipDelay = () => useContext(DelayContext)

function Tooltip({
  delayDuration,
  disableHoverableContent: _ignored,
  ...props
}: Omit<ComponentProps<typeof TooltipRoot>, 'delay'> & {
  /** Kept for compatibility; a UI SDK tooltip never takes the pointer. */
  disableHoverableContent?: boolean
  /** Milliseconds the pointer rests before it opens; the provider's value by default. */
  delayDuration?: number
}) {
  const inherited = useTooltipDelay()
  return <TooltipRoot delay={delayDuration ?? inherited} {...props} />
}

function TooltipTrigger({
  asChild,
  children,
  ...props
}: Omit<ComponentProps<typeof TooltipButton>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean
  /** The content. */
  children?: ReactNode
}) {
  return (
    <TooltipButton render={partRender(slotOf(props, 'tooltip-trigger'), 'button', asChild, children)} {...props}>
      {childrenOf(asChild, children)}
    </TooltipButton>
  )
}

function TooltipContent({
  className,
  sideOffset = OVERLAY_OFFSET,
  children,
  arrow = false,
  ref,
  ...props
}: Omit<ComponentProps<typeof TooltipPanel>, 'render'> & {
  /** Draw a small arrow pointing at the trigger's center; it stays on the center when the tooltip is shifted to fit (#382). 默认没有箭头（OpenMarket 的样子）。 */
  arrow?: boolean
}) {
  // 浮层避让（#382）：离视窗 16、扣固定栏（UI SDK 的 collisionPadding 只收一个数，取四边最大；迁移时为对齐旧截图写的 12 改成 16）；
  // 方位择优：UI SDK 只在同轴对面翻，打开时量一次，按 pickPlacement 在四个 side × 三个 align 里取第一个放得下的（lib/overlay-room.ts）；
  // 触发器滚进吸顶栏下面时藏起来。
  const room = useOverlayRoom<HTMLDivElement>(ref, undefined, props.side === undefined ? 'top' : sideOf(props.side), {
    detach: true,
  })
  return (
    <TooltipPanel
      sideOffset={sideOffset}
      collisionPadding={room.edge}
      render={partRender(slotOf(props, 'tooltip-content'), 'div')}
      className={cn(tooltipContentClass, 'pointer-events-none', className)}
      {...props}
      // 择优的结果压过默认；调用方明确给了 align 就用它的 align。
      side={room.placement?.side ?? props.side}
      align={props.align ?? room.placement?.align}
      ref={room.attach}
    >
      {arrow
        ? (state) => (
            <>
              {typeof children === 'function' ? children(state) : children}
              <TooltipArrow
                render={partRender('tooltip-arrow', 'div')}
                className="size-2 rotate-45 border-(color:--k-separable-tertiary-borderColor) bg-(--k-surface-sunken-background) data-[side=bottom]:-top-1 data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=left]:-right-1 data-[side=left]:border-t data-[side=left]:border-r data-[side=right]:-left-1 data-[side=right]:border-b data-[side=right]:border-l data-[side=top]:-bottom-1 data-[side=top]:border-r data-[side=top]:border-b"
              />
            </>
          )
        : children}
    </TooltipPanel>
  )
}

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  EnsureTooltipProvider,
  tooltipContentClass,
  TOOLTIP_DELAY_MS,
  TOOLTIP_SKIP_MS,
}
