// SPDX-License-Identifier: MIT
import { useId, useRef, useState, type ReactNode } from 'react'
import { Tag, type TagTone } from '../katana/tag.tsx'
import { cn } from '../lib/cn.ts'
import { useNow } from '../lib/use-now.ts'
import { useOverflowEdges } from '../lib/use-overflow-edges.ts'
import { Checkbox } from '../primitives/checkbox.tsx'
import { cnLabelsZh, type MoveFeedLabels } from './labels.ts'
import {
  ageOf,
  clockText,
  filterBySymbol,
  filterMoves,
  freshIds,
  mergeMoves,
  moveMain,
  movePrice,
  moveTone,
  toggleType,
  typeCounts,
  type MoveItem,
  type MoveRow,
  type MoveTone,
  type MoveTypeDef,
} from './move-feed-model.ts'

// 异动时间流（#110，盘口异动的看盘流，样子是 Graphite 的）：一行一条，类型徽记 · 名称（未读点、代码、×N）· 主值与附值 · 时间；新的从顶上进。
// 类型徽记是 Tag：涨跌类读 --k-tone-*（跟 data-updown），量中性，板 warn，告警 info（不染涨跌）。方向色只给主值，附值（价格）不上色。
// 顶上一排类型多选筛（点一个只看它，再点取消，一个都没选是全部）；放不下时横着滚、被截的一侧渐隐，feed 窄于 300px 时折行。
// #468（搬自 KATANAview #2849 的看板「监控通知」格）：合并计次（merge）、相对时间（timeFormat）、未读点（item.unread）、
// height="fill" 撑满、按宽度分三档（容器查询，档位见 theme/cn-move.css）。
// 点行触发 onSelect（联动、标已读都由调用方做）；selectedId 标出当前联动的那一行。不带数据：条目由调用方给；文字走 labels。

/** 相对时间多久重算一次：15 秒（KATANAview #2849 的 TICK_MS）：「刚刚」变「1 分钟前」最多晚 15 秒，更勤只是白重画。 */
export const MOVE_AGE_TICK_MS = 15_000

/**
 * 类型徽记的最大宽度走 CSS 变量：宽档 10em，不到 420px 时 7em（KATANAview #2849 的 7em：英文类型名 Price alert、Resealed 比四个汉字长）；
 * 再长截断，全名在 title。宽格子里也卡 7em 会把 Limit-up sealed 这类常见英文名截掉，所以按档放宽。数值在 theme/cn-move.css。
 */
const TYPE_MAX_WIDTH = 'var(--k-move-type-max)'

const TAG_TONE: Record<MoveTone, TagTone> = {
  up: 'up',
  down: 'down',
  volume: 'neutral',
  board: 'warn',
  alert: 'info',
}

