// SPDX-License-Identifier: MIT
// 四种执行分析共用 link 和选取事件，交互、键盘和动效仍由原组件负责。
import { createComponentImplementation } from '@a2ui/react'
import { type ComponentApi } from '@a2ui/web_core'
import { z } from 'zod'
import { AiInsightCard } from '../../ai/ai-insight-card.tsx'
import { AgentHandoffs } from '../../quant/agent-handoffs.tsx'
import { Beeswarm } from '../../quant/beeswarm.tsx'
import { BranchGraph } from '../../quant/branch-graph.tsx'
import { withExtension } from '../blocks-support.ts'
import { listSchema, text } from '../chart-support.ts'
import { actionSchema, Cell, parseList, weightSchema } from '../support.tsx'

const limit = 1000
const id = z.string().min(1)
const link = z
  .object({
    account: id.optional(),
    strategy: id.optional(),
    venue: id.optional(),
    symbol: id.optional(),
    order: id.optional(),
    fill: id.optional(),
    executionMethod: id.optional(),
    sector: id.optional(),
    tradeDate: id.optional(),
    time: z.number().finite().optional(),
  })
  .strict()
  .describe('Stable shared coordinates, including account, order and fill. Time is epoch milliseconds.')
  .optional()
const row = z.object({ id, link, label: id }).strict()
const shared = {
  label: text('Accessible chart name.'),
  onSelect: actionSchema(
    'Committed selection. metadata.extensions.katanaItem carries the stable id and any supplied link.',
  ).optional(),
  weight: weightSchema,
}
const pick = (item: { id: string; link?: unknown }) =>
  withExtension('katanaItem', { id: item.id, ...(item.link ? { link: item.link } : {}) })
const observation = row.extend({ category: id, values: z.record(id, z.number().finite()) })
export const KatanaBeeswarmApi = {
  name: 'KatanaBeeswarm',
  schema: z
    .object({
      ...shared,
      data: listSchema(observation, limit, 'One point per observation with values keyed by metric.'),
      categories: z
        .array(z.object({ key: id, label: id }).strict())
        .max(64)
        .describe('Legend keys and names.'),
      metric: text('Active key in values.'),
      metricLabel: text('Axis title, including the unit.'),
      empty: text('No valid observations.'),
      onBrush: actionSchema(
        'Committed interval. metadata.extensions.katanaBrush carries the field, range (null to clear) and selected ids.',
      ).optional(),
    })
    .strict(),
} satisfies ComponentApi

export const KatanaBeeswarm = createComponentImplementation(KatanaBeeswarmApi, ({ props }) => {
  const data = parseList(observation, props.data).slice(0, limit)
  const field = props.metric ?? ''
  return (
    <Cell weight={props.weight}>
      <Beeswarm
        data={data}
        label={props.label ?? ''}
        metric={field}
        metrics={[{ key: field, label: props.metricLabel ?? '' }]}
        categories={props.categories ?? []}
        presentation={{ emptyLabel: props.empty, variant: 'compact' }}
        interaction={{
          onSelect: (item) => void props.onSelect?.(pick(item)),
          onBrushChange: (range, items) =>
            void props.onBrush?.(withExtension('katanaBrush', { field, range, ids: items.map((i) => i.id) })),
        }}
      />
    </Cell>
  )
})

const node = row.extend({
  parentIds: z.array(id).max(32),
  lane: z.number().int().min(0).max(63),
  tag: id.optional(),
  detail: id.optional(),
  value: id.optional(),
  time: id.optional(),
  description: id.optional(),
})
export const KatanaBranchGraphApi = {
  name: 'KatanaBranchGraph',
  schema: z
    .object({
      ...shared,
      nodes: listSchema(node, limit, 'Rows in reading order, with explicit parentIds and zero-based lanes.'),
      empty: text('No graph data.'),
    })
    .strict(),
} satisfies ComponentApi

