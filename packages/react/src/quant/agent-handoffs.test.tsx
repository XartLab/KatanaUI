// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { createLinkHub, LinkGroupProvider } from '../lib/link-group.tsx'
import { AgentHandoffs, type Handoff } from './agent-handoffs.tsx'
import { handoffAt, handoffKey, handoffProgress, handoffTimeline, retainHandoff } from './agent-handoffs-model.ts'
import { handoffBands } from './agent-handoffs-field.ts'

const agents = [
  { id: 'a', name: 'alpha', mark: <b>A</b> },
  { id: 'b', name: 'beta' },
  { id: 'c', name: 'gamma' },
]
const steps: Handoff[] = [
  { id: 'out', from: 'a', to: 'b', note: 'queued', seconds: 34, value: 15, unit: 'items' },
  { id: 'next', from: 'b', to: 'c', note: 'review', seconds: 10, value: 80 },
  { id: 'in', from: 'c', to: 'a', note: 'completed', seconds: 4, value: 20 },
]
const labels = { play: 'play', pause: 'pause', replay: 'replay', seek: 'seek', empty: 'empty' }
const basic = { agents, handoffs: steps, title: 'route', labels }
describe('AgentHandoffs', () => {
  it('外部选择能直接定位同一时刻的交接，受控时间优先，清空后回到初始时间', () => {
    const hub = createLinkHub({ orders: { fill: 'next' } })
    const handoffs = [steps[0], { ...steps[1], seconds: 0 }, steps[2]]
    const render = (time?: number) =>
      renderToStaticMarkup(
        <LinkGroupProvider hub={hub}>
          <AgentHandoffs
            {...basic}
            handoffs={handoffs}
            dataLink={{ group: 'orders', fields: { fill: 'id' } }}
            playback={{ time, defaultTime: 5 }}
          />
        </LinkGroupProvider>,
      )
    expect(render()).toContain('beta → gamma · review')
    expect(render(2)).toContain('alpha → beta · queued')
    hub.set('orders', { fill: 'in' })
    expect(render()).toContain('gamma → alpha · completed')
    hub.set('orders', { fill: undefined })
    expect(render()).toContain('aria-valuenow="5"')
  })

  it('keeps the original time and the active note on a single accessible rail, paused on mount', () => {
    const html = renderToStaticMarkup(<AgentHandoffs {...basic} playback={{ defaultTime: 13 }} />)
    expect(html.match(/<canvas/g)).toHaveLength(1)
    expect(html).toContain('data-playing="false"')
    expect(html).toContain('aria-label="play"')
    expect(html).toContain('aria-valuenow="13"')
    expect(html).toContain('aria-valuemax="48"')
    expect(html).toContain('0:13 / 0:48 · alpha → beta · queued')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('15 items')
    expect(html).toContain('<b>A</b>')
    const end = renderToStaticMarkup(<AgentHandoffs {...basic} playback={{ time: 999 }} />)
    expect(end).toContain('aria-label="replay"')
    expect(end).toContain('aria-valuenow="48"')
  })
  it('seeks to exact event boundaries and distinguishes the beginning of a step from its middle', () => {
    const model = handoffTimeline(agents, steps)
    const cursor = handoffAt(model, handoffProgress(model, 36))
    expect(cursor.leg.item.id).toBe('next')
    const jump = (key: string) => handoffAt(model, handoffKey(model, cursor, key)!).time
    expect(jump('ArrowLeft')).toBe(34)
    expect(jump('ArrowRight')).toBe(44)
    expect(jump('Home')).toBe(0)
    expect(jump('End')).toBe(48)
    expect(handoffKey(model, handoffAt(model, model.legs[1].at), 'ArrowLeft')).toBe(0)
    expect(handoffKey(model, cursor, 'Tab')).toBeUndefined()
  })
  it('normalizes playback while keeping simultaneous transfers reachable without fabricating elapsed time', () => {
    const events = [steps[0], { ...steps[1], seconds: 0 }, { ...steps[2], seconds: 0.003 }]
    const model = handoffTimeline(agents, events, 12)
    expect(model.runtime).toBe(12)
    expect(model.seconds).toBeCloseTo(34.003)
    expect(model.legs[1].until).toBeGreaterThan(model.legs[1].at)
    expect(handoffAt(model, model.legs[1].at).time).toBe(34)
    expect(handoffAt(model, handoffProgress(model, 34.001)).time).toBeCloseTo(34.001)
    const allZero = handoffTimeline(
      agents,
      events.map((row) => ({ ...row, seconds: 0 })),
      12,
    )
    expect(handoffAt(allZero, 0.5).index).toBe(1)
    expect(handoffAt(allZero, 0.5).time).toBe(0)
  })
  it('retains the current leg after a live refresh or a prepended transfer', () => {
    const model = handoffTimeline(agents, steps)
    const cursor = handoffAt(model, handoffProgress(model, 36))
    const next = handoffTimeline(agents, [{ ...steps[0], id: 'past' }, ...steps.map((step) => ({ ...step }))])
    const retained = handoffAt(next, retainHandoff(next, cursor))
    expect(retained.leg.item.id).toBe('next')
    expect(retained.phase).toBeCloseTo(cursor.phase)
  })
  it('routes forward traffic above the nodes and returns below, with thinner paths on small screens', () => {
    const model = handoffTimeline(agents, steps)
    const [a, b, c] = handoffBands(model, 568, 236)
    expect(a.dots.every((dot) => dot.y < 236 * 0.568)).toBe(true)
    expect(c.dots.every((dot) => dot.y > 236 * 0.568)).toBe(true)
    expect(b.dots.length).toBeGreaterThan(a.dots.length)
    expect(handoffBands(model, 320, 236)[1].dots.filter((dot) => dot.ratio === 0).length).toBeLessThan(
      b.dots.filter((dot) => dot.ratio === 0).length,
    )
  })
  it('skips dangling or self references without misnumbering selections and has a quiet empty state', () => {
    const invalid = [
      { ...steps[0], from: 'missing' },
      { ...steps[0], from: 'b' },
    ]
    expect(handoffTimeline(agents, [...invalid, steps[2]]).legs[0].index).toBe(2)
    const html = renderToStaticMarkup(<AgentHandoffs {...basic} handoffs={invalid} />)
    expect(html).toContain('empty')
    expect(html).not.toContain('role="slider"')
  })
})
