// SPDX-License-Identifier: MIT
import { useRef, useState, type ReactNode } from 'react'
import { isImeKey } from '../../lib/ime.ts'
import { Star, LayoutGrid, List, Shuffle } from 'lucide-react'
import { Button } from '../../primitives/button.tsx'
import { Input } from '../../primitives/input.tsx'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../../primitives/select.tsx'
import { ToggleGroup, ToggleGroupItem } from '../../primitives/toggle-group.tsx'
import type { CatalogCategory } from '../component-catalog/component-catalog-model.ts'
import { browseWorkspace, type WorkspaceEntry, type WorkspaceOrder } from './workspace-library-model.ts'

type Labels = Record<
  | 'search'
  | 'all'
  | 'favorites'
  | 'sort'
  | 'view'
  | 'cards'
  | 'list'
  | 'empty'
  | 'clear'
  | 'apply'
  | 'offline'
  | 'featured'
  | 'shuffle'
  | 'inUse',
  string
> & { orders: Record<WorkspaceOrder, string>; toolCount: (n: number) => string }

export type WorkspaceLibraryProps = {
  /** Templates or panels in recommended order, keyed by stable IDs. */
  items: readonly WorkspaceEntry[]
  /** Filter labels in display order. */
  categories: readonly CatalogCategory[]
  /** All visible labels and accessible control names. */
  labels: Labels
  /** Called only on explicit activation. */
  onApply: (item: WorkspaceEntry) => void
  /** Toggle a saved template in the host store. Omit to hide favorites. */
  onFavorite?: (id: string, favorite: boolean) => void
  /** Render the selected panel before adding it. Return null for disconnected data. Without this, entries open directly. */
  preview?: (item: WorkspaceEntry) => ReactNode
  /** Format the host timestamp for list rows. */
  formatTime?: (time: number) => string
  /** Close the containing dialog on Escape. */
  onDismiss?: () => void
}

/** 缩略图只使用宿主的分格坐标，不填行情。 */
function Layout({ cells }: { cells: NonNullable<WorkspaceEntry['cells']> }) {
  const width = cells.reduce((n, c) => Math.max(n, c.x + c.width), 0)
  const height = cells.reduce((n, c) => Math.max(n, c.y + c.height), 0)
  if (!(width > 0 && height > 0)) return null
  return (
    <span className="k-wlib-map" aria-hidden="true">
      {cells.map((c, i) => (
        <span
          key={i}
          style={{
            left: (c.x / width) * 100 + '%',
            top: (c.y / height) * 100 + '%',
            width: (c.width / width) * 100 + '%',
            height: (c.height / height) * 100 + '%',
          }}
        >
          {c.label}
        </span>
      ))}
    </span>
  )
}

