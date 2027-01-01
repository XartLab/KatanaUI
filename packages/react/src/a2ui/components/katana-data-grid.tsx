// SPDX-License-Identifier: MIT
// KatanaDataGrid：数据表。列由智能体按 schema 给（类型决定格式、对齐与涨跌色），行是数据模型里的一列对象；
// 不暴露 cell / render 函数。点行与行快捷动作只发 Action，并带行 id；真正的操作由宿主决定。
// #92：认 comfortable 档（整页表）与 #90 的列类型（percent / compact / rating / bar / spark / pill / range / date；bar 的满格是 barMax，分类标签用 pill），格式选项照 GridColumn.format 的同名字段。
import { createComponentImplementation } from '@a2ui/react'
import type { ComponentApi } from '@a2ui/web_core'
import { CommonSchemas } from '@a2ui/web_core/v1_0'
import { useMemo } from 'react'
import { z } from 'zod'
import {
  DataGrid,
  DataGridHostProvider,
  type ColumnType,
  type GridColumn,
  type GridColumnLayout,
} from '../../blocks/index.ts'
import type { RowAction } from '../../quotes/row-actions.tsx'
import { linkSchema, text, withExtension } from '../blocks-support.ts'
import { Cell, actionSchema, fill, isoToMs, weightSchema } from '../support.tsx'

/** 行数上限：再多的行由智能体分页，别一次塞进数据模型。 */
const MAX_ROWS = 2000

const COLUMN_TYPES = [
  'text',
  'number',
  'price',
  'quantity',
  'pnl',
  'change',
  'side',
  'time',
  'symbol',
  'percent',
  'compact',
  'rating',
  'bar',
  'spark',
  'pill',
  'range',
  'date',
] as const
const SYMBOL_PARTS = ['logo', 'code', 'chip', 'name', 'venue'] as const

const columnSchema = z
  .object({
    id: z.string().min(1).describe('Stable id of the column. Row objects carry the value under this key.'),
    title: text('The header text of the column.'),
    type: z
      .enum(COLUMN_TYPES)
      .describe(
        "How the raw value is read and written: 'text' string; 'number' number or decimal string; 'price' number (fixed digits via precision); 'quantity' number; 'pnl' signed number, colored by direction; 'change' percent already (1.5 is +1.50%), colored; 'side' 'buy' or 'sell'; 'time' ISO 8601 string or epoch milliseconds; 'symbol' a code string or {code, venue, name}; 'percent' a percent without sign or color (12.3 is 12.30%); 'compact' a number abbreviated by locale (K/M/B/T for en-US, CJK myriad units such as 1.2 yi for zh-CN); 'rating' one of strong-sell, sell, neutral, buy, strong-buy or a score from -1 to 1; 'bar' a number drawn as a bar: with barMax a one-sided neutral bar full at barMax, without it a bar centered on 0 (up color right, down color left) scaled to the largest magnitude in the column; 'spark' an array of numbers, oldest first, drawn as a mini line; 'pill' one or more short labels: a string, {label, tone} or an array of them, tone up, down, muted or accent; 'range' {low, high, value}; 'date' ISO 8601 string or epoch milliseconds, date only.",
      ),
    align: z
      .enum(['start', 'end'])
      .describe('Text alignment. Numeric types default to end, the rest to start.')
      .optional(),
    width: z.number().min(24).max(800).describe('Column width in px. Defaults to 100.').optional(),
    sub: z.string().describe('A small second header line, for example a basis such as "TTM".').optional(),
    digits: z.number().int().min(0).max(8).describe("Decimal places for 'number', 'pnl' and 'change'.").optional(),
    precision: z.number().int().min(0).max(12).describe("Decimal places for 'price'.").optional(),
    suffix: z.string().describe("Unit written after a 'pnl' value, for example USDT. Same as unit.").optional(),
    unit: z
      .string()
      .describe(
        "Unit written small after a number, for example USD; read by 'number', 'price', 'quantity', 'pnl', 'compact' and 'bar'.",
      )
      .optional(),
    locale: z
      .string()
      .describe("Locale of 'compact' abbreviations and 'date' values for this column; defaults to the table locale.")
      .optional(),
    barMax: z
      .number()
      .min(0.000001)
      .describe(
        "Value at which a 'bar' is full; given, the bar is one-sided and neutral. Omit for a bar centered on 0.",
      )
      .optional(),
    label: z
      .string()
      .describe("Accessible name of the 'spark' or 'range' graphic. Defaults to the cell text.")
      .optional(),
    ratingLabels: z
      .object({
        'strong-sell': text('Text for strong sell.'),
        sell: text('Text for sell.'),
        neutral: text('Text for neutral.'),
        buy: text('Text for buy.'),
        'strong-buy': text('Text for strong buy.'),
      })
      .strict()
      .describe("The five words of a 'rating' column. Defaults to English.")
      .optional(),
    symbolParts: z
      .array(z.enum(SYMBOL_PARTS))
      .min(1)
      .max(5)
      .describe(
        'Which parts of a \'symbol\' cell are drawn, in order: logo (round mark), code (plain text), chip (code on a chip), name (full name), venue (small text). Full-page tables usually take ["logo", "chip", "name"].',
      )
      .optional(),
    timeStyle: z.enum(['datetime', 'time', 'date']).describe("How much of a 'time' value is written.").optional(),
    sideLabels: z
      .object({ buy: text('Text for a buy.'), sell: text('Text for a sell.') })
      .strict()
      .describe("The two words of a 'side' column. Required for a 'side' column.")
      .optional(),
  })
  .strict()

