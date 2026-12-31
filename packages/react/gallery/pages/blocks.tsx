// SPDX-License-Identifier: MIT
import { Bell, Camera, Maximize2, Settings, X } from 'lucide-react'
import { useState } from 'react'
import {
  ConsensusBlock,
  ColumnPicker,
  DataGrid,
  DataGridHostProvider,
  DecisionQueue,
  EmptyState,
  EstimateBadge,
  HypothesisLedger,
  NewsFeed,
  NewsReader,
  SystemMonitor,
  PanelFrame,
  PanelFrameBody,
  PanelFrameHeader,
  StatusBar,
  ToolButton,
  Toolbar,
  ToolbarGroup,
  ToolSlot,
  WorkspaceTabs,
  type ColumnSet,
  type DataGridHost,
  type DecisionItem,
  type DecisionQueueLabels,
  type GridColumn,
  type PillValue,
  type GridColumnLayout,
  type Hypothesis,
  type HypothesisLedgerLabels,
  type WatchRow,
  type NewsFeedLabels,
  type MonitorEvent,
  type MonitorLink,
  type MonitorStrategy,
  type NewsFacet,
  type NewsItem,
  type StrategyAction,
  type SystemMonitorLabels,
  type SystemMonitorMetric,
  type SortSpec,
  type StatusItem,
  type WorkspaceTab,
} from '../../src/blocks/index.ts'
import {
  Button,
  Splitter,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
  symbolMenu,
  usePersistedState,
} from '../../src/index.ts'
import { LiveToggle } from '../LiveToggle.tsx'
import { chance, pick, randomWalk, useLiveTicker, type Rng } from '../live-sim.ts'
import { LiveStatusBarDemo } from './live-readouts.tsx'
import { STOCKS, STOCK_COLUMNS, STOCK_LAYOUT, type Stock } from './screener-data.tsx'
import { ActionLog, Row, SAMPLE_MARK_SRC, demoSymbolActions } from './parts.tsx'
import { NewsFeedServerDemo, NewsFeedSidebarDemo, NewsFeedTenThousandDemo } from './news-feed-server.tsx'
import { NewsFeedChipsWorstCase } from './news-feed-worst.tsx'
import { WatchlistOrderDemo } from './watchlist-order.tsx'
import { DataGridSelectionDemo, DataGridSelectionWorstCase } from './data-grid-selection.tsx'
import { DataGridVoidedDemo } from './data-grid-voided.tsx'

// 积木层（@katana-ui/react/blocks，#1869）的演示。表里的数据都是写死的示例数据，不是行情。

type Example = {
  id: string
  symbol: { code: string; venue: string; name?: string; icon?: { src?: string } }
  side: 'buy' | 'sell'
  price: number
  qty: number
  pnl: number
  change: number
  at: number
  note: string
  fills: string
}

const EXAMPLES: readonly Example[] = [
  {
    id: 'a',
    symbol: { code: 'BTCUSDT', venue: 'BINANCE', name: 'Bitcoin', icon: { src: SAMPLE_MARK_SRC } },
    side: 'buy',
    price: 64250.5,
    qty: 0.25,
    pnl: 125.4,
    change: 1.234,
    at: Date.UTC(2026, 10, 14, 1, 2, 3),
    note: 'swing',
    fills: '3',
  },
  {
    id: 'b',
    symbol: { code: '600519', venue: 'SSE', name: '贵州茅台', icon: {} },
    side: 'sell',
    price: 1688,
    qty: 1200,
    pnl: -310.75,
    change: -0.5,
    at: Date.UTC(2026, 10, 14, 2, 30, 0),
    note: 'scalp',
    fills: '12',
  },
  {
    id: 'c',
    symbol: { code: 'ES', venue: 'CME' },
    side: 'buy',
    price: 4500.25,
    qty: 15000,
    pnl: 0,
    change: 0,
    at: Date.UTC(2026, 10, 14, 9, 15, 45),
    note: 'hedge',
    fills: '1',
  },
  {
    id: 'd',
    symbol: { code: 'ETHUSDT', venue: 'BINANCE', name: 'Ethereum', icon: { src: SAMPLE_MARK_SRC } },
    side: 'sell',
    price: 3120.4,
    qty: 4.5,
    pnl: -86.2,
    change: -1.92,
    at: Date.UTC(2026, 10, 14, 10, 0, 0),
    note: 'swing',
    fills: '5',
  },
  {
    id: 'e',
    symbol: { code: '000001', venue: 'SZSE', name: '平安银行', icon: {} },
    side: 'buy',
    price: 11.32,
    qty: 20000,
    pnl: 412.0,
    change: 0.71,
    at: Date.UTC(2026, 10, 14, 10, 7, 13),
    note: 'value',
    fills: '2',
  },
  {
    id: 'f',
    symbol: { code: '00700', venue: 'HKEX', name: '腾讯控股', icon: {} },
    side: 'buy',
    price: 402.6,
    qty: 800,
    pnl: 958.4,
    change: 2.36,
    at: Date.UTC(2026, 10, 14, 11, 14, 26),
    note: 'core',
    fills: '4',
  },
  {
    id: 'g',
    symbol: { code: 'AAPL', venue: 'NASDAQ', name: 'Apple', icon: {} },
    side: 'sell',
    price: 228.15,
    qty: 150,
    pnl: -42.75,
    change: -0.38,
    at: Date.UTC(2026, 10, 14, 11, 21, 39),
    note: 'trim',
    fills: '1',
  },
  {
    id: 'h',
    symbol: { code: 'NQ', venue: 'CME' },
    side: 'buy',
    price: 20450.75,
    qty: 2,
    pnl: 1210.5,
    change: 0.84,
    at: Date.UTC(2026, 10, 14, 12, 28, 52),
    note: 'hedge',
    fills: '6',
  },
  {
    id: 'i',
    symbol: { code: 'SOLUSDT', venue: 'BINANCE', name: 'Solana', icon: { src: SAMPLE_MARK_SRC } },
    side: 'buy',
    price: 186.42,
    qty: 40,
    pnl: 264.8,
    change: 3.58,
    at: Date.UTC(2026, 10, 14, 12, 35, 5),
    note: 'momo',
    fills: '9',
  },
  {
    id: 'j',
    symbol: { code: '300750', venue: 'SZSE', name: '宁德时代', icon: {} },
    side: 'sell',
    price: 248.9,
    qty: 600,
    pnl: -198.3,
    change: -1.12,
    at: Date.UTC(2026, 10, 14, 13, 42, 18),
    note: 'swing',
    fills: '3',
  },
  {
    id: 'k',
    symbol: { code: 'CL', venue: 'NYMEX' },
    side: 'sell',
    price: 71.84,
    qty: 10,
    pnl: 355.0,
    change: -0.95,
    at: Date.UTC(2026, 10, 14, 13, 49, 31),
    note: 'spread',
    fills: '2',
  },
  {
    id: 'l',
    symbol: { code: 'GC', venue: 'COMEX' },
    side: 'buy',
    price: 2648.3,
    qty: 3,
    pnl: -124.6,
    change: 0.12,
    at: Date.UTC(2026, 10, 14, 14, 56, 44),
    note: 'hedge',
    fills: '1',
  },
  {
    id: 'm',
    symbol: { code: 'XRPUSDT', venue: 'BINANCE', name: 'XRP', icon: { src: SAMPLE_MARK_SRC } },
    side: 'buy',
    price: 0.6234,
    qty: 25000,
    pnl: 73.5,
    change: 5.07,
    at: Date.UTC(2026, 10, 14, 14, 3, 57),
    note: 'scalp',
    fills: '14',
  },
  {
    id: 'n',
    symbol: { code: 'EURUSD', venue: 'FX' },
    side: 'sell',
    price: 1.0842,
    qty: 100000,
    pnl: -55.0,
    change: -0.21,
    at: Date.UTC(2026, 10, 14, 15, 10, 10),
    note: 'macro',
    fills: '2',
  },
  {
    id: 'o',
    symbol: { code: '601318', venue: 'SSE', name: '中国平安', icon: {} },
    side: 'buy',
    price: 52.36,
    qty: 3000,
    pnl: 186.9,
    change: 0.64,
    at: Date.UTC(2026, 10, 14, 15, 17, 23),
    note: 'value',
    fills: '3',
  },
]

/** 示例品种的最小变动价位（演示用）。 */
const TICKS: Record<string, number> = { ES: 0.25, NQ: 0.25, EURUSD: 0.0001, XRPUSDT: 0.0001 }

const COLUMNS: readonly GridColumn<Example>[] = [
  { id: 'symbol', type: 'symbol', value: (row) => row.symbol },
  { id: 'side', type: 'side', value: (row) => row.side },
  {
    id: 'price',
    type: 'price',
    value: (row) => row.price,
    format: (row) => ({ tick: TICKS[row.symbol.code] ?? 0.01 }),
  },
  { id: 'qty', type: 'quantity', value: (row) => row.qty },
  { id: 'pnl', type: 'pnl', value: (row) => row.pnl, format: { suffix: 'USDT' } },
  { id: 'change', type: 'change', value: (row) => row.change },
  { id: 'at', type: 'time', value: (row) => row.at },
  { id: 'fills', type: 'number', value: (row) => row.fills },
  { id: 'note', type: 'text', value: (row) => row.note },
]

const LAYOUT: readonly GridColumnLayout[] = [
  { id: 'symbol', label: 'Symbol', width: 190, visible: true },
  { id: 'side', label: 'Side', width: 60, visible: true },
  { id: 'price', label: 'Price', width: 100, visible: true },
  { id: 'qty', label: 'Qty', width: 80, visible: true },
  { id: 'pnl', label: 'PnL', width: 110, visible: true },
  { id: 'change', label: 'Chg %', width: 80, visible: true },
  { id: 'at', label: 'Time (UTC)', width: 160, visible: true },
  { id: 'fills', label: 'Fills', width: 60, visible: true },
  { id: 'note', label: 'Note', width: 80, visible: true },
]

