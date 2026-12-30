# GroupedTable

DataGrid 加上分组（#260），不另造表：按 groupBy 把行分进组，每组一个可收起的组头（点三角，或聚焦后 ← 收起、→ 展开、Enter 切换），组头写这组的行数与汇总（晋级 k/n、合计金额…，groupSummary），按列的组内汇总（groupAggregates，如成交额合计）对齐在各列下面；组按汇总数排序（groupMetric，默认行数，默认大的在前）；没分进组的行放最后一组「其他」（otherLabel）。点列头排序时组头不动、行在组内排；表尾合计只算数据行。底下是 DataGrid 的分节（rowSection、sectionSummary、sectionAggregates），列、密度、右键菜单、导出等 DataGrid 的能力都在。调用方的列函数与回调只会收到自己的行，组头是合成的、从不会传给它们。用在：连板梯队、新高按板块、龙虎榜按概念、竞价龙头分组。

## Provide

`*` marks a required prop.

### GroupedTable

除了 rows、rowId、columns 是调用方自己的行，其余同 DataGrid；分组的属性是 groupBy、groupHeading、otherLabel、groupMetric、groupOrder、groupSummary、groupAggregates、collapsed。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `sort` | `SortSpec \| null` | — | Current sort; omit for unsorted. |
| `label` * | `string` | — | Table name read by screen readers. |
| `view` | `GridView` | — | Current view (controlled). |
| `onResize` | `(id: string, width: number) => void` | — | Called after a column width drag; without it there are no drag handles and no reset-columns item. |
| `live` | `boolean` | — | Live data mode (default false): numeric cells (number, price, quantity, pnl, change) flash the up or down color when their value changes, rows glide to their new place when the sort order changes, and newly added rows are highlighted briefly. |
| `interactive` | `boolean` | — | Interactive (default true): rows can be clicked, selected and moved with the keyboard, with a context menu. |
| `locale` | `string` | — | Locale of compact numbers (K/M/B/T for en-US, CJK myriad units for zh-CN) and date columns; a column's format.locale wins. |
| `layout` * | `readonly GridColumnLayout[]` | — | How the columns are laid out: order, visibility, width and header text; stored by the caller. |
| `onExport` | `(csv: string, fileName: string) => void` | — | Called with the CSV text and file name; without it there is no export item. |
| `foot` | `ReactNode` | — | A line of text under the table. |
| `onSortChange` | `(next: SortSpec \| null) => void` | — | Without it sorting is off and headers are plain text, not buttons. |
| `sortRemovable` | `boolean` | — | When false the third click goes back to ascending (a table with a default sort cannot be unsorted). |
| `onLayoutChange` | `(next: GridColumnLayout[]) => void` | — | Layout changed (column menu pin / hide / move, header drag reorder): gets the whole new layout; the caller stores it. |
| `onResetColumns` | `() => void` | — | Reset columns (menu item and shortcut): the caller puts order, visibility, width and sort back to defaults. |
| `revealRow` | `string \| null` | — | Bring the linked row into view without changing the keyboard cursor, selection or focus. |
| `extrasFirst` | `boolean` | — | Put the items from menu before the standard ones (copy, export, reset columns) instead of after. |
| `menuTail` | `() => readonly GridMenuEntry[]` | — | Items placed after the standard ones when extrasFirst is set. |
| `panelMenu` | `() => readonly GridMenuEntry[]` | — | Items added to the menu when the click lands on empty space. |
| `exportName` | `string` | — | File name for the export, without extension. |
| `timeZone` | `string` | — | Time zone of time columns: 'local' (default), 'utc' or an IANA name. |
| `sortLocale` | `string` | — | Locale for sorting text columns (Intl.Collator); follows the runtime when omitted. |
| `collapseColumns` | `boolean` | — | Priority columns (default true): at standard and hero emphasis, when the visible columns do not fit the container, the lowest-priority columns (GridColumn.priority; undeclared ones count up in declaration order) are collapsed and a "+N cols" capsule appears at the right end of the header; clicking it switches to horizontal scrolling with every column. |
| `containerWidth` | `number` | — | Container width in px for the priority columns; measured with a ResizeObserver when omitted. |
| `density` | `GridDensity` | — | Row height tier: compact, default, relaxed for dense panel tables; comfortable (40px rows, 14px text, ruled) for full-page tables. |
| `hideHeader` | `boolean` | — | Do not draw the header (a two-column metrics table, say). |
| `headExtra` | `(columnId: string) => ReactNode` | — | Extra content after the sort button in each column head (a search icon on the Symbol head, say): given per column id, null for none. |
| `headEnd` | `ReactNode` | — | Content at the far right of the header (the "+ add column" button, wired to ColumnPicker); floats over the header end and takes no column. |
| `autoRowHeight` | `boolean` | — | Row height follows the content (multi-line cells, buttons in rows): the density height is a minimum and the measured height wins; cell text may wrap. |
| `ruled` | `boolean` | — | Draw a thin rule between rows; on by default for density comfortable. |
| `selectable` | `boolean \| { selectAllLabel: string }` | — | When false, clicking a row neither selects nor opens it and there is no hover tint; only keyboard movement and expanding remain (for tables of mostly buttons). |
| `selectionActions` | `(selected: ReadonlySet<string>) => ReactNode` | — | Bulk actions for the selected rows (#355): when given and the user makes a deliberate multi-selection (2+ rows, or Ctrl/⌘-click, Shift-range, Ctrl+A; a plain click or ↑↓ is navigation and does not show it), a selection bar ("N selected", these actions, Clear) cross-fades in over the header, same height, without moving the body. |
| `stretch` | `boolean` | — | Treat column widths as proportions: when the container is wider than the sum, the extra space is shared by width ratio; by default widths are fixed pixels. |
| `fit` | `boolean` | — | Height follows the content (a small table in a dialog): no scrollbar up to maxHeight px. |
| `maxHeight` | `number` | — | Largest height in px when fit is set. |
| `onCursorChange` | `(id: string \| null) => void` | — | Called when the keyboard cursor moves to another row (click, arrow keys) or leaves the rows; lets host hotkeys act on the current row (Alt+Enter flags it). |
| `renderCards` | `(rows: readonly Row[], ctx: GridCardsContext) => ReactNode` | — | Card view renderer (#435): when given, a table / cards toggle appears at the head end. |
| `defaultView` | `GridView` | — | Initial view when uncontrolled; 'table' by default. |
| `onViewChange` | `(view: GridView) => void` | — | Called when the toggle switches view. |
| `viewLabels` | `GridViewLabels` | — | Texts of the view toggle and the card-view sort bar; English defaults. |
| `classNames` | `Partial<Record<GridSlot, string>>` | — | Extra class names per part. |
| `columns` * | `readonly GridColumn<Row>[]` | — | Column definitions, a module-level constant (same as DataGrid). |
| `rows` * | `readonly Row[]` | — | The rows (no header rows: the table makes them). |
| `rowId` * | `(row: Row) => string` | — | Returns the stable id of a row. |
| `groupBy` * | `(row: Row) => string \| null \| undefined` | — | Which group a row belongs to: the group key. |
| `groupHeading` | `(info: GroupInfo<Row>) => ReactNode` | — | Heading of a group (what the header row shows next to the triangle); defaults to the group key. |
| `otherLabel` | `ReactNode` | `DEFAULT_OTHER` | Heading of the trailing group of rows without a group key; defaults to "Other". |
| `groupMetric` | `GroupOptions<Row>['metric']` | — | The number groups are ordered by (total amount, promotion rate…); defaults to the row count. |
| `groupOrder` | `GroupOptions<Row>['order']` | — | desc (default): the larger first. |
| `groupSummary` | `(info: GroupInfo<Row>) => ReactNode` | — | Summary at the right end of a group header (k/n promoted, a total…); the row count is always shown by the header itself. |
| `groupAggregates` | `GridSummary<Row>['columns']` | — | Per-group aggregates drawn in the header row under their columns (same aggregates as summary: sum, avg, min, max, median, count or a function); the first visible column keeps the heading. |
| `summary` | `readonly GridSummary<Row>[]` | — | Foot summary rows over the data rows (headers excluded). |
| `onOpen` | `(row: Row) => void` | — | What a plain click on a row does (never called for a group header). |
| `rowState` | `{ isOpened?: (row: Row) => boolean; isVoided?: (row: Row) => boolean }` | — | Row state predicates (see DataGrid.rowState): which row is open, which rows are voided. |
| `rowClass` | `(row: Row) => string \| undefined` | — | Extra class name for a row. |
| `rowProps` | `DataGridProps<Row>['rowProps']` | — | Extra attributes for a row. |
| `rowActions` | `DataGridProps<Row>['rowActions']` | — | Row quick actions (see DataGrid.rowActions). |
| `renderSubRow` | `(row: Row) => ReactNode` | — | Expandable detail row of a data row (see DataGrid.renderSubRow). |
| `menu` | `(rows: Row[]) => ReturnType<NonNullable<DataGridProps<Row>['menu']>>` | — | Items appended to the context menu, acting on the selected data rows (group headers are left out). |
| `askText` | `(rows: Row[]) => string \| null` | — | Summary text of the selected data rows for "Ask the agent". |
| `rowInfo` | `(row: Row) => string` | — | Gray text at the bottom of a row's context menu. |
| `collapsed` | `ReadonlySet<string>` | — | Collapsed group keys (controlled); the "Other" group has key null written as the empty string "". |
| `defaultCollapsed` | `readonly string[]` | — | Uncontrolled: group keys collapsed at first. |
| `onCollapsedChange` | `(key: string, collapsed: boolean) => void` | — | Called when a group is collapsed or expanded; key is "" for the "Other" group. |

### buildGroups(rows, { groupBy, metric, order })

纯函数：分组并排序；没有组键（null、undefined、空白）的行进尾部 key 为 null 的「其他」组。

### flattenGroups(groups)

纯函数：摊平成「组头 + 行」的列表，DataGrid 的分节认它。

### countPassed(rows, passed)

纯函数：{ k, n }，n 是组内行数，k 是满足条件的行数（晋级 k/n）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { GroupedTable, countPassed, type GridColumn, type GridColumnLayout } from '@katana-ui/react/blocks'

// Example data: made up stocks on a limit-up ladder, not market data. Rows without a board count fall into the trailing "Other" group.
type Row = { id: string; name: string; boards: number | null; change: number; amount: number; promoted: boolean }
const ROWS: Row[] = [
  { id: 'a', name: 'Alpha Tech', boards: 4, change: 10.0, amount: 3.2e8, promoted: true },
  { id: 'b', name: 'Beta Robotics', boards: 3, change: 10.0, amount: 5.6e8, promoted: true },
  { id: 'c', name: 'Gamma Power', boards: 3, change: 9.98, amount: 1.9e8, promoted: false },
  { id: 'd', name: 'Delta Chips', boards: 2, change: 10.01, amount: 8.4e8, promoted: true },
  { id: 'e', name: 'Epsilon Drive', boards: 2, change: 9.99, amount: 2.7e8, promoted: false },
  { id: 'f', name: 'Zeta Bio', boards: 2, change: 8.2, amount: 4.1e8, promoted: false },
  { id: 'g', name: 'Eta Retail', boards: 1, change: 10.0, amount: 1.2e8, promoted: true },
  { id: 'h', name: 'Theta Media', boards: 1, change: 10.0, amount: 0.9e8, promoted: false },
  { id: 'i', name: 'Iota Mining', boards: null, change: 3.4, amount: 6.3e8, promoted: false },
]
const COLUMNS: GridColumn<Row>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'change', type: 'change', value: (row) => row.change },
  { id: 'amount', type: 'cnAmount', value: (row) => row.amount },
]
const LAYOUT: GridColumnLayout[] = [
  { id: 'name', label: 'Name', width: 170, visible: true },
  { id: 'change', label: 'Change', width: 90, visible: true },
  { id: 'amount', label: 'Turnover', width: 110, visible: true },
]