export type MoveFeedProps = {
  /**
   * The moves, in any order; the feed sorts them newest first and flashes rows whose latest move was not there on the last render.
   * 异动条目（次序随意）；流里按时间从新到旧排，最近一次是新来的行底色闪一下。
   */
  items: readonly MoveItem[]
  /**
   * Own move types (key, label, tone) on top of the built-in ones; a type with the same key overrides the built-in one.
   * 自定义的异动类型（key、字、色调），盖掉随包的同名类型。
   */
  types?: readonly MoveTypeDef[]
  /**
   * Selected type keys (controlled); empty means all types.
   * 选中的类型（受控）；空是全部。
   */
  selectedTypes?: readonly string[]
  /**
   * Initial selected types when uncontrolled; none by default.
   * 不受控时的初始选中；默认一个都没选。
   */
  defaultSelectedTypes?: readonly string[]
  /**
   * Called with the new selected types.
   * 选中的类型变化时的回调。
   */
  onSelectedTypesChange?: (types: string[]) => void
  /**
   * The symbol on screen (`BTC-USDT-SWAP`). Giving it adds the 「只看当前品种」 switch; rows are matched on `item.symbol` (then `code`, then `name`), ignoring case.
   * 当前看的品种；给了才有「只看当前品种」开关，按行的 symbol（再 code、再 name）比，不分大小写。
   */
  currentSymbol?: string | null
  /**
   * Show only rows of `currentSymbol` (controlled). Without a `currentSymbol`, or without `labels.onlyCurrent`, the switch is absent and nothing is filtered.
   * 只看当前品种（受控）；没给 currentSymbol、或 labels.onlyCurrent 缺省，就没有开关、也不筛。
   */
  onlyCurrent?: boolean
  /**
   * Initial state of the switch when uncontrolled; off by default.
   * 不受控时开关的初始状态；默认关。
   */
  defaultOnlyCurrent?: boolean
  /**
   * Called with the new state of the switch.
   * 开关变化时的回调。
   */
  onOnlyCurrentChange?: (onlyCurrent: boolean) => void
  /**
   * Called when a row is picked, with the row's latest move and the row (all merged ids, to mark them read); without it the rows are plain.
   * 点行的回调：行上最近一次的条目与整行（合并时 row.ids 是合进来的全部 id，标已读用）；不给行就是普通行。
   */
  onSelect?: (item: MoveItem, row: MoveRow) => void
  /**
   * The id of the move currently linked elsewhere; the row holding it is highlighted (any of its merged ids matches).
   * 当前联动的那一条的 id；含它的那一行高亮（合并行里任何一条都算）。
   */
  selectedId?: string | null
  /**
   * How the rows are drawn: `merge` merges moves of the same symbol and type into one row that shows the latest
   * one and ×N (off by default); `timeFormat` is how the time column is written — `clock` HH:MM:SS (default) or
   * `relative` just now / N min / N h ago from `item.at` (words from `labels.ago`), with the clock time on hover;
   * `now` is "now" (epoch ms) for relative time (omitted: the feed reads the clock every 15 s itself);
   * `framed` draws its own background and border (default true; false when it sits inside a panel).
   * 合并计次、时间写钟点还是相对时间、相对时间的「现在」、要不要自己画底色描边。
   */
  display?: { merge?: boolean; timeFormat?: 'clock' | 'relative'; now?: number; framed?: boolean }
  /**
   * The most rows drawn; 200 by default.
   * 最多画几行；默认 200。
   */
  limit?: number
  /**
   * Height of the scrolling list in px (default 320), or 'fill' to take the height of the container (give it a definite height).
   * 列表高度（px，默认 320），超出滚动；'fill' 撑满定高的外框。
   */
  height?: number | 'fill'
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: MoveFeedLabels
  /** Extra class names. */
  className?: string
}

/** 只让要相对时间、又没拿到 now 的那一份去订钟：别的情况不起定时器。 */
function Ticking({ children }: { children: (now: number) => ReactNode }) {
  return children(useNow(MOVE_AGE_TICK_MS))
}

