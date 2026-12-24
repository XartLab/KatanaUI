// SPDX-License-Identifier: MIT
// MentionInput 的纯逻辑：把几类来源（品种、策略）按触发字符并成 UI SDK TriggerMenu 要的 triggers。值与文本互转用 UI SDK 的 toText / fromText。
import type { TriggerDefinition, TriggerMenuData, TriggerMenuDataItem } from '@ui-sdk/react/trigger-menu'
import type { ReactNode } from 'react'

export type MentionItem = {
  /** What the mention stands for, such as a symbol code or a strategy id. */
  id: string
  /** The text shown in the list and in the field. */
  label: string
  /** Secondary text at the right end of the row; also searched. */
  description?: string
  /** Decorative node before the label. */
  prefix?: ReactNode
  /** Extra words that match without showing, such as pinyin. */
  keywords?: readonly string[]
}

export type MentionSource = {
  /** Kind of mention, such as symbol or strategy. ASCII letters, digits, _ and - only: the text form cannot be read back otherwise. */
  type: string
  /** Name of the kind; heads the group and is read with each mention. */
  label: string
  /** Character that opens the list; @ by default. */
  trigger?: string
  /** The candidates, or a search function for long lists (its results are shown as they come). */
  items: readonly MentionItem[] | ((query: string, options: { signal: AbortSignal }) => Promise<readonly MentionItem[]>)
}

export type MentionRow = TriggerMenuDataItem & { type: string; item: MentionItem }

/** 一次最多列这么多行：再多就该接着打字。 */
export const MAX_ROWS = 50

const rowOf = (type: string, item: MentionItem): MentionRow => ({
  value: `${type}:${item.id}`,
  label: item.label,
  keywords: [item.id, item.description, ...(item.keywords ?? [])].filter((word): word is string => Boolean(word)),
  type,
  item,
})

const isStatic = (source: MentionSource): source is MentionSource & { items: readonly MentionItem[] } =>
  typeof source.items !== 'function'

/** 同一个触发字符只有一类时平铺，几类时分组；空组不出标题。 */
function grouped(lists: readonly { source: MentionSource; items: readonly MentionItem[] }[]): TriggerMenuData {
  const rows = lists.map(({ source, items }) => ({ source, rows: items.map((item) => rowOf(source.type, item)) }))
  if (rows.length === 1) return rows[0]!.rows
  return rows.flatMap(({ source, rows: list }) =>
    list.length > 0 ? [{ type: 'group' as const, label: source.label, items: list }] : [],
  )
}

function matches(item: MentionItem, query: string): boolean {
  const { label, keywords = [] } = rowOf('', item)
  return [label, ...keywords].some((word) => word.toLowerCase().includes(query.trim().toLowerCase()))
}

/** UI SDK 的文本写法 [@名字](类别:id) 里，类别只认这些字符；别的写得出去、读不回来。 */
const TYPE = /^[\w-]+$/

export function triggersOf(sources: readonly MentionSource[]): TriggerDefinition[] {
  for (const { type } of sources)
    if (!TYPE.test(type)) throw new TypeError(`MentionSource.type "${type}": use ASCII letters, digits, _ or -`)
  return Object.entries(Object.groupBy(sources, (source) => source.trigger ?? '@')).map(([char, list = []]) => ({
    char,
    // 中文句子里 @ 前面没有空格（「看看@贵州茅台」），不能要求词边界。
    boundary: 'anywhere' as const,
    maxVisible: MAX_ROWS,
    items: list.every(isStatic)
      ? grouped(list.map((source) => ({ source, items: source.items })))
      : async (query: string, { signal }: { signal: AbortSignal }) =>
          grouped(
            await Promise.all(
              list.map(async (source) => {
                const { items } = source
                return {
                  source,
                  items:
                    typeof items === 'function'
                      ? await items(query, { signal })
                      : items.filter((item) => matches(item, query)),
                }
              }),
            ),
          ),
    // 插入时 UI SDK 给的是重新拼的一项，只剩 value 与 label：类别与 id 从 value 里拆（类别里没有冒号，见 TYPE）。
    insert: ({ value, label }) => {
      const at = value.indexOf(':')
      return { type: value.slice(0, at), value: value.slice(at + 1), label }
    },
  }))
}

/** 标签前面写回打出它的那个字符；来源里没有这一类时写 @。 */
export function triggerOf(sources: readonly MentionSource[], type: string): string {
  return sources.find((source) => source.type === type)?.trigger ?? '@'
}