// 列优先级（#122）：窄容器里的八列表。pnl 写了 priority: 2，比声明在它前面的价格（没写，按声明顺序是 3）更晚收；没写的列按声明顺序。
const NARROW_COLUMNS: readonly GridColumn<Example>[] = COLUMNS.slice(0, 8).map((column) =>
  column.id === 'pnl' ? { ...column, priority: 2, format: { digits: 2 } } : column,
)
const NARROW_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'symbol', label: 'Symbol', width: 112, visible: true },
  { id: 'side', label: 'Side', width: 44, visible: true },
  { id: 'price', label: 'Price', width: 72, visible: true },
  { id: 'qty', label: 'Qty', width: 60, visible: true },
  { id: 'pnl', label: 'PnL', width: 72, visible: true },
  { id: 'change', label: 'Chg %', width: 64, visible: true },
  { id: 'at', label: 'Time (UTC)', width: 160, visible: true },
  { id: 'fills', label: 'Fills', width: 48, visible: true },
]

// 自定义列与子行：fills 列画任意内容（标签加成交笔数、按钮），点不到整行；有成交的行按 → 展开成交明细（示例数据）。
const DETAIL_COLUMNS: readonly GridColumn<Example>[] = [
  { id: 'symbol', type: 'symbol', value: (row) => row.symbol },
  { id: 'pnl', type: 'pnl', value: (row) => row.pnl, format: { suffix: 'USDT' } },
  {
    id: 'fills',
    type: 'custom',
    text: (row) => `${row.note} ${row.fills}`,
    cell: (row) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <b>{row.note}</b>
        <span>{row.fills} fills</span>
        <Button size="sm" aria-label={`Close ${row.symbol.code}`}>
          Close
        </Button>
      </span>
    ),
  },
]

const DETAIL_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'symbol', label: 'Symbol', width: 140, visible: true },
  { id: 'pnl', label: 'PnL', width: 130, visible: true },
  { id: 'fills', label: 'Strategy', width: 260, visible: true },
]

const HOST: DataGridHost = {
  labels: { copy: 'Copy', save: 'Export CSV…', resetColumns: 'Reset columns' },
}

const COLUMN_SETS: readonly ColumnSet[] = [
  { id: 'overview', label: 'Overview', columns: ['symbol', 'side', 'price', 'pnl', 'change'] },
  { id: 'execution', label: 'Execution', columns: ['symbol', 'side', 'qty', 'at', 'fills'] },
  { id: 'all', label: 'All', columns: LAYOUT.map((column) => column.id) },
]

// 列头右键菜单、拖动重排、ColumnPicker（#27）：layout 经 usePersistedState 存进 localStorage（示例的 key 与版本写在这里，换版本就丢旧存档）。
function ColumnsDemo() {
  const [sort, setSort] = useState<SortSpec | null>(null)
  const [layout, setLayout, resetLayout] = usePersistedState<GridColumnLayout[]>(
    'katana-ui-gallery:grid-columns',
    [...LAYOUT],
    {
      version: 1,
    },
  )
  return (
    <>
      <p className="gal-note">
        列头右键：排序、固定、隐藏、左右移、重置；拖动列头换位置；右上角「Columns」勾选列或整套切换列集。列摆法存在
        localStorage。
      </p>
      <div data-testid="grid-columns" style={{ width: '100%', maxWidth: 780 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: 6 }}>
          <ColumnPicker
            layout={layout}
            onLayoutChange={setLayout}
            sets={COLUMN_SETS}
            labels={{ trigger: 'Columns', sets: 'Column sets', columns: 'Columns' }}
          />
        </div>
        <div style={{ display: 'flex', height: 150 }}>
          <DataGridHostProvider value={HOST}>
            <DataGrid
              columns={COLUMNS}
              layout={layout}
              onLayoutChange={setLayout}
              onResize={(id, width) => setLayout((current) => current.map((c) => (c.id === id ? { ...c, width } : c)))}
              rows={EXAMPLES}
              rowId={(row) => row.id}
              label="Example columns"
              collapseColumns={false}
              sort={sort}
              onSortChange={setSort}
              onResetColumns={() => {
                setSort(null)
                resetLayout()
              }}
              timeZone="utc"
            />
          </DataGridHostProvider>
        </div>
      </div>
    </>
  )
}

// 实时行情表：价格随机游走，按涨跌幅从高到低排，所以每个节拍行会换位；偶尔新增一行。live 开着数值格才闪，新行蓝线高亮（示例数据，不是行情）。
type LiveRow = { id: string; code: string; prev: number; price: number; qty: number }
const LIVE_COLUMNS: readonly GridColumn<LiveRow>[] = [
  { id: 'code', type: 'text', value: (row) => row.code },
  { id: 'price', type: 'price', value: (row) => row.price, format: { precision: 2 } },
  { id: 'change', type: 'change', value: (row) => ((row.price - row.prev) / row.prev) * 100 },
  { id: 'qty', type: 'quantity', value: (row) => row.qty },
  { id: 'pnl', type: 'pnl', value: (row) => (row.price - row.prev) * row.qty, format: { suffix: 'CNY' } },
]
const LIVE_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'code', label: '代码', width: 110, visible: true },
  { id: 'price', label: '最新价', width: 100, visible: true },
  { id: 'change', label: '涨跌幅', width: 90, visible: true },
  { id: 'qty', label: '持仓', width: 90, visible: true },
  { id: 'pnl', label: '浮动盈亏', width: 130, visible: true },
]
const LIVE_ROWS: LiveRow[] = [
  { id: 'l1', code: '600101', prev: 12.4, price: 12.52, qty: 1200 },
  { id: 'l2', code: '600202', prev: 8.9, price: 8.86, qty: 3000 },
  { id: 'l3', code: '600303', prev: 21.3, price: 21.58, qty: 500 },
  { id: 'l4', code: '600404', prev: 33.8, price: 33.49, qty: 800 },
  { id: 'l5', code: '600505', prev: 5.6, price: 5.63, qty: 6000 },
  { id: 'l6', code: '600606', prev: 17.2, price: 17.31, qty: 900 },
]
const LIVE_MAX = 10
function liveGridStep(rows: LiveRow[], rng: Rng, tick: number): LiveRow[] {
  const next = rows.map((row) => {
    const moved = randomWalk(row.price, rng, 0.006)
    return {
      ...row,
      price: moved === row.price ? Math.round((row.price + (rng() < 0.5 ? -0.01 : 0.01)) * 100) / 100 : moved,
    }
  })
  if (chance(rng, 0.2) && next.length < LIVE_MAX) {
    const prev = Math.round((4 + rng() * 40) * 100) / 100
    next.push({ id: `n${tick}`, code: String(600700 + tick), prev, price: prev, qty: Math.round(1 + rng() * 40) * 100 })
  }
  return next
}

function LiveGridDemo() {
  const [sort, setSort] = useState<SortSpec | null>({ id: 'change', desc: true })
  const { state: rows } = useLiveTicker(LIVE_ROWS, liveGridStep, { intervalMs: 1600 })
  return (
    <>
      <p className="gal-note">
        live：数值类的格子（价格、涨跌幅、持仓、盈亏）值变了闪涨跌色，文本列不闪；按涨跌幅排序时行会平滑换位；新增的行蓝线高亮。
      </p>
      <div style={{ paddingBottom: 6 }}>
        <LiveToggle labels={{ group: '数据刷新', live: '实时', paused: '暂停' }} />
      </div>
      <div data-testid="grid-live" style={{ display: 'flex', height: 260, width: '100%', maxWidth: 560 }}>
        <DataGrid
          columns={LIVE_COLUMNS}
          layout={LIVE_LAYOUT}
          rows={rows}
          rowId={(row) => row.id}
          label="Live rows"
          sort={sort}
          onSortChange={setSort}
          sortRemovable={false}
          live
        />
      </div>
    </>
  )
}

// A 股看板用的列类型（#109）：板块排行的净买居中条。示例数据写死，不是行情。
type Sector = { id: string; name: string; net: number; tags: PillValue[]; promoted: [number, number] }
const SECTORS: readonly Sector[] = [
  {
    id: 's1',
    name: '示例板块甲',
    promoted: [3, 12],
    tags: ['题材一', { label: '龙头', tone: 'up' }, '题材二', '题材三'],
    net: 12.4,
  },
  { id: 's2', name: '示例板块乙', promoted: [5, 8], tags: [{ label: '连板', tone: 'accent' }, '题材二'], net: 5.1 },
  { id: 's3', name: '示例板块丙', promoted: [0, 4], tags: [{ label: '炸板', tone: 'down' }], net: -3.2 },
  { id: 's4', name: '示例板块丁', promoted: [2, 2], tags: ['题材一'], net: -9.8 },
  { id: 's5', name: '示例板块戊', promoted: [0, 0], tags: [], net: 0 },
]
const SECTOR_COLUMNS: readonly GridColumn<Sector>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'tags', type: 'pill', value: (row) => row.tags },
  { id: 'promoted', type: 'progress', value: (row) => row.promoted },
  { id: 'net', type: 'bar', value: (row) => row.net, format: { digits: 1, suffix: '亿' } },
]
const SECTOR_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '板块', width: 120, visible: true },
  { id: 'tags', label: '题材与状态', width: 190, visible: true },
  { id: 'promoted', label: '晋级', width: 110, visible: true },
  { id: 'net', label: '主力净买', width: 220, visible: true },
]

