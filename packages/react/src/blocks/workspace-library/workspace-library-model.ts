// SPDX-License-Identifier: MIT
import type { CatalogItem, CatalogCategory } from '../component-catalog/component-catalog-model.ts'

export type WorkspaceEntry = CatalogItem & {
  code?: string
  description?: string
  market?: string
  tools?: readonly string[]
  cells?: readonly { x: number; y: number; width: number; height: number; label: string }[]
  favorite?: boolean
  lastUsed?: number
  updated?: number
  created?: number
}
export type WorkspaceOrder =
  | 'recommended'
  | 'recent'
  | 'name'
  | 'shuffle'
  | 'category'
  | 'tools'
  | 'created'
  | 'updated'
  | 'match'

// 每次打开由宿主或组件给种子。按项目排固定顺序，筛选不洗牌。
function rank(id: string, seed: number) {
  let n = seed | 0
  for (const c of id) n = Math.imul(n ^ c.charCodeAt(0), 16777619)
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  return (n ^ (n >>> 16)) >>> 0
}

export function browseWorkspace(
  items: readonly WorkspaceEntry[],
  categories: readonly CatalogCategory[],
  query: string,
  groups: readonly string[],
  favorites: boolean,
  order: WorkspaceOrder,
  seed: number,
) {
  const needle = query.trim().toLowerCase()
  const names = new Map(categories.map((c) => [c.id, c.name]))
  const matches = items.filter((item) =>
    [
      item.name,
      item.code,
      item.description,
      names.get(item.category),
      item.market,
      ...(item.keywords ?? []),
      ...(item.tools ?? []),
      ...(item.cells?.map((c) => c.label) ?? []),
    ].some((t) => t?.toLowerCase().includes(needle)),
  )
  const visible = matches.filter(
    (i) => (!groups.length && !favorites) || groups.includes(i.category) || (favorites && i.favorite),
  )
  const score = (i: WorkspaceEntry) =>
    [i.code, i.name].some((t) => t?.toLowerCase() === needle) ? 0 : i.name.toLowerCase().startsWith(needle) ? 1 : 2
  const rows = visible.toSorted((a, b) => {
    switch (order) {
      case 'match':
        return score(a) - score(b)
      case 'name':
        return a.name.localeCompare(b.name)
      case 'category':
        return (names.get(a.category) ?? '').localeCompare(names.get(b.category) ?? '')
      case 'tools':
        return (b.tools?.length ?? b.cells?.length ?? 0) - (a.tools?.length ?? a.cells?.length ?? 0)
      case 'recent':
        return (b.lastUsed ?? -Infinity) - (a.lastUsed ?? -Infinity)
      case 'created':
      case 'updated':
        return (b[order] ?? -Infinity) - (a[order] ?? -Infinity)
      case 'shuffle':
        return rank(a.id, seed) - rank(b.id, seed)
      case 'recommended':
        return 0
    }
  })
  return { matches, rows }
}