export function GroupedTableUsage() {
  return (
    <div style={{ width: 460, maxWidth: '100%' }}>
      <GroupedTable
        label="Limit-up ladder (example data)"
        columns={COLUMNS}
        layout={LAYOUT}
        rows={ROWS}
        rowId={(row) => row.id}
        groupBy={(row) => (row.boards === null ? null : String(row.boards))}
        groupHeading={(group) => `${group.key} boards`}
        groupMetric={(group) => Number(group.key)}
        groupSummary={(group) => {
          const { k, n } = countPassed(group.rows, (row) => row.promoted)
          return `${k}/${n} promoted`
        }}
        groupAggregates={{ amount: 'sum' }}
        otherLabel="Other"
        fit
      />
    </div>
  )
}
```

## States

- 组头：三角 · 标题 · 行数 · 汇总（右端）；收起时三角转向、只留组头，行数照写。
- 组的次序：按 groupMetric 从大到小（groupOrder: "asc" 反过来）；没写 groupMetric 按行数；metric 返回 null 的组排在有数的后面；同数保持首次出现的次序。
- 「其他」：groupBy 返回 null、undefined 或空白的行；永远在最后，不参与排序；没有这样的行就没有这一组。
- 按列排序：组头与组的次序不动，行在组内排；表尾合计（summary）只算数据行，不算组头。
- 收起：collapsed（组键的集合，「其他」的键是空串）受控，给了它收起展开只经 onCollapsedChange 通知；不给就自己记，defaultCollapsed 是一开始收起的组。

## Don't

- 不要为分组另做一张表：要分节、要汇总，用它或 DataGrid 的 rowSection。
- 不要在列函数里假设会收到组头：它们只会收到调用方自己的行。
- 不要把组的排序数写进 groupSummary 的字里再解析：排序用 groupMetric 给数。

## Composition

```
GroupedTable
  DataGrid
    表头
    组头行（三角 · 标题 · 行数 · 汇总 · 按列的组内汇总）
    数据行 × 组内行数
    …（每组一段，「其他」在最后）
    表尾合计
```

## Keyboard

- `←`：在组头上：收起这一组
- `→`：在组头上：展开这一组
- `Enter`：在组头上：切换收起 / 展开