export function MoveFeed({
  items,
  types,
  selectedTypes: selectedProp,
  defaultSelectedTypes = [],
  onSelectedTypesChange,
  currentSymbol,
  onlyCurrent: onlyCurrentProp,
  defaultOnlyCurrent = false,
  onOnlyCurrentChange,
  onSelect,
  selectedId = null,
  display,
  limit = 200,
  height = 320,
  labels = cnLabelsZh.moveFeed,
  className,
}: MoveFeedProps) {
  const { merge = false, timeFormat = 'clock', now, framed = true } = display ?? {}
  const [selectedState, setSelectedState] = useState<readonly string[]>(defaultSelectedTypes)
  const selected = selectedProp ?? selectedState
  const labelOf = (type: string) => types?.find((def) => def.key === type)?.label ?? labels.types[type] ?? type
  const [onlyState, setOnlyState] = useState(defaultOnlyCurrent)
  // 开关要有字才画；没字就没有开关，也不按品种筛（用户没法关它）。
  const hasCurrent =
    typeof currentSymbol === 'string' && currentSymbol.trim() !== '' && labels.onlyCurrent !== undefined
  const only = hasCurrent && (onlyCurrentProp ?? onlyState)
  const scoped = only ? filterBySymbol(items, currentSymbol) : items
  const checkId = useId()
  const chips = typeCounts(scoped, types)
  const filtered = filterMoves(scoped, selected)
  const rows = mergeMoves(filtered, merge).slice(0, Math.max(0, Math.floor(limit)))

  // 新出现的条目：和上一轮的 id 比。首次渲染没有「新」，免得一开页整屏都在闪。合并行看它最近一次是不是新的。
  // 用渲染期 setState（React 认可的派生写法）而不是读 ref，渲染里不碰 ref。
  const [seen, setSeen] = useState(() => ({ ids: new Set(items.map((item) => item.id)), fresh: new Set<string>() }))
  // 比去重后的个数：上游偶尔给两条 id 一样的，拿 items.length 比永远不相等，会一直重渲染到报错。
  const ids = new Set(items.map((item) => item.id))
  if (ids.size !== seen.ids.size || items.some((item) => !seen.ids.has(item.id))) {
    setSeen({ ids, fresh: freshIds(seen.ids, items) })
  }
  const fresh = seen.fresh

  const scroller = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const edges = useOverflowEdges(scroller, strip)

  const toggle = (type: string | null) => {
    const next = type === null ? [] : toggleType(selected, type)
    setSelectedState(next)
    onSelectedTypesChange?.(next)
  }

  const relative = timeFormat === 'relative' && labels.ago !== undefined
  const timeOf = (item: MoveItem, at: number | undefined): string => {
    if (!relative || at === undefined || typeof item.at !== 'number' || !Number.isFinite(item.at)) {
      return clockText(item.time)
    }
    const age = ageOf(item.at, at)
    const ago = labels.ago!
    return age.unit === 'now' ? ago.now : age.unit === 'm' ? ago.minutes(age.value) : ago.hours(age.value)
  }

  const renderRow = (row: MoveRow, at: number | undefined) => {
    const { item, count } = row
    const tone = moveTone(item.type, types)
    const main = moveMain(item)
    const price = movePrice(item.price)
    const extra = price === null ? null : (labels.extra?.(price, item) ?? price)
    const time = timeOf(item, at)
    const clock = clockText(item.time)
    const type = labelOf(item.type)
    const code = item.code && item.code !== item.name ? item.code : undefined
    const times = count > 1 ? (labels.times?.(count) ?? `×${count}`) : undefined
    // 悬停提示：合并行写起止与次数；相对时间写钟点；只有钟点的单条不用提示（字就在行上）。
    const hint =
      count > 1 && labels.merged
        ? labels.merged(clockText(row.first.time), clock, count)
        : relative && time !== clock
          ? clock
          : undefined
    const linked = selectedId !== null && row.ids.includes(selectedId)
    const stamp = typeof item.at === 'number' && Number.isFinite(item.at) ? new Date(item.at).toISOString() : undefined
    const cells = (
      <>
        <Tag
          className="k-move-type"
          data-slot="move-type"
          data-move-tone={tone}
          tone={TAG_TONE[tone]}
          maxWidth={TYPE_MAX_WIDTH}
        >
          {type}
        </Tag>
        <span className="k-move-who">
          {row.unread && (
            <span
              className="k-move-dot"
              data-slot="move-unread"
              {...(labels.unread ? { role: 'img', 'aria-label': labels.unread } : { 'aria-hidden': true })}
            />
          )}
          <span className="k-move-name" data-slot="move-name" data-label={item.name}>
            <span>{item.name}</span>
          </span>
          {code && (
            <span className="k-move-code" data-slot="move-code">
              <span>{code}</span>
            </span>
          )}
          {count > 1 && (
            <span className="k-move-count" data-slot="move-count">
              <span aria-hidden="true">×{count}</span>
              <span className="sr-only">{times}</span>
            </span>
          )}
        </span>
        <span className="k-move-value" data-slot="move-value" data-direction={main.direction}>
          <span className="k-move-main" data-slot="move-main" title={item.detail ? main.text : undefined}>
            {main.text}
          </span>
          {extra !== null && (
            <span className="k-move-extra" data-slot="move-extra">
              {extra}
            </span>
          )}
        </span>
        <time className="k-move-time" data-slot="move-time" dateTime={stamp}>
          {time}
        </time>
      </>
    )
    return (
      <li
        key={row.key}
        className="k-move-item"
        data-slot="move-row"
        data-id={item.id}
        data-type={item.type}
        data-count={count > 1 ? count : undefined}
        data-unread={row.unread || undefined}
        data-fresh={fresh.has(item.id) || undefined}
        data-selected={linked || undefined}
      >
        {/* 新行的底色提示是一层单独的底，key 取最近一次的 id：合并行又来了一次，这层换新、动画从头播
            （data-fresh 一直是 true 时，挂在行上的 CSS 动画不会重播：Codex 4928383538）。行本身不重挂，焦点不丢。 */}
        {fresh.has(item.id) && (
          <span key={item.id} className="k-move-flash" data-slot="move-flash" aria-hidden="true" />
        )}
        {onSelect ? (
          <button
            type="button"
            className="k-move-row"
            aria-pressed={selectedId === null ? undefined : linked}
            title={hint}
            onClick={() => onSelect(item, row)}
          >
            {cells}
          </button>
        ) : (
          <div className="k-move-row" title={hint}>
            {cells}
          </div>
        )}
      </li>
    )
  }

  // 行不可点时列表本身可聚焦：键盘也能滚（axe scrollable-region-focusable）；行是按钮时焦点落在行上，滚动跟着走。
  // 行的读屏名取行上看得见的字（label in name），合并的起止、相对时间的钟点在 title 里读作说明。
  const list = (at: number | undefined) => (
    <ul
      className="k-move-list"
      style={height === 'fill' ? undefined : { maxHeight: height }}
      data-slot="move-list"
      tabIndex={onSelect ? undefined : 0}
      aria-label={onSelect ? undefined : labels.region}
    >
      {rows.map((row) => renderRow(row, at))}
    </ul>
  )

  return (
    <section
      className={cn('k-move', className)}
      data-slot="move-feed"
      data-framed={framed ? undefined : 'false'}
      data-height={height === 'fill' ? 'fill' : undefined}
      aria-label={labels.region}
    >
      <header className="k-move-head">
        {/* 总条数写在筛选前面：宽时用 order 排到最右；窄格里它浮在右上角，胶囊绕着它折行（不单独占一行，也不让每行都短一截）。 */}
        <span className="k-move-summary" data-slot="move-summary">
          {labels.summary(filtered.length)}
        </span>
        <div
          ref={scroller}
          className="k-move-filter"
          data-fade-start={edges.start || undefined}
          data-fade-end={edges.end || undefined}
          data-fade-top={edges.top || undefined}
          data-fade-bottom={edges.bottom || undefined}
        >
          <div ref={strip} className="k-move-chips" role="group" aria-label={labels.filter} data-slot="move-filter">
            <button
              type="button"
              className="k-move-chip k-press-flat"
              aria-pressed={selected.length === 0}
              onClick={() => toggle(null)}
            >
              {labels.all}
            </button>
            {chips.map(({ type, count }) => (
              <button
                key={type}
                type="button"
                className="k-move-chip k-press-flat"
                data-type={type}
                data-tone={moveTone(type, types)}
                aria-pressed={selected.includes(type)}
                onClick={() => toggle(type)}
              >
                {labels.typeChip(labelOf(type), count)}
              </button>
            ))}
          </div>
        </div>
        {hasCurrent && (
          <span className="k-move-only" data-slot="move-only-current">
            <Checkbox
              id={checkId}
              checked={only}
              onCheckedChange={(next) => {
                setOnlyState(next === true)
                onOnlyCurrentChange?.(next === true)
              }}
            />
            <label htmlFor={checkId}>{labels.onlyCurrent}</label>
          </span>
        )}
      </header>
      {rows.length === 0 ? (
        <p className="k-move-empty" role="status">
          {labels.empty}
        </p>
      ) : relative && now === undefined ? (
        <Ticking>{list}</Ticking>
      ) : (
        list(now)
      )}
    </section>
  )
}