export const KatanaBranchGraph = createComponentImplementation(KatanaBranchGraphApi, ({ props }) => {
  const nodes = parseList(node, props.nodes).slice(0, limit)
  return (
    <Cell weight={props.weight}>
      <BranchGraph
        label={props.label ?? ''}
        nodes={nodes}
        empty={props.empty}
        onSelect={(id) => {
          const selected = nodes.find((n) => n.id === id)
          if (selected) void props.onSelect?.(pick(selected))
        }}
      />
    </Cell>
  )
})

const agent = z.object({ id, name: id, glyph: z.enum(['merge', 'orbit', 'grid', 'pulse']).optional() }).strict()
const handoff = z
  .object({
    id,
    link,
    from: id,
    to: id,
    note: id,
    seconds: z.number().finite().nonnegative(),
    value: z.number().finite(),
    unit: id.optional(),
  })
  .strict()
export const KatanaAgentHandoffsApi = {
  name: 'KatanaAgentHandoffs',
  schema: z
    .object({
      ...shared,
      agents: listSchema(agent, 64, 'Participants in reading order.'),
      handoffs: listSchema(handoff, limit, 'Ordered transfers between participant ids, timed in seconds.'),
      labels: z
        .object({ play: id, pause: id, replay: id, seek: id, empty: id })
        .strict()
        .describe('Playback controls and empty message.'),
    })
    .strict(),
} satisfies ComponentApi

export const KatanaAgentHandoffs = createComponentImplementation(KatanaAgentHandoffsApi, ({ props }) => {
  if (!props.labels) return null
  const agents = parseList(agent, props.agents).slice(0, 64)
  const ids = new Set(agents.map((item) => item.id))
  const steps = parseList(handoff, props.handoffs)
    .slice(0, limit)
    .filter((s) => s.from !== s.to && ids.has(s.from) && ids.has(s.to))
  return (
    <Cell weight={props.weight}>
      <AgentHandoffs
        title={props.label ?? ''}
        agents={agents}
        handoffs={steps}
        labels={props.labels}
        onSelect={(_index, item) => {
          if (item.id) void props.onSelect?.(pick({ id: item.id, link: item.link }))
        }}
      />
    </Cell>
  )
})

const point = row.extend({
  value: z.number().finite().nullable(),
  reference: z.number().finite().nullable().optional(),
})
const driver = row.extend({ amount: z.number().finite(), value: id, point: z.number().int().nonnegative().optional() })
export const KatanaAiInsightCardApi = {
  name: 'KatanaAiInsightCard',
  schema: z
    .object({
      ...shared,
      series: text('Series label and unit. Header shows the last observation.'),
      points: listSchema(point, limit, 'Observations in time order. A missing value must be null.'),
      drivers: listSchema(
        driver,
        limit,
        'Contributions with signed amount, formatted value and optional zero-based point index.',
      ),
      summary: text('Summary supplied by the host, not generated by this component.'),
      source: text('Attribution or record source.'),
      labels: z
        .object({ explain: id, stop: id, retry: id, error: id, loading: id, empty: id })
        .strict()
        .describe('Action and state labels.'),
    })
    .strict(),
} satisfies ComponentApi

export const KatanaAiInsightCard = createComponentImplementation(KatanaAiInsightCardApi, ({ props }) => {
  if (!props.labels) return null
  const points = parseList(point, props.points).slice(0, limit)
  const drivers = parseList(driver, props.drivers).slice(0, limit)
  const last = points.at(-1)
  const summary = props.summary ?? ''
  return (
    <Cell weight={props.weight}>
      <AiInsightCard
        metric={{
          id: JSON.stringify([last?.id, last?.link, last?.value]),
          label: props.label ?? '',
          series: props.series ?? '',
          value: last?.value == null ? '—' : String(last.value),
          period: last?.label,
          points,
        }}
        insight={{ summary, drivers, source: props.source }}
        labels={props.labels}
        onSelect={(item) => void props.onSelect?.(pick(item))}
        onPoint={(i) => {
          if (points[i]) void props.onSelect?.(pick(points[i]))
        }}
      />
    </Cell>
  )
})
