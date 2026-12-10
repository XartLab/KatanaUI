// SPDX-License-Identifier: MIT
// 滚动驱动的卡片（#387，灵感 vibedesign.tips 的五种滚动卡片）：堆叠、扇形展开、景深推进、横向卷轴、视差错层。
// 容器自己滚：里面一条长轨道，轨道上一块吸顶的舞台，卡都在舞台里；滚动进度 P 经 lib/scroll-card-maps.ts 的纯函数映射成每张卡的变换。
// 支持 CSS 滚动时间线时（ScrollTimeline，scroll-timeline 的 JS 面）把映射采样成关键帧交给合成线程跑；不支持时用 IntersectionObserver
// 只在容器可见时挂滚动监听，按帧算。减少动态效果时不做映射，卡按普通的竖排列出来。
import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import {
  cardKeyframes,
  cardTransform,
  SCROLL_PER_CARD,
  scrollCardFrame,
  type ScrollCardsMode,
  type StageSize,
} from '../../lib/scroll-card-maps.ts'

export type ScrollCardsProps = {
  /** The cards, in order. */
  children: ReactNode
  /** How scroll progress maps to the cards: stack, fan, depth, carousel or parallax. */
  mode?: ScrollCardsMode
  /** Height of the scrolling box (px). */
  height?: number
  /** Card width (px). */
  cardWidth?: number
  /** Accessible name of the scroll region (it is focusable so arrow keys scroll it). */
  label: string
  /** Pin the scroll progress (0–1) instead of following the scroll: for docs and screenshots. */
  still?: number
  /** Extra class on the scroll container. */
  className?: string
}

const DEFAULT_HEIGHT = 320
const DEFAULT_CARD = 220

const hasScrollTimeline = () => typeof window !== 'undefined' && 'ScrollTimeline' in window

function applyFrame(el: HTMLElement, mode: ScrollCardsMode, p: number, i: number, n: number, size: StageSize) {
  const f = scrollCardFrame(mode, p, i, n, size)
  el.style.transform = cardTransform(f)
  el.style.opacity = String(f.opacity)
  el.style.filter = f.blur ? `blur(${f.blur.toFixed(2)}px)` : ''
}

export function ScrollCards({
  children,
  mode = 'stack',
  height = DEFAULT_HEIGHT,
  cardWidth = DEFAULT_CARD,
  label,
  still,
  className,
}: ScrollCardsProps) {
  const cards = Children.toArray(children)
  const n = cards.length
  const reduced = useMotionReduced()
  const scroller = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el || reduced || width === 0) return
    const size: StageSize = { width, height, card: cardWidth }
    const nodes = refs.current.slice(0, n)
    const clear = () =>
      nodes.forEach((node) => {
        node?.style.removeProperty('transform')
        node?.style.removeProperty('opacity')
        node?.style.removeProperty('filter')
      })
    if (still !== undefined) {
      nodes.forEach((node, i) => node && applyFrame(node, mode, still, i, n, size))
      return clear
    }
    if (hasScrollTimeline()) {
      const timeline = new ScrollTimeline({ source: el, axis: 'block' })
      const animations = nodes.map((node, i) =>
        node?.animate(cardKeyframes(mode, i, n, size), { timeline, fill: 'both' }),
      )
      return () => animations.forEach((a) => a?.cancel())
    }
    let frame = 0
    const paint = () => {
      frame = 0
      const range = el.scrollHeight - el.clientHeight
      const p = range > 0 ? el.scrollTop / range : 0
      nodes.forEach((node, i) => node && applyFrame(node, mode, p, i, n, size))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        el.addEventListener('scroll', onScroll, { passive: true })
        paint()
      } else el.removeEventListener('scroll', onScroll)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      clear()
    }
  }, [mode, n, width, height, cardWidth, still, reduced])

  const mapped = !reduced
  return (
    <div
      aria-label={label}
      className={cn('k-scroll-cards', className)}
      data-mode={mode}
      data-slot="scroll-cards"
      data-static={mapped ? undefined : ''}
      ref={scroller}
      role="region"
      style={{ height, '--k-sc-card': `${cardWidth}px` } as CSSProperties}
      tabIndex={0}
    >
      <div
        className="k-scroll-cards-track"
        style={
          mapped && still === undefined ? { height: height * (1 + Math.max(n - 1, 0) * SCROLL_PER_CARD) } : undefined
        }
      >
        <div className="k-scroll-cards-stage" style={mapped ? { height } : undefined}>
          {cards.map((card, i) => (
            <div
              className="k-scroll-card"
              key={i}
              ref={(node) => {
                refs.current[i] = node
              }}
              style={{ zIndex: mode === 'depth' ? n - i : i + 1 }}
            >
              {card}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