// 题材 × 交易日热力格表（#109 heat）：格子按涨幅深浅铺底色，右上角是当日名次。示例数据，不是行情。
type ThemeRow = { id: string; name: string; days: readonly number[] }
const THEME_DAYS = ['D1', 'D2', 'D3', 'D4', 'D5']
const THEMES: readonly ThemeRow[] = [
  { id: 't1', name: '示例题材甲', days: [4.2, 6.8, 9.1, 2.3, -1.2] },
  { id: 't2', name: '示例题材乙', days: [-2.1, 1.4, 3.3, 5.6, 7.4] },
  { id: 't3', name: '示例题材丙', days: [0.6, -3.8, -6.2, -1.5, 0] },
  { id: 't4', name: '示例题材丁', days: [1.9, 0.4, -0.8, 3.1, 2.2] },
]
const dayRank = (index: number, row: ThemeRow) =>
  1 + THEMES.filter((other) => (other.days[index] ?? 0) > (row.days[index] ?? 0)).length
const THEME_COLUMNS: readonly GridColumn<ThemeRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  ...THEME_DAYS.map((day, index): GridColumn<ThemeRow> => ({
    id: day,
    type: 'change',
    value: (row) => row.days[index],
    format: { digits: 1 },
    heat: { domain: [-10, 10], rank: (row) => dayRank(index, row) },
  })),
]
const THEME_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '题材', width: 120, visible: true },
  ...THEME_DAYS.map((day) => ({ id: day, label: day, width: 82, visible: true })),
]

function AShareColumnsDemo() {
  return (
    <>
      <p className="gal-note">
        bar 列：以 0 为中线，正在右（涨色）、负在左（跌色），长度按本列绝对值最大者归一，数字写在条旁。pill
        列：一格多枚短标签，色调只有涨 / 跌 / 弱 / 强调四种，一行放不下的收成「+n」，悬停看全部。progress 列：分子 /
        分母加一条细条（晋级率 3/12）。示例数据，不是行情。
      </p>
      <div data-testid="grid-ashare" style={{ display: 'flex', width: '100%', maxWidth: 640 }}>
        <DataGrid
          columns={SECTOR_COLUMNS}
          layout={SECTOR_LAYOUT}
          rows={SECTORS}
          rowId={(row) => row.id}
          label="Example sector ranking"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
          fit
        />
      </div>
      <p className="gal-note">
        heat：列声明 heat: {'{'} domain, rank? {'}'}，格子底色按值深浅（跨 0
        时正数涨色、负数跌色），右上角放名次小字，不占行高行宽。
      </p>
      <div data-testid="grid-heat" style={{ display: 'flex', width: '100%', maxWidth: 640 }}>
        <DataGrid
          columns={THEME_COLUMNS}
          layout={THEME_LAYOUT}
          rows={THEMES}
          rowId={(row) => row.id}
          label="Example theme heat table"
          sort={null}
          onSortChange={() => {}}
          interactive={false}
          fit
        />
      </div>
    </>
  )
}

// 两种密度并排（#90）：comfortable 是整页的表（列覆盖全部新类型），compact 是面板里的密表（同一份演示数据只留四列，代码不用芯片）。
const FULL_LAYOUT: readonly GridColumnLayout[] = STOCK_LAYOUT.map((column) => ({ ...column, visible: true }))
const PANEL_COLUMNS: readonly GridColumn<Stock>[] = STOCK_COLUMNS.map((column) =>
  column.id === 'symbol' ? { ...column, format: { symbolParts: ['logo', 'code'] } } : column,
)
const PANEL_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'symbol', label: 'Symbol', width: 110, visible: true },
  { id: 'price', label: 'Last', width: 90, visible: true },
  { id: 'change', label: 'Chg %', width: 70, visible: true },
  { id: 'volume', label: 'Vol', width: 80, visible: true },
]

function DensityDemo() {
  const [sort, setSort] = useState<SortSpec | null>({ id: 'mcap', desc: true })
  const [panelSort, setPanelSort] = useState<SortSpec | null>(null)
  return (
    <>
      <p className="gal-note">
        comfortable 档（整页的表：选股器、持仓、报告）：行 40、表头 48、首列左 20、格内 12、正文
        14px，只有行间横线。演示数据（16 只虚构股票，徽标是自绘示意图），列覆盖全部列类型：代码芯片加全称、单位小字、K /
        M / B 缩写、相对成交量横条、评级、板块标签、30 日迷你图、52 周区间、财报日。
      </p>
      <div data-testid="grid-comfortable" style={{ display: 'flex', height: 520, width: '100%' }}>
        <DataGrid
          columns={STOCK_COLUMNS}
          layout={FULL_LAYOUT}
          rows={STOCKS}
          rowId={(row) => row.code}
          label="Comfortable screener"
          // 这张表要摆出全部列类型：不按列优先级收列（#122 默认收），放不下就横向滚，同上面的 grid-demo。
          collapseColumns={false}
          sort={sort}
          onSortChange={setSort}
          density="comfortable"
          timeZone="utc"
        />
      </div>
      <p className="gal-note">
        compact 档（面板里的密表：自选栏、盘口）：行 20、表头 22、格内 8、数据字
        12px。同一份演示数据只留四列，代码不用芯片。
      </p>
      <div data-testid="grid-compact-panel" style={{ display: 'flex', height: 240, width: 380, maxWidth: '100%' }}>
        <DataGrid
          columns={PANEL_COLUMNS}
          layout={PANEL_LAYOUT}
          rows={STOCKS}
          rowId={(row) => row.code}
          label="Compact watchlist"
          sort={panelSort}
          onSortChange={setPanelSort}
          density="compact"
        />
      </div>
    </>
  )
}

export function DataGridDemo() {
  const [sort, setSort] = useState<SortSpec | null>(null)
  const [log, setLog] = useState('')
  return (
    <>
      <p className="gal-note">
        示例数据（15 行，不是行情）：default
        档，每种老列类型一列；点表头排序，右键看菜单；悬停或用上下键走到一行，右端浮出行快捷按钮（rowActions，#23）。品种列前是徽标：BTCUSDT
        用自绘的示意图标（不是真实标志），600519 是字母圆标。
      </p>
      <div data-testid="grid-demo" style={{ display: 'flex', height: 380, width: '100%', maxWidth: 780 }}>
        <DataGridHostProvider value={HOST}>
          <DataGrid
            columns={COLUMNS}
            layout={LAYOUT}
            rows={EXAMPLES}
            rowId={(row) => row.id}
            label="Example rows"
            collapseColumns={false}
            sort={sort}
            onSortChange={setSort}
            onResetColumns={() => setSort(null)}
            onExport={() => {}}
            exportName="example"
            timeZone="utc"
            rowActions={(row) => demoSymbolActions(row.symbol.code, setLog)}
          />
        </DataGridHostProvider>
      </div>
      <ActionLog text={log} />
      <ColumnsDemo />
      <LiveGridDemo />
      <AShareColumnsDemo />
      <WatchlistOrderDemo />
      <p className="gal-note">无表头、只读、紧凑行高的变体：</p>
      <div style={{ width: 300 }}>
        <DataGrid
          columns={COLUMNS.filter((column) => column.id === 'symbol' || column.id === 'pnl')}
          layout={LAYOUT.filter((column) => column.id === 'symbol' || column.id === 'pnl')}
          rows={EXAMPLES.slice(0, 3)}
          rowId={(row) => row.id}
          label="Compact example"
          sort={null}
          onSortChange={() => {}}
          density="compact"
          hideHeader
          interactive={false}
          fit
        />
      </div>
      <p className="gal-note">
        列优先级（#122）：下面这张八列的表放在 300px 宽的容器里，放不下就按优先级从低到高收起，表头右端出「+N
        cols」；点它切成横向滚动、显示全部列，再点收起。PnL 写了 priority: 2，比声明在它前面的 Price
        更晚收；没写的列按声明顺序。 只影响显示，复制与导出仍是全部列。这张表加了
        stretch：保留的列撑满容器，但右端给胶囊让出它的宽度（#128）， 不盖住最后一列的表头。
      </p>
      <div data-testid="grid-priority" style={{ width: 300 }}>
        <DataGrid
          columns={NARROW_COLUMNS}
          layout={NARROW_LAYOUT}
          rows={EXAMPLES}
          rowId={(row) => row.id}
          label="Example narrow table"
          sort={null}
          onSortChange={() => {}}
          timeZone="utc"
          stretch
          fit
        />
      </div>
      <p className="gal-note">
        示例数据：custom 列（格子里放任意内容）、rowProps（给行加 data-* 与提示）、可展开的子行。点进表后 ↓ 选一行，→
        展开、← 收起。
      </p>
      <div data-testid="grid-detail" style={{ width: '100%', maxWidth: 560 }}>
        <DataGrid
          columns={DETAIL_COLUMNS}
          layout={DETAIL_LAYOUT}
          rows={EXAMPLES.slice(0, 3)}
          rowId={(row) => row.id}
          label="Example rows with detail"
          rowProps={(row) => ({ 'data-example': row.id, title: row.symbol.code })}
          renderSubRow={(row) =>
            row.fills === '1' ? null : (
              <div style={{ padding: '6px 8px 8px', color: 'var(--ink-300)' }}>
                Fills detail for {row.symbol.code}: {row.fills} fills, last at 2026-11-14.
              </div>
            )
          }
          density="relaxed"
          autoRowHeight
          selectable={false}
          ruled
          stretch
          fit
        />
      </div>
      <DensityDemo />
      <DataGridSelectionDemo />
      <DataGridSelectionWorstCase />
      <DataGridVoidedDemo />
    </>
  )
}

