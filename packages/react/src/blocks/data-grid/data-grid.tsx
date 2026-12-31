// SPDX-License-Identifier: MIT
/**
 * Data table with sorting, column layout, virtual rows, keyboard selection and a context menu.
 * 数据表；类型在 data-grid-props.ts，表头 grid-head.tsx，格子 grid-cells.tsx，右键菜单 grid-menu.tsx，列宽 use-column-sizing.ts（体检 §7 拆分）。
 */
import {
  columnOrderingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnSizingState,
  type ColumnVisibilityState,
  type SortingState,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn.ts'
import { useItemLink } from '../../lib/data-link.ts'
import { useEmphasis } from '../../layout/emphasis.tsx'
import { useEnterMarks, useFlipList } from '../../lib/live.ts'
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '../../primitives/context-menu.tsx'
import { RowActions } from '../../quotes/row-actions.tsx'
import { barExtent, defaultAlign, exportTable, resolveCell, resolveHeat, sortComparator } from './columns.ts'
import { HEAD_HEIGHTS, HEAD_SUB_EXTRA, ROW_HEIGHTS, type DataGridProps } from './data-grid-props.ts'
import { CellBody, FLASH_TYPES, FlashCell, keepActionsInView } from './grid-cells.tsx'
import { GridHead } from './grid-head.tsx'
import { Checkbox } from '../../primitives/checkbox.tsx'
import { GridSelectionBar } from './grid-selection-bar.tsx'
import { GridSummaryRow, summaryCells } from './grid-summary-row.tsx'
import { ToneText } from '../../quotes/tone-text.tsx'
import { DefaultMenu, gridMenuEntries, type GridMenuOn, type RowMoveTo } from './grid-menu.tsx'
import { resolveLabels, useDataGridHost } from './host.tsx'
import { EMPTY_SELECTION, clickSelection, moveCursor, tableCsv, tableTsv, type Selection } from './model.ts'
import { COLUMNS_TOGGLE_RESERVE, fitPriorityColumns, priorityOf, type PriorityColumn } from './priority-columns.ts'
import {
  applyRowOrder,
  expandMoving,
  isSameOrder,
  mergeVisibleOrder,
  moveRows,
  moveRowsBy,
  restoreCollapsed,
  sectionMembers,
  sortWithinSections,
} from './row-order-model.ts'
import { GridSectionRow, type SectionAggregateCell } from './grid-section-row.tsx'
import { DEFAULT_VIEW_LABELS, GridCardsBar, GridViewToggle, type GridView } from './grid-view.tsx'
import { useColumnSizing } from './use-column-sizing.ts'
import { useRowDrag } from './use-row-drag.ts'

export type { DataGridProps, GridColumnLayout, GridDensity, GridRowProps, GridSlot } from './data-grid-props.ts'

// 数据表：账户、仓位、订单、交易这几张表共用的表格，从应用的 panels/kit/DataTable 拆出（#1869）。包里这一份不认识应用：
// 列的排序、显隐、宽度、顺序是受控的（调用方存），行为交给 @tanstack/react-table（v9 的 headless 表），行多时只画看得见的那一段
// （@tanstack/react-virtual，行高固定）；应用的能力（快捷键、文案、右键菜单怎么画、问 Agent）经 DataGridHost 注入。
// 行为出处：ATAS X 8.0.15 Tables 四张表，2026-10-11 实测（#232）：列可排序、可调宽、可隐藏；行右键 Copy (Ctrl+C)、
// Save to file… (Ctrl+S)、Reset (Ctrl+R)。键盘与多选照自选表：↑↓ 移一行、Home / End、Enter 打开、Shift / Ctrl 点选多行、Esc 清掉选择、
// 菜单键 / Shift+F10 开右键菜单。语义是 ARIA grid：焦点停在表上，aria-activedescendant 指着键盘所在的那一行。

/** 子行没有内容的写法（null、undefined、false）：这一行不能展开。 */
const hasContent = (node: ReactNode): boolean => node !== null && node !== undefined && node !== false

/** 虚拟滚动给没量过的子行的估高（像素）；量到以后以真实高度为准。 */
const SUBROW_ESTIMATE = 96

/** compact 分量（#115）只留表的前几行；待定：起始值，看 KATANAview 样板时量。 */
const COMPACT_ROW_LIMIT = 5

/** compact 分量（#117）里没有列标 `compact: true` 时留几个可见列：名称加一个主数。 */
const COMPACT_DEFAULT_COLUMNS = 2

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  columnVisibilityFeature,
  columnSizingFeature,
  columnOrderingFeature,
})

