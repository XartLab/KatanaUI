// SPDX-License-Identifier: MIT
// 改自 SmoothUI scroll-reveal-paragraph（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
// 一段话随滚动一个词一个词地亮起来：每个词叠两层，底层是暗字，上层按滚动进度的一小段从 0 渐到 1。
// 我们加的：container（在某个滚动容器里滚时传它的 ref，文档站的预览就是这样）与 offset，读屏读整段，词是 aria-hidden。
// 滚动编排经驱动层用 GSAP ScrollTrigger（#409 样板）：一条时间线里每个词占一段，scrub 跟滚动走；减少动态效果时全文直接亮，不建滚动触发。
import type { useScroll } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import { cn } from '../../lib/cn.ts'
import { claimGsap, drivenGsap } from '../../lib/motion-driver/gsap.ts'
import { reducedAt } from '../../lib/motion-driver/reduced.ts'
import { scrollTriggerPosition } from '../../lib/motion-driver/scroll-offset.ts'
import { SCROLL_LINEAR } from '../../lib/motion-driver/tokens.ts'

type UseScrollOptions = NonNullable<Parameters<typeof useScroll>[0]>

export type ScrollRevealParagraphProps = {
  /** Extra class names for the root element. */
  className?: string
  /** Scrollable ancestor whose progress drives the reveal; the page itself when omitted. */
  container?: RefObject<HTMLElement | null>
  /** Which part of the scroll range reveals the paragraph, in motion's scroll offset notation. */
  offset?: UseScrollOptions['offset']
  /** The paragraph to reveal word by word. */
  paragraph: string
}

// 来源：SmoothUI 的区间——段落顶部到视口 90% 处开始亮，到 25% 处全亮。
const DEFAULT_OFFSET = ['start 0.9', 'start 0.25'] as UseScrollOptions['offset']

/** A paragraph that lights up word by word as it scrolls into view: a market note read at the pace of the scroll. */
export function ScrollRevealParagraph({
  className,
  container,
  offset = DEFAULT_OFFSET,
  paragraph,
}: ScrollRevealParagraphProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = paragraph.split(' ')
  const [from, to] = (offset ?? DEFAULT_OFFSET) as readonly (string | readonly number[])[]
  const start = (from && scrollTriggerPosition(from)) || '0% 90%'
  const end = (to && scrollTriggerPosition(to)) || '0% 25%'
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const lit = [...root.querySelectorAll<HTMLElement>('[data-lit]')]
    const { gsap } = drivenGsap()
    if (reducedAt(root)) {
      gsap.set(lit, { opacity: 1 })
      return () => gsap.set(lit, { opacity: 0 })
    }
    const release = claimGsap(lit, { opacity: 1 })
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: root, scroller: container?.current ?? undefined, start, end, scrub: true },
    })
    // motion-ok: duration 1 是时间线上一个词的单位长度（scrub 把滚动进度映到整条线），不是按时间走的时长
    lit.forEach((el, i) => timeline.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1, ease: SCROLL_LINEAR }, i))
    return () => {
      timeline.scrollTrigger?.kill()
      timeline.kill()
      release()
    }
  }, [container, start, end, words.length])
  return (
    <p className={cn('leading-relaxed', className)} data-slot="scroll-reveal-paragraph" ref={ref}>
      <span className="sr-only">{paragraph}</span>
      {words.map((word, i) => (
        <span className="relative mr-[0.3em] inline-block" aria-hidden="true" key={`${i}-${word}`}>
          <span style={{ color: 'var(--ink-400)' }}>{word}</span>
          <span
            className="absolute inset-0"
            data-lit=""
            style={{ color: 'var(--k-content-primary-foreground)', opacity: 0 }}
          >
            {word}
          </span>
        </span>
      ))}
    </p>
  )
}
