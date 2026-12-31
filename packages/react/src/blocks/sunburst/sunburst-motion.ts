// SPDX-License-Identifier: MIT
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { subscribeFrames } from '../../lib/motion-driver/ticker.ts'
import { MOTION_TOKENS } from '../../lib/motion-driver/tokens.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { interpolateArc, labelArc, labelFits, ring, type Arc, type SunburstLayout } from './sunburst-geometry.ts'

type Scene = {
  focus: string | null
  arcs: Map<string, Arc>
  paths: Map<string, SVGPathElement>
  remaining: number
}

/** 只有进入图表和切换层级时启动时钟。值刷新接着当前进度绘制，不重启动画。 */
export function useSunburstMotion(plot: RefObject<HTMLDivElement | null>, layout: SunburstLayout, compact?: boolean) {
  const reduced = useMotionReduced()
  const live = useRef<Scene | undefined>(undefined)
  useLayoutEffect(() => {
    const root = plot.current
    const retiring = root?.querySelector<SVGGElement>('[data-sunburst-exit]')
    if (!root || !retiring) {
      live.current = undefined
      return
    }
    const token = MOTION_TOKENS.gentle
    const from = live.current
    const duration = reduced || (compact && !from) ? 0 : from?.focus === layout.focus ? from.remaining : token.ms
    const groups = root.querySelectorAll<SVGGElement>('[data-sunburst-sector]')
    const paths = new Map<string, SVGPathElement>()
    const labels = new Map<string, { curve: SVGPathElement; text: SVGTextElement }>()
    layout.sectors.forEach(({ branch }, i) => {
      const id = branch.node.id
      const group = groups[i]
      paths.set(id, group.querySelector('path')!)
      const curve = group.querySelector<SVGPathElement>('defs path')
      const text = group.querySelector('text')
      if (curve && text) labels.set(id, { curve, text })
    })
    if (duration && from) {
      // 将退场路径留在无交互图层；反向切换时同样使用它们上一帧的角度。
      for (const [id, path] of from.paths) {
        if (paths.has(id) || !layout.arcs.has(id)) continue
        const exit = path.cloneNode(false) as SVGPathElement
        retiring.append(exit)
        paths.set(id, exit)
      }
    }
    const paint = (elapsed: number) => {
      const done = elapsed >= duration
      const progress = done ? 1 : token.ease(elapsed / duration)
      const arcs = new Map<string, Arc>()
      for (const [id, target] of layout.arcs) {
        const start = from?.arcs.get(id) ?? { ...target, start: 0, end: 0 }
        const arc = interpolateArc(start, target, progress)
        arcs.set(id, arc)
        const path = paths.get(id)
        if (!path) continue
        path.setAttribute('d', ring(arc))
        const label = labels.get(id)
        if (label) {
          label.curve.setAttribute('d', labelArc(arc))
          label.text.style.opacity = labelFits(arc, label.text.textContent ?? '', compact) ? '1' : '0'
        }
      }
      if (done) {
        for (const [id, path] of paths) if (path.parentNode === retiring) paths.delete(id)
        retiring.replaceChildren()
      }
      live.current = { focus: layout.focus, remaining: Math.max(0, duration - elapsed), arcs, paths }
    }
    paint(0)
    if (!duration) return
    const stop = subscribeFrames((elapsed) => {
      paint(elapsed)
      if (elapsed >= duration) stop()
    })
    return () => {
      stop()
      retiring.replaceChildren()
    }
  }, [layout, compact, reduced, plot])
}
