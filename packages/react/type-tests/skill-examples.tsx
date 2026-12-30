// SPDX-License-Identifier: MIT
// 随包技能 skills/using-katana-ui/SKILL.md 里的示例，原样编译一遍：技能教的写法在接口变了之后还对不对（#398，照 Vela 的「typecheck their examples」）。
import { useState } from 'react'
import { EmphasisProvider, MotionPreference, useDataLink, useLinkGroup, type QuoteRow } from '@katana-ui/react'
import { carry, snappy, gentle, settle, exit, hover } from '@katana-ui/react/motion'
import { createPortal } from 'react-dom'
import {
  BreakdownCard,
  ContributionBar,
  EquityCurve,
  MarketHeatmap,
  RadarChart,
  assignToneSafeSeries,
  formatPrice,
} from '@katana-ui/react/quant'
import { formatPrice as pureFormat } from '@katana-ui/react/quant/format'
import { DataGrid, DerivativesBoard, NewsFeed, OrderBook, Whiteboard, type GridColumn } from '@katana-ui/react/blocks'
import { PriceTag, QuoteTable, Sparkline, SymbolMark, Treemap, Watchlist } from '@katana-ui/react/quotes'
import { scenario } from '@katana-ui/react/scenarios'
import { Tag } from '@katana-ui/react'
import { MoveFeed, cnLabelsZh, type MoveItem } from '@katana-ui/react/cn'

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

// skills/using-katana-ui/SKILL.md「Charts」：分段贡献条加拆解卡（#484）。
export function ScoreBreakdown() {
  const colors = assignToneSafeSeries(['momentum', 'turnover'])
  const [hover, setHover] = useState<{ key: string | null; el: HTMLElement } | null>(null)
  const heads = { raw: t('Raw'), score: t('Score'), weight: t('Weight'), contribution: t('Contribution') }
  return (
    <>
      <ContributionBar
        parts={[
          { key: 'momentum', label: t('Momentum'), value: 28.8, color: colors.momentum! },
          { key: 'turnover', label: t('Turnover'), value: null, color: colors.turnover! },
        ]}
        max={100}
        text={{ label: t('Score 29, from 1 of 2 items') }}
        active={hover?.key ?? null}
        onActive={(key, el) => setHover(el ? { key, el } : null)}
      />
      {hover &&
        createPortal(
          <BreakdownCard
            title="600000"
            summary={t('Score 29')}
            table={{
              rows: [
                {
                  key: 'momentum',
                  label: t('Momentum'),
                  color: colors.momentum!,
                  value: { raw: '+9.98%', score: '96', weight: '30%', contribution: '28.8' },
                },
                {
                  key: 'turnover',
                  label: t('Turnover'),
                  color: colors.turnover!,
                  missing: t('Missing, not scored: no data'),
                },
              ],
              heads: heads,
            }}
            active={hover.key}
            placement={{ anchor: hover.el }}
          />,
          document.body,
        )}
    </>
  )
}

const markRead = (ids: readonly string[]) => ids.length

export function Feed() {
  const items: MoveItem[] = [
    {
      id: 'e1',
      time: '09:55:03',
      at: 1765763703000,
      name: '示例甲',
      code: '605990',
      type: 'sealUp',
      value: 9.98,
      price: 10.99,
      unread: true,
    },
    {
      id: 'e2',
      time: '09:58:00',
      at: 1765763880000,
      name: '示例丙',
      type: 'priceAlert',
      detail: '上穿 12.30',
      price: 12.31,
    },
  ]
  return (
    <>
      <Tag tone="info" maxWidth="7em">
        {t('priceAlert')}
      </Tag>
      <Tag tone="up">{t('limitUp')}</Tag>
      <MoveFeed
        items={items}
        display={{ merge: true, timeFormat: 'relative' }}
        height="fill"
        labels={{
          ...cnLabelsZh.moveFeed,
          extra: (price, item) => (item.type === 'priceAlert' ? `成交 ${price}` : price),
        }}
        onSelect={(item, row) => markRead(row.ids)}
      />
    </>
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