const rowSchema = z
  .object({ id: z.string().min(1).describe('Stable id of the row. The host gets it back with every action.') })
  .catchall(z.unknown())

type Column = z.infer<typeof columnSchema>
type Row = z.infer<typeof rowSchema>

export const KatanaDataGridApi = {
  name: 'KatanaDataGrid',
  schema: z
    .object({
      label: CommonSchemas.DynamicString.describe('Accessible name of the table, read by screen readers.'),
      columns: z.array(columnSchema).min(1).max(40).describe('The columns, left to right.'),
      rows: z
        .union([z.array(rowSchema).max(MAX_ROWS), CommonSchemas.DataBinding])
        .describe(
          `The rows: an array of objects, each with an "id" and one value per column id. Either literal or {"@path": "/rows"} bound to a data-model array, so updateDataModel can refresh it. At most ${MAX_ROWS} rows are shown.`,
        ),
      density: z
        .enum(['compact', 'default', 'relaxed', 'comfortable'])
        .default('default')
        .describe(
          'Row height: compact 20, default 24, relaxed 32 for dense panel tables; comfortable 40 (14px text, 48px header, ruled) for full-page tables such as screeners and reports.',
        )
        .optional(),
      locale: z
        .string()
        .describe(
          "Locale of 'compact' abbreviations and 'date' values (en-US: K/M/B/T, zh-CN: CJK myriad units). Defaults to en-US.",
        )
        .optional(),
      maxHeight: z
        .number()
        .min(80)
        .max(1600)
        .describe('Largest height in px; the table grows with its rows up to this and then scrolls. Defaults to 360.')
        .optional(),
      selectable: z
        .boolean()
        .default(false)
        .describe('When true rows can be clicked, selected and moved with the keyboard. Requires selectLabels.')
        .optional(),
      selectLabels: z
        .object({
          rowActions: text('Accessible name of the row quick-action bar.'),
          selectedRows: text(
            'Announcement when several rows are selected; {count} is the number, e.g. "{count} rows selected".',
          ),
        })
        .strict()
        .describe('Texts for a selectable table. Required when selectable is true.')
        .optional(),
      rowActions: z
        .array(
          z
            .object({
              key: z.string().min(1).describe('Stable key of the action. The host gets it back.'),
              label: text('The action name, shown on hover and in the context menu.'),
              action: actionSchema(
                'Dispatched when the user picks this action on a row. metadata.extensions.katanaRow carries {rowId, key}.',
              ),
            })
            .strict(),
        )
        .max(6)
        .describe('Quick actions for a row, shown on hover and in the context menu. Only for a selectable table.')
        .optional(),
      onRowClick: actionSchema(
        'Click or Enter on a selectable row returns metadata.extensions.katanaRow with {rowId}. A valid explicit row.link also returns katanaItem with {id, link}.',
      ).optional(),
      weight: weightSchema,
    })
    .strict()
    .superRefine((value, ctx) => {
      if (value.selectable && !value.selectLabels) {
        ctx.addIssue({
          code: 'custom',
          path: ['selectLabels'],
          message: 'selectLabels is required when selectable is true.',
        })
      }
      value.columns.forEach((column, index) => {
        if (column.type === 'side' && !column.sideLabels) {
          ctx.addIssue({
            code: 'custom',
            path: ['columns', index, 'sideLabels'],
            message: 'A side column needs sideLabels.',
          })
        }
      })
    }),
} satisfies ComponentApi

