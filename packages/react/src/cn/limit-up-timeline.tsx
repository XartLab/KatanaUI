// SPDX-License-Identifier: MIT
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'
import { isStName } from './badge-model.ts'
import { BoardMark } from './board-mark.tsx'
import { formatCnAmount } from './format.ts'
import { waterfallBucketOf } from './limit-up-waterfall-model.ts'
import { cnLabelsZh, type TimelineLabels } from './labels.ts'
import { StreakBadge } from './streak-badge.tsx'
import type { CnPhase } from './session.ts'
import {
  filterByTheme,
  groupStations,
  phaseSummary,
  snakeRows,
  themeCounts,
  type TimelineItem,
  type TimelineOrder,
} from './timeline-model.ts'

// 涨停时间线（#110，信息结构取自复盘吧看盘工作台的「涨停路线图」，样子是 Graphite 的）：蛇形时刻轴，按分钟聚合封板时刻成站点（时间胶囊 14:49），
// 一行 perRow 站，奇数行左到右、偶数行右到左，行尾拐弯，箭头指向较新的时刻，行尾标「越来越早」；站点下挂小卡（名称、连板徽标、题材、成交额，20cm 等标板块）；
// 站点按时段着色（集合竞价 / 早盘 / 午盘 / 尾盘，颜色只读 token），顶上有排序（最新在前 / 最早在前）、时段图例（站数与只数）、题材 chip 筛。
// #434：activeMinute 跟涨停瀑布图联动高亮（同一桶的站点描边）。
// 午休与 09:25–09:30 不占宽度：站点等距排，不按时间比例拉开。包里不带文案语言与数据源；没有封板时刻的票不上轴，只在一行字里报数。

export type LimitUpTimelineProps = {
  /**
   * The limit-up stocks with their first-seal time; the timeline groups them by minute.
   * 涨停的票与首次封板时刻；时间线按分钟聚合。
   */
  items: readonly TimelineItem[]
  /**
   * Sort order (controlled): latest first or earliest first.
   * 排序（受控）：最新在前 / 最早在前。
   */
  order?: TimelineOrder
  /**
   * Initial sort order when uncontrolled; latest first by default.
   * 不受控时的初始排序；默认最新在前。
   */
  defaultOrder?: TimelineOrder
  /**
   * Called with the new order.
   * 排序变化时的回调。
   */
  onOrderChange?: (order: TimelineOrder) => void
  /**
   * The theme filter (controlled); null means all themes.
   * 题材筛选（受控）；null 是全部。
   */
  theme?: string | null
  /**
   * Initial theme filter when uncontrolled; all themes by default.
   * 不受控时的初始题材筛选；默认全部。
   */
  defaultTheme?: string | null
  /**
   * Called with the new theme filter.
   * 题材筛选变化时的回调。
   */
  onThemeChange?: (theme: string | null) => void
  /**
   * Upper limit of stations in one row of the snake; the row count follows the container width (each station needs at least 136px) and never exceeds it. 12 by default.
   * 蛇形一行最多放几站；实际站数跟着容器宽度走（每站最少 136px），不超过它；默认 12。
   */
  perRow?: number
  /**
   * Called when a stock card is picked; without it the cards are plain.
   * 点个股小卡的回调；不给小卡就是普通块。
   */
  onSelect?: (item: TimelineItem) => void
  /**
   * The highlighted minute (minutes since midnight), shared with LimitUpWaterfall; stations in the same bucket are outlined. Null for none.
   * 高亮的分钟（自 0 点起的分钟数），跟 LimitUpWaterfall 共用：同一桶（waterfallBucketOf）的站点描边。null 是没有。
   */
  activeMinute?: number | null
  /**
   * Called with a station's minute when the pointer enters it or focus moves into its cards, and null when it leaves.
   * 指针进站点、或焦点进到站点的小卡时回调那一站的分钟数；离开时 null。
   */
  onActiveMinuteChange?: (minute: number | null) => void
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TimelineLabels
  /** Extra class names. */
  className?: string
}

/** 每站最少宽度（px）：容得下一张小卡。 */
export const TIMELINE_STATION_MIN = 136

/**
 * 一站最多先摆几张小卡（#501）：同一分钟封板的票再多，站点也只先摆这么多，余下的收进站底的「+n 只」，点开看全部。
 * 一万只的时间线（每站几十只）照摆要画上万张卡、挂载几秒；收起后约两千张（250 站 × 8）。一站 8 张、每张约 44px，一行站点不高过一屏。
 */
export const TIMELINE_STATION_CARDS = 8

/**
 * 小卡名字的保底宽度（em，#501）：长名至少露出「*ST 」前缀（约 2.4em）后 4 个汉字（4em）再加省略号（约 1em），共 7.5em；
 * 名字本身更短就按它自己的估算宽度（汉字与全角 1em，其余 0.6em），短名不多占位。金额与板块标记放不下时整组换到下一行，不挤名字。
 */
export function cardNameMinEm(name: string): number {
  let em = 0
  for (const char of name) em += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(char) ? 1 : 0.6
  return Math.min(7.5, Math.round(em * 10) / 10)
}

