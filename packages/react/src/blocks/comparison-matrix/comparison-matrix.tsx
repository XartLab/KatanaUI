// SPDX-License-Identifier: MIT
// 功能和布局参考 uiarc.dev/components/plan-matrix 的公开文档与预览。复用 KatanaUI 的开关、页签、折叠和键盘即时切换。
import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ChevronRightIcon } from 'lucide-react'
import { useElementSize } from '../../lib/chart/chart-kit/use-chart-tier.ts'
import { keyboardInstant } from '../../lib/continuity.ts'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../primitives/collapsible.tsx'
import { Switch } from '../../primitives/switch.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../primitives/tabs.tsx'
import {
  comparisonColumn,
  comparisonValue,
  rowDiffers,
  type ComparisonColumn,
  type ComparisonGroup,
  type ComparisonRow,
  type ComparisonValue,
} from './comparison-model.ts'

export type ComparisonMatrixProps = {
  /** Accessible name of the comparison table and narrow column picker. */
  label: string
  /** Row-heading column, differences switch, empty state and optional Boolean readouts. */
  labels: { feature: string; differences: string; empty: string; included?: string; excluded?: string }
  /** Two to five alternatives in reading order. */
  columns: readonly ComparisonColumn[]
  /** Collapsible row groups. Row ids should be unique within each group. */
  groups: readonly ComparisonGroup[]
  /** Format a raw value without changing how differences are calculated. When onSelect is set, return non-interactive content. */
  format?: (value: ComparisonValue, columnId: string, row: ComparisonRow, group: ComparisonGroup) => ReactNode
  /** Pin a column or highlight an external row. Omit column and row for local state. */
  selection?: {
    column?: string
    defaultColumn?: string
    row?: string | null
    group?: string
    onColumnChange?: (id: string) => void
  }
  /** A cell supplies its column. A row heading supplies the selected column. */
  onSelect?: (rowId: string, columnId: string, groupId: string) => void
  /** Additional class for the root element. */
  className?: string
}

const instant = keyboardInstant('[data-slot="comparison-matrix"]')
const narrowBelow = 560

function flag(value: boolean, labels: ComparisonMatrixProps['labels']) {
  return (
    <span className="k-cm-bool" data-included={value}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={value ? 'M 2 8 L 6 12 L 14 4' : 'M 4 8 L 8 8 L 12 8'} />
      </svg>
      <span className="sr-only">{value ? (labels.included ?? '✓') : (labels.excluded ?? '—')}</span>
    </span>
  )
}