export function DataGrid<Row extends object>({
  columns,
  layout,
  rows,
  rowId,
  label,
  sort = null,
  onSortChange,
  sortRemovable = true,
  onLayoutChange,
  onResize,
  onResetColumns,
  onOpen,
  restoreRow,
  rowState,
  rowClass,
  rowProps,
  renderSubRow,
  expanded,
  onExpandedChange,
  defaultExpanded,
  menu,
  rowActions,
  extrasFirst,
  menuTail,
  panelMenu,
  rowInfo,
  askText,
  exportName = 'table',
  onExport,
  foot,
  summary,
  presorted,
  rowTree,
  timeZone,
  sortLocale,
  collapseColumns = true,
  containerWidth,
  density = 'default',
  locale,
  hideHeader,
  headExtra,
  headEnd,
  autoRowHeight,
  ruled = density === 'comfortable',
  selectable: selectionMode = true,
  selectionActions,
  interactive = true,
  fit,
  stretch,
  maxHeight,
  live = false,
  rowOrder,
  onRowOrderChange,
  rowSection,
  collapsedSections,
  defaultCollapsedSections,
  onSectionCollapsedChange,
  sectionSummary,
  sectionAggregates,
  onCursorChange,
  renderCards,
  view: viewProp,
  defaultView = 'table',
  onViewChange,
  viewLabels,
  classNames = {},
}: DataGridProps<Row>) {
  const linked = useItemLink(rows)
  const { isOpened, isVoided, revealRow = linked.selected && rowId(linked.selected) } = rowState ?? {}
  const [ownView, setOwnView] = useState<GridView>(defaultView)
  const view: GridView = renderCards ? (viewProp ?? ownView) : 'table'
  const setView = (next: GridView) => {
    if (viewProp === undefined) setOwnView(next)
    onViewChange?.(next)
  }
  const viewTexts = { ...DEFAULT_VIEW_LABELS, ...viewLabels }
  const viewToggle = renderCards ? <GridViewToggle view={view} onViewChange={setView} labels={viewTexts} /> : null
  const headTail =
    viewToggle && headEnd ? (
      <>
        {viewToggle}
        {headEnd}
      </>
    ) : (
      (viewToggle ?? headEnd)
    )
  const host = useDataGridHost()
  const selectable = selectionMode !== false
  const selectAllLabel = typeof selectionMode === 'object' ? selectionMode.selectAllLabel : undefined
  const texts = resolveLabels(host)
  // 分量（#115）：compact 不出表头、只留排好序之后的前几行；hero 字上一档（样子在 data-grid.css）；密度（行高）仍由 density 管。
  const emphasis = useEmphasis()
  const compact = emphasis === 'compact'
  const noHeader = hideHeader === true || compact
  const id = useId()
  const rowHeight = ROW_HEIGHTS[density]
  const headHeight = layout.some((column) => column.visible && column.sub)
    ? HEAD_HEIGHTS[density] + HEAD_SUB_EXTRA[density]
    : HEAD_HEIGHTS[density]
  const byId = useMemo(() => new Map(columns.map((column) => [column.id, column])), [columns])
  const layoutOf = useMemo(() => new Map(layout.map((entry) => [entry.id, entry])), [layout])
  const labelOf = (column: string) => layoutOf.get(column)?.label ?? column
  const alignOf = (column: string) => layoutOf.get(column)?.align ?? defaultAlign(byId.get(column)?.type)
  const env = { timeZone, locale }
  // bar 列的条按整列归一：本列所有行里绝对值最大者当满格（虚拟滚动只画看得见的行，但基准看全部行）。
  const extents = useMemo(
    () =>
      new Map(
        columns
          .filter((column) => column.type === 'bar')
          .map((column) => [column.id, barExtent(column, rows, { timeZone, locale })] as const),
      ),
    [columns, rows, timeZone, locale],
  )

  const defs = useMemo(() => {
    const helper = createColumnHelper<typeof features, Row>()
    return helper.columns(
      columns.map((column) => {
        const compare = sortComparator(column.type, sortLocale)
        return helper.accessor((row) => resolveCell(column, row, { timeZone, locale }).sort, {
          id: column.id,
          header: column.id,
          sortUndefined: 'last',
          sortDescFirst: false,
          sortFn: (a, b, columnId) => compare(a.getValue(columnId), b.getValue(columnId)),
        })
      }),
    )
  }, [columns, sortLocale, timeZone, locale])

  const sorting: SortingState = sort ? [{ id: sort.id, desc: sort.desc }] : []
  // 手动行序（#77 G7）：按 rowOrder 排好再交给表；按列排序时表照样按列排（挪行这时关掉）。
  const orderedRows = useMemo(
    () => (rowOrder ? applyRowOrder(rows, rowId, rowOrder) : (rows as Row[])),
    [rows, rowId, rowOrder],
  )
  // compact 分量（#117）只画名称与主数：有列标了 compact: true 就只留那几列，一列都没标就留前两个可见列（都是显隐之上再收一道，layout 本身不动）。
  const compactKept = useMemo(() => {
    const shown = layout.filter((column) => column.visible).map((column) => column.id)
    const marked = shown.filter((columnId) => byId.get(columnId)?.compact === true)
    return new Set(marked.length > 0 ? marked : shown.slice(0, COMPACT_DEFAULT_COLUMNS))
  }, [layout, byId])
  // 列优先级（#122）：放不下就按优先级收列，只在 standard / hero、有表头时。宽度用 layout 的列宽（拖列宽时不跟着算，免得拖到一半列被收走）；
  // 没量到之前（第一帧、服务端渲染）当放得下，量到以后在绘制前重算。
  const priorityOn = collapseColumns && !compact && !noHeader
  const [measuredWidth, setMeasuredWidth] = useState(0)
  const [toggleWidth, setToggleWidth] = useState(0)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const viewportWidth = containerWidth ?? measuredWidth
  const priorityFit = priorityOn
    ? fitPriorityColumns(
        layout
          .filter((column) => column.visible && byId.has(column.id))
          .map((column): PriorityColumn => {
            const declared = columns.findIndex((entry) => entry.id === column.id)
            return {
              id: column.id,
              width: column.width,
              priority: priorityOf(byId.get(column.id)?.priority, declared),
              fixed: column.fixed || byId.get(column.id)?.keepVisible,
            }
          }),
        viewportWidth,
        toggleWidth || COLUMNS_TOGGLE_RESERVE,
      )
    : null
  const hiddenColumns = priorityFit?.hidden ?? 0
  const collapsed = hiddenColumns > 0 && !columnsOpen
  // 出胶囊时表头与数据行的右端都让出胶囊的宽度（#128）：胶囊不透明、贴在可视区右端，不让位就盖住最后一列的表头。
  // 用 toggleBox 量到的真实宽度，没量到的第一帧用预留值（与上面收列用的同一个数，所以让位后不会多出半列）。
  const toggleReserve = hiddenColumns > 0 ? toggleWidth || COLUMNS_TOGGLE_RESERVE : 0
  // 没写进 layout 的列不画（layout 管顺序与显隐；TanStack 对不在显隐表里的列默认显示，并排到最后）。
  const visibility: ColumnVisibilityState = Object.fromEntries([
    ...columns.filter((column) => !layoutOf.has(column.id)).map((column) => [column.id, false] as const),
    ...layout.map((column) => [
      column.id,
      column.visible &&
        (!compact || compactKept.has(column.id)) &&
        (!collapsed || priorityFit?.kept.has(column.id) === true),
    ]),
  ])
  const scroller = useRef<HTMLDivElement>(null)
  const gridBody = useRef<HTMLDivElement>(null)
  const { drag, resizing, canFit, fitRows, startResize } = useColumnSizing<Row>({
    scroller,
    layout,
    byId,
    layoutOf,
    env,
    sortable: interactive && onSortChange !== undefined,
    onResize,
    onLayoutChange,
  })
  const sizing: ColumnSizingState = Object.fromEntries(
    layout.map((column) => [column.id, drag?.id === column.id ? drag.width : column.width]),
  )
  const table = useTable({
    features,
    columns: defs,
    data: orderedRows,
    getRowId: rowId,
    state: { sorting, columnVisibility: visibility, columnSizing: sizing, columnOrder: layout.map((c) => c.id) },
    enableSortingRemoval: sortRemovable,
    manualSorting: presorted === true,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater
      onSortChange?.(next[0] ? { id: next[0].id, desc: next[0].desc } : null)
    },
  })

  // 分节（#77 G7、#87 第 1 条）：标题行由 rowSection 认出；按列排序时标题行不参与排序，各节里的行在节内排；收起的节只留标题行。
  const sectionIds = new Set(
    rowSection ? orderedRows.filter((row) => hasContent(rowSection(row))).map((row) => rowId(row)) : [],
  )
  const isSection = (rowKey: string) => sectionIds.has(rowKey)
  const tableRows = table.getRowModel().rows
  const regroup = sectionIds.size > 0 && sorting.length > 0 && presorted !== true
  const tableByKey = regroup ? new Map(tableRows.map((row) => [row.id, row])) : null
  const sortedRows = tableByKey
    ? sortWithinSections(
        orderedRows.map((row) => rowId(row)),
        tableRows.map((row) => row.id),
        isSection,
      ).flatMap((rowKey) => tableByKey.get(rowKey) ?? [])
    : tableRows
  const [ownCollapsed, setOwnCollapsed] = useState<ReadonlySet<string>>(() => new Set(defaultCollapsedSections))
  const collapsedSet = collapsedSections ?? ownCollapsed
  const sortedKeys = sortedRows.map((row) => row.id)
  const members = sectionIds.size > 0 ? sectionMembers(sortedKeys, isSection) : new Map<string, string[]>()
  const collapsedHidden = new Set(
    [...collapsedSet].filter((section) => sectionIds.has(section)).flatMap((section) => members.get(section) ?? []),
  )
  const shownRows = collapsedHidden.size > 0 ? sortedRows.filter((row) => !collapsedHidden.has(row.id)) : sortedRows
  const toggleSection = (section: string) => {
    const next = !collapsedSet.has(section)
    if (!collapsedSections) {
      const own = new Set(ownCollapsed)
      if (next) own.add(section)
      else own.delete(section)
      setOwnCollapsed(own)
    }
    onSectionCollapsedChange?.(section, next)
  }
  const originalOf = new Map(sortedRows.map((row) => [row.id, row.original]))
  const modelRows = compact ? shownRows.slice(0, COMPACT_ROW_LIMIT) : shownRows
  // 不静默截断（KATANAview 决策记录 0030）：被 compact 截掉的行数写在表下面（收起的节藏的行不算，标题上写着个数）。
  const hiddenRows = shownRows.length - modelRows.length
  // 适应内容按排好序的前若干行量。
  const fitColumns = (ids: readonly string[]) =>
    fitRows(
      ids,
      modelRows.map((row) => row.original),
    )
  const order = modelRows.map((row) => row.id)
  const sectionOf = (original: Row): ReactNode => rowSection?.(original)
  // compact 只画前几行（#117），挪行只在 standard / hero 里开。
  const reorderable = interactive && onRowOrderChange !== undefined && !compact
  const canMove = reorderable && sort === null
  const [announce, setAnnounce] = useState('')
  const commitOrder = (next: string[], moving: readonly string[]) => {
    if (isSameOrder(next, order)) return
    // 收起的节里藏着的行跟着标题走（#87）；过滤中只看得见一部分行：挪完填回整份次序，藏起来的行不动。
    const full = restoreCollapsed(next, sortedKeys, collapsedSet, isSection)
    onRowOrderChange?.(rowOrder ? mergeVisibleOrder(rowOrder, full) : full)
    const position = next.indexOf(moving[0]) + 1
    setAnnounce(texts.rowOrder.moved({ count: moving.length, position, total: next.length }))
  }
  // 展开：受控时听调用方，不然自己记「用户展开或收起过的行」，没动过的行看 defaultExpanded。
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(new Map())
  const isExpanded = (rowKey: string, original: Row): boolean =>
    expanded ? expanded.has(rowKey) : (toggled.get(rowKey) ?? defaultExpanded?.(original) ?? false)
  const hasSubRow = (original: Row): boolean => renderSubRow !== undefined && hasContent(renderSubRow(original))
  const setExpanded = (rowKey: string, next: boolean) => {
    if (!expanded) setToggled(new Map(toggled).set(rowKey, next))
    onExpandedChange?.(rowKey, next)
  }
  // 画出来的条目：每行一条，展开了的行后面跟它的子行。
  const items: { row: (typeof modelRows)[number]; sub: boolean }[] = []
  for (const row of modelRows) {
    items.push({ row, sub: false })
    if (isExpanded(row.id, row.original) && hasSubRow(row.original)) items.push({ row, sub: true })
  }
  const itemIndexOf = (rowKey: string) => items.findIndex((item) => item.row.id === rowKey && !item.sub)
  // 这次选择是不是「有意的多选」手势（Ctrl / ⌘ 点、Shift 连选、Ctrl+A）：决定选中栏出不出（#355）。
  const [picked, setPicked] = useState(false)
  const [selection, setSelection] = useState<Selection>(() =>
    restoreRow != null && rows.some((row) => rowId(row) === restoreRow)
      ? { selected: new Set([restoreRow]), anchor: restoreRow, cursor: restoreRow }
      : EMPTY_SELECTION,
  )
  const [menuOn, setMenuOn] = useState<GridMenuOn>('panel')
  const [menuColumn, setMenuColumn] = useState<string | null>(null)
  const keyboardMenu = useRef(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // 实时模式：新增的行高亮、顺序变了行换位；hooks 一直在跑（只是比较一遍 id），只有 live 时才往行上挂类名与 data-live-id。
  const enterMarks = useEnterMarks(order)
  useFlipList(scroller, order)
  const cursor = selection.cursor !== null && order.includes(selection.cursor) ? selection.cursor : null
  // 键盘所在的行变了告诉调用方（#87 第 4 条：Alt+Enter 插旗这类宿主的快捷键作用在这一行上）。
  const cursorChanged = useEffectEvent((next: string | null) => onCursorChange?.(next))
  useEffect(() => {
    cursorChanged(cursor)
  }, [cursor])
  const rowDomId = (rowKey: string) => `${id}-${order.indexOf(rowKey)}`

  // initialRect：没量到滚动区之前（第一帧、服务端渲染）按 20 行高估，量到以后以真实高度为准。
  // 返回的函数不能被 React Compiler 记忆化，只在这个组件里用，不传给别的记忆化组件。
  // oxlint-disable-next-line react/incompatible-library -- Oxlint 1.97 新增的规则，既有写法照旧放行（#406），逐处整改另开票
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scroller.current,
    estimateSize: (index) => (items[index].sub ? SUBROW_ESTIMATE : rowHeight),
    overscan: 8,
    initialRect: { width: 0, height: maxHeight ?? rowHeight * 20 },
    getItemKey: (index) => (items[index].sub ? `${items[index].row.id}\u0000sub` : items[index].row.id),
  })

  const visibleColumns = table.getVisibleLeafColumns()
  const totalWidth = visibleColumns.reduce((sum, column) => sum + column.getSize(), 0)
  // compact 下不出横向滚动条：名称列（第一个靠左的列，没有就第一列）吃掉剩下的宽度，其余列按自己的宽度，名称超长省略号截断。
  const flexColumn = compact
    ? (visibleColumns.find((column) => alignOf(column.id) === 'start') ?? visibleColumns[0])?.id
    : undefined
  const template = visibleColumns
    .map((column) =>
      compact
        ? column.id === flexColumn
          ? 'minmax(0, 1fr)'
          : `${column.getSize()}px`
        : stretch
          ? `minmax(${column.getSize()}px, ${column.getSize()}fr)`
          : `${column.getSize()}px`,
    )
    .concat(toggleReserve > 0 ? [`${toggleReserve}px`] : [])
    .join(' ')
  // 标了 fixed 的列横向滚动时粘在左边：靠前的固定列挨着排，每列的 left 是它前面固定列的宽度之和。
  const stuck = new Map<string, number>()
  let left = 0
  for (let at = 0; at < visibleColumns.length; at++) {
    const column = visibleColumns[at]
    if (!layoutOf.get(column.id)?.fixed) continue
    stuck.set(column.id, left)
    left += column.getSize()
  }
  // 汇总行：一个看得见的列都没配聚合的整行不画（只剩行名的空行没有信息）；compact 只留前几行，不画汇总。
  const shownSummary = (compact ? [] : (summary ?? [])).filter((entry) =>
    visibleColumns.some((column) => entry.columns[column.id] !== undefined),
  )
  // 分节标题行里的组内汇总（#87）：对这一节的全部行（收起的也算）按列聚合；标题占住前面没配聚合的那几列（至少一列）。
  const sectionLead = Math.max(
    1,
    visibleColumns.findIndex((column) => sectionAggregates?.[column.id] !== undefined),
  )
  const sectionCells = (section: string): SectionAggregateCell[] => {
    const memberRows = (members.get(section) ?? []).flatMap((rowKey) => {
      const original = originalOf.get(rowKey)
      return original === undefined ? [] : [original]
    })
    const shown = visibleColumns.slice(sectionLead).map((column) => byId.get(column.id)!)
    const cells = summaryCells(shown, memberRows, { id: section, label: '', columns: sectionAggregates ?? {} }, env)
    return shown.map((column) => {
      const entry = cells.get(column.id)
      return {
        id: column.id,
        end: alignOf(column.id) === 'end',
        className: stickClass(column.id),
        style: stickStyle(column.id),
        content:
          entry === undefined ? null : entry.cell.direction !== undefined ? (
            <ToneText tone={entry.cell.direction}>{entry.cell.text}</ToneText>
          ) : (
            entry.cell.text
          ),
      }
    })
  }
  // 操作列在最右边时随视口移动。给固定首列和收列按钮留位，手动移到中间或隐藏时尊重原布局。
  const lastColumn = visibleColumns.at(-1)
  const stickyEnd =
    lastColumn &&
    !compact &&
    byId.get(lastColumn.id)?.stickyEnd &&
    !stuck.has(lastColumn.id) &&
    totalWidth + toggleReserve > viewportWidth &&
    viewportWidth > left + lastColumn.getSize() + toggleReserve
      ? lastColumn.id
      : undefined
  const stuckIds = visibleColumns.filter((column) => stuck.has(column.id)).map((column) => column.id)
  const stickClass = (columnId: string) =>
    stickyEnd === columnId
      ? ' is-fixed is-fixed-end'
      : stuck.has(columnId)
        ? ` is-fixed${columnId === stuckIds[0] ? ' is-fixed-first' : ''}${columnId === stuckIds.at(-1) ? ' is-fixed-last' : ''}`
        : ''
  const stickStyle = (columnId: string) =>
    stickyEnd === columnId ? { right: toggleReserve } : stuck.has(columnId) ? { left: stuck.get(columnId) } : undefined

  const targetRows = (): Row[] => {
    const picked = modelRows.filter((row) => selection.selected.has(row.id))
    if (picked.length) return picked.map((row) => row.original)
    const at = cursor !== null ? modelRows.find((row) => row.id === cursor) : undefined
    return at ? [at.original] : []
  }
  /** 要挪的行：选中的行（按显示次序），没选就是键盘所在的那一行。 */
  const targetIds = (): string[] => {
    const picked = order.filter((key) => selection.selected.has(key))
    return picked.length ? picked : cursor !== null ? [cursor] : []
  }
  const moveTarget = (to: RowMoveTo) => {
    if (!canMove) {
      setAnnounce(texts.rowOrder.sorted)
      return
    }
    const moving = targetIds()
    if (moving.length === 0) return
    const next =
      to === 'up' || to === 'down'
        ? moveRowsBy(order, moving, to === 'up' ? -1 : 1, isSection)
        : moveRows(order, moving, to === 'top' ? (order[0] ?? null) : null, isSection)
    commitOrder(next, moving)
  }
  // 分量只管显示，不管数据（#117）：复制与导出照 standard，带全部可见列；导出带全部行（排好序的），不受 compact 的列筛选与前几行影响。
  const dataColumnIds = layout.filter((column) => column.visible && byId.has(column.id)).map((column) => column.id)

  const copy = () => {
    const target = targetRows()
    if (target.length === 0) return
    const { header, lines } = exportTable(byId, dataColumnIds, labelOf, target, env, false)
    void navigator.clipboard?.writeText(tableTsv(header, lines)).catch(() => {})
  }
  const save = () => {
    if (!onExport) return
    const { header, lines } = exportTable(
      byId,
      dataColumnIds,
      labelOf,
      sortedRows.map((row) => row.original),
      env,
      true,
    )
    onExport(tableCsv(header, lines), `${exportName}.csv`)
  }
  const resetColumns = () => onResetColumns?.()

  const open = (row: Row) => {
    linked.pick(row)
    onOpen?.(row)
  }
  const ask = (target: Row[]) => host?.askAgent?.(askText?.(target) ?? null)
  const canAsk = askText !== undefined && host?.askAgent !== undefined
  const dataKeys = selectAllLabel && sectionIds.size ? order.filter((id) => !isSection(id)) : order
  function selectVisible() {
    if (!dataKeys.length) return
    setPicked(true)
    setSelection({
      selected: new Set(dataKeys),
      anchor: dataKeys[0]!,
      cursor: cursor && dataKeys.includes(cursor) ? cursor : dataKeys[0]!,
    })
  }
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!interactive || event.target !== event.currentTarget) return
    setSelectedByKey(true)
    // 宿主没给键位表时，菜单键与 Shift+F10 也开右键菜单（这是系统通用的键，不属于宿主的键位表）。
    const action =
      host?.matchKey?.(event) ??
      (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey) ? 'contextMenu' : null)
    if (action === 'askAgent') {
      if (!canAsk) return
      event.preventDefault()
      ask(targetRows())
      return
    }
    if (action === 'copy') copy()
    else if (action === 'save') save()
    else if (action === 'resetColumns') resetColumns()
    if (action === 'copy' || action === 'save' || action === 'resetColumns') {
      event.preventDefault()
      return
    }
    // 挪行（#77 G7）：Alt+↑ / Alt+↓ 把选中的行（没选就是键盘所在的行）上下挪一格；按列排序时读出原因。
    if (
      reorderable &&
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      event.preventDefault()
      moveTarget(event.key === 'ArrowUp' ? 'up' : 'down')
      return
    }
    // 全选（#355）：Ctrl / ⌘+A 选中全部行（WAI-ARIA grid 的多选键位）；宿主的键位表占了这个键时归宿主（上面已经处理）。
    if (
      selectable &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      event.key.toLowerCase() === 'a' &&
      order.length > 0
    ) {
      event.preventDefault()
      selectVisible()
      return
    }
    // 其余的键是选行与导航：带 Alt、Ctrl、⌘ 的不是。
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = ({ ArrowUp: 'up', ArrowDown: 'down', Home: 'first', End: 'last' } as const)[
      event.key as 'ArrowUp' | 'ArrowDown' | 'Home' | 'End'
    ]
    if (step) {
      event.preventDefault()
      const next = moveCursor(order, cursor, step)
      if (next === null) return
      const extend = selectable && event.shiftKey
      setPicked(extend)
      if (extend) {
        const span = clickSelection(order, selection, next, { range: true, toggle: false })
        setSelection(
          sectionIds.size ? { ...span, selected: new Set([...span.selected].filter((id) => !isSection(id))) } : span,
        )
      } else {
        setSelection({ selected: new Set(selectable ? [next] : []), anchor: next, cursor: next })
      }
      virtualizer.scrollToIndex(itemIndexOf(next), { align: 'auto' })
      return
    }
    // 分节行（#87）：→ 展开这一节、← 收起、Enter 切换（与下面 treegrid 的子行同一套键）。
    if (
      cursor !== null &&
      isSection(cursor) &&
      (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Enter')
    ) {
      event.preventDefault()
      const shut = collapsedSet.has(cursor)
      if (event.key === 'Enter' || (event.key === 'ArrowRight') === shut) toggleSection(cursor)
      return
    }
    // treegrid 的键位：→ 展开键盘所在的行，← 收起它。
    if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && renderSubRow && cursor !== null) {
      const row = modelRows.find((entry) => entry.id === cursor)
      if (row && hasSubRow(row.original)) {
        const open = isExpanded(row.id, row.original)
        if (event.key === 'ArrowRight' && !open) setExpanded(row.id, true)
        else if (event.key === 'ArrowLeft' && open) setExpanded(row.id, false)
        event.preventDefault()
      }
      return
    }
    if (event.key === 'Enter' && cursor !== null) {
      event.preventDefault()
      const row = modelRows.find((entry) => entry.id === cursor)
      if (row) open(row.original)
      return
    }
    if (action === 'contextMenu') {
      event.preventDefault()
      const target = (cursor !== null ? document.getElementById(rowDomId(cursor)) : null) ?? event.currentTarget
      const box = target.getBoundingClientRect()
      keyboardMenu.current = true
      target.dispatchEvent(
        new globalThis.MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: box.left + 24,
          clientY: box.bottom,
        }),
      )
      return
    }
    // 右键菜单开着时 Esc 归菜单：弹层拿到焦点比弹层出现晚一拍，这一拍里的 Esc 落在表上，不能被「清选择」截走（#1839）。
    if (event.key === 'Escape' && selection.selected.size > 0 && !menuOpen) {
      event.stopPropagation()
      setSelection({ ...selection, selected: new Set() })
    }
  }
  const rowsBox = useRef<HTMLDivElement>(null)
  const {
    drag: rowDrag,
    onPointerDown,
    swallowClick,
  } = useRowDrag({
    enabled: canMove,
    scroller,
    rowsBox,
    edge: rowHeight * 1.5,
    spotAt: (y) => {
      const shown = virtualizer.getVirtualItems()
      for (const entry of shown) {
        if (items[entry.index].sub) continue
        if (entry.start + entry.size / 2 > y) return { before: items[entry.index].row.id, y: entry.start }
      }
      const last = shown.at(-1)
      const next = last ? items.slice(last.index + 1).find((item) => !item.sub) : undefined
      return { before: next ? next.row.id : null, y: last ? last.end : 0 }
    },
    pickMoving: (rowKey) =>
      selection.selected.has(rowKey) ? order.filter((key) => selection.selected.has(key)) : [rowKey],
    isNoop: (moving, before) => isSameOrder(moveRows(order, moving, before, isSection), order),
    onDrop: (moving, before) => commitOrder(moveRows(order, moving, before, isSection), moving),
    onCancel: () => setAnnounce(texts.rowOrder.cancelled),
  })
  const dragging = rowDrag ? new Set(expandMoving(order, rowDrag.moving, isSection)) : null
  // 点行与点卡片（#435）走同一个函数：可交互、可选才响应；Shift 一段、Ctrl/Cmd 加减、普通点选中并打开。
  const pickRow = (
    row: { id: string; original: Row },
    modifiers: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean },
  ) => {
    if (!interactive || !selectable) return
    setSelectedByKey(false)
    const range = modifiers.shiftKey === true
    const toggle = modifiers.ctrlKey === true || modifiers.metaKey === true
    setPicked(range || toggle)
    setSelection(clickSelection(order, selection, row.id, { range, toggle }))
    if (!range && !toggle) open(row.original)
  }
  const onRowClick = (event: MouseEvent, row: { id: string; original: Row }) => {
    if (swallowClick()) return
    pickRow(row, event)
  }
  const pickCard = (id: string, modifiers: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean } = {}) => {
    const row = modelRows.find((candidate) => candidate.id === id)
    if (row) pickRow(row, modifiers)
  }
  const onMenu = (event: MouseEvent<HTMLElement>) => {
    const fromKeyboard = keyboardMenu.current
    keyboardMenu.current = false
    // 只有表头出列菜单：表体的格子也带 data-col（给样式与测试用），不能算。
    const colKey = (event.target as HTMLElement).closest<HTMLElement>('[role="columnheader"][data-col]')?.dataset.col
    const rowKey = (event.target as HTMLElement).closest<HTMLElement>('[data-row]')?.dataset.row
    if (colKey !== undefined && (onLayoutChange || onSortChange)) {
      setMenuOn('column')
      setMenuColumn(colKey)
    } else if (rowKey !== undefined) {
      setMenuOn('rows')
      if (!selection.selected.has(rowKey)) setSelection({ selected: new Set([rowKey]), anchor: rowKey, cursor: rowKey })
    } else setMenuOn(fromKeyboard && targetRows().length ? 'rows' : 'panel')
  }

  // 行变少时选择里不在的行去掉：由 props 推导，在渲染时调整。
  const present = new Set(order)
  if ([...selection.selected].some((key) => !present.has(key)))
    setSelection({
      ...selection,
      selected: new Set([...selection.selected].filter((key) => present.has(key))),
    })

  // 选中栏（#355）：给了 selectionActions、有表头、行能选时才有；有意多选时打开（见下面 selecting）。
  const selectionBar = selectionActions !== undefined && interactive && selectable && !noHeader
  // 只对「有意的多选」出栏（Gmail、Linear 的做法）：选了 2 行以上，或者用 Ctrl / ⌘ 点、Shift 连选、Ctrl+A 选的。
  // 普通点一行、↑↓ 移动也会选中那一行，但那是导航（联动面板、开详情），每点一下就把表头盖掉不行（#364 审查）。
  const selecting = selectionBar && (selection.selected.size > 1 || (selection.selected.size === 1 && picked))
  // 退场淡出时栏里还画最后一次非空的选择（不闪「0 已选」、批量操作不收到空集合）：由选择推导，在渲染时调整。
  const [heldSelection, setHeldSelection] = useState<ReadonlySet<string>>(selection.selected)
  if (selection.selected.size > 0 && heldSelection !== selection.selected) setHeldSelection(selection.selected)
  const [scrollWidth, setScrollWidth] = useState(0)
  // 卡片视图卸载表格。切回来时所有观察器都要绑定到新节点。
  useLayoutEffect(() => {
    const node = scroller.current
    if (!selectionBar || !node || typeof ResizeObserver === 'undefined') return
    const read = () => setScrollWidth(node.clientWidth)
    read()
    const watch = new ResizeObserver(read)
    watch.observe(node)
    return () => watch.disconnect()
  }, [selectionBar, view])
  const selectionBox = useRef<HTMLDivElement>(null)
  const clearSelection = () => setSelection({ ...selection, selected: new Set() })
  // 键盘换的选择（↑↓、Ctrl+A、Esc、键盘按「清除」）选中栏直接到位，不做交叉淡入淡出（动效技能：键盘触发的不动；同 Collapsible 的 keyboardInstant）。
  const [selectedByKey, setSelectedByKey] = useState(false)
  // 栏收起时焦点若在栏里（点了「清除」、批量删除、栏里按 Esc），交回表格，不掉到 body 上。
  useLayoutEffect(() => {
    if (selecting) return
    const bar = selectionBox.current
    if (bar && bar.contains(document.activeElement)) scroller.current?.parentElement?.focus({ preventScroll: true })
  }, [selecting])
  const checkedCount = selectAllLabel ? dataKeys.reduce((n, id) => n + Number(selection.selected.has(id)), 0) : 0
  const allBox =
    selectAllLabel && interactive && selectable ? (
      <Checkbox
        className="k-grid-all"
        aria-label={selectAllLabel}
        indicator="check"
        disabled={!dataKeys.length}
        checked={checkedCount === 0 ? false : checkedCount === dataKeys.length ? true : 'indeterminate'}
        onCheckedChange={(next) => {
          if (next === true) selectVisible()
          else clearSelection()
          scroller.current?.parentElement?.focus({ preventScroll: true })
        }}
      />
    ) : null
  const onSelectionKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    setSelectedByKey(true)
    clearSelection()
  }

  const toggleBox = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = scroller.current
    if (!priorityOn || containerWidth !== undefined || !node) return
    const read = () => setMeasuredWidth(node.clientWidth)
    read()
    const watch = new ResizeObserver(read)
    watch.observe(node)
    return () => watch.disconnect()
  }, [priorityOn, containerWidth, view])
  const toggling = hiddenColumns > 0
  useLayoutEffect(() => {
    const node = toggleBox.current
    if (!toggling || !node) return
    const read = () => setToggleWidth(node.offsetWidth)
    read()
    const watch = new ResizeObserver(read)
    watch.observe(node)
    return () => watch.disconnect()
  }, [toggling, view])

  const hasRowActions = rowActions !== undefined
  useEffect(() => {
    const node = scroller.current
    if (!node || !hasRowActions) return
    keepActionsInView(node)
    const watch = new ResizeObserver(() => keepActionsInView(node))
    watch.observe(node)
    return () => watch.disconnect()
  }, [hasRowActions, totalWidth, view])

  useEffect(() => {
    if (restoreRow != null && cursor === restoreRow) scroller.current?.parentElement?.focus({ preventScroll: true })
    // 只在挂上来时：之后键盘和鼠标自己带着焦点走
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  // 只读的表没有能聚焦的格；真的放不下、能滚的时候，键盘得能停在滚动区里（axe scrollable-region-focusable），放得下就不进 Tab 序列。
  // 停在第一个 rowgroup 上，不在滚动区自己身上：滚动区是 table 与 rowgroup 之间的无语义 div，能聚焦就成了 table 不许有的子元素（aria-required-children）。
  // 可交互的表（#368）：键盘停在外层的 grid 上，方向键挪行、滚动跟着走，已经能用键盘滚；但 grid 是滚动区的祖先，axe 只认滚动区自己或里面能聚焦的。
  // 没有排序钮时滚动区里一个能聚焦的都没有，就报。这时 rowgroup 给 tabIndex=-1（不多一个 Tab 停靠），真被点到聚焦时立刻把焦点还给 grid（activedescendant 与按键都在 grid 上）。
  useEffect(() => {
    const node = scroller.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const grid = gridBody.current
    const giveBack = (event: FocusEvent) => {
      if (interactive && event.target === event.currentTarget) grid?.focus({ preventScroll: true })
    }
    let stop: HTMLElement | null = null
    const sync = () => {
      const next = node.querySelector<HTMLElement>('[role="rowgroup"]')
      if (next !== stop) {
        stop?.removeEventListener('focus', giveBack)
        next?.addEventListener('focus', giveBack)
        stop = next
      }
      if (!stop) return
      const scrolls = node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight
      if (scrolls) stop.tabIndex = interactive ? -1 : 0
      else stop.removeAttribute('tabindex')
    }
    const observer = new ResizeObserver(sync)
    observer.observe(node)
    if (node.firstElementChild) observer.observe(node.firstElementChild)
    return () => {
      observer.disconnect()
      stop?.removeEventListener('focus', giveBack)
    }
    // view：卡片视图卸掉整张表，切回来是新的滚动区与 rowgroup，要重新装（审查 #444 #447）。
  }, [interactive, view])

  // 第一次有行时不用滚；之后只在键盘所在的行变了才跟着，行情每秒重画不能把用户滚开的表拉回来。
  useEffect(() => {
    if (cursor !== null) virtualizer.scrollToIndex(itemIndexOf(cursor), { align: 'auto' })
    // oxlint-disable-next-line react/exhaustive-deps
  }, [cursor])

  // 外部图表只请求滚动。选中仍由调用方的 isOpened 表达，不把键盘焦点从图表抢走。
  const revealIndex = revealRow == null ? -1 : itemIndexOf(revealRow)
  useEffect(() => {
    if (revealIndex >= 0) virtualizer.scrollToIndex(revealIndex, { align: 'auto' })
  }, [revealIndex, virtualizer])

  const menuEntries = interactive
    ? gridMenuEntries<Row>({
        labels: texts,
        host,
        layout,
        sort,
        sortRemovable,
        on: menuOn,
        column: menuColumn,
        target: targetRows,
        copy,
        save,
        ask,
        canAsk,
        canFit,
        fitColumns,
        onSortChange,
        onLayoutChange,
        onResetColumns,
        onExport,
        rowActions,
        menu,
        extrasFirst,
        menuTail,
        panelMenu,
        rowInfo,
        rowOrder: reorderable ? { canMove, move: moveTarget } : undefined,
      })
    : []
  const withMenu =
    interactive &&
    (host !== undefined ||
      menu !== undefined ||
      panelMenu !== undefined ||
      rowActions !== undefined ||
      onLayoutChange !== undefined)
  // 分节（rowSection）的标题行带 aria-expanded，只有 treegrid 的行支持它（axe aria-conditional-attr），所以有分节也按 treegrid。
  const tabular = rowTree || ((rowSection || renderSubRow) && interactive) ? 'treegrid' : interactive ? 'grid' : 'table'
  const cellRole = interactive ? 'gridcell' : 'cell'

  const body = (
    <div
      ref={gridBody}
      tabIndex={interactive ? 0 : undefined}
      role={tabular}
      aria-multiselectable={interactive && selectable ? 'true' : undefined}
      aria-rowcount={items.length + 1 + shownSummary.length}
      aria-label={interactive ? texts.gridLabel(label) : label}
      aria-activedescendant={cursor !== null ? rowDomId(cursor) : undefined}
      data-slot="data-grid-body"
      className={cn('k-grid-body', rowDrag !== null && 'is-row-dragging', classNames.grid)}
      onKeyDown={onKeyDown}
      onContextMenu={withMenu ? onMenu : undefined}
    >
      <div
        ref={scroller}
        className={cn('k-grid-scroll', classNames.scroll)}
        style={fit ? (maxHeight === undefined ? { scrollbarGutter: 'auto' } : { maxHeight }) : undefined}
        // 横向滚开了才给固定列不透明的底和右边的分隔线（样式在 data-grid.css）；直接改属性，不为它重画整张表。
        onScroll={(event) => {
          event.currentTarget.toggleAttribute('data-scrolled', event.currentTarget.scrollLeft > 0)
          keepActionsInView(event.currentTarget)
        }}
      >
        <div
          className={cn('k-grid-inner', classNames.inner)}
          style={compact ? { width: '100%' } : { width: totalWidth + toggleReserve, minWidth: '100%' }}
        >
          {!noHeader && (
            <GridHead
              columns={visibleColumns.map((column) => ({
                id: column.id,
                size: column.getSize(),
                sorted: column.getIsSorted(),
                toggleSorting: () => column.toggleSorting(),
              }))}
              layout={layout}
              layoutOf={layoutOf}
              labels={texts}
              template={template}
              height={headHeight}
              interactive={interactive}
              sortable={onSortChange !== undefined}
              alignOf={alignOf}
              stickClass={stickClass}
              stickStyle={stickStyle}
              resizing={resizing}
              headExtra={
                allBox
                  ? (id) => (
                      <>
                        {id === visibleColumns[0]?.id && !selecting ? allBox : null}
                        {headExtra?.(id)}
                      </>
                    )
                  : headExtra
              }
              headEnd={toggling ? undefined : headTail}
              onLayoutChange={onLayoutChange}
              onResize={onResize}
              startResize={startResize}
              fitColumns={fitColumns}
              className={classNames.head}
              colClassName={classNames.col}
            />
          )}
          <div
            ref={rowsBox}
            className={cn('k-grid-rows', classNames.rows)}
            role="rowgroup"
            style={{ height: virtualizer.getTotalSize() }}
          >
            {rowDrag?.spot && <div className="k-grid-drop" aria-hidden="true" style={{ top: rowDrag.spot.y }} />}
            {virtualizer.getVirtualItems().map((item) => {
              const { row, sub } = items[item.index]
              const tree = rowTree?.(row.original)
              const level = tree?.level ?? 1
              const measure = autoRowHeight || sub
              if (sub)
                return (
                  <div
                    key={`${row.id}-sub`}
                    id={`${rowDomId(row.id)}-sub`}
                    ref={virtualizer.measureElement}
                    data-index={item.index}
                    data-subrow={row.id}
                    role="row"
                    aria-rowindex={item.index + 2 - (noHeader ? 1 : 0)}
                    aria-level={level + 1}
                    className={cn('k-grid-subrow', classNames.subrow)}
                    style={{ top: item.start }}
                  >
                    <div role={cellRole} aria-colspan={visibleColumns.length} className="k-grid-subcell">
                      {renderSubRow?.(row.original)}
                    </div>
                  </div>
                )
              const selected = selection.selected.has(row.id)
              const extra = rowProps?.(row.original)
              const current = linked.selected === row.original
              const { className: extraClass, ...attributes } = extra ?? {}
              const expandable = renderSubRow !== undefined && hasSubRow(row.original)
              const section = isSection(row.id) ? sectionOf(row.original) : null
              const voided = section === null && isVoided?.(row.original) === true
              return (
                <div
                  aria-current={current || undefined}
                  {...attributes}
                  key={row.id}
                  id={rowDomId(row.id)}
                  ref={measure ? virtualizer.measureElement : undefined}
                  data-index={measure ? item.index : undefined}
                  data-row={row.id}
                  data-live-id={live ? row.id : undefined}
                  data-voided={voided ? '' : undefined}
                  role="row"
                  aria-rowindex={item.index + 2 - (noHeader ? 1 : 0)}
                  aria-selected={interactive && selectable ? selected : undefined}
                  aria-level={tree || renderSubRow ? level : undefined}
                  aria-expanded={
                    tree
                      ? tree.expanded
                      : expandable
                        ? isExpanded(row.id, row.original)
                        : section !== null
                          ? !collapsedSet.has(row.id)
                          : undefined
                  }
                  className={cn(
                    'k-grid-row',
                    interactive && selectable && 'is-interactive',
                    autoRowHeight && 'is-auto',
                    selected && 'is-selected',
                    row.id === cursor && 'is-cursor',
                    section !== null && 'is-section',
                    canMove && 'is-movable',
                    dragging?.has(row.id) && 'is-dragged',
                    live && enterMarks.has(row.id) && 'k-live-enter',
                    (isOpened?.(row.original) ?? current) && 'is-opened',
                    rowClass?.(row.original),
                    extraClass,
                    classNames.row,
                  )}
                  style={{
                    top: item.start,
                    ...(autoRowHeight ? { minHeight: rowHeight } : { height: rowHeight }),
                    gridTemplateColumns: template,
                  }}
                  onClick={interactive ? (event) => onRowClick(event, row) : undefined}
                  onPointerDown={canMove ? (event) => onPointerDown(event, row.id) : undefined}
                >
                  {section !== null && (
                    <GridSectionRow
                      heading={section}
                      count={members.get(row.id)?.length ?? 0}
                      summary={sectionSummary?.(
                        (members.get(row.id) ?? []).flatMap((rowKey) => {
                          const original = originalOf.get(rowKey)
                          return original === undefined ? [] : [original]
                        }),
                        row.original,
                      )}
                      aggregates={sectionAggregates ? sectionCells(row.id) : undefined}
                      headSpan={sectionLead}
                      headClassName={visibleColumns[0] ? stickClass(visibleColumns[0].id) : undefined}
                      headStyle={visibleColumns[0] ? stickStyle(visibleColumns[0].id) : undefined}
                      collapsed={collapsedSet.has(row.id)}
                      onToggle={() => toggleSection(row.id)}
                      labels={texts.sections}
                      role={cellRole}
                      colSpan={visibleColumns.length}
                    />
                  )}
                  {section === null &&
                    row.getVisibleCells().map((cell, cellIndex) => {
                      const column = byId.get(cell.column.id)!
                      const resolved = resolveCell(column, row.original, env)
                      const fill = column.fill?.(row.original)
                      const heat = resolveHeat(column, row.original)
                      const body = (
                        <>
                          {voided && cellIndex === 0 && <span className="sr-only">{`${texts.voided} `}</span>}
                          {column.cell ? (
                            column.cell(row.original)
                          ) : column.render ? (
                            column.render(row.original)
                          ) : (
                            <CellBody
                              resolved={resolved}
                              extent={extents.get(column.id) ?? 0}
                              ellipsis={column.id === flexColumn}
                              maxPills={
                                (typeof column.format === 'function' ? column.format(row.original) : column.format)
                                  ?.maxPills
                              }
                            />
                          )}
                          {heat?.rank !== undefined && (
                            <span className="k-grid-rank" data-slot="grid-rank">
                              {heat.rank}
                            </span>
                          )}
                        </>
                      )
                      const box = {
                        role: column.rowHeader ? 'rowheader' : cellRole,
                        'data-col': column.id,
                        'data-type': column.type ?? 'text',
                        'data-heat': heat?.tone,
                        className: cn(
                          'k-grid-cell',
                          alignOf(column.id) === 'end' && 'is-end',
                          resolved.tone && `is-${resolved.tone}`,
                          fill && `fill-${fill}`,
                          heat?.rank !== undefined && 'has-rank',
                          stickClass(column.id),
                          classNames.cell,
                        ),
                        style: {
                          ...stickStyle(column.id),
                          ...(heat ? ({ '--heat': heat.level } as CSSProperties) : undefined),
                          ...(autoRowHeight ? undefined : { lineHeight: `${rowHeight}px` }),
                        },
                        title: column.title?.(row.original) ?? (column.id === flexColumn ? resolved.text : undefined),
                      }
                      if (live && FLASH_TYPES.has(column.type ?? 'text')) {
                        const number = resolved.sort === undefined ? null : Number(resolved.sort)
                        return (
                          <FlashCell key={cell.id} value={number} {...box}>
                            {body}
                          </FlashCell>
                        )
                      }
                      return (
                        <div key={cell.id} {...box}>
                          {body}
                        </div>
                      )
                    })}
                  {rowActions && interactive && section === null && (
                    <RowActions
                      items={rowActions(row.original)}
                      label={texts.rowActions}
                      role={cellRole}
                      focusable={false}
                    />
                  )}
                </div>
              )
            })}
          </div>
          {shownSummary.length > 0 && (
            <div className="k-grid-summary" role="rowgroup" data-slot="grid-summary">
              {shownSummary.map((entry, index) => (
                <GridSummaryRow
                  key={entry.id}
                  summary={entry}
                  columns={visibleColumns.map((column) => byId.get(column.id)!)}
                  rows={sortedRows.filter((row) => !isSection(row.id)).map((row) => row.original)}
                  env={env}
                  template={template}
                  height={rowHeight}
                  cellRole={cellRole}
                  ariaRowIndex={items.length + 2 - (noHeader ? 1 : 0) + index}
                  alignOf={alignOf}
                  stickClass={stickClass}
                  stickStyle={stickStyle}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <ContextMenu onOpenChange={setMenuOpen}>
      <div
        className={cn('k-grid', fit && 'is-fit', ruled && 'is-ruled', autoRowHeight && 'is-auto', classNames.root)}
        data-slot="data-grid"
        data-density={density}
        data-emphasis={emphasis}
        data-interactive={interactive}
        data-columns-hidden={collapsed ? hiddenColumns : undefined}
        data-selecting={selecting || undefined}
        data-instant={(selectionBar && selectedByKey) || undefined}
        data-view={renderCards ? view : undefined}
      >
        {view === 'cards' && renderCards ? (
          <div className="k-grid-cards" data-slot="grid-cards" aria-label={texts.gridLabel(label)} role="region">
            <GridCardsBar
              sortRemovable={sortRemovable}
              layout={layout}
              sort={sort}
              onSortChange={interactive ? onSortChange : undefined}
              toggle={viewToggle}
              end={headEnd}
              labels={viewTexts}
            />
            <div className="k-grid-cards-body" data-slot="grid-cards-body" style={{ maxHeight }}>
              {renderCards(
                modelRows.filter((row) => !isSection(row.id)).map((row) => row.original),
                { selected: selection.selected, cursor: selection.cursor, pick: pickCard },
              )}
            </div>
          </div>
        ) : withMenu ? (
          <ContextMenuTrigger asChild>{body}</ContextMenuTrigger>
        ) : (
          body
        )}
        {view === 'table' && selectionBar && (
          <GridSelectionBar
            ref={selectionBox}
            open={selecting}
            countText={texts.selectedCount(heldSelection.size)}
            actions={
              <>
                {selecting ? allBox : null}
                {heldSelection.size > 0 ? selectionActions(heldSelection) : null}
              </>
            }
            clearLabel={texts.clearSelection}
            height={headHeight}
            width={scrollWidth}
            onClear={(event) => {
              setSelectedByKey(event.detail === 0) // detail 0：键盘按的（Enter / 空格）
              clearSelection()
            }}
            onKeyDown={onSelectionKeyDown}
          />
        )}
        {view === 'table' && toggling && (
          // 胶囊在表格外（grid 的子元素只能是行），贴在表头右端的可视区边上：展开后表头横向滚动，它也不跟着滚走。
          <div
            ref={toggleBox}
            className="k-grid-cols-end"
            data-slot="grid-cols-end"
            style={{ left: viewportWidth, height: headHeight }}
          >
            <button
              type="button"
              className="k-grid-cols-toggle k-press-flat"
              data-slot="grid-cols-toggle"
              aria-expanded={columnsOpen}
              onClick={() => setColumnsOpen(!columnsOpen)}
            >
              {columnsOpen ? texts.collapseColumns : texts.moreColumns(hiddenColumns)}
            </button>
            {headTail}
          </div>
        )}
        {hiddenRows > 0 && (
          <div className="k-grid-more" data-slot="grid-more">
            {texts.moreRows(hiddenRows)}
          </div>
        )}
        {foot && <div className={cn('k-grid-foot', classNames.foot)}>{foot}</div>}
      </div>
      {withMenu && menuEntries.length > 0 && (
        <ContextMenuContent
          aria-label={
            menuOn === 'column' && menuColumn !== null
              ? texts.columnMenu.label({ id: menuColumn, label: labelOf(menuColumn) })
              : texts.menuLabel(label)
          }
        >
          {host?.renderMenu ? host.renderMenu(menuEntries) : <DefaultMenu entries={menuEntries} />}
        </ContextMenuContent>
      )}
      <span className="sr-only" role="status">
        {selection.selected.size > 1 ? texts.selectedRows(selection.selected) : ''}
      </span>
      {reorderable && (
        <span className="sr-only" role="status" data-slot="data-grid-order-status">
          {announce}
        </span>
      )}
    </ContextMenu>
  )
}