export function WorkspaceLibrary({
  items,
  categories,
  labels,
  onApply,
  onFavorite,
  preview,
  formatTime,
  onDismiss,
}: WorkspaceLibraryProps) {
  const [query, setQuery] = useState('')
  const [groups, setGroups] = useState<string[]>([])
  const [saved, setSaved] = useState(false)
  const [order, setOrder] = useState<WorkspaceOrder>(preview ? 'match' : 'recommended')
  const [seed, setSeed] = useState(0)
  const [list, setList] = useState(Boolean(preview))
  const [picked, setPicked] = useState<string>()
  const search = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const { matches, rows } = browseWorkspace(items, categories, query, groups, saved, order, seed)
  const selected = rows.find((i) => i.id === picked) ?? rows[0]
  const reset = () => {
    setQuery('')
    setGroups([])
    setSaved(false)
    search.current?.focus()
  }
  const orders: WorkspaceOrder[] = preview
    ? ['match', 'category', 'name', 'created', 'updated']
    : ['recommended', 'recent', 'name', 'shuffle', 'category', 'tools']
  const featured =
    !preview && order === 'recommended' && !groups.length && !saved && !query.trim()
      ? rows.filter((i) => !i.favorite).slice(0, 6)
      : []
  const entries = featured.length ? [...featured, ...rows.filter((i) => !featured.includes(i))] : rows
  const shuffle = () => setSeed(crypto.getRandomValues(new Uint32Array(1))[0])
  const reason = (item: WorkspaceEntry) => item.unavailable || (item.inUse ? labels.inUse : undefined)
  return (
    <section
      className="k-wlib"
      data-slot="workspace-library"
      onKeyDown={(e) => {
        if (e.defaultPrevented || isImeKey(e) || e.altKey || e.metaKey || e.ctrlKey) return
        const target = e.target as HTMLElement
        if (target.closest('[data-preview], [role=listbox], [role=option]')) return
        if (e.key === 'Escape') {
          onDismiss?.()
          return
        }
        if (e.key === '/' && target !== search.current) {
          e.preventDefault()
          search.current?.focus()
          return
        }
        const buttons = Array.from(results.current?.querySelectorAll<HTMLButtonElement>('[data-entry]') ?? [])
        const at = buttons.indexOf(target as HTMLButtonElement)
        if (at < 0 && target !== search.current) return
        if (target === search.current && e.key === 'Enter' && buttons.length) {
          e.preventDefault()
          buttons[0].click()
          return
        }
        if (at < 0 && e.key !== 'ArrowDown') return
        const columns = buttons.filter(
          (b) => b.parentElement?.offsetTop === buttons[0]?.parentElement?.offsetTop,
        ).length
        const delta = (
          { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns } as Record<string, number>
        )[e.key]
        if (!delta) return
        e.preventDefault()
        buttons[at < 0 ? 0 : at + delta]?.focus()
      }}
    >
      <div className="k-wlib-tools">
        <Input
          ref={search}
          type="search"
          aria-label={labels.search}
          placeholder={labels.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          value={order}
          onValueChange={(v) => {
            const next = orders.find((o) => o === v)
            if (next) {
              setOrder(next)
              if (next === 'shuffle') shuffle()
            }
          }}
        >
          <SelectTrigger aria-label={labels.sort}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {orders.map((o) => (
              <SelectItem value={o} key={o}>
                {labels.orders[o]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {order === 'shuffle' && (
          <Button size="icon" aria-label={labels.shuffle} onClick={shuffle}>
            <Shuffle />
          </Button>
        )}
        <ToggleGroup
          size="sm"
          aria-label={labels.view}
          value={list ? 'list' : 'cards'}
          onValueChange={(v) => {
            if (v) setList(v === 'list')
          }}
        >
          <ToggleGroupItem value="cards" aria-label={labels.cards}>
            <LayoutGrid size={14} />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label={labels.list}>
            <List size={14} />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="k-wlib-filters">
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={!saved && !groups.length}
          onClick={() => {
            setGroups([])
            setSaved(false)
          }}
        >
          {labels.all} {matches.length}
        </Button>
        {categories.map((c) => (
          <Button
            key={c.id}
            size="sm"
            variant="ghost"
            aria-pressed={groups.includes(c.id)}
            onClick={() => setGroups(groups.includes(c.id) ? groups.filter((g) => g !== c.id) : [...groups, c.id])}
          >
            {c.name} {matches.filter((i) => i.category === c.id).length}
          </Button>
        ))}
        {onFavorite && (
          <Button size="sm" variant="ghost" aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {labels.favorites} {matches.filter((i) => i.favorite).length}
          </Button>
        )}
        {(query || groups.length > 0 || saved) && (
          <Button size="sm" onClick={reset}>
            {labels.clear}
          </Button>
        )}
      </div>
      {!selected ? (
        <p role="status">
          {labels.empty} {query}
        </p>
      ) : (
        <div className="k-wlib-body">
          <div className="k-wlib-results" data-list={list} ref={results}>
            {entries.map((item) => (
              <div key={item.id} className="k-wlib-tile" data-active={Boolean(preview) && selected.id === item.id}>
                <button
                  type="button"
                  className="k-press-flat"
                  data-entry={item.id}
                  aria-disabled={!preview && Boolean(reason(item))}
                  aria-pressed={preview ? selected.id === item.id : undefined}
                  onClick={() => {
                    if (preview) setPicked(item.id)
                    else if (!reason(item)) onApply(item)
                  }}
                >
                  {!list && item.cells && <Layout cells={item.cells} />}
                  <strong>
                    {item.code && <code>{item.code} </code>}
                    {item.name}
                  </strong>
                  <span>
                    {[
                      categories.find((c) => c.id === item.category)?.name,
                      item.market,
                      item.tools || item.cells ? labels.toolCount(item.tools?.length ?? item.cells?.length ?? 0) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  {(!list || preview) && <span>{item.description}</span>}
                  {list && !preview && (
                    <span>{item.lastUsed != null && formatTime ? formatTime(item.lastUsed) : '—'}</span>
                  )}
                  {featured.includes(item) && <small>{labels.featured}</small>}
                  {reason(item) && <span>{reason(item)}</span>}
                </button>
                {onFavorite && (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-pressed={Boolean(item.favorite)}
                    aria-label={labels.favorites + ' · ' + item.name}
                    onClick={() => onFavorite(item.id, !item.favorite)}
                  >
                    <Star size={14} fill={item.favorite ? 'currentColor' : 'none'} />
                  </Button>
                )}
              </div>
            ))}
          </div>
          {preview && (
            <aside data-preview="" key={selected.id}>
              <strong>{selected.name}</strong>
              {preview(selected) ?? <p role="status">{labels.offline}</p>}
              <Button disabled={Boolean(reason(selected))} onClick={() => onApply(selected)}>
                {reason(selected) ?? labels.apply}
              </Button>
            </aside>
          )}
        </div>
      )}
    </section>
  )
}