/** 容器宽度能放几站：宽度除以每站最少宽度，夹在 1 与上限之间。纯函数。 */
export const stationsFitting = (width: number, cap: number): number =>
  Math.max(1, Math.min(Math.max(1, Math.floor(cap)), Math.floor(width / TIMELINE_STATION_MIN)))

const PHASES: readonly CnPhase[] = ['auction', 'morning', 'afternoon', 'late']

export function LimitUpTimeline({
  items,
  order: orderProp,
  defaultOrder = 'latest',
  onOrderChange,
  theme: themeProp,
  defaultTheme = null,
  onThemeChange,
  perRow = 12,
  onSelect,
  activeMinute,
  onActiveMinuteChange,
  labels = cnLabelsZh.timeline,
  className,
}: LimitUpTimelineProps) {
  const activeBucket = waterfallBucketOf(activeMinute ?? null)
  const [orderState, setOrderState] = useState<TimelineOrder>(defaultOrder)
  const [themeState, setThemeState] = useState<string | null>(defaultTheme)
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set())
  const toggleStation = (key: string) =>
    setOpened((prev) => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })
  const order = orderProp ?? orderState
  const theme = themeProp === undefined ? themeState : themeProp
  const chips = themeCounts(items)
  const shown = filterByTheme(items, theme)
  const { stations, untimed } = groupStations(shown, order)
  const summary = phaseSummary(stations)
  // 一行放几站跟着容器宽度走；还没量到（服务端渲染、首帧）时按上限的 7 站摆。
  const root = useRef<HTMLElement>(null)
  const cap = Math.max(1, Math.floor(perRow))
  const [fit, setFit] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => setFit(stationsFitting(el.clientWidth - 24, cap))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [cap])
  const size = Math.min(cap, fit ?? 7)
  const rows = snakeRows(stations, size)

  const pickTheme = (next: string | null) => {
    setThemeState(next)
    onThemeChange?.(next)
  }

  return (
    <section ref={root} className={cn('k-cntl', className)} data-slot="limit-up-timeline" aria-label={labels.region}>
      <header className="k-cntl-head">
        <h3 className="k-cntl-title">{labels.title}</h3>
        <span className="k-cntl-summary" data-slot="timeline-summary">
          {labels.summary(
            stations.reduce((sum, station) => sum + station.items.length, 0),
            stations.length,
          )}
        </span>
      </header>
      <div className="k-cntl-bar">
        <div className="k-cntl-field">
          <span className="k-cntl-field-label">{labels.sort.label}</span>
          <ToggleGroup
            variant="sm"
            aria-label={labels.sort.label}
            value={order}
            onValueChange={(next) => {
              const value = next as TimelineOrder
              setOrderState(value)
              onOrderChange?.(value)
            }}
          >
            <ToggleGroupItem value="latest">{labels.sort.latestFirst}</ToggleGroupItem>
            <ToggleGroupItem value="earliest">{labels.sort.earliestFirst}</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <ul className="k-cntl-legend" data-slot="timeline-legend">
          {PHASES.map((phase) => (
            <li key={phase} data-phase={phase}>
              <i aria-hidden="true" />
              <span>{labels.phases[phase]}</span>
              <b>{labels.phaseCount(summary[phase].stations, summary[phase].stocks)}</b>
            </li>
          ))}
        </ul>
        {chips.length > 0 && (
          <div className="k-cntl-chips" role="group" aria-label={labels.themeFilter} data-slot="timeline-chips">
            <button
              type="button"
              className="k-cntl-chip k-press"
              aria-pressed={theme === null}
              onClick={() => pickTheme(null)}
            >
              {labels.allThemes}
            </button>
            {chips.map((chip) => {
              // 长题材名在窄栏里截断带省略号，后面的票数不让位（#501）：文字以题材名开头时拆成「名」与「其余」两段，只截名字；悬停看全文。
              const full = labels.themeChip(chip.name, chip.count)
              const rest = full.startsWith(chip.name) ? full.slice(chip.name.length) : null
              return (
                <button
                  key={chip.name}
                  type="button"
                  className="k-cntl-chip k-press"
                  aria-pressed={theme === chip.name}
                  title={full}
                  onClick={() => pickTheme(chip.name)}
                >
                  {rest === null ? (
                    <span className="k-cntl-chip-name">{full}</span>
                  ) : (
                    <>
                      <span className="k-cntl-chip-name">{chip.name}</span>
                      <span className="k-cntl-chip-count">{rest}</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {untimed.length > 0 && (
        <p className="k-cntl-untimed" data-slot="timeline-untimed">
          {labels.noTime(untimed.length)}
        </p>
      )}
      {stations.length === 0 ? (
        // 有票、只是都没有封板时刻：上面那行「n 只没有封板时刻」就够了，不再写「暂无涨停」（#501）。
        untimed.length > 0 ? null : (
          <p className="k-cntl-empty" data-slot="timeline-empty">
            {labels.empty}
          </p>
        )
      ) : (
        <div className="k-cntl-rows" style={{ '--tl-cols': size } as CSSProperties}>
          {rows.map((row, position) => {
            const first = row.sequence[0]!
            const last = row.sequence[row.sequence.length - 1]!
            // 箭头指向较新的时刻：最新在前时，较新在序列的前面；最早在前时在后面。
            const towardsNewer = (order === 'earliest') === (row.flow === 'ltr') ? 'right' : 'left'
            const missing = size - row.display.length
            return (
              <div
                key={row.index}
                className="k-cntl-row"
                data-slot="timeline-row"
                data-flow={row.flow}
                data-last={position === rows.length - 1 ? 'true' : undefined}
              >
                <span className="k-cntl-rowhead">
                  <span className="k-cntl-range">{labels.rowRange(row.index, first.key, last.key)}</span>
                  <span className="k-cntl-hint" aria-hidden="true">
                    {row.flow === 'ltr' ? '' : '← '}
                    {order === 'latest' ? labels.towardsEarlier : labels.towardsLater}
                    {row.flow === 'ltr' ? ' →' : ''}
                  </span>
                </span>
                {row.display.length >= 2 && (
                  <i
                    className="k-cntl-arrow"
                    data-dir={towardsNewer}
                    aria-hidden="true"
                    style={{
                      left: `${(((row.flow === 'rtl' ? missing : 0) + Math.floor(row.display.length / 2)) / size) * 100}%`,
                    }}
                  />
                )}
                <ol className="k-cntl-stations">
                  {row.display.map((station, slot) => (
                    <li
                      key={station.key}
                      className="k-cntl-station"
                      data-slot="timeline-station"
                      data-key={station.key}
                      data-phase={station.phase}
                      data-active={
                        activeBucket !== null && waterfallBucketOf(station.minutes) === activeBucket ? '' : undefined
                      }
                      onPointerEnter={onActiveMinuteChange ? () => onActiveMinuteChange(station.minutes) : undefined}
                      onPointerLeave={onActiveMinuteChange ? () => onActiveMinuteChange(null) : undefined}
                      onFocus={onActiveMinuteChange ? () => onActiveMinuteChange(station.minutes) : undefined}
                      onBlur={onActiveMinuteChange ? () => onActiveMinuteChange(null) : undefined}
                      style={row.flow === 'rtl' ? { gridColumnStart: missing + slot + 1 } : undefined}
                    >
                      <span className="k-cntl-time" title={labels.station(station.key, station.items.length)}>
                        {station.key}
                      </span>
                      <span className="k-cntl-track" aria-hidden="true">
                        <i />
                      </span>
                      <ul className="k-cntl-cards">
                        {(opened.has(station.key) ? station.items : station.items.slice(0, TIMELINE_STATION_CARDS)).map(
                          (item) => {
                            const body = (
                              <>
                                <span className="k-cntl-card-line k-cntl-card-head">
                                  <b
                                    className="k-cntl-card-name"
                                    title={item.name}
                                    style={{ minWidth: `${cardNameMinEm(item.name)}em` }}
                                  >
                                    {item.name}
                                  </b>
                                  {/* 板块标记与金额一组：放不下时整组换到下一行靠右，不挤名字；名字已是 ST 名就不再画「ST」标记（#501）。 */}
                                  <span className="k-cntl-card-figs">
                                    {item.board && !(item.board === 'st' && isStName(item.name)) ? (
                                      <BoardMark kind={item.board} />
                                    ) : null}
                                    <span className="k-cntl-card-amount">{formatCnAmount(item.amount)}</span>
                                  </span>
                                </span>
                                <span className="k-cntl-card-line">
                                  <StreakBadge streak={item.streak} />
                                  {/* 没给题材就不占位：旁边连板的「—」已经表示缺数，两个破折号看不出各缺什么（#501）。 */}
                                  {item.themes?.[0] ? (
                                    <span className="k-cntl-card-theme">{item.themes[0]}</span>
                                  ) : null}
                                </span>
                              </>
                            )
                            return (
                              <li key={item.code} data-slot="timeline-card" data-code={item.code}>
                                {onSelect ? (
                                  <button type="button" className="k-cntl-card k-press" onClick={() => onSelect(item)}>
                                    {body}
                                  </button>
                                ) : (
                                  <div className="k-cntl-card">{body}</div>
                                )}
                              </li>
                            )
                          },
                        )}
                      </ul>
                      {station.items.length > TIMELINE_STATION_CARDS && (
                        <button
                          type="button"
                          className="k-cntl-more k-press"
                          data-slot="timeline-more"
                          aria-expanded={opened.has(station.key)}
                          onClick={() => toggleStation(station.key)}
                        >
                          {opened.has(station.key)
                            ? (labels.lessCards ?? '−')
                            : (labels.moreCards?.(station.items.length - TIMELINE_STATION_CARDS) ??
                              `+${station.items.length - TIMELINE_STATION_CARDS}`)}
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
                {position < rows.length - 1 && <i className="k-cntl-turn" aria-hidden="true" />}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