const columnsOf = (columns: readonly Column[]): GridColumn<Row>[] =>
  columns.map((column) => ({
    id: column.id,
    type: column.type as ColumnType,
    value: (row) => {
      const raw = row[column.id]
      if (column.type !== 'time' && column.type !== 'date') return raw
      if (typeof raw === 'number') return raw
      return typeof raw === 'string' ? isoToMs(raw) : undefined
    },
    format: {
      ...(column.digits === undefined ? {} : { digits: column.digits }),
      ...(column.precision === undefined ? {} : { precision: column.precision }),
      ...(column.suffix === undefined ? {} : { suffix: column.suffix }),
      ...(column.unit === undefined ? {} : { unit: column.unit }),
      ...(column.locale === undefined ? {} : { locale: column.locale }),
      ...(column.barMax === undefined ? {} : { barMax: column.barMax }),
      ...(column.label === undefined ? {} : { label: column.label }),
      ...(column.ratingLabels === undefined ? {} : { ratingLabels: column.ratingLabels }),
      ...(column.symbolParts === undefined ? {} : { symbolParts: column.symbolParts }),
      ...(column.timeStyle === undefined ? {} : { timeStyle: column.timeStyle }),
      ...(column.sideLabels === undefined ? {} : { labels: column.sideLabels }),
    },
  }))

const layoutOf = (columns: readonly Column[]): GridColumnLayout[] =>
  columns.map((column) => ({
    id: column.id,
    label: column.title,
    width: column.width ?? 100,
    visible: true,
    ...(column.align === undefined ? {} : { align: column.align }),
    ...(column.sub === undefined ? {} : { sub: column.sub }),
  }))

/** 绑进来的行不可信：只收有字符串 id 的对象，id 重复的后者丢掉，超过上限的截掉。 */
function rowsOf(value: unknown): Row[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const rows: Row[] = []
  for (const item of value) {
    if (rows.length >= MAX_ROWS) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const id = (item as { id?: unknown }).id
    if (typeof id !== 'string' || id === '' || seen.has(id)) continue
    seen.add(id)
    rows.push(item as Row)
  }
  return rows
}

// 保留原有行回执。只有通过校验的显式联动坐标可以送回宿主，不能拷贝整行。
function rowReceipt(row: Row, key?: string) {
  const link = linkSchema.safeParse(row.link)
  const katanaRow = { rowId: row.id, ...(key === undefined ? {} : { key }) }
  if (!link.success || !link.data) return withExtension('katanaRow', katanaRow)
  return { metadata: { extensions: { katanaRow, katanaItem: { id: row.id, link: link.data } } } }
}

type RowActionProp = { key: string; label: string; action?: (extra?: unknown) => unknown }

export const KatanaDataGrid = createComponentImplementation(KatanaDataGridApi, ({ props }) => {
  const columns = useMemo(() => columnsOf(props.columns ?? []), [props.columns])
  const layout = useMemo(() => layoutOf(props.columns ?? []), [props.columns])
  const rows = useMemo(() => rowsOf(props.rows), [props.rows])
  const interactive = props.selectable === true && props.selectLabels !== undefined
  const labels = props.selectLabels
  const host = useMemo(
    () =>
      labels
        ? {
            labels: {
              rowActions: labels.rowActions,
              selectedRows: (selected: { size: number }) => fill(labels.selectedRows, { count: selected.size }),
            },
          }
        : undefined,
    [labels],
  )
  const actions = (props.rowActions ?? []) as RowActionProp[]
  const grid = (
    <DataGrid
      columns={columns}
      layout={layout}
      rows={rows}
      rowId={(row) => row.id}
      label={props.label ?? ''}
      density={props.density}
      locale={props.locale}
      interactive={interactive}
      fit
      maxHeight={props.maxHeight ?? 360}
      onOpen={interactive && props.onRowClick ? (row) => void props.onRowClick?.(rowReceipt(row)) : undefined}
      rowActions={
        interactive && actions.length > 0
          ? (row): readonly RowAction[] =>
              actions.map((item) => ({
                key: item.key,
                label: item.label,
                onSelect: () => void item.action?.(rowReceipt(row, item.key)),
              }))
          : undefined
      }
    />
  )
  return (
    <Cell weight={props.weight}>{host ? <DataGridHostProvider value={host}>{grid}</DataGridHostProvider> : grid}</Cell>
  )
})