export function EmptyStateDemo() {
  return (
    <EmptyState tag="NO DATA" title="Nothing selected" actions={<Button variant="primary">Pick a symbol</Button>}>
      <p>Connect a data source first. No sample data is drawn.</p>
    </EmptyState>
  )
}

export function ToolbarDemo() {
  const [on, setOn] = useState(false)
  return (
    <div style={{ height: 36, width: '100%', maxWidth: 480, display: 'flex' }}>
      <Toolbar label="Example toolbar">
        <ToolbarGroup side="left">
          <ToolSlot tool="bell">
            <ToolButton label="Alerts" onClick={() => {}}>
              <Bell />
            </ToolButton>
          </ToolSlot>
          <ToolSlot tool="draw" separator>
            <ToolButton label="Draw" pressed={on} onClick={() => setOn(!on)}>
              <Settings />
            </ToolButton>
          </ToolSlot>
        </ToolbarGroup>
        <ToolbarGroup side="right">
          <ToolSlot tool="shot">
            <ToolButton label="Screenshot" title="Take a screenshot" disabled onClick={() => {}}>
              <Camera />
            </ToolButton>
          </ToolSlot>
        </ToolbarGroup>
      </Toolbar>
    </div>
  )
}

export function EstimateBadgeDemo() {
  return (
    <Row name="估算">
      <EstimateBadge label="Estimated from bars" title="Fills are estimated from closed 1-minute bars." />
    </Row>
  )
}

export function PanelFrameDemo() {
  const [focused, setFocused] = useState(true)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 560 }}>
      <p className="gal-note">焦点面板（带角括号）、折叠、固定联动、未连接与加载的内容区。点面板切换焦点。</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ width: 270, height: 150 }} data-testid="frame-focus" onPointerDown={() => setFocused(!focused)}>
          <PanelFrame focused={focused} brackets={focused} aria-label="Chart panel">
            <PanelFrameHeader
              heading="Chart"
              object="· BTCUSDT · 1h"
              linkGroup="A"
              labels={{ link: 'Link group A' }}
              actions={
                <>
                  <Button variant="icon" aria-label="Maximize">
                    <Maximize2 />
                  </Button>
                  <Button variant="icon" aria-label="Close">
                    <X />
                  </Button>
                </>
              }
            />
            <PanelFrameBody>
              <p className="gal-note" style={{ padding: 8 }}>
                Panel content decides its own density.
              </p>
            </PanelFrameBody>
          </PanelFrame>
        </div>
        <div style={{ width: 270, height: 150 }}>
          <PanelFrame aria-label="Collapsible panel">
            <PanelFrameHeader
              heading="Watchlist"
              object="· Core · 24"
              linkGroup="B"
              labels={{ link: 'Link group B, pinned', collapse: 'Collapse', expand: 'Expand' }}
              pinned
              collapsible
            />
            <PanelFrameBody>
              <p className="gal-note" style={{ padding: 8 }}>
                Collapse leaves only the title bar.
              </p>
            </PanelFrameBody>
          </PanelFrame>
        </div>
        <div style={{ width: 270, height: 150 }}>
          <PanelFrame aria-label="Orders panel">
            <PanelFrameHeader heading="Orders" linkGroup={null} labels={{ link: 'No link group' }} />
            <PanelFrameBody
              status="disconnected"
              view={{ tag: 'OFFLINE', title: 'Not connected', description: 'Connect an account to see orders.' }}
            />
          </PanelFrame>
        </div>
        <div style={{ width: 270, height: 150 }}>
          <PanelFrame aria-label="Trades panel">
            <PanelFrameHeader heading="Trades" />
            <PanelFrameBody status="loading" labels={{ loading: 'Loading' }} />
          </PanelFrame>
        </div>
      </div>
    </div>
  )
}

const STATUS_ITEMS: readonly StatusItem[] = [
  { id: 'quote', label: 'QUOTE', value: '42 ms', tone: 'ok', ledLabel: 'OK', priority: 3, onClick: () => {} },
  { id: 'exec', label: 'EXEC', value: '118 ms', tone: 'warn', ledLabel: 'Slow', priority: 3, onClick: () => {} },
  { id: 'live', label: 'LIVE', value: 'IBKR U123', live: true, tone: 'accent', ledLabel: 'Live account' },
  { id: 'link', label: 'LINK', value: 'A · BTCUSDT', priority: 1, onClick: () => {} },
  { id: 'mode', label: 'MODE', value: 'QUIET', priority: 0 },
  { id: 'clock', value: '09:30:12', priority: 4 },
]

export function StatusBarDemo() {
  const [width, setWidth] = useState(720)
  const items = STATUS_ITEMS
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 760 }}>
      <p className="gal-note">项由数据声明；条变窄时先收优先级低的进「…」，实盘（琥珀框）与 pinned 的项不收。</p>
      <div style={{ width }} data-testid="status-demo">
        <StatusBar
          label="Status bar"
          labels={{ more: 'More status items' }}
          left={items.slice(0, 3)}
          center={items.slice(3, 5)}
          right={items.slice(5)}
        />
      </div>
      <Row name="宽度">
        <Button onClick={() => setWidth(720)}>720</Button>
        <Button onClick={() => setWidth(420)}>420</Button>
        <Button onClick={() => setWidth(260)}>260</Button>
      </Row>
      <LiveStatusBarDemo />
    </div>
  )
}

export function SplitterDemo() {
  const [ratio, setRatio] = useState(0.4)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 560 }}>
      <p className="gal-note">
        拖动、方向键（8px，Shift 32px）、Home / End、双击或 Enter 复位到 50%；靠近 1/3、1/2、2/3 吸附。
      </p>
      <div
        data-testid="splitter-demo"
        style={{
          display: 'grid',
          gridTemplateColumns: `minmax(0, ${ratio}fr) 8px minmax(0, ${1 - ratio}fr)`,
          height: 120,
        }}
      >
        <div style={{ background: 'var(--bg-200)', minWidth: 0 }}>
          <p className="gal-note" style={{ padding: 8 }}>
            {Math.round(ratio * 100)}%
          </p>
        </div>
        <Splitter
          axis="row"
          ratio={ratio}
          minFirst={80}
          minSecond={80}
          onPreview={() => {}}
          onChange={setRatio}
          label="Resize panes"
          valueText={(value) => `First pane ${Math.round(value * 100)}%`}
        />
        <div style={{ background: 'var(--bg-200)', minWidth: 0 }}>
          <p className="gal-note" style={{ padding: 8 }}>
            {100 - Math.round(ratio * 100)}%
          </p>
        </div>
      </div>
    </div>
  )
}

const TABS: readonly WorkspaceTab[] = [
  { id: 'overview', name: 'Overview', hotkey: '⌘1' },
  { id: 'desk', name: 'Desk', hotkey: '⌘2' },
  { id: 'lab', name: 'Lab', hotkey: '⌘3' },
  { id: 'portfolio', name: 'Portfolio', hotkey: '⌘4' },
  { id: 'runs', name: 'Runs', hotkey: '⌘5' },
  { id: 'my-long-workspace-name', name: 'My very long workspace name' },
]

export function WorkspaceTabsDemo() {
  const [tabs, setTabs] = useState(TABS)
  const [active, setActive] = useState('desk')
  const [renamed, setRenamed] = useState<string | null>(null)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 640 }}>
      <p className="gal-note">
        点切换、拖或 Alt+← / → 排序、双击或 F2 改名、「+」新建；放不下的标签收进「…」下拉，当前标签始终可见。
      </p>
      <div style={{ width: 520 }} data-testid="tabs-demo">
        <WorkspaceTabs
          workspaces={tabs}
          activeId={active}
          label="Workspaces"
          labels={{ create: 'New workspace', more: 'More workspaces' }}
          onSelect={setActive}
          onRename={setRenamed}
          onCreate={() => setTabs((prev) => [...prev, { id: `ws${prev.length}`, name: `Workspace ${prev.length}` }])}
          onReorder={(id, target) =>
            setTabs((prev) => {
              const from = prev.findIndex((item) => item.id === id)
              const to = prev.findIndex((item) => item.id === target)
              if (from < 0 || to < 0) return prev
              const next = [...prev]
              next.splice(to, 0, ...next.splice(from, 1))
              return next
            })
          }
        />
      </div>
      <p className="gal-note" data-testid="tabs-rename">
        {renamed ? `Rename requested: ${renamed}` : 'No rename requested'}
      </p>
    </div>
  )
}

