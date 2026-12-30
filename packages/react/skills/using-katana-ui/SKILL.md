---
name: using-katana-ui
description: Build trading and quant UI with @katana-ui/react — imports and CSS order, themes and density, the labels / value conventions, tokens, link groups, charts, DataGrid and quote rows. Use when writing or reviewing code that imports @katana-ui/react.
---

# Using @katana-ui/react

KatanaUI is a React component library for trading workbenches: primitives, quote widgets, quant charts and panel blocks. It ships no language and no data source: every visible string and every number comes from the caller.

The exact public API is in `node_modules/@katana-ui/react/api/` — one bundled declaration file per entry point (`index.d.ts`, `quotes.d.ts`, `quant.d.ts`, `blocks.d.ts`, …). Read the file for the entry you import instead of guessing prop names.

## Install and imports

The package is not on npm. Depend on a release tag:

```json
"@katana-ui/react": "git+https://github.com/XartLab/KatanaUI.git#vX.Y.Z&path:packages/react"
```

Import CSS once, in this order — tokens first, `ui.css` last (its utilities are not in a cascade layer and win by order):

```ts
import '@katana-ui/react/tokens.css'
import '@katana-ui/react/fonts.css' // only if you use the bundled fonts
import '@katana-ui/react/ui.css'
```

Import components only from these entry points:

| Entry | What is in it |
| --- | --- |
| `@katana-ui/react` | primitives, layout, KATANA readouts, patterns, hooks (`useLinkGroup`, `usePersistedState`, `MotionPreference`) |
| `@katana-ui/react/quotes` | quote widgets: `Watchlist`, `QuoteTable`, `Sparkline`, `Treemap`, `PriceTag`, `SymbolMark` |
| `@katana-ui/react/quant` | quant charts and formatters: `EquityCurve`, `MarketHeatmap`, `RadarChart`, `formatPrice` |
| `@katana-ui/react/quant/format` | pure formatters only, safe in a worker or a canvas loop |
| `@katana-ui/react/blocks` | panel blocks: `DataGrid`, `OrderBook`, `NewsFeed`, `Whiteboard`, `DerivativesBoard` |
| `@katana-ui/react/motion` | token curves for motion/react (no physics springs): `snappy`, `gentle`, `settle`, `exit`, `hover`; `carry('settle')` for values that follow a pointer or scroll (`useFollowValue(source, carry('settle'))`) |
| `@katana-ui/react/scenarios` | seeded fake market scenarios for demos and tests |

Never import from `src/` or `lib/` paths inside the package.

## Rules every call site follows

- **Text comes from you.** Components take a `labels` object (or `label`, `title`, `name` props). Translate before passing; the package contains no strings to show, so there is no English fallback to rely on.
- **Values are controlled the same way everywhere.** `value` / `defaultValue` / `onValueChange`. Do not look for `onChange` or `selected`.
- **Numbers are numbers.** Prices, changes and quantities are `number` (some grid columns also accept decimal strings). Format with `formatPrice(value, { precision })` or `{ tick }` — pass the instrument's tick (A-shares 0.01, crypto 1e-8) instead of hard-coding decimals.
- **Percentages are in percent units.** `changePct: 1.5` means 1.5 %, not 0.015.
- **Up/down colour follows the theme**, not a hard-coded red or green. Read `--k-tone-up-foreground` / `--k-tone-down-foreground` if you draw your own.

## Themes, density, emphasis

Set attributes on any ancestor; they inherit.

- Theme: `data-theme="console" | "paper" | "dim" | "midnight" | "crimson" | "contrast"`. No attribute = Graphite (the default dark theme).
- Density: `data-density="high" | "medium" | "low"` (default medium) changes control heights and padding.
- Emphasis: wrap a region in `<EmphasisProvider value="hero" | "standard" | "compact">` to change type size and how much a widget shows. It never changes colour or density.
- Motion: `<MotionPreference value="full" | "reduce" | "system">`. Default is `full`; `system` follows the OS setting.

## Tokens in your own CSS

Read characteristics (`--k-*`) and semantic tokens (`--pnl-up`, `--chart-grid`, `--shadow-overlay`). Do not read palette steps (`--bg-*`, `--ink-*`, `--signal-*`) or write colour literals: they will not follow theme switches. Durations and easings are `var(--dur-*)` and `var(--ease-*)`.

## Quote rows

Every quote widget takes the same row shape:

```ts
import type { QuoteRow } from '@katana-ui/react'

const row: QuoteRow = { id: 'btc', symbol: 'BTCUSDT', name: 'Bitcoin', last: 97000.5, change: 120, changePct: 0.12 }
```

`id` must be stable across updates — it keys reordering and the flash on change.

## DataGrid

Columns describe how to read and format a cell; `layout` is the user-editable part (label, width, visibility, order). Keep them separate so you can persist `layout`.

```tsx
import { DataGrid, type GridColumn } from '@katana-ui/react/blocks'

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

<DataGrid columns={columns} layout={layout} onLayoutChange={setLayout} rows={rows} rowId={(r) => r.id} label={t('watchlist')} />
```

Column `type` decides alignment, sorting and formatting (`price`, `quantity`, `pnl`, `change`, `percent`, `time`, `side`, `spark`, `board`, `cnAmount`, …; see `ColumnType` in `blocks.d.ts`). Use `custom` with `cell` only when no type fits, and then also give `text` and `sort`.

## Linked widgets

Use a separate `LinkGroupProvider` with `createLinkHub()` per workbench. In each view bind the dataset once to the same group.
Pass `visible` to the view and `choose` to its row selection callback. Do not publish from a render or a subscription.

```tsx
const link = useDataLink('review')
const fills = link.bind([{ account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F1', latency: 12 }])
const visible = fills.visible()
const choose = fills.onSelect
const reset = link.clear
```

An unambiguous column like `instrument_id` or `symbol` supplies the symbol automatically. Supply `{ symbol: 'ticker' }` as the second argument of `bind` to resolve aliases, or `{ symbol: '' }` to disable that field. Missing identifiers never match an active filter. Both `choose(row)` and `link.pick({ symbol: '600000.XSHG' })` return to the selected row’s level, even if the symbol is unchanged. A symbol selection clears an individual order or fill.
Use `link.select({ brush: { field: 'latency', from: 10, to: 20 } })` to include both endpoints. Render the source chart with `fills.visible(['brush'])` so the user can resize the selection. A time `range` excludes its end.


Widgets in the same link group share symbol, interval, crosshair time and visible range:

```tsx
const [state, set] = useLinkGroup('A', { fields: ['symbol'] })
set({ symbol: 'ETHUSDT' })
```

Subscribe only to the fields you use — the crosshair changes on every pointer move. Pass `null` as the group to unlink. Charts take a `linkGroup` prop and join on their own.

## Charts

- Give a chart either a fixed `height` or `height="fill"` inside a sized container. With `fill` the chart drops parts as it gets shorter: under 160 px no legend, annotations or corner buttons; under 50 px only the data.
- Thresholds (`thresholds`), event tracks (`annotations`) and gaps (`gaps: 'break' | 'connect' | { maxGap }`) are props on the series charts; do not draw them on top yourself.
- Missing values are `null`, never `0` or `NaN` — a zero is a real value.

## Before you ship a screen

- Render it with the worst case: very long Chinese names and `*ST` prefixes, prices with 8+ decimals, negative and zero values, limit-up/down, halted (missing) values, an empty list, 10 000 rows. `@katana-ui/react/scenarios` has seeded data for most of these: `scenario('cn-limit-up-seal', { seed: 7 })`.
- Check it in both Graphite and one light theme (`paper`).