/** A grouped comparison with a sticky header, column focus and an all-column differences filter. */
export function ComparisonMatrix({
  label,
  labels,
  columns,
  groups,
  selection,
  onSelect,
  format,
  className,
}: ComparisonMatrixProps) {
  const meter = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(meter)
  const [filtered, setFiltered] = useState(false)
  const [localColumn, setLocalColumn] = useState(selection?.defaultColumn)
  const [localRow, setLocalRow] = useState<{ row: string; group: string }>()
  const [hover, setHover] = useState<string>()
  const [expanded, setExpanded] = useState<ReadonlyMap<string, boolean>>(new Map())
  const switchId = useId()
  const active = comparisonColumn(columns, selection?.column ?? localColumn)
  const narrow = width > 0 && width < narrowBelow && columns.length > 1
  const visible = narrow ? [active] : columns
  const onlyDifferences = filtered && columns.length > 1
  const sections = groups
    .map((group) => {
      const rows = group.rows.map((row) => ({ row, different: rowDiffers(row, columns) }))
      const count = onlyDifferences ? rows.filter(({ different }) => different).length : rows.length
      return { group, rows, count }
    })
    .filter(({ count }) => count > 0)

  const choose = (id: string) => {
    if (id === active?.id) return
    if (selection?.column === undefined) setLocalColumn(id)
    selection?.onColumnChange?.(id)
  }
  const pick = (row: string, column: string, group: string) => {
    choose(column)
    if (selection?.row === undefined) setLocalRow({ row, group })
    onSelect?.(row, column, group)
  }
  const columnProps = (id: string) => ({
    'data-column': id,
    'data-chosen': id === active?.id,
    'data-hover': id === hover,
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== 'touch') setHover(id)
    },
    onPointerLeave: () => setHover(undefined),
  })

  const controls = (
    <div className="k-cm-controls">
      <Switch
        id={switchId}
        aria-label={labels.differences}
        checked={onlyDifferences}
        onCheckedChange={setFiltered}
        disabled={columns.length < 2}
      />
      <label htmlFor={switchId}>{labels.differences}</label>
    </div>
  )
  const table = (
    <div
      role="table"
      aria-label={label}
      className="k-cm-table"
      style={{ '--k-cm-count': visible.length } as CSSProperties}
    >
      <div role="row" className="k-cm-row k-cm-head">
        <div role="columnheader" className="k-cm-feature">
          <span className="sr-only">{labels.feature}</span>
        </div>
        {visible.map((column) => (
          <div role="columnheader" key={column.id} {...columnProps(column.id)}>
            <button
              type="button"
              className="k-cm-column k-press-flat"
              aria-pressed={active.id === column.id}
              onClick={() => choose(column.id)}
            >
              <span>{column.label}</span>
              {column.hint != null && <span className="k-cm-hint">{column.hint}</span>}
            </button>
            {column.action}
          </div>
        ))}
      </div>
      {sections.map(({ group, rows, count }) => (
        <Collapsible
          key={group.id}
          role="rowgroup"
          className="k-cm-group"
          open={expanded.get(group.id) ?? group.defaultOpen ?? true}
          onOpenChange={(next) => setExpanded((prev) => new Map(prev).set(group.id, next))}
        >
          <div role="row">
            <div role="rowheader" aria-colspan={visible.length + 1}>
              <CollapsibleTrigger bare className="k-cm-toggle k-press-flat">
                <ChevronRightIcon className="k-expand-chevron" aria-hidden="true" size={14} />
                <span>{group.label}</span>
                <span className="k-cm-count">{count}</span>
              </CollapsibleTrigger>
            </div>
          </div>
          <CollapsibleContent bare role="presentation">
            {rows.map(({ row, different }) => {
              const selected =
                selection?.row !== undefined
                  ? row.id === selection.row && (selection.group === undefined || selection.group === group.id)
                  : row.id === localRow?.row && localRow?.group === group.id
              const heading = (
                <>
                  <span>{row.label}</span>
                  {row.hint != null && <span className="k-cm-hint">{row.hint}</span>}
                </>
              )
              const line = (
                <div key={row.id} role="row" className="k-cm-row k-cm-data" data-selected={selected} data-row={row.id}>
                  <div role="rowheader">
                    {onSelect ? (
                      <button
                        type="button"
                        className="k-cm-pick k-press-flat"
                        aria-pressed={selected}
                        onClick={() => pick(row.id, active.id, group.id)}
                      >
                        {heading}
                      </button>
                    ) : (
                      <span className="k-cm-pick">{heading}</span>
                    )}
                  </div>
                  {visible.map((column) => {
                    const value = comparisonValue(row, column.id)
                    const content = format
                      ? format(value, column.id, row, group)
                      : typeof value === 'boolean'
                        ? flag(value, labels)
                        : (value ?? '—')
                    const readout =
                      typeof value === 'boolean' ? (
                        content
                      ) : (
                        <span key={column.id} className="k-cm-value">
                          {content}
                        </span>
                      )
                    return (
                      <div role="cell" key={narrow ? 'current' : column.id} {...columnProps(column.id)}>
                        {onSelect ? (
                          <button
                            type="button"
                            className="k-cm-pick k-press-flat"
                            aria-pressed={selected && active.id === column.id}
                            onClick={() => pick(row.id, column.id, group.id)}
                          >
                            <span className="sr-only">
                              {row.label} · {column.label}{' '}
                            </span>
                            {readout}
                          </button>
                        ) : (
                          <span className="k-cm-pick">{readout}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
              return (
                <Collapsible key={row.id} role="presentation" open={!onlyDifferences || different}>
                  <CollapsibleContent bare role="presentation">
                    {line}
                  </CollapsibleContent>
                </Collapsible>
              )
            })}
          </CollapsibleContent>
        </Collapsible>
      ))}
      {sections.length === 0 && (
        <div role="row">
          <div role="cell" aria-colspan={visible.length + 1} className="k-cm-empty">
            {labels.empty}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <section
      className={['k-cm', className].filter(Boolean).join(' ')}
      data-slot="comparison-matrix"
      data-narrow={narrow}
      onKeyDownCapture={instant.onKeyDown}
      onPointerDownCapture={instant.onPointerDown}
    >
      <div ref={meter} className="k-cm-meter" aria-hidden="true" />
      {!active ? (
        <div className="k-cm-empty">{labels.empty}</div>
      ) : narrow ? (
        <Tabs bare value={active.id} onValueChange={choose}>
          <div className="k-cm-picker">
            <TabsList aria-label={label}>
              {columns.map((column) => (
                <TabsTrigger key={column.id} value={column.id}>
                  {column.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {controls}
          <TabsContent value={active.id}>{table}</TabsContent>
        </Tabs>
      ) : (
        <>
          {controls}
          {table}
        </>
      )}
    </section>
  )
}
