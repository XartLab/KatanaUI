// SPDX-License-Identifier: MIT
// HudStage / HudLayer（#373）：2.5D 视差容器。从 HoloDepth（#371）里抽出来，手感照旧：
// 指针在舞台上移动 → 归一化到 ±0.5 → settle 弹簧跟手 → 每层按「深度 × 指针偏移 × 18px」反向平移（hud-model.ts 的 hudOffset），最近一层虚焦；
// 指针离开同一条 settle 弹簧回 0。触屏不跟；键盘没有对应操作（舞台不抢焦点，键盘用户看到的就是正中）；减少动态效果（data-motion）时不跟、已偏的直接回 0。
// 平移只写在每一层自己的 transform 上（motion value），不经父元素的 CSS 变量，指针动时不重渲染。
import { cn } from '../../lib/cn.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { settle } from '../../lib/motion.ts'
import { unit } from '../../lib/spring.ts'
import { motion, motionValue, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { hudDepth, hudOffset, pointerIn, HUD_SHIFT_PX } from './hud-model.ts'

/** Colour scheme of every HUD part; reads the `--k-holo-<tone>-*` tokens. HUD 的色调：青或琥珀，读 --k-holo-<tone>-*。 */
export type HudTone = 'cyan' | 'amber'

type HudContextValue = {
  /** settle 弹簧后的指针（±0.5）；不在舞台里是恒为 0 的值。 */
  x: MotionValue<number>
  y: MotionValue<number>
  tone: HudTone
  shift: number
}

const STILL = { x: motionValue(0), y: motionValue(0) }
const HudContext = createContext<HudContextValue | null>(null)

/** 件的色调：自己给的优先，其次最近的 HudStage，都没有是青。 */
export function useHudTone(tone?: HudTone): HudTone {
  const ctx = useContext(HudContext)
  return tone ?? ctx?.tone ?? 'cyan'
}

/**
 * The stage's pointer after the settle spring, normalised to ±0.5 (0 is centre); always 0 outside a HudStage.
 * Use it to drive your own 2.5D effect (HoloDepth turns its camera with it).
 * 舞台上弹簧后的指针（±0.5，正中是 0）；不在 HudStage 里恒为 0。自己的 2.5D 效果（例如 HoloDepth 的相机）跟它走。
 */
export function useHudParallax(): { x: MotionValue<number>; y: MotionValue<number> } {
  const ctx = useContext(HudContext)
  return ctx ? { x: ctx.x, y: ctx.y } : STILL
}

export type HudStageProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /** Root element. 根元素：div（默认）或 section（给了 aria-label 的独立区域用 section）。 */
  as?: 'div' | 'section'
  /** Colour scheme for every part inside. 里面所有件的色调。 */
  tone?: HudTone
  /** Shift of a depth-1 layer at the stage edge, in px. 深度 1 的层在指针到边时平移多少像素，默认 18。 */
  shift?: number
  /** The layers and overlays on the stage. 舞台上的层与叠层。 */
  children?: ReactNode
  /** Ref to the root element (for measuring the stage). 根元素的 ref（量舞台尺寸用）。 */
  ref?: Ref<HTMLElement>
}

/** 2.5D parallax container: layers inside shift against the pointer by their depth. 2.5D 视差容器。 */
export function HudStage({
  as = 'div',
  tone = 'cyan',
  shift = HUD_SHIFT_PX,
  className,
  children,
  ref,
  onPointerMove,
  onPointerLeave,
  ...rest
}: HudStageProps) {
  const reduced = useMotionReduced()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, unit(settle))
  const y = useSpring(pointerY, unit(settle))

  // 减少动态效果：视差不跟，已经偏了的直接回正中（不走弹簧）。
  useEffect(() => {
    if (!reduced) return
    pointerX.jump(0)
    pointerY.jump(0)
    x.jump(0)
    y.jump(0)
  }, [reduced, pointerX, pointerY, x, y])

  const move = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event)
      if (reduced || event.pointerType === 'touch') return
      const p = pointerIn(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
      pointerX.set(p.x)
      pointerY.set(p.y)
    },
    [onPointerMove, reduced, pointerX, pointerY],
  )
  const leave = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event)
      if (reduced) return
      pointerX.set(0)
      pointerY.set(0)
    },
    [onPointerLeave, reduced, pointerX, pointerY],
  )

  const value = useMemo(() => ({ x, y, tone, shift }), [x, y, tone, shift])
  const Root = as
  return (
    <HudContext.Provider value={value}>
      <Root
        ref={ref as Ref<HTMLDivElement>}
        className={cn('k-hud k-hud-stage', className)}
        data-slot="hud-stage"
        data-tone={tone}
        onPointerLeave={leave}
        onPointerMove={move}
        {...rest}
      >
        {children}
      </Root>
    </HudContext.Provider>
  )
}

/** motion.div 自己定义了这几个事件（签名不同），层上不收。 */
type MotionOwned =
  | 'style'
  | 'onAnimationStart'
  | 'onAnimationEnd'
  | 'onAnimationIteration'
  | 'onDrag'
  | 'onDragStart'
  | 'onDragEnd'

export type HudLayerProps = Omit<ComponentPropsWithoutRef<'div'>, MotionOwned> & {
  /** 0 (does not move) to 1 (nearest). Shift = depth × pointer offset × stage shift, against the pointer. 深度 0–1。 */
  depth: number
  /** Blur and fade the layer (the nearest one, by default when depth is 1). 虚焦；默认深度为 1 时虚焦。 */
  defocus?: boolean
  /** Inline style; `transform` / `translate` are the layer's own (parallax). 行内样式；平移归视差，不要写 transform。 */
  style?: CSSProperties
}

/** One parallax layer inside a HudStage. HudStage 里的一层。 */
export function HudLayer({ depth, defocus, className, style, children, ...rest }: HudLayerProps) {
  const ctx = useContext(HudContext)
  const { x, y } = ctx ?? STILL
  const shift = ctx?.shift ?? HUD_SHIFT_PX
  const d = hudDepth(depth)
  const tx = useTransform(x, (v) => hudOffset(d, { x: v, y: 0 }, shift).x)
  const ty = useTransform(y, (v) => hudOffset(d, { x: 0, y: v }, shift).y)
  const blur = defocus ?? d >= 1
  return (
    <motion.div
      className={cn('k-hud-layer', className)}
      data-defocus={blur ? '' : undefined}
      data-slot="hud-layer"
      style={{ ...style, x: tx, y: ty }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
