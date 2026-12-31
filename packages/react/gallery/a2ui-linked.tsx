// SPDX-License-Identifier: MIT
// 同一组成交生成四个 surface，各自只认自己的数据列。选取经宿主的联动组按成交身份传播。
import { useState } from 'react'
import { createLinkHub, LinkGroupProvider } from '../src/lib/link-group.tsx'
import HostSurface, { type Received } from './a2ui-host'

const fills = [
  { id: 'F1', venue: 'SIM-A', ms: 12, amount: 1.24 },
  { id: 'F2', venue: 'SIM-B', ms: 41, amount: 2.16 },
  { id: 'F3', venue: 'SIM-A', ms: 19, amount: 0.62 },
].map(({ id, venue, ms, amount }) => ({
  id,
  venue,
  ms,
  amount,
  label: venue + ' · ' + id,
  link: { account: 'demo', strategy: 'mean', venue, symbol: 'SIM', order: 'O-' + id, fill: id },
}))

function surface(component: string, label: string, props: Record<string, unknown>, dataModel: Record<string, unknown>) {
  return [
    {
      version: '1.0',
      createSurface: {
        surfaceId: component,
        catalogId: 'https://xartlab.github.io/KatanaUI/a2ui/katana/v1.json',
        components: [
          {
            id: 'root',
            component,
            label,
            ...props,
            [component === 'KatanaDataGrid' ? 'onRowClick' : 'onSelect']: {
              event: { name: 'selectFill', context: {} },
            },
          },
        ],
        dataModel,
      },
    },
  ]
}

const samples = [
  surface(
    'KatanaBranchGraph',
    '执行路径',
    { nodes: { '@path': '/rows' }, empty: '暂无成交' },
    {
      rows: [
        { id: 'order', label: '母单', parentIds: [], lane: 0 },
        ...fills.map(({ id, link, label }, i) => ({
          id,
          link,
          label,
          lane: i % 2,
          parentIds: ['order'],
        })),
      ],
    },
  ),
  surface(
    'KatanaBeeswarm',
    '回报耗时',
    {
      data: { '@path': '/rows' },
      empty: '暂无回报',
      metric: 'ms',
      metricLabel: '回报耗时 (ms)',
      categories: ['SIM-A', 'SIM-B'].map((key) => ({ key, label: key })),
    },
    { rows: fills.map(({ id, link, label, ms, venue }) => ({ id, link, label, category: venue, values: { ms } })) },
  ),
  surface(
    'KatanaAiInsightCard',
    '单笔手续费',
    {
      series: '手续费 (CNY)',
      points: { '@path': '/points' },
      drivers: { '@path': '/rows' },
      labels: { explain: '分析', stop: '停止', retry: '重试', error: '读取失败', loading: '读取中', empty: '暂无数据' },
      source: '模拟成交',
      summary: '按成交编号查看每笔费用和回报耗时。',
    },
    {
      points: fills.map(({ id, link, label, amount }) => ({ id, link, label, value: amount })),
      rows: fills.map(({ id, link, label, amount }, point) => ({
        id,
        link,
        label,
        amount,
        value: amount.toFixed(2),
        point,
      })),
    },
  ),
  surface(
    'KatanaAgentHandoffs',
    '成交回报',
    {
      agents: [
        { id: 'router', name: '路由' },
        { id: 'SIM-A', name: 'SIM-A' },
        { id: 'SIM-B', name: 'SIM-B' },
      ],
      handoffs: { '@path': '/rows' },
      labels: { play: '播放', pause: '暂停', replay: '重播', seek: '定位成交', empty: '暂无路径' },
    },
    {
      rows: fills.map(({ id, link, label, ms, venue }, index) => ({
        id,
        link,
        note: label,
        from: 'router',
        to: venue,
        seconds: index + 1,
        value: ms,
        unit: 'ms',
      })),
    },
  ),
  surface(
    'KatanaDataGrid',
    '路由成交回报',
    {
      rows: { '@path': '/rows' },
      columns: [
        { id: 'venue', title: '场所', type: 'text' },
        { id: 'id', title: '成交', type: 'text' },
        { id: 'amount', title: '成交额', type: 'number', digits: 2 },
        { id: 'ms', title: '耗时', type: 'number', suffix: ' ms' },
      ],
      selectable: true,
      selectLabels: { rowActions: '成交操作', selectedRows: '已选 {count} 笔成交' },
    },
    { rows: fills },
  ),
]

export default function LinkedA2ui({ onAction }: { onAction: (action: Received) => void }) {
  const [hub] = useState(() => createLinkHub())
  return (
    <LinkGroupProvider hub={hub} dataLink="fills">
      <div
        data-testid="a2ui-linked"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 340px),1fr))', gap: 16 }}
      >
        {samples.map((messages) => (
          <div key={messages[0]!.createSurface.surfaceId} style={{ minWidth: 0 }}>
            <HostSurface messages={messages} onAction={onAction} />
          </div>
        ))}
      </div>
    </LinkGroupProvider>
  )
}
