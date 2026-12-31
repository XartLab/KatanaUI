// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { createLinkHub, LinkGroupProvider } from '../lib/link-group.tsx'
import { BranchGraph, type BranchGraphNode } from './branch-graph.tsx'
import { branchLayout, branchPath, branchTransition } from './branch-graph-model.ts'

const row = (id: string, lane: number, ...parentIds: string[]): BranchGraphNode => ({ id, label: id, lane, parentIds })
const events = [
  row('summary', 0, 'fill-a', 'fill-b'),
  row('fill-a', 1, 'left'),
  row('fill-b', 1, 'right'),
  row('left', 1, 'root'),
  row('right', 2, 'root'),
  row('root', 0),
]

describe('BranchGraph', () => {
  it('按订单坐标接收唯一节点，受控选择优先，清空组后没有残留选中', () => {
    const hub = createLinkHub({ orders: { account: 'sim', fill: 'fill-b' } })
    const nodes = events.map((node) => ({ ...node, link: { account: 'sim', fill: node.id } }))
    const render = (selectedId?: string | null) =>
      renderToStaticMarkup(
        <LinkGroupProvider hub={hub}>
          <BranchGraph nodes={nodes} label="route" dataLink="orders" selectedId={selectedId} />
        </LinkGroupProvider>,
      )
    const selected = (html: string) => html.match(/aria-selected="true" aria-label="([^"]*)"/)?.[1]
    expect(selected(render())).toContain('fill-b')
    expect(selected(render('left'))).toContain('left')
    expect(selected(render(null))).toBeUndefined()
    hub.set('orders', { fill: 'fill-a' })
    expect(selected(render())).toContain('fill-a')
    hub.set('orders', { fill: undefined })
    expect(selected(render())).toBeUndefined()
    hub.set('orders', { account: 'other', fill: 'fill-b' })
    expect(selected(render())).toBeUndefined()
  })

  it('connects the actual parents, including merges and same-lane events out of order', () => {
    const model = branchLayout(events)
    expect(model.height).toBe(6 * 44 + 10)
    expect(model.width).toBe(80)
    expect(model.links).toHaveLength(6)
    expect(model.merges.has('summary')).toBe(true)
    const link = model.links.find((l) => l.child === 'fill-a')!
    expect(link).toMatchObject({ parent: 'left', bypass: true })
    const from = model.points.get(link.parent)!
    const to = model.points.get(link.child)!
    const path = branchPath(from, to, link, model.rowHeight, model.step)
    expect(path).toContain('M40 159C')
    expect(path).toMatch(/40 71$/)
    expect(model.links.some((l) => l.child === 'fill-a' && l.parent === 'fill-b')).toBe(false)
  })

  it('does not invent edges for missing, duplicate, or self-referencing parents', () => {
    const model = branchLayout([row('x', 1), row('x', 2), row('a', 0, 'a', 'x', 'missing'), row('b', 1, 'a', 'a')])
    expect(model.links).toMatchObject([{ parent: 'a', child: 'b' }])
  })

  it('draws from the oldest event before the new node lands, then retargets a live frame without snapping', () => {
    const graph = branchLayout([row('new', 1, 'old'), row('old', 0)])
    const initial = branchTransition(graph)
    const halfEdge = initial.at(initial.duration / 4)
    expect(halfEdge.points.get('old')!.opacity).toBeGreaterThan(0)
    expect(halfEdge.points.get('new')!.opacity).toBe(0)
    expect(halfEdge.draw.get(graph.links[0].key)).toBeCloseTo(0.5)
    const landed = initial.at(initial.duration)
    expect(landed.points.get('new')!.opacity).toBe(1)
    const added = branchLayout([row('merge', 0, 'new', 'old'), ...graph.nodes])
    const change = branchTransition(added, landed)
    const live = change.at(change.duration / 5)
    expect(live.points.get('new')!.y).not.toBe(landed.points.get('new')!.y)
    const undo = branchTransition(graph, live)
    expect(undo.at(0).points.get('new')).toEqual(live.points.get('new'))
    expect(undo.at(undo.duration).points.get('new')).toEqual(landed.points.get('new'))
  })

  it('keeps details accessible in narrow rows and uses one listbox tab stop', () => {
    const node = {
      ...events[0],
      label: '*ST 组合'.repeat(20),
      value: '-0.00000001',
      tag: '汇总',
      time: '10:10',
      description: '分批成交',
    }
    const html = renderToStaticMarkup(
      <BranchGraph nodes={[node, ...events.slice(1)]} label="分支" selectedId={node.id} rowHeight={32} />,
    )
    expect(html).toContain('role="listbox"')
    expect(html.match(/role="option"/g)).toHaveLength(events.length)
    expect(html.match(/tabindex="0"/gi)).toHaveLength(1)
    expect(html).toContain('aria-activedescendant=')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('汇总 · -0.00000001 · 10:10 · 分批成交')
    expect(html.match(/data-branch-edge=/g)).toHaveLength(6)
    expect(renderToStaticMarkup(<BranchGraph label="分支" nodes={[]} empty="没有事件" />)).toContain('没有事件')
  })
})
