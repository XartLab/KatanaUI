// SPDX-License-Identifier: MIT
// 关键数据：标题（带「›」，可点）加三列网格，每项一个灰色小标签（带「›」，可点）、一个大号数值（可带单位小字）、可选一枚徽标。
// 布局参照 TradingView 品种页的 Key stats（主会话 2026-11-15 在真实浏览器里实测 /symbols/NASDAQ-AAPL/，只取布局，不抄代码）；
// 数值是字符串或数字时，变了闪一下涨跌色（共用层 lib/live-readout.tsx）；徽标（如 MEGA CAP）用中性灰胶囊，不用 TV 的紫色。文字、数值与单位都由调用方写好传来，件不算。
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { ReadoutFlash } from '../lib/live-readout.tsx'

export type KeyStatItem = {
  /** Stable item id. */
  id?: string
  /** Deprecated: use id. @deprecated Use id. */
  key?: string
  /** Small grey label above the value. */
  label: string
  /** 已经格式化好的数值；没有写「—」或不给（画「—」）。 */
  value?: ReactNode
  /** 数值后面的小字单位（USD、%）。 */
  unit?: string
  /** 数值下面的徽标（如 MEGA CAP）。 */
  badge?: string
  /** 数值后的副行节点（可放已上色的盈亏文字等）；网格排法画在数值下一行，行内排法跟在数值后同一行。 */
  sub?: ReactNode
  /** 给了就是可切换项：标签画成带 aria-pressed 的钮（按下描边在整项上）；不给照旧（只跟随顶层 onSelect 或纯文字）。 */
  pressed?: boolean
  /** 可切换项禁用的样子：钮不可点。 */
  disabled?: boolean
  /** 可切换项的点击回调；与顶层 onSelect 并存时本项优先走 onPress。 */
  onPress?: () => void
}

export type KeyStatsProps = {
  /** Section title (also the accessible name). */
  title: string
  /** The stats, in reading order. */
  items: readonly KeyStatItem[]
  /** When given the title gets a chevron and is clickable. */
  onTitle?: () => void
  /** When given each label gets a chevron and is clickable. */
  onSelect?: (item: KeyStatItem) => void
  /** Deprecated: use onSelect. @deprecated Use onSelect. */
  onItem?: (item: KeyStatItem) => void
  /** Number of grid columns, 3 by default. */
  columns?: number
  /** grid 是原来的标题加网格；inline 是一行紧凑排法（标签在数值左、副行在数值后），标题只给读屏（section 的 aria-label 照旧）。 */
  layout?: 'grid' | 'inline'
  /** Extra class name on the root. */
  className?: string
}

const idOf = (item: KeyStatItem) => item.id ?? item.key ?? item.label

const Chevron = () => (
  <span className="k-keystats-chev" aria-hidden="true">
    ›
  </span>
)

export function KeyStats({
  title,
  items,
  onTitle,
  onSelect,
  onItem: legacyOnItem,
  columns = 3,
  layout = 'grid',
  className,
}: KeyStatsProps) {
  const onItem = onSelect ?? legacyOnItem
  return (
    <section
      className={cn('k-keystats', layout === 'inline' && 'k-keystats-inline', className)}
      data-slot="key-stats"
      data-layout={layout}
      aria-label={title}
    >
      <h3 className={cn('k-keystats-title', layout === 'inline' && 'sr-only')}>
        {onTitle && layout === 'grid' ? (
          <button className="k-press-flat" type="button" onClick={onTitle}>
            {title}
            <Chevron />
          </button>
        ) : (
          title
        )}
      </h3>
      <dl
        className={cn(layout === 'inline' ? 'k-keystats-row' : 'k-keystats-grid')}
        style={layout === 'inline' ? undefined : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.map((item) => (
          <div
            key={idOf(item)}
            className="k-keystats-item"
            data-slot="key-stat"
            data-key={idOf(item)}
            data-pressed={item.pressed}
          >
            <dt>
              {item.pressed !== undefined || item.onPress ? (
                <button
                  className="k-press-flat"
                  type="button"
                  aria-pressed={item.pressed ?? false}
                  disabled={item.disabled}
                  onClick={item.onPress}
                >
                  {item.label}
                </button>
              ) : onItem ? (
                <button className="k-press-flat" type="button" onClick={() => onItem(item)}>
                  {item.label}
                  <Chevron />
                </button>
              ) : (
                item.label
              )}
            </dt>
            <dd>
              <span className="k-keystats-value">
                {typeof item.value === 'string' || typeof item.value === 'number' ? (
                  <ReadoutFlash text={item.value} />
                ) : (
                  (item.value ?? '—')
                )}
              </span>
              {item.unit ? <small>{item.unit}</small> : null}
              {item.badge ? <span className="k-keystats-badge">{item.badge}</span> : null}
              {item.sub ? <span className="k-keystats-sub">{item.sub}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
