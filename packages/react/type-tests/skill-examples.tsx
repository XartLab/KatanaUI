// SPDX-License-Identifier: MIT
// 随包技能 skills/using-katana-ui/SKILL.md 里的示例，原样编译一遍：技能教的写法在接口变了之后还对不对（#398，照 Vela 的「typecheck their examples」）。
import { useState } from 'react'
import { EmphasisProvider, MotionPreference, useDataLink, useLinkGroup, type QuoteRow } from '@katana-ui/react'
import { carry, snappy, gentle, settle, exit, hover } from '@katana-ui/react/motion'
import { EquityCurve, MarketHeatmap, RadarChart, formatPrice } from '@katana-ui/react/quant'
import { formatPrice as pureFormat } from '@katana-ui/react/quant/format'
import { DataGrid, DerivativesBoard, NewsFeed, OrderBook, Whiteboard, type GridColumn } from '@katana-ui/react/blocks'
import { PriceTag, QuoteTable, Sparkline, SymbolMark, Treemap, Watchlist } from '@katana-ui/react/quotes'
import { scenario } from '@katana-ui/react/scenarios'

const t = (key: string) => key
const row: QuoteRow = { id: 'btc', symbol: 'BTCUSDT', name: 'Bitcoin', last: 97000.5, change: 120, changePct: 0.12 }
const rows = [row]

export function useLinkedFills() {
  const link = useDataLink('review')
  const fills = link.bind([{ account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F1', latency: 12 }])
  const visible = fills.visible()
  const choose = fills.onSelect
  const reset = link.clear
  return { visible, choose, reset }
}

export function Grid() {
  const columns: GridColumn<QuoteRow>[] = [
    { id: 'symbol', type: 'symbol', value: (r) => r.symbol },
    { id: 'last', type: 'price', value: (r) => r.last, format: { tick: 0.01 } },
    { id: 'chg', type: 'change', value: (r) => r.changePct },
  ]
  const [layout, setLayout] = useState([
    { id: 'symbol', label: t('symbol'), width: 120, visible: true },
    { id: 'last', label: t('last'), width: 96, visible: true },
    { id: 'chg', label: t('change'), width: 80, visible: true },
  ])
  const [state, set] = useLinkGroup('A', { fields: ['symbol'] })
  // oxlint-disable-next-line typescript/no-meaningless-void-operator -- 读一下触发重排或标记已用，void 是有意写的
  void state
  set({ symbol: 'ETHUSDT' })
  return (
    <EmphasisProvider value="compact">
      <MotionPreference value="system">
        <DataGrid
          columns={columns}
          layout={layout}
          onLayoutChange={setLayout}
          rows={rows}
          rowId={(r) => r.id}
          label={t('watchlist')}
        />
      </MotionPreference>
    </EmphasisProvider>
  )
}

export const used = [
  snappy,
  gentle,
  settle,
  exit,
  hover,
  carry('settle'),
  EquityCurve,
  MarketHeatmap,
  RadarChart,
  DerivativesBoard,
  NewsFeed,
  OrderBook,
  Whiteboard,
  PriceTag,
  QuoteTable,
  Sparkline,
  SymbolMark,
  Treemap,
  Watchlist,
  formatPrice(1.5, { precision: 2 }),
  pureFormat(0.00000123, { tick: 1e-8 }),
  scenario('cn-limit-up-seal', { seed: 7 }),
]
