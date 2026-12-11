// SPDX-License-Identifier: MIT
// 书页卡：封面绕书脊翻开，露出内页内容槽。转角 θ 是一个 motion 值（gentle 弹簧），透视、书脊折痕、封面投在内页上的影、
// 封面的明暗都由 θ 的闭式算出（lib/book-hinge.ts，单测守着单调）。悬停（有精细指针时）翻开，点按或回车切换；减少动态效果时直接到位。
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { hingePose, spreadShift, BOOK_MAX_ANGLE } from '../../lib/book-hinge.ts'
import { cn } from '../../lib/cn.ts'
import { useFinePointer } from '../../lib/fine-pointer.ts'
import { gentle } from '../../lib/motion.ts'
import { connectMotion } from '../../lib/motion-driver/motion-engine.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'

export type BookCardHinge = 'left' | 'right' | 'top'

export type BookCardProps = {
  /** Front of the cover. */
  cover: ReactNode
  /** Inside page: shown when the cover opens. */
  children: ReactNode
  /** Inside of the cover, seen once it turns past 90°. */
  back?: ReactNode
  /** Accessible name of the cover button. */
  label: string
  /** Which edge the spine is on. */
  hinge?: BookCardHinge
  /** How far the cover opens, degrees (0–180). */
  openAngle?: number
  /** hover opens on pointer hover (fine pointers only) as well as on press; press opens on press only. */
  trigger?: 'hover' | 'press'
  /** Controlled open state. */
  open?: boolean
  /** Open state on first render. */
  defaultOpen?: boolean
  /** Called when a press or hover asks to open or close. */
  onOpenChange?: (open: boolean) => void
  /** Shift the whole card while it opens so the spread book stays centred on its original box. */
  center?: boolean
  /** CSS perspective, px. */
  perspective?: number
  /** Extra classes for the root (set the size here). */
  className?: string
  /** Freeze the cover at this angle, degrees: for docs and screenshots. */
  still?: { angle: number }
}

/** 书脊折痕与内页投影的最大不透明度。 */
export const BOOK_SPINE_MAX = 0.55
export const BOOK_CAST_MAX = 0.5
export const BOOK_SHADE_MAX = 0.45

const ROTATE: Record<BookCardHinge, (a: number) => string> = {
  left: (a) => `rotateY(${-a}deg)`,
  right: (a) => `rotateY(${a}deg)`,
  top: (a) => `rotateX(${a}deg)`,
}

export function BookCard({
  cover,
  children,
  back,
  label,
  hinge = 'left',
  openAngle = BOOK_MAX_ANGLE,
  trigger = 'hover',
  open,
  defaultOpen = false,
  onOpenChange,
  center = true,
  perspective = 1000,
  className,
  still,
}: BookCardProps) {
  const fine = useFinePointer()
  const reduced = useMotionReduced()
  const [inner, setInner] = useState(defaultOpen)
  const isOpen = open ?? inner
  const max = Math.min(180, Math.max(0, openAngle))
  const target = still ? still.angle : isOpen ? max : 0
  const angle = useMotionValue(target)
  const first = useRef(true)
  const frozen = still !== undefined

  useEffect(() => {
    if (first.current || reduced || frozen) {
      first.current = false
      angle.set(target)
      return
    }
    connectMotion()
    const controls = animate(angle, target, gentle)
    return () => controls.stop()
  }, [target, reduced, frozen, angle])

  const setOpen = (next: boolean) => {
    if (still) return
    if (open === undefined) setInner(next)
    onOpenChange?.(next)
  }

  const coverTransform = useTransform(angle, (a) => ROTATE[hinge](hingePose(a, 180).angle))
  const spine = useTransform(angle, (a) => hingePose(a, 180).spine * BOOK_SPINE_MAX)
  const shift = useTransform(angle, (a) => {
    if (!center) return 'none'
    const pct = spreadShift(a, 180) * 100
    return hinge === 'top' ? `translateY(${pct}%)` : `translateX(${hinge === 'left' ? pct : -pct}%)`
  })
  const cast = useTransform(angle, (a) => hingePose(a, 180).cast * BOOK_CAST_MAX)
  const shade = useTransform(angle, (a) => hingePose(a, 180).shade * BOOK_SHADE_MAX)

  const hoverable = trigger === 'hover' && fine && !still
  return (
    <motion.div
      className={cn('k-book-card', className)}
      data-hinge={hinge}
      data-open={isOpen ? '' : undefined}
      data-slot="book-card"
      onPointerEnter={hoverable ? () => setOpen(true) : undefined}
      onPointerLeave={hoverable ? () => setOpen(false) : undefined}
      style={{ perspective, transform: shift }}
    >
      <div className="k-book-card-page" inert={!isOpen}>
        {children}
        <motion.div aria-hidden="true" className="k-book-card-cast" style={{ opacity: cast }} />
      </div>
      <motion.div aria-hidden="true" className="k-book-card-spine" style={{ opacity: spine }} />
      <motion.button
        aria-expanded={isOpen}
        aria-label={label}
        className="k-book-card-cover k-press-flat"
        onClick={() => setOpen(!isOpen)}
        style={{ transform: coverTransform }}
        type="button"
      >
        <span className="k-book-card-front">
          {cover}
          <motion.span aria-hidden="true" className="k-book-card-shade" style={{ opacity: shade }} />
        </span>
        <span aria-hidden="true" className="k-book-card-back">
          {back}
          <motion.span className="k-book-card-shade" style={{ opacity: shade }} />
        </span>
      </motion.button>
    </motion.div>
  )
}
