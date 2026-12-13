// SPDX-License-Identifier: MIT
import { ArrowDown, ArrowUp, LayoutGrid, Rows3 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../primitives/select.tsx'
import { ToggleGroup, ToggleGroupItem } from '../../primitives/toggle-group.tsx'
import type { GridColumnLayout } from './data-grid-props.ts'
import type { SortSpec } from './model.ts'

// 表格 / 卡片视图切换（#435，收掉 #175 的「表格 / 小图视图切换」；功能取自复盘吧选股结果 Z93 与 TSP S07，样子是我们的）。
// 卡片怎么画由调用方给（renderCards，A 股选股结果用 MiniKCardGrid），表只管：同一份行（排好序、筛好的）、同一份选择与所在行、同一个排序。
// 卡片视图没有表头，排序挪到视图条上：一个列下拉加一个升 / 降钮，改的是同一个 sort（调用方的 onSortChange）。

export type GridView = 'table' | 'cards'

/** What renderCards gets: the same selection, cursor and click handling as the table rows. */
export type GridCardsContext = {
  /** 选中的行 id（跟表格视图同一份）。 */
  selected: ReadonlySet<string>
  /** 键盘所在的行（打开的那一行）。 */
  cursor: string | null
  /**
   * Pick a card like clicking a row: plain click selects it and opens it (onOpen), Shift picks a range, Ctrl / Cmd toggles.
   * 点卡片等于点行：普通点选中并打开（onOpen，调用方在右边出大 K 线），Shift 选一段，Ctrl / Cmd 加减。
   */
  pick: (id: string, modifiers?: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean }) => void
}

/** Texts of the view bar; English defaults. */
export type GridViewLabels = {
  /** 视图切换组的读屏名。 */
  view?: string
  table?: string
  cards?: string
  /** 卡片视图里排序下拉的读屏名。 */
  sortBy?: string
  /** 不排时下拉里的字。 */
  unsorted?: string
  ascending?: string
  descending?: string
}

export const DEFAULT_VIEW_LABELS: Required<GridViewLabels> = {
  view: 'View',
  table: 'Table',
  cards: 'Cards',
  sortBy: 'Sort by',
  unsorted: 'Unsorted',
  ascending: 'Ascending',
  descending: 'Descending',
}

const UNSORTED = '__unsorted__'

/** 卡片视图排序下拉里列哪些列：看得见的列，按摆法次序；label 用摆法里的名字，空名字的列（勾选框、操作列）不列。 */
export function sortChoices(layout: readonly GridColumnLayout[]): { id: string; label: string }[] {
  return layout.filter((column) => column.visible && column.label.trim() !== '').map(({ id, label }) => ({ id, label }))
}

/** 卡片视图里升 / 降钮点一下的结果：没在排就不动；在排就反向。 */
export const flipSort = (sort: SortSpec | null): SortSpec | null => (sort ? { id: sort.id, desc: !sort.desc } : null)

/** 下拉选了一列：选「不排」是 null；换一列从升序开始；同一列不变。 */
export function pickSortColumn(sort: SortSpec | null, id: string): SortSpec | null {
  if (id === UNSORTED) return null
  if (sort?.id === id) return sort
  return { id, desc: false }
}

/** 视图切换：两个图标钮（表格 / 卡片），跟工具条同一套 sm 分段。 */
export function GridViewToggle({
  view,
  onViewChange,
  labels,
}: {
  view: GridView
  onViewChange: (view: GridView) => void
  labels: Required<GridViewLabels>
}) {
  return (
    <ToggleGroup
      size="sm"
      data-slot="grid-view-toggle"
      aria-label={labels.view}
      value={view}
      onValueChange={(next) => onViewChange(next as GridView)}
    >
      <ToggleGroupItem value="table" aria-label={labels.table} title={labels.table}>
        <Rows3 size={14} aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="cards" aria-label={labels.cards} title={labels.cards}>
        <LayoutGrid size={14} aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

/** 卡片视图上方的一条：左边排序（有 onSortChange 才出），右边视图切换与调用方的 headEnd。 */
export function GridCardsBar({
  layout,
  sort,
  sortRemovable,
  onSortChange,
  toggle,
  end,
  labels,
}: {
  layout: readonly GridColumnLayout[]
  sort: SortSpec | null
  sortRemovable: boolean
  onSortChange?: (next: SortSpec | null) => void
  toggle: ReactNode
  end?: ReactNode
  labels: Required<GridViewLabels>
}) {
  const choices = sortChoices(layout)
  const direction = sort?.desc ? labels.descending : labels.ascending
  return (
    <div className="k-grid-cards-bar" data-slot="grid-cards-bar">
      {onSortChange && choices.length > 0 && (
        <div className="k-grid-cards-sort" data-slot="grid-cards-sort">
          <Select value={sort?.id ?? UNSORTED} onValueChange={(id: string) => onSortChange(pickSortColumn(sort, id))}>
            <SelectTrigger className="k-grid-cards-select" aria-label={labels.sortBy}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(sortRemovable || sort === null) && (
                <SelectItem value={UNSORTED} disabled={!sortRemovable}>
                  {labels.unsorted}
                </SelectItem>
              )}
              {choices.map((choice) => (
                <SelectItem key={choice.id} value={choice.id}>
                  {choice.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            className="k-grid-cards-dir k-press-flat"
            data-slot="grid-cards-dir"
            data-desc={sort?.desc || undefined}
            disabled={sort === null}
            aria-label={direction}
            title={direction}
            onClick={() => onSortChange(flipSort(sort))}
          >
            {sort?.desc ? <ArrowDown size={14} aria-hidden /> : <ArrowUp size={14} aria-hidden />}
          </button>
        </div>
      )}
      <div className="k-grid-cards-end">
        {toggle}
        {end}
      </div>
    </div>
  )
}