// 新闻流的演示数据是虚构的（标题、来源都不是真实机构），时间固定在 NEWS_NOW，不随真实时钟走。
export const NEWS_NOW = Date.UTC(2026, 10, 15, 9, 30, 0)
const MIN = 60_000
export const NEWS_SOURCES = [
  { value: 'wire', label: '演示通讯社' },
  { value: 'desk', label: '演示研究台' },
  { value: 'exch', label: '演示交易所公告' },
]
export const NEWS_CHANNELS = [
  { value: 'flash', label: '快讯' },
  { value: 'top', label: '要闻' },
]
export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'n1',
    time: NEWS_NOW - 3 * MIN,
    channel: 'flash',
    source: 'wire',
    title: '星河锂业披露一季度产能爬坡进度，超出此前指引',
    summary: '公司称新产线良率已升至 92%，二季度有望满产；管理层同时提示原料价格波动风险。',
    symbols: [{ code: '600001', name: '星河锂业' }],
    important: true,
    facets: { market: ['stocks'], activity: ['notice'], country: ['cn'] },
  },
  {
    id: 'n2',
    time: NEWS_NOW - 12 * MIN,
    channel: 'top',
    source: 'desk',
    title: '北辰半导体与海岚电子签署三年期供货框架协议',
    summary: '协议涵盖车规级芯片，首年预计供货量约 400 万颗，具体价格以季度谈判为准。',
    symbols: [
      { code: '600002', name: '北辰半导体', change: 3.47 },
      { code: '000003', name: '海岚电子', change: -0.59 },
    ],
  },
  {
    id: 'n3',
    time: NEWS_NOW - 26 * MIN,
    channel: 'flash',
    source: 'exch',
    title: '演示交易所：下周起调整两只指数成分股，名单见公告',
    summary: '本次调整涉及 6 只成分股，生效日为下周一收盘后。',
    symbols: [{ code: 'DEMOIDX' }],
  },
  {
    id: 'n4',
    time: NEWS_NOW - 58 * MIN,
    channel: 'top',
    source: 'wire',
    title: '云岭能源董事会通过回购方案，金额上限 8 亿元',
    summary: '回购股份拟用于员工持股计划，实施期限十二个月。',
    symbols: [{ code: '600004', name: '云岭能源', change: null }],
    important: true,
  },
  {
    id: 'n5',
    time: NEWS_NOW - 3 * 60 * MIN,
    channel: 'flash',
    source: 'desk',
    title: '研究台：三季度出口链景气度环比改善，细分行业分化加大',
    symbols: [],
  },
  {
    id: 'n6',
    time: NEWS_NOW - 5 * 60 * MIN,
    channel: 'top',
    source: 'exch',
    title: '演示交易所发布新版交易日历，节假日安排有微调',
    summary: '新版日历自下月起适用，不影响已挂出的合约。',
  },
]
export const NEWS_LABELS: NewsFeedLabels = {
  itemActions: '新闻操作',
  all: '全部',
  feed: '新闻流',
  channels: '频道',
  sources: '来源',
  clearSources: '清除来源筛选',
  search: '搜索关键词',
  layout: '排法',
  layoutList: '列表',
  layoutCard: '卡片',
  pause: '暂停',
  resume: '继续',
  newItems: (n) => `${n} 条新消息`,
  ago: (s) => (s < 60 ? `${s} 秒前` : s < 3600 ? `${Math.floor(s / 60)} 分钟前` : `${Math.floor(s / 3600)} 小时前`),
  absolute: (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
  important: '重要',
  empty: '没有符合筛选的新闻',
  facets: { group: '组合过滤', add: '添加过滤', reset: '重置', remove: '移除', none: '无' },
  read: (n) => `${n} 分钟阅读`,
  views: { trigger: '已保存的新闻过滤', save: '另存为…' },
  collapse: '收起过滤',
  expand: '展开过滤',
  sourceCount: (n) => `${n} 源`,
  alsoFrom: (names) => `另见：${names.join('、')}`,
  end: { loadingMore: '加载中…', endReached: '没有更多了', retry: '重试' },
}

const NEWS_FACETS: readonly NewsFacet[] = [
  {
    key: 'market',
    label: '市场',
    shown: true,
    options: [
      { value: 'stocks', label: '股票' },
      { value: 'crypto', label: '加密' },
    ],
  },
  {
    key: 'activity',
    label: '公司事件',
    options: [
      { value: 'earnings', label: '财报' },
      { value: 'notice', label: '公告' },
    ],
  },
  {
    key: 'country',
    label: '国家',
    options: [
      { value: 'cn', label: '甲国' },
      { value: 'us', label: '乙国' },
    ],
  },
]

const NEWS_VIEWS = [
  { key: 'full', label: '全部新闻' },
  { key: 'stocks', label: '只看股票' },
]

// 实时模拟（演示）：新闻流隔 2 秒一个节拍、约六成概率来一条（偶尔一次来三条），平均 3 秒左右；时间排在固定的演示时间之后，所以总在最前。
const LIVE_HEADLINES = [
  '云端科技发布新一代数据中心方案',
  '蓝海能源与电网公司签订长期供电协议',
  '启明半导体披露先进封装产线进度',
  '远山医药三期临床达到主要终点',
  '北辰新材获得海外大额订单',
  '听雨软件推出面向券商的研究助手',
]
type LiveNews = { items: NewsItem[] }
function newsStep(state: LiveNews, rng: Rng, tick: number): LiveNews {
  // 第一拍必来一条：手动步进（e2e）有确定的结果；之后按概率来。
  if (tick > 0 && !chance(rng, 0.6)) return state
  const count = tick > 0 && chance(rng, 0.15) ? 3 : 1
  const made: NewsItem[] = Array.from({ length: count }, (_, k) => {
    const n = state.items.length + k
    return {
      id: `live-${n}`,
      time: NEWS_NOW + 100_000 + n * 1000,
      channel: pick(rng, ['flash', 'top']),
      source: pick(rng, ['wire', 'desk', 'exch']),
      title: `${pick(rng, LIVE_HEADLINES)}（演示 ${n + 1}）`,
      symbols: [{ code: '600001', name: '星河锂业' }],
    }
  })
  return { items: [...made.reverse(), ...state.items] }
}

/** 阅读窗里的实时模拟：这一条偶尔被改（标题加「更新 n」、多一段更正）。换一条会重新挂载（NewsFeed 给阅读窗加了 key），所以是「这一条」被改。 */
function LiveReader({ item, close }: { item: NewsItem; close: () => void }) {
  const { state } = useLiveTicker(
    { rev: 0 },
    (s, rng, tick) => (tick === 0 || chance(rng, 0.35) ? { rev: s.rev + 1 } : s),
    {
      intervalMs: 4000,
    },
  )
  return (
    <NewsReader
      title={state.rev > 0 ? `${item.title}（更新 ${state.rev}）` : item.title}
      version={state.rev}
      source="演示通讯社"
      meta={`${NEWS_LABELS.ago(Math.floor((NEWS_NOW - item.time) / 1000))} · 演示通讯社 · ${NEWS_LABELS.read!(item.readMinutes ?? 2)}`}
      symbols={(item.symbols ?? []).map((s, i) => ({ ...s, change: i === 0 ? 1.24 : -0.59 }))}
      keyPoints={item.summary ? [item.summary] : []}
      labels={{
        reader: '新闻阅读',
        keyPoints: '要点',
        close: '关闭',
        report: '举报',
        copyLink: '复制链接',
        updated: '已更新',
      }}
      onClose={close}
    >
      <p>以上内容是演示文字，公司、数字与来源都是虚构的。</p>
      {state.rev > 0 && <p>更正：第 {state.rev} 次修订，数字与表述已更新（演示）。</p>}
    </NewsReader>
  )
}

/** 并排阅读窗（宽度够时左列表右阅读窗，不够时盖在列表上）：已保存视图下拉、收起过滤、阅读分钟数、重叠的品种徽标。 */
function NewsFeedSplit() {
  const [saved, setSaved] = useState(NEWS_VIEWS)
  const [view, setView] = useState('full')
  const [wide, setWide] = useState(true)
  return (
    // 列宽钉成 minmax(0, 1fr)：不然轨道按内容撑到 640，窄档的 max-width: 100% 量的是它自己，预览区窄时还是横向溢出（#126）。宽档 1000 照样溢出、由外层滚。
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
      <ToggleGroup
        size="sm"
        aria-label="宽度"
        value={wide ? 'wide' : 'narrow'}
        onValueChange={(v) => setWide(v === 'wide')}
      >
        <ToggleGroupItem value="wide">宽 1000px</ToggleGroupItem>
        <ToggleGroupItem value="narrow">窄 640px</ToggleGroupItem>
      </ToggleGroup>
      <div style={{ height: 460, width: wide ? 1000 : 640, maxWidth: wide ? undefined : '100%' }}>
        <NewsFeed
          key={view}
          items={NEWS_ITEMS.map((item, index) => ({ ...item, readMinutes: 1 + (index % 4) }))}
          channels={NEWS_CHANNELS}
          sources={NEWS_SOURCES}
          now={NEWS_NOW}
          labels={NEWS_LABELS}
          facets={NEWS_FACETS.map((f) => (view === 'stocks' && f.key === 'market' ? { ...f, shown: true } : f))}
          views={saved}
          view={view}
          onViewChange={setView}
          onSaveView={() => {
            const key = `saved-${saved.length}`
            setSaved([...saved, { key, label: `未命名过滤 ${saved.length - 1}` }])
            setView(key)
          }}
          reader={(item, { close }) => <LiveReader item={item} close={close} />}
        />
      </div>
    </div>
  )
}

/** 1000 条演示数据：标题长短不一（从一句到三句），用来演示虚拟滚动按文字折行预先算行高。 */
const NEWS_MANY: NewsItem[] = Array.from({ length: 1000 }, (_, i) => {
  const base = NEWS_ITEMS[i % NEWS_ITEMS.length]!
  const tail = '，演示用的补充说明文字用来拉长标题'.repeat(i % 4 === 3 ? 3 : i % 4 === 1 ? 1 : 0)
  return {
    ...base,
    id: `big-${i}`,
    time: NEWS_NOW - (i + 1) * 20_000,
    title: `${i + 1}. ${base.title}${tail}`,
    // 一部分条目带标签与来源数：1000 条的行高核对（e2e）把它们也算进去。
    tags:
      i % 3 === 0
        ? [{ label: '公告' }, { label: i % 2 ? '利好' : '待核实', tone: i % 2 ? 'info' : 'warn' }]
        : undefined,
    sourcesCount: i % 5 === 0 ? 2 + (i % 3) : undefined,
    alsoFrom: i % 10 === 0 ? ['演示快讯', '演示财经'] : undefined,
  }
})
// 公告类别筛选（#109）：条目带 category，头部多一行类别芯片（多选）。演示数据，公司与公告都是虚构的。
const NEWS_CATEGORIES = [
  { value: 'buy', label: '增持' },
  { value: 'sell', label: '减持' },
  { value: 'report', label: '定期报告' },
]
const NEWS_CATEGORY_ITEMS: NewsItem[] = [
  {
    id: 'c1',
    time: NEWS_NOW - 60_000,
    channel: 'top',
    source: 'exch',
    category: 'buy',
    title: '星河锂业：控股股东拟增持不超过 2%',
  },
  {
    id: 'c2',
    time: NEWS_NOW - 5 * 60_000,
    channel: 'top',
    source: 'exch',
    category: 'sell',
    title: '远山科技：董事拟减持不超过 0.5%',
  },
  {
    id: 'c3',
    time: NEWS_NOW - 9 * 60_000,
    channel: 'top',
    source: 'exch',
    category: 'report',
    title: '北辰能源：披露三季度报告',
  },
  {
    id: 'c4',
    time: NEWS_NOW - 14 * 60_000,
    channel: 'top',
    source: 'exch',
    category: 'buy',
    title: '青禾农业：高管合计增持 30 万股',
  },
  { id: 'c5', time: NEWS_NOW - 20 * 60_000, channel: 'top', source: 'exch', title: '海岚传媒：召开临时股东大会' },
]

export function NewsFeedDemo() {
  const [items, setItems] = useState(NEWS_ITEMS)
  const [many, setMany] = useState(false)
  const [picked, setPicked] = useState('—')
  const live = useLiveTicker<LiveNews>({ items: [] }, newsStep, { intervalMs: 2000 }).state.items
  const push = () =>
    setItems((prev) => [
      {
        id: `n${prev.length + 1}`,
        time: NEWS_NOW + prev.length * 1000,
        channel: 'flash',
        source: 'wire',
        title: `演示快讯 ${prev.length + 1}：虚构公司发布示例公告`,
        symbols: [{ code: '600001', name: '星河锂业' }],
      },
      ...prev,
    ])
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">
        演示数据（标题与来源都是虚构的，时间固定）。点「模拟新消息」看新到条目；点品种胶囊：{picked}。
      </p>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <LiveToggle labels={{ group: '数据刷新', live: '实时', paused: '暂停' }} />
        <Button data-testid="news-push" onClick={push} disabled={many}>
          模拟新消息
        </Button>
      </div>
      <label className="gal-note" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Switch aria-label="1000 条" checked={many} onCheckedChange={setMany} data-testid="news-many" />
        1000 条（超过 50 条列表自动虚拟滚动，行高按标题折行预先算出）
      </label>
      <div style={{ height: 420 }} data-testid="news-frame">
        <PanelFrame aria-label="News panel">
          <PanelFrameHeader heading="News" object="· 演示数据" />
          <PanelFrameBody>
            <div style={{ height: '100%', padding: 8 }}>
              <NewsFeed
                items={[...live, ...(many ? NEWS_MANY : items)]}
                channels={NEWS_CHANNELS}
                sources={NEWS_SOURCES}
                now={NEWS_NOW}
                labels={NEWS_LABELS}
                facets={NEWS_FACETS}
                onSymbolSelect={(s) => setPicked(s.code)}
                itemActions={(item) =>
                  item.symbols?.length
                    ? symbolMenu({
                        openChart: { label: '打开图表', onSelect: () => setPicked(`图表 ${item.symbols![0]!.code}`) },
                        copyCode: { label: '复制代码', onSelect: () => setPicked(`复制 ${item.symbols![0]!.code}`) },
                      })
                    : []
                }
              />
            </div>
          </PanelFrameBody>
        </PanelFrame>
      </div>
      <div style={{ overflow: 'auto' }} data-testid="news-split">
        <NewsFeedSplit />
      </div>
      <NewsFeedServerDemo labels={NEWS_LABELS} now={NEWS_NOW} />
      <NewsFeedTenThousandDemo labels={NEWS_LABELS} now={NEWS_NOW} />
      <p className="gal-note">
        侧栏：chrome=&quot;bare&quot; 只画列表（没有标题行、频道、搜索、过滤）；groupBy 每 50
        条出一个小标题，条数由调用方给。
      </p>
      <NewsFeedSidebarDemo labels={NEWS_LABELS} now={NEWS_NOW} />
      <div style={{ height: 420 }} data-testid="news-cards">
        <NewsFeed
          items={[...live, ...NEWS_ITEMS]}
          channels={NEWS_CHANNELS}
          sources={NEWS_SOURCES}
          now={NEWS_NOW}
          labels={NEWS_LABELS}
          defaultLayout="card"
        />
      </div>
      <p className="gal-note">
        类别筛选：条目带 category，头部多一行类别芯片（多选，不选是全部）；不传 categories 就没有这一行。
      </p>
      <div style={{ height: 340 }} data-testid="news-categories">
        <NewsFeed
          items={NEWS_CATEGORY_ITEMS}
          channels={NEWS_CHANNELS}
          sources={NEWS_SOURCES}
          categories={NEWS_CATEGORIES}
          now={NEWS_NOW}
          labels={{ ...NEWS_LABELS, categories: '公告类别', clearCategories: '清除类别筛选' }}
        />
      </div>
      <p className="gal-note">
        标的胶囊带涨跌幅（#272，symbolStyle=&quot;chips&quot;）：代码后写带符号的百分比，红绿只给这个真实涨跌；停牌、取不到写「—」；方向标签仍中性。
      </p>
      <div style={{ height: 300 }} data-testid="news-symbol-change">
        <NewsFeed
          items={NEWS_ITEMS}
          channels={NEWS_CHANNELS}
          sources={NEWS_SOURCES}
          now={NEWS_NOW}
          labels={NEWS_LABELS}
          symbolStyle="chips"
        />
      </div>
      <p className="gal-note">
        最坏情况（#455）：420px 窄容器、60 条（超过 50 条虚拟滚动）、A 股约定涨红跌绿；涨跌幅有正、负、零、四舍五入成
        0.00%、停牌缺值「—」、不给、主板 ±10% 与创业板 ±20% 涨跌停，名字带 *ST
        与超长中文简称。一排放不下两枚胶囊时胶囊折行，行高照算、不压到下一行。
      </p>
      <NewsFeedChipsWorstCase labels={NEWS_LABELS} now={NEWS_NOW} />
    </div>
  )
}

