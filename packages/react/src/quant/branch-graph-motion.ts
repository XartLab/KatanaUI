// SPDX-License-Identifier: MIT
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { subscribeFrames } from '../lib/motion-driver/ticker.ts'
import { branchPath, branchTransition, type BranchFrame, type BranchLayout } from './branch-graph-model.ts'

/** Rows and tracks use one clock. No layout reads or React renders during playback. */
export function useBranchMotion(root: RefObject<HTMLDivElement | null>, layout: BranchLayout, enabled: boolean) {
  const reduced = useMotionReduced()
  const current = useRef<BranchFrame | undefined>(undefined)
  const latest = useRef(layout)
  useLayoutEffect(() => {
    latest.current = layout
  })
  useLayoutEffect(() => {
    const list = root.current
    if (!list) {
      current.current = undefined
      return
    }
    const model = latest.current
    const dots = list.querySelectorAll<SVGGElement>('[data-branch-dot]')
    const edges = list.querySelectorAll<SVGPathElement>('[data-branch-edge]')
    const rows = list.querySelectorAll<HTMLElement>('[role="option"]')
    const plan = branchTransition(model, current.current)
    const paint = (time: number) => {
      const frame = plan.at(time)
      model.nodes.forEach(({ id }, i) => {
        const point = frame.points.get(id)!
        const previous = current.current?.points.get(id)
        const dy = point.y - model.points.get(id)!.y
        if (time === 0 || previous?.y !== point.y) rows[i].style.transform = dy ? `translateY(${dy}px)` : ''
        if (time === 0 || previous?.opacity !== point.opacity) {
          rows[i].style.opacity = String(point.opacity)
          dots[i].style.opacity = String(point.opacity)
        }
        if (time === 0 || previous?.x !== point.x || previous.y !== point.y || previous.opacity !== point.opacity) {
          dots[i].setAttribute('transform', `translate(${point.x} ${point.y}) scale(${point.opacity})`)
        }
      })
      model.links.forEach((link, i) => {
        const { parent, child, key } = link
        const a = frame.points.get(parent)!
        const b = frame.points.get(child)!
        const before = current.current?.points.get(parent)
        const after = current.current?.points.get(child)
        if (time === 0 || before?.x !== a.x || before.y !== a.y || after?.x !== b.x || after.y !== b.y)
          edges[i].setAttribute('d', branchPath(a, b, link, model.rowHeight, model.step))
        const progress = frame.draw.get(key)!
        if (time === 0 || current.current?.draw.get(key) !== progress)
          edges[i].setAttribute('stroke-dashoffset', String(1 - progress))
      })
      current.current = frame
    }
    if (!enabled || reduced) {
      current.current = undefined
      paint(plan.duration)
      return
    }

    let elapsed = 0
    let visible = true
    let stop: (() => void) | undefined
    const sync = () => {
      if (!visible || list.ownerDocument.hidden || elapsed >= plan.duration) {
        stop?.()
        stop = undefined
      } else if (!stop) {
        stop = subscribeFrames((_, dt) => {
          elapsed += dt
          paint(elapsed)
          if (elapsed >= plan.duration) sync()
        })
      }
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            sync()
          })
    paint(0)
    observer?.observe(list)
    list.ownerDocument.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      stop?.()
      observer?.disconnect()
      list.ownerDocument.removeEventListener('visibilitychange', sync)
    }
  }, [root, layout.signature, enabled, reduced])
}
