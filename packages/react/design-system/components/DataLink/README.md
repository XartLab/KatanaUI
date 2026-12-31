# DataLink

在 LinkGroupProvider 声明一次 dataLink，图表、时序、分支、回放和洞察自动联动。表格识别业务列，图上的点保留交易坐标。

## Provide

`*` marks a required prop.

### dataLink

SortableTable、AiInsightCard、Beeswarm、EventTimeline、BranchGraph 和 AgentHandoffs 共用。传组名，或传 { group, fields } 指定异名列。派生节点可用 link: dataset.point(row)。

### useDataLink(group)

同组共享选择，传 null 则只在本件生效。返回的 bind(rows, fields?) 提供 onSelect(row) 和 visible(except?)，clear() 清除全部选择。

### bindData(rows, fields?)

在整个数据源辨认列名，默认忽略冲突的维度。按字段映射后用 point(row) 或 rows(selection) 取得规范坐标和结果。时间范围含开始、不含结束。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { bindData, Button, createLinkHub, LinkGroupProvider, useDataLink } from '@katana-ui/react'
import { AiInsightCard, EventTimeline, SortableTable } from '@katana-ui/react/blocks'
import { AgentHandoffs, Beeswarm, BranchGraph } from '@katana-ui/react/quant'
import { TIMELINE_LABELS } from './EventTimelineUsage'

const start = Date.parse('2026-11-13T09:43:00+08:00')
const fills = [
  { account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F1', qty: 400, ts_event: start },
  { account_id: 'SIM1', instrument_id: '000001.XSHE', trade_id: 'F2', qty: 200, ts_event: start },
  { account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F3', qty: 300, ts_event: start + 1200000 },
]
const instruments = [
  { account: 'SIM1', symbol: '600000.XSHG' },
  { account: 'SIM1', symbol: '000001.XSHE' },
]

function Instruments() {
  const link = useDataLink()
  const list = link.bind(instruments)
  return (
    <div className="gal-row">
      <Button aria-pressed={!link.state.symbol} onClick={link.clear}>
        全部品种
      </Button>
      {instruments.map((item) => (
        <Button key={item.symbol} aria-pressed={item.symbol === link.state.symbol} onClick={() => list.onSelect(item)}>
          {item.symbol}
        </Button>
      ))}
    </div>
  )
}
function Overview() {
  const link = useDataLink()
  const data = link.bind(fills)
  const rows = data.visible()
  const quantities = new Map<string, number>()
  let total = 0
  const points = []
  for (const row of rows) {
    total += row.qty
    quantities.set(row.instrument_id, (quantities.get(row.instrument_id) ?? 0) + row.qty)
    points.push({ label: row.trade_id, value: total, link: data.point(row) })
  }
  const drivers = [...quantities]
    .sort((a, b) => b[1] - a[1])
    .map(([id, amount]) => ({
      id,
      label: id,
      link: { symbol: id },
      amount,
      value: amount + ' 股',
      point: rows.findLastIndex((row) => row.instrument_id === id),
    }))
  return (
    <AiInsightCard
      labels={{
        explain: '解读',
        stop: '停止',
        retry: '重试',
        loading: '正在统计',
        error: '统计失败',
        empty: '暂无成交',
      }}
      metric={{
        id: JSON.stringify(link.state),
        label: '累计成交',
        value: total + ' 股',
        series: '成交股数',
        period: 'SIM1',
        points,
      }}
      insight={{ summary: rows.length + ' 笔成交，涉及 ' + quantities.size + ' 个品种。', drivers }}
    />
  )
}

function Trades() {
  const link = useDataLink()
  const dataset = link.bind(fills)
  const shown = dataset.visible(['fill'])
  return (
    <SortableTable
      rows={fills}
      rowKey="trade_id"
      caption="模拟成交"
      selection={{ mode: 'single', clearLabel: '清除单笔' }}
      columns={[
        { key: 'trade_id', label: '成交号' },
        { key: 'instrument_id', label: '品种' },
        { key: 'qty', label: '股数', numeric: true },
      ]}
      presentation={{
        emptyMessage: '暂无成交',
        summarize: () => shown.length + ' 笔 · ' + shown.reduce((sum, f) => sum + f.qty, 0) + ' 股',
      }}
    />
  )
}
// 每种图只描述自己的数据。共享的坐标取自同一份成交回报，组件之间没有成对的回调。
const dataset = bindData(fills)
const events = fills.map((row) => ({
  id: row.trade_id,
  link: dataset.point(row),
  at: row.ts_event,
  kind: 'fill' as const,
  side: 'buy' as const,
  label: row.trade_id + ' · ' + row.instrument_id + ' · ' + row.qty + ' 股',
  ref: row.trade_id,
}))
function ExecutionViews() {
  return (
    <>
      <EventTimeline
        label="成交时序"
        events={events}
        labels={TIMELINE_LABELS}
        timeZone="Asia/Shanghai"
        session={[[570, 690]]}
        onBrush={{ scopeKey: 'SIM1', previous: '上一笔', next: '下一笔', reset: '全部时段' }}
      />
      <Beeswarm
        label="成交量分布"
        metric="qty"
        metrics={[{ key: 'qty', label: '股数' }]}
        categories={[{ key: 'fill', label: '模拟成交' }]}
        data={events.map(({ id, link, label }, i) => ({
          id,
          link,
          label,
          category: 'fill',
          values: { qty: fills[i]!.qty },
        }))}
        presentation={{ height: 120, legend: 'hidden' }}
      />
      <BranchGraph
        label="策略成交分支"
        rowHeight={32}
        nodes={[
          ...events
            .map(({ id, label, link }, i) => ({ id, label, link, lane: (i % 2) + 1, parentIds: ['SIM1'] }))
            .reverse(),
          { id: 'SIM1', label: 'SIM1', lane: 0, link: { account: 'SIM1' }, parentIds: [] },
        ]}
      />
      <AgentHandoffs
        title="成交回报"
        agents={[
          { id: 'market', name: '场所' },
          { id: 'book', name: '台账' },
        ]}
        handoffs={events.map(({ id, label, link, at }, i) => ({
          id,
          link,
          from: 'market',
          to: 'book',
          note: label,
          seconds: (at - (events[i - 1]?.at ?? at)) / 1000,
          value: fills[i]!.qty,
          unit: '股',
        }))}
        playback={{ duration: 5 }}
        labels={{ play: '播放', pause: '暂停', replay: '重播', seek: '回报时间' }}
      />
    </>
  )
}

export function DataLinkUsage({ execution = false }: { execution?: boolean } = {}) {
  const [hub] = useState(() => createLinkHub())
  return (
    <LinkGroupProvider hub={hub} dataLink="trading">
      <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 640 }}>
        <Instruments />
        <Overview />
        <Trades />
        {execution && <ExecutionViews />}
      </div>
    </LinkGroupProvider>
  )
}
```

## States

- 用上方品种按钮改变选择，表格和合计同步刷新。

## Don't

- 订单号有歧义时显式映射。联动选择只供查看，不发送委托。

## Composition

```
useDataLink
  数据联动
```

## Keyboard

- `键盘`：用上方品种按钮改变选择，表格和合计同步刷新。
