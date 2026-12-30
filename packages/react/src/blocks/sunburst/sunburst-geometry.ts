// SPDX-License-Identifier: MIT
import { seriesColor } from '../../lib/chart/chart-kit/series-colors.ts'
import type { SunburstNode } from './sunburst.tsx'

export type Branch = { node: SunburstNode; weight: number; depth: number; children: Branch[] }
export type Arc = { inner: number; outer: number; start: number; end: number }
const TAU = Math.PI * 2
const HOLE = 37
const OUTER = 99
const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function sunburstLayout(all: Branch[], focus?: Branch) {
  const visible = focus?.children ?? all
  const step = (OUTER - HOLE) / visible.reduce((d, b) => Math.max(d, b.depth), 1)
  const arcs = new Map<string, Arc>()
  const sectors: { branch: Branch; color: string; depth: number; arc: Arc }[] = []
  // 离开焦点的扇区在对应的一侧合拢。保留收拢后的坐标，返回上层时从这里展开。
  let side = 0
  function visit(rows: Branch[], start: number, end: number, depth: number, showing: boolean, inherited?: string) {
    const sum = rows.reduce((total, b) => total + b.weight, 0)
    let angle = start
    rows.forEach((branch, i) => {
      const id = branch.node.id
      const color = branch.node.color ?? inherited ?? seriesColor(i)
      const next = i === rows.length - 1 ? end : angle + (branch.weight / sum) * (end - start)
      const inner = HOLE + step * depth
      if (showing) {
        const arc = { inner, outer: inner + step, start: angle, end: next }
        arcs.set(id, arc)
        sectors.push({ branch, color, depth, arc })
        visit(branch.children, angle, next, depth + 1, true, color)
      } else if (branch === focus) {
        arcs.set(id, { inner: HOLE, outer: HOLE, start: 0, end: TAU })
        visit(branch.children, 0, TAU, 0, true, color)
        side = TAU
      } else {
        const before = side
        visit(branch.children, angle, next, depth + 1, false, color)
        arcs.set(id, { inner: HOLE, outer: HOLE, start: before, end: side })
      }
      angle = next
    })
  }
  visit(all, 0, TAU, 0, !focus)
  return { arcs, sectors, focus: focus?.node.id ?? null }
}
export type SunburstLayout = ReturnType<typeof sunburstLayout>

export function interpolateArc(from: Arc, to: Arc, progress: number): Arc {
  const t = clamp(progress)
  if (t === 1) return to
  if (t === 0) return from
  return {
    inner: from.inner + (to.inner - from.inner) * t,
    outer: from.outer + (to.outer - from.outer) * t,
    start: from.start + (to.start - from.start) * t,
    end: from.end + (to.end - from.end) * t,
  }
}

const point = (r: number, a: number) => [r * Math.sin(a), -r * Math.cos(a)].join(',')
const segment = (r: number, a: number, sweep: number) => 'A' + r + ',' + r + ' 0 0 ' + sweep + ' ' + point(r, a)

// A single 360° SVG arc has coincident endpoints. Split both edges in two.
export function ring({ inner, outer, start, end }: Arc) {
  const mid = (start + end) / 2
  return (
    'M' +
    point(outer, start) +
    segment(outer, mid, 1) +
    segment(outer, end, 1) +
    'L' +
    point(inner, end) +
    segment(inner, mid, 0) +
    segment(inner, start, 0) +
    'Z'
  )
}

export function labelArc({ inner, outer, start, end }: Arc) {
  const mid = (start + end) / 2
  const r = (inner + outer) / 2
  const flip = Math.cos(mid) < 0
  return (
    'M' + point(r, flip ? end : start) + segment(r, mid, flip ? 0 : 1) + segment(r, flip ? start : end, flip ? 0 : 1)
  )
}

export function labelFits(arc: Arc, text: string, compact?: boolean) {
  const size = compact ? 9 : 7
  const length = ((arc.inner + arc.outer) / 2) * (arc.end - arc.start)
  const need = Array.from(text).reduce((w, c) => w + (c.charCodeAt(0) > 255 ? size : size * 0.7), size)
  return arc.outer - arc.inner >= size + 3 && length > need
}
