// SPDX-License-Identifier: MIT
// 横向滚动的一条哪一侧还有被截掉的内容（#468，搬自 KATANAview #2849 的 src/panels/analysis/use-overflow-edges.ts，提交 e0ab818；
// 同一作者，按 KatanaUI #468 以 MIT 收进来）：给那一侧加渐隐，看得出还能往那边滚。
// 收进来时改了一处：原件的 effect 不带依赖、每次渲染都重新挂监听；这里只挂一次，内容变宽窄由 ResizeObserver 盯着内层（content）报。
// 判定是纯函数 overflowEdges，单测在 use-overflow-edges.test.ts。

import { useEffect, useState, type RefObject } from 'react'

/** 判断「到头」留的余量（px）：缩放下 scrollLeft 是小数，差不到一像素也算到头。 */
export const OVERFLOW_SLACK = 1

/** Which edges of a scroller hide content: inline start / end, and top / bottom (#486：窄档筛选条竖着滚）。四边各有没有被截的内容。 */
export type OverflowEdges = { start: boolean; end: boolean; top: boolean; bottom: boolean }

/**
 * Pure decision: is there hidden content before the start or past the end (1px slack for fractional scroll under zoom).
 * Right-to-left scrollers report a negative scrollLeft; it is read by its magnitude.
 * 纯函数：给滚动位置、可见宽与内容宽，判两侧有没有被截。从右往左排的滚动条 scrollLeft 是负的，取绝对值。
 */
export function overflowEdges(
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
  scrollTop = 0,
  clientHeight = 0,
  scrollHeight = 0,
): OverflowEdges {
  const offset = Math.abs(scrollLeft)
  return {
    start: offset > OVERFLOW_SLACK,
    end: offset + clientWidth < scrollWidth - OVERFLOW_SLACK,
    top: scrollTop > OVERFLOW_SLACK,
    bottom: scrollTop + clientHeight < scrollHeight - OVERFLOW_SLACK,
  }
}

/**
 * Watches a horizontal scroller and reports which edges hide content; re-measures on scroll and when the scroller or its
 * content changes size. Pass the scroller and the element inside it that holds the items (its width is the content width).
 * 盯着一条横向滚动的容器：滚动、容器或内容变宽窄时重算。没有溢出时两侧都是 false。
 */
export function useOverflowEdges(
  scroller: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
): OverflowEdges {
  const [edges, setEdges] = useState<OverflowEdges>({ start: false, end: false, top: false, bottom: false })
  useEffect(() => {
    const node = scroller.current
    if (!node) return
    const measure = () => {
      const next = overflowEdges(
        node.scrollLeft,
        node.clientWidth,
        node.scrollWidth,
        node.scrollTop,
        node.clientHeight,
        node.scrollHeight,
      )
      setEdges((prev) =>
        prev.start === next.start && prev.end === next.end && prev.top === next.top && prev.bottom === next.bottom
          ? prev
          : next,
      )
    }
    measure()
    node.addEventListener('scroll', measure, { passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    if (content.current) observer.observe(content.current)
    return () => {
      node.removeEventListener('scroll', measure)
      observer.disconnect()
    }
  }, [scroller, content])
  return edges
}