// 建议队列的演示数据是虚构的（品种、策略、来源都不是真实的），时间固定在 DQ_NOW，靠「快进」按钮推进。
const DQ_NOW = Date.UTC(2026, 10, 15, 9, 30, 0)
const DQ_ITEMS: DecisionItem[] = [
  {
    id: 'd1',
    action: '买入',
    target: '星河锂业',
    targetTag: '600001',
    rationale: '产能爬坡超出指引，回测中同类事件后 20 日超额收益为正；仓位建议不超过组合的 3%。',
    confidence: 0.72,
    basis: '事件回测 2023-2026，样本 38 次，胜率 63%',
    sources: [
      { label: '演示通讯社 · 产能公告', href: 'https://example.com/demo/capacity' },
      { label: '回测报告 #12', href: 'https://example.com/demo/backtest-12' },
    ],
    createdAt: DQ_NOW - 4 * 60_000,
    expiresAt: DQ_NOW + 5 * 60_000,
    status: 'pending',
  },
  {
    id: 'd2',
    action: '停策略',
    target: '动量轮动 A',
    targetTag: '策略',
    rationale: '近 20 日回撤超过限额的 80%，且与大盘的相关性升到 0.9，已失去分散作用。',
    confidence: 0.58,
    basis: '风控监控，滚动 20 日',
    sources: [{ label: '风控面板 · 回撤', href: 'https://example.com/demo/risk' }],
    createdAt: DQ_NOW - 9 * 60_000,
    expiresAt: DQ_NOW + 50_000,
    status: 'pending',
  },
  {
    id: 'd3',
    action: '调参数',
    target: '均值回归 B',
    targetTag: '策略',
    rationale: '入场阈值从 2.0 降到 1.6，样本外夏普由 0.8 升到 1.1；换手率增加约 15%。',
    basis: '参数扫描 6 组，样本外 2025-2026',
    sources: [{ label: '参数扫描结果', href: 'https://example.com/demo/sweep' }],
    createdAt: DQ_NOW - 30 * 60_000,
    status: 'snoozed',
  },
  {
    id: 'd4',
    action: '调仓',
    target: '半导体篮子',
    rationale: '把权重从 12% 降到 8%：行业拥挤度处于近三年高位。',
    confidence: 0.64,
    sources: [{ label: '拥挤度数据', href: 'https://example.com/demo/crowd' }],
    createdAt: DQ_NOW - 2 * 3600_000,
    expiresAt: DQ_NOW + 3600_000,
    status: 'accepted',
    resolvedBy: '演示用户',
    resolvedAt: DQ_NOW - 3600_000,
  },
  {
    id: 'd5',
    action: '买入',
    target: '云岭能源',
    targetTag: '600004',
    rationale: '回购公告后的短期反弹，但成交额不足以承接仓位。',
    confidence: 0.41,
    sources: [{ label: '演示通讯社 · 回购', href: 'https://example.com/demo/buyback' }],
    createdAt: DQ_NOW - 5 * 3600_000,
    status: 'rejected',
    resolvedBy: '演示用户',
    resolvedAt: DQ_NOW - 4 * 3600_000,
  },
  {
    id: 'd6',
    action: '卖出',
    target: '海岚电子',
    targetTag: '000003',
    rationale: '触及止盈线；建议分两笔减仓。',
    sources: [{ label: '持仓监控', href: 'https://example.com/demo/position' }],
    createdAt: DQ_NOW - 8 * 3600_000,
    expiresAt: DQ_NOW - 7 * 3600_000,
    status: 'pending',
  },
]
const DQ_LABELS: DecisionQueueLabels = {
  queue: '建议队列',
  filters: '状态筛选',
  filter: { pending: '待处理', accepted: '已接受', rejected: '已拒绝', expired: '已过期' },
  accept: '接受',
  reject: '拒绝',
  snooze: '稍后',
  acceptHint: '按住 1 秒确认接受',
  accepted: '已接受',
  snoozed: '已推后',
  status: { pending: '待处理', snoozed: '稍后', accepted: '已接受', rejected: '已拒绝', expired: '已过期' },
  confidence: (p) => `置信 ${p}%`,
  basis: '依据',
  sources: '来源',
  details: '执行前检查',
  createdAgo: (s) => `生成于 ${s < 3600 ? `${Math.floor(s / 60)} 分钟` : `${Math.floor(s / 3600)} 小时`}前`,
  expiresIn: (s) => `还剩 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`,
  expired: '已过期',
  resolvedBy: (by, ago) => `${by} · ${ago}`,
  ago: (s) => (s < 3600 ? `${Math.floor(s / 60)} 分钟前` : `${Math.floor(s / 3600)} 小时前`),
  absolute: (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
  empty: {
    pending: '没有待处理的建议',
    accepted: '还没有接受过的建议',
    rejected: '还没有拒绝过的建议',
    expired: '没有过期的建议',
  },
}

export function DecisionQueueDemo() {
  const [items, setItems] = useState(DQ_ITEMS)
  const [now, setNow] = useState(DQ_NOW)
  const [log, setLog] = useState('—')
  const settle = (id: string, status: DecisionItem['status'], what: string) => {
    setLog(`${what} ${id}`)
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status, ...(status === 'snoozed' ? {} : { resolvedBy: '演示用户', resolvedAt: now }) }
          : i,
      ),
    )
  }
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">
        演示数据（品种、策略、来源都是虚构的，时间固定）。接受要按住 1 秒；点「快进 2
        分钟」看倒计时与过期；最近一次回调：
        <span data-testid="dq-log">{log}</span>
      </p>
      <Button data-testid="dq-ff" onClick={() => setNow((n) => n + 120_000)}>
        快进 2 分钟
      </Button>
      <div style={{ height: 520 }} data-testid="dq-frame">
        <PanelFrame aria-label="Decision panel">
          <PanelFrameHeader heading="Decisions" object="· 演示数据" />
          <PanelFrameBody>
            <div style={{ height: '100%', padding: 8 }}>
              <DecisionQueue
                items={items}
                now={now}
                labels={DQ_LABELS}
                holdMs={1000}
                onAccept={(i) => settle(i.id, 'accepted', '接受')}
                onReject={(i) => settle(i.id, 'rejected', '拒绝')}
                onSnooze={(i) => settle(i.id, 'snoozed', '稍后')}
                renderDetail={(i) =>
                  i.id === 'd1' ? (
                    <ConsensusBlock
                      label="执行前检查"
                      subject="买入 · 600001 × 2,000"
                      parties={[
                        { id: 'gw', label: 'GATEWAY', state: 'pass', message: '整手 ✓' },
                        { id: 'risk', label: 'RISK', state: 'warn', message: '集中度 58 / 60' },
                      ]}
                      verdict="warn"
                      verdictText="可提交"
                    />
                  ) : null
                }
              />
            </div>
          </PanelFrameBody>
        </PanelFrame>
      </div>
    </div>
  )
}

