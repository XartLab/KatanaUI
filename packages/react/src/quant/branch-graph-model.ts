// SPDX-License-Identifier: MIT
import type { DataPoint } from '../lib/data-link.ts'
import { seriesColor } from '../lib/chart/chart-kit/series-colors.ts'
// Branch graph interaction reference: https://uiarc.dev/components/branch-graph
import { MOTION_TOKENS, STAGGER_MAX } from '../lib/motion-driver/tokens.ts'

export type BranchGraphNode = {
  /** Stable across inserts, merges and moves. */
  id: string
  /** Coordinates shared with linked views. */
  link?: DataPoint
  /** Direct parents, not the preceding rows. Missing parents stay outside this view. */
  parentIds: readonly string[]
  /** Zero-based lane. Several events may share a lane. */
  lane: number
  label: string
  tag?: string
  color?: string
  detail?: string
  value?: string
  time?: string
  description?: string
}

type Point = { x: number; y: number }
export type BranchLink = {
  key: string
  parent: string
  child: string
  color: string
  merge: boolean
  bypass: boolean
}

export function branchColor(node: BranchGraphNode) {
  return node.color ?? seriesColor(Math.abs(Math.trunc(node.lane) || 0))
}

export function branchLayout(input: readonly BranchGraphNode[], size = 44) {
  const rowHeight = Number.isFinite(size) ? Math.max(24, Math.round(size)) : 44
  const compact = rowHeight < 40
  const inset = compact ? 16 : 22
  const step = compact ? 15 : 18
  const pad = compact ? 3 : 5
  // Reject ambiguous identities rather than silently joining one parent's children to another.
  const counts = new Map<string, number>()
  for (const node of input) counts.set(node.id, (counts.get(node.id) ?? 0) + 1)
  const nodes = input.filter((n) => n.id && counts.get(n.id) === 1)
  const laneOf = (n: BranchGraphNode) => (Number.isFinite(n.lane) ? Math.max(0, Math.trunc(n.lane)) : 0)
  const lanes = [...new Set(nodes.map(laneOf))].sort((a, b) => a - b)
  const tracks = new Map(lanes.map((lane, i) => [lane, inset + i * step]))
  const points = new Map<string, Point>()
  const indexes = new Map<string, number>()
  const previous = new Map<number, number>()
  const before: number[] = []
  const after: number[] = []
  nodes.forEach((node, index) => {
    const x = tracks.get(laneOf(node))!
    points.set(node.id, { x, y: pad + (index + 0.5) * rowHeight })
    indexes.set(node.id, index)
    const prev = previous.get(x)
    before[index] = prev ?? -1
    if (prev !== undefined) after[prev] = index
    previous.set(x, index)
  })
  const links: BranchLink[] = []
  let direction = 0
  const merges = new Set<string>()
  nodes.forEach((node, child) => {
    const parents = [...new Set(node.parentIds)].filter((id) => id !== node.id)
    const merge = parents.length > 1
    if (merge) merges.add(node.id)
    for (const id of parents) {
      const parent = indexes.get(id)
      if (parent === undefined) continue
      direction += Math.sign(parent - child)
      // 多笔同轨时，从旁边绕过中间节点，不能让它看起来是另一笔成交的父单。
      const rail = merge ? parent : child
      const other = merge ? child : parent
      const bypass = rail < other ? after[rail] < other : before[rail] > other
      links.push({
        key: JSON.stringify([id, node.id]),
        parent: id,
        child: node.id,
        merge,
        bypass,
        color: branchColor(merge ? nodes[parent] : node),
      })
    }
  })
  const width = inset * 2 + Math.max(0, lanes.length - 1) * step
  const height = rowHeight * nodes.length + pad * 2
  // 文案、报价变化不重播几何动画。
  const signature = JSON.stringify([rowHeight, [...points], links.map((link) => link.key)])
  return {
    nodes,
    links,
    merges,
    points,
    indexes,
    width,
    height,
    rowHeight,
    pad,
    step,
    signature,
    newestFirst: direction >= 0,
  }
}

export type BranchLayout = ReturnType<typeof branchLayout>

export function branchPath(from: Point, to: Point, link: BranchLink, height: number, step: number) {
  const { x, y } = from
  const dx = to.x - x
  const dy = to.y - y
  const start = `M${x} ${y}`
  if (!link.bypass && dx === 0) return `${start}V${to.y}`
  const bend = Math.sign(dy) * Math.min(Math.abs(dy), height)
  if (link.bypass) {
    const rail = (link.merge ? x : to.x) + step / 2
    const h = bend / 2
    return `${start}C${x} ${y + h / 2} ${rail} ${y + h / 2} ${rail} ${y + h}V${to.y - h}C${rail} ${to.y - h / 2} ${to.x} ${to.y - h / 2} ${to.x} ${to.y}`
  }
  // 分叉贴近父节点，汇合贴近子节点。两端切线都竖直。
  const turn = link.merge ? to.y - bend : y
  const mid = turn + bend / 2
  return `${start}V${turn}C${x} ${mid} ${to.x} ${mid} ${to.x} ${turn + bend}V${to.y}`
}

export type BranchFrame = {
  points: Map<string, Point & { opacity: number }>
  draw: Map<string, number>
}
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** 由上一帧实际坐标起步。时钟、手动步进和减少动效使用相同的终点。 */
export function branchTransition(layout: BranchLayout, from?: BranchFrame) {
  const { snappy, hover } = MOTION_TOKENS
  const intro = !from?.points.size
  const span = Math.max(1, layout.nodes.length - 1)
  const reveal = Math.min(span, STAGGER_MAX) * hover.ms
  const duration = intro ? reveal + hover.ms : snappy.ms
  const arrive = (id: string) => {
    const i = layout.indexes.get(id)!
    return ((layout.newestFirst ? layout.nodes.length - 1 - i : i) / span) * reveal
  }
  function at(elapsed: number): BranchFrame {
    const t = clamp(elapsed / duration)
    const move = snappy.ease(t)
    const points: BranchFrame['points'] = new Map()
    const draw = new Map<string, number>()
    for (const [id, end] of layout.points) {
      const start = from?.points.get(id)
      const fade = intro ? clamp((elapsed - arrive(id)) / hover.ms) : start ? t : clamp(2 * t - 1)
      points.set(id, {
        x: start ? mix(start.x, end.x, move) : end.x,
        y: start ? mix(start.y, end.y, move) : end.y,
        opacity: mix(start?.opacity ?? 0, 1, hover.ease(fade)),
      })
    }
    for (const link of layout.links) {
      const prior = from?.draw.get(link.key) ?? 0
      const start = arrive(link.parent)
      const end = arrive(link.child)
      const progress = intro && start < end ? clamp((elapsed - start) / (end - start)) : clamp(2 * t)
      draw.set(link.key, mix(prior, 1, progress))
    }
    return { points, draw }
  }
  return { at, duration }
}