// 系统监控的演示数据是虚构的（连接、账户、策略名都不是真实的），时间固定在 MON_NOW。里面有一个出错连接与一个出错策略。
const MON_NOW = Date.UTC(2026, 10, 15, 9, 30, 0)
const SEC = 1000
const MON_LINKS: MonitorLink[] = [
  { id: 'l1', name: '演示交易所 A', group: '交易所 API', state: 'ok', latencyMs: 42, lastBeat: MON_NOW - 2 * SEC },
  { id: 'l2', name: '演示行情源', group: '行情源', state: 'ok', latencyMs: 18, lastBeat: MON_NOW - 1 * SEC },
  {
    id: 'l3',
    name: '演示交易所 B',
    group: '交易所 API',
    state: 'error',
    latencyMs: null,
    lastBeat: MON_NOW - 95 * SEC,
    detail: '签名校验失败（演示）',
  },
  { id: 'l4', name: '策略引擎', group: '引擎', state: 'degraded', latencyMs: 310, lastBeat: MON_NOW - 6 * SEC },
]
const MON_STRATEGIES: MonitorStrategy[] = [
  {
    id: 's1',
    name: '均值回归 · 演示',
    account: '演示账户 1',
    symbol: '600001',
    status: 'running',
    position: '+1,200 股',
    pnl: 1830.5,
    pnlText: '+1,830.50',
    quota: 0.42,
    quotaText: '42%',
    lastTradeAt: MON_NOW - 48 * SEC,
  },
  {
    id: 's2',
    name: '突破跟随 · 演示',
    account: '演示账户 2',
    symbol: 'DEMO-PERP',
    status: 'error',
    position: '−0.8',
    pnl: -420.1,
    pnlText: '−420.10',
    quota: 0.93,
    quotaText: '93%',
    lastTradeAt: MON_NOW - 12 * 60 * SEC,
    error: '下单被拒：签名校验失败',
  },
  {
    id: 's3',
    name: '对冲篮子 · 演示',
    account: '演示账户 1',
    symbol: 'DEMOIDX',
    status: 'paused',
    position: '0',
    pnl: 0,
    pnlText: '0.00',
    quota: 0.1,
    quotaText: '10%',
    lastTradeAt: null,
  },
  { id: 's4', name: '网格 · 演示', account: '演示账户 2', symbol: 'DEMO-SPOT', status: 'stopped', quota: null },
]
const MON_METRICS: SystemMonitorMetric[] = [
  {
    key: 'lat',
    label: 'LATENCY',
    value: '42',
    unit: 'ms',
    series: [38, 40, 39, 44, 41, 52, 47, 43, 42],
    sparkLabel: '延迟走势，最近 9 次',
    note: '近 9 次',
  },
  {
    key: 'err',
    label: 'ERROR RATE',
    value: '2.4',
    unit: '%',
    series: [0, 0, 1, 0, 2, 3, 2, 4, 3, 2],
    sparkLabel: '错误率走势，最近 10 次',
    state: 'near',
    threshold: 4,
    note: '接近阈值（演示 4%）',
  },
]
const MON_EVENTS: MonitorEvent[] = [
  {
    id: 'e1',
    at: MON_NOW - 20 * SEC,
    severity: 'error',
    kind: 'reject',
    text: '突破跟随 · 演示：委托被拒（签名校验失败）',
  },
  { id: 'e2', at: MON_NOW - 48 * SEC, severity: 'info', kind: 'fill', text: '均值回归 · 演示：成交 200 股 @ 演示价' },
  { id: 'e3', at: MON_NOW - 95 * SEC, severity: 'error', kind: 'disconnect', text: '演示交易所 B：连接断开，心跳超时' },
  { id: 'e4', at: MON_NOW - 6 * 60 * SEC, severity: 'warn', kind: 'risk', text: '演示账户 2：额度占用越过预警线' },
  { id: 'e5', at: MON_NOW - 9 * 60 * SEC, severity: 'info', kind: 'order', text: '均值回归 · 演示：下单 200 股' },
  { id: 'e6', at: MON_NOW - 14 * 60 * SEC, severity: 'info', kind: 'reconnect', text: '策略引擎：重连成功' },
]
const MON_KINDS = [
  { value: 'order', label: '下单' },
  { value: 'fill', label: '成交' },
  { value: 'reject', label: '拒单' },
  { value: 'disconnect', label: '断线' },
  { value: 'reconnect', label: '重连' },
  { value: 'risk', label: '风控' },
]
const MON_LABELS: SystemMonitorLabels = {
  monitor: '交易系统监控',
  heading: '系统监控',
  notConnected: '未连接',
  links: '连接状态',
  strategies: '策略实例',
  metrics: '延迟与错误率',
  events: '事件流',
  linkState: { ok: '正常', degraded: '变慢', error: '出错', offline: '断开' },
  strategyStatus: { running: '运行', paused: '暂停', stopped: '停止', error: '出错' },
  severity: { info: '信息', warn: '警告', error: '错误' },
  ago: (s) => (s < 60 ? `${s} 秒前` : s < 3600 ? `${Math.floor(s / 60)} 分钟前` : `${Math.floor(s / 3600)} 小时前`),
  latency: (ms) => `${ms} ms`,
  heartbeat: '心跳',
  noBeat: '无',
  columns: {
    name: '策略',
    account: '账户',
    symbol: '品种',
    status: '状态',
    position: '持仓',
    pnl: '今日盈亏',
    quota: '额度',
    lastTrade: '最后一笔',
    actions: '操作',
  },
  actions: { start: '启动', pause: '暂停', stop: '停止' },
  emergencyStop: '急停',
  emergencyHint: '按住 2 秒，停止全部策略',
  emergencyDone: '已急停',
  eventKinds: '事件类别',
  eventSeverity: '严重程度',
  all: '全部',
  clearKinds: '清除类别筛选',
  noEvents: '没有符合筛选的事件',
  quotaUsed: (p) => `额度已用 ${p}%`,
}

export function SystemMonitorDemo() {
  const [strategies, setStrategies] = useState(MON_STRATEGIES)
  const [log, setLog] = useState('—')
  const act = (s: MonitorStrategy, a: StrategyAction) => {
    setLog(`${a} ${s.id}`)
    const status = a === 'pause' ? 'paused' : a === 'stop' ? 'stopped' : 'running'
    setStrategies((prev) => prev.map((x) => (x.id === s.id ? { ...x, status, error: undefined } : x)))
  }
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">
        演示数据（连接与策略都是虚构的，时间固定）：一个连接出错、一个策略出错。启停只回调，这里把状态改回去；急停要按住。最后一次操作：
        <span data-testid="mon-log">{log}</span>
      </p>
      <div style={{ height: 760 }} data-testid="mon-frame">
        <PanelFrame aria-label="System monitor panel">
          <PanelFrameHeader heading="Monitor" object="· 演示数据" />
          <PanelFrameBody>
            <div style={{ height: '100%', padding: 8 }}>
              <SystemMonitor
                links={MON_LINKS}
                strategies={strategies}
                metrics={MON_METRICS}
                events={MON_EVENTS}
                eventKinds={MON_KINDS}
                now={MON_NOW}
                labels={MON_LABELS}
                quotaWarnAt={0.9}
                onStrategyAction={act}
                onEmergencyStop={() => {
                  setLog('急停')
                  setStrategies((prev) => prev.map((x) => ({ ...x, status: 'stopped', error: undefined })))
                }}
              />
            </div>
          </PanelFrameBody>
        </PanelFrame>
      </div>
      <div style={{ height: 200 }} data-testid="mon-empty">
        <SystemMonitor
          links={[]}
          strategies={[]}
          metrics={[]}
          events={[]}
          eventKinds={MON_KINDS}
          now={MON_NOW}
          labels={MON_LABELS}
        />
      </div>
    </div>
  )
}

// 假说账的演示数据是虚构的：假说、机构、文章、日期都不是真实的，不含任何真实数字；时间固定在 HL_NOW，靠「快进」推进。
const HL_NOW = Date.UTC(2026, 10, 15)
const HL_DAY = 86_400_000
const hlEv = (
  id: string,
  kind: 'scholar' | 'policy' | 'data' | 'filing',
  stance: 'support' | 'oppose',
  source: string,
  daysAgo: number,
  summary: string,
) => ({
  id,
  kind,
  stance,
  source,
  href: `https://example.com/demo/${id}`,
  publishedAt: HL_NOW - daysAgo * HL_DAY,
  summary,
})
const HL_ITEMS: Hypothesis[] = [
  {
    id: 'h1',
    claim: '政策倾斜假说：资源持续向自主可控的先进制造倾斜，相关产业先拿到信贷与财政支持',
    layer: 'strategy',
    status: 'pending',
    failure: '连续两个季度，产业专项的新增信贷与补贴投向不再向该方向倾斜，或相关表述从规划中撤下。',
    deadline: HL_NOW + 45 * HL_DAY,
    evidence: [
      hlEv(
        'e1',
        'policy',
        'support',
        '演示政策文本 · 产业规划摘要',
        30,
        '规划把先进制造列为首要方向，并写明配套资金安排。',
      ),
      hlEv('e2', 'scholar', 'support', '演示研究所 · 产业政策评论', 21, '认为产业政策重心已从总量刺激转向结构倾斜。'),
      hlEv('e3', 'data', 'oppose', '演示数据库 · 信贷投向', 8, '最近一期新增信贷里，该方向占比环比没有上升。'),
    ],
    assets: [{ label: '先进制造主题篮子', tag: '演示' }],
  },
  {
    id: 'h2',
    claim: '海外配置分流假说：居民与机构增加海外配置，分走一部分境内权益的增量资金',
    layer: 'crossborder',
    status: 'pending',
    failure: '跨境资金净流出连续两个月转为净流入，且境内权益的新增份额不降反升。',
    deadline: HL_NOW + 9 * HL_DAY,
    evidence: [
      hlEv('e4', 'data', 'support', '演示数据库 · 跨境资金流向', 5, '跨境渠道的净流出方向连续出现。'),
      hlEv('e5', 'filing', 'support', '演示基金公司 · 季报', 12, '季报披露海外资产的配置比例较上季提高。'),
    ],
    assets: [
      { label: '海外配置基金', tag: '演示' },
      { label: '境内宽基指数', tag: '演示' },
    ],
  },
  {
    id: 'h3',
    claim: '避险假说：不确定性上升期，资金先流向收益权稳定的资产',
    layer: 'haven',
    status: 'supported',
    failure: '不确定性指标上升的月份里，稳定收益资产的资金流入没有高于其他类别。',
    deadline: HL_NOW - 20 * HL_DAY,
    evidence: [
      hlEv('e6', 'data', 'support', '演示数据库 · 资金流向', 40, '三次不确定性上升期，稳定收益类资产都有净流入。'),
      hlEv('e7', 'scholar', 'support', '演示研究所 · 避险资产综述', 35, '综述归纳了类似的历史规律。'),
    ],
    assets: [{ label: '稳定收益资产篮子', tag: '演示' }],
  },
  {
    id: 'h4',
    claim: '信用供给假说：新增信用主要流向财政与融资平台，而不是民营制造业',
    layer: 'credit',
    status: 'refuted',
    failure: '民营制造业的新增贷款占比连续两个季度上升，且高于平台类。',
    deadline: HL_NOW - 10 * HL_DAY,
    evidence: [
      hlEv('e8', 'data', 'oppose', '演示数据库 · 贷款结构', 14, '民营制造业的新增贷款占比已连续上升，失败条件被触发。'),
      hlEv('e9', 'scholar', 'support', '演示研究所 · 信用观察', 90, '早期观点认为信用向平台集中。'),
    ],
  },
  {
    id: 'h5',
    claim: '利润归属假说：上游涨价的利润被中游吃掉，终端环节拿不到',
    layer: 'profit',
    status: 'pending',
    failure: '终端环节的毛利连续两个季度随上游价格同步改善。',
    deadline: HL_NOW - 6 * HL_DAY,
    evidence: [hlEv('e10', 'filing', 'support', '演示公司 · 半年报', 50, '中游毛利改善，终端毛利持平。')],
    assets: [{ label: '中游材料龙头', tag: '演示' }],
  },
  {
    id: 'h6',
    claim: '财政分配假说：专项债与补贴的使用向基建之外的产业升级倾斜',
    layer: 'fiscal',
    status: 'pending',
    failure: '下一轮预算执行报告里，产业升级类支出占比低于基建类。',
    deadline: HL_NOW + 120 * HL_DAY,
    evidence: [],
  },
]
const HL_WATCH: WatchRow[] = [
  {
    layer: 'strategy',
    evidence: '规划与会议原文里的表述变化、配套资金安排',
    confusion: '口号式表述和有预算的安排不是一回事',
  },
  { layer: 'credit', evidence: '新增信贷的投向结构、利率走势', confusion: '总量宽松不等于流向目标产业' },
  { layer: 'fiscal', evidence: '预算执行、专项债与补贴的使用方向', confusion: '计划额度和实际拨付之间有时间差' },
  { layer: 'crossborder', evidence: '跨境资金净流向、海外配置比例', confusion: '汇率变动造成的账面变化不是资金流动' },
  { layer: 'industry', evidence: '订单、产能利用率、资本开支', confusion: '订单预期和已经确认的收入要分开看' },
  { layer: 'profit', evidence: '各环节毛利、价格传导的先后', confusion: '收入增长不等于利润落到该环节' },
  { layer: 'allocation', evidence: '基金份额变化、机构持仓披露', confusion: '被动跟踪的资金流入不代表主动看好' },
  { layer: 'haven', evidence: '不确定性指标上升期的资金去向', confusion: '短期恐慌性抛售和中期配置调整混在一起' },
]
const HL_LABELS: HypothesisLedgerLabels = {
  ledger: '假说账',
  views: '视图',
  viewLedger: '假说',
  viewWatch: '观察表',
  statusFilter: '状态筛选',
  layerFilter: '传导层筛选',
  clearLayers: '清除层筛选',
  all: '全部',
  layer: {
    strategy: '国家战略',
    credit: '信用供给',
    fiscal: '财政分配',
    crossborder: '跨境流动',
    industry: '产业承接',
    profit: '利润归属',
    allocation: '资产配置',
    haven: '避险',
  },
  status: { pending: '待验证', supported: '有支持', refuted: '被否定', expired: '过期' },
  kind: { scholar: '学者观点', policy: '政策原文', data: '数据', filing: '财报' },
  stance: { support: '支持', oppose: '反对' },
  failure: '失败条件',
  evidence: '证据',
  assets: '关联',
  noEvidence: '还没有证据',
  tally: (s, o) => `${s} 支持 · ${o} 反对`,
  deadlineIn: (d) => (d === 0 ? '今天到期' : `还剩 ${d} 天`),
  overdueBy: (d) => `已过期 ${d} 天`,
  date: (t) => new Date(t).toISOString().slice(0, 10),
  empty: '没有符合条件的假说',
  watchLayer: '传导层',
  watchEvidence: '核心证据',
  watchConfusion: '最容易混淆的地方',
}

export function HypothesisLedgerDemo() {
  const [now, setNow] = useState(HL_NOW)
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">
        演示数据（假说、机构、文章与日期都是虚构的，不含真实数字，时间固定在{' '}
        <span data-testid="hl-now">2026-11-15</span>
        ）。点一行展开失败条件与证据；点「快进 10 天」看倒计时与自动过期。
      </p>
      <Button data-testid="hl-ff" onClick={() => setNow((n) => n + 10 * HL_DAY)}>
        快进 10 天
      </Button>
      <div style={{ height: 560 }} data-testid="hl-frame">
        <PanelFrame aria-label="Hypothesis panel">
          <PanelFrameHeader heading="Hypotheses" object="· 演示数据" />
          <PanelFrameBody>
            <div style={{ height: '100%', padding: 8 }}>
              <HypothesisLedger items={HL_ITEMS} watch={HL_WATCH} now={now} labels={HL_LABELS} />
            </div>
          </PanelFrameBody>
        </PanelFrame>
      </div>
    </div>
  )
}
