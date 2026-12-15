// SPDX-License-Identifier: MIT
// 异动时间流（MoveFeed，#110）的纯函数：异动类型的色调、按时间排（新的在顶上）、多选筛、数值写法。
// #468 补的合并计次（mergeMoves）、相对时间（ageOf）、主值与附值（moveMain、movePrice）、新行判定（freshIds 用法同 freshRows）
// 搬自 KATANAview #2849（分支 agent/2847-board-monitor 的 src/analysis/monitor-feed.ts，提交 c876e68、e0ab818，2026-12-15 读于 ddcc589；
// 同一作者，按 KatanaUI #468 以 MIT 收进来）。改成不认收件箱的通用写法：合并键是「类型 + 品种」，时刻可以只有钟点（time）也可以带毫秒（at）。

import { formatCnAmount } from './format.ts'
import { parseClock } from './session.ts'
import { DASH } from './value.ts'

/**
 * 异动类型的色调：涨 / 跌 / 量 / 板 / 告警。涨跌跟 data-updown，量是中性，板是警示色；
 * 告警（价格告警这类条件触发）用状态语气 info，不染涨跌色：跟涨停、炸板这类方向事件混在一起时读得出它是告警（KATANAview #2849 设计评审）。
 */
export type MoveTone = 'up' | 'down' | 'volume' | 'board' | 'alert'

/** 随包认识的异动类型与它们的色调；类型名（key）是稳定标识，写什么字由 labels.types 给。调用方也可以传自己的类型表。 */
export const MOVE_TYPE_TONES: Readonly<Record<string, MoveTone>> = {
  rocket: 'up',
  rebound: 'up',
  dive: 'down',
  plunge: 'down',
  bigBuy: 'volume',
  bigSell: 'volume',
  volumeSurge: 'volume',
  sealUp: 'board',
  sealDown: 'board',
  openUp: 'board',
  openDown: 'board',
  // 加密市场的异动（OKX 市场异动：「5 分钟涨幅 / 跌幅」，2026-11-26 读，#245）；别的窗口（15 分钟、1 小时）用 types 自定。
  rise5m: 'up',
  fall5m: 'down',
  // KATANAview 看板「监控通知」的三种（#468）：回封、板块异动（只认上涨）、价格告警。
  resealed: 'up',
  sectorSurge: 'up',
  priceAlert: 'alert',
}

/** 调用方自定的异动类型：key、显示的字与色调。盖掉随包的同名类型。 */
export type MoveTypeDef = {
  /** Stable key of the move type. */
  key: string
  /** Text written on the capsule. */
  label: string
  /** Up, down, volume, board or alert. */
  tone: MoveTone
}

export type MoveItem = {
  /** Stable id; new rows are told from old ones by it. */
  id: string
  /** Time of the move ("09:31" or "09:31:05"); one that cannot be read sinks to the bottom. */
  time: string
  /** Stock name. */
  name: string
  /** Stock code. */
  code?: string
  /**
   * Symbol the row belongs to (`BTC-USDT-SWAP`), compared with `currentSymbol` when only the current symbol is shown.
   * Falls back to `code`, then `name`. 这一行属于哪个品种；不给就用 code，再不给用 name。
   */
  symbol?: string
  /** Key of the move type. */
  type: string
  /** The figure; a dash when missing. */
  value?: number | null
  /** How the figure is written: percent (signed, with direction colour), amount (wan / yi) or price; percent by default. */
  unit?: 'percent' | 'amount' | 'price'
  /**
   * Epoch ms of the move. Needed for relative time; when given it also orders the feed (give it on all items or none).
   * 发生时刻（毫秒）。相对时间要它；给了也按它排（要么都给，要么都不给）。
   */
  at?: number
  /**
   * Main text in place of `value`, e.g. an alert's condition (「上穿 12.30」); coloured by `direction`.
   * 主值写字而不写数（告警的条件）；颜色看 direction。
   */
  detail?: string
  /** Direction of `detail`; a numeric percent `value` takes its direction from its sign. 主值是字时的方向。 */
  direction?: 'up' | 'down'
  /**
   * Secondary figure: the price (an alert's fill price). Never coloured; hidden when the feed is narrower than 420px.
   * 附值：价格（告警的成交价）；不上色，feed 不到 420px 宽时收起。
   */
  price?: number | null
  /** Not read yet: the row gets a dot and a bold name. The caller marks it read (e.g. in onSelect). 未读。 */
  unread?: boolean
}

/** 一个类型的色调：先看调用方的类型表，再看随包的，都不认识按 volume（中性）。 */
export function moveTone(type: string, defs?: readonly MoveTypeDef[]): MoveTone {
  return defs?.find((def) => def.key === type)?.tone ?? MOVE_TYPE_TONES[type] ?? 'volume'
}

/** 时刻写成「HH:MM:SS」（只有分钟的补 :00）；写不对原样返回。 */
export function clockText(time: string): string {
  const minutes = parseClock(time)
  if (minutes === null) return time
  const whole = Math.floor(minutes)
  const seconds = Math.round((minutes - whole) * 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(whole / 60))}:${pad(whole % 60)}:${pad(seconds)}`
}

/** 排序用的时刻：给了 at 用 at；否则用钟点（折成当天的毫秒）；都读不出是 -1（沉底）。 */
export function moveMoment(item: Pick<MoveItem, 'time' | 'at'>): number {
  if (typeof item.at === 'number' && Number.isFinite(item.at)) return item.at
  const minutes = parseClock(item.time)
  return minutes === null ? -1 : minutes * 60_000
}

/** 按时间从新到旧排；同一时刻后传入的在上（新来的从顶上进）；时刻写不对的沉到底。不改原数组。 */
export function sortFeed(items: readonly MoveItem[]): MoveItem[] {
  return items
    .map((item, index) => ({ item, index, at: moveMoment(item) }))
    .sort((a, b) => b.at - a.at || b.index - a.index)
    .map((entry) => entry.item)
}

/** 一行属于哪个品种：symbol，没有就 code，再没有就 name；不分大小写、前后空白不计。 */
export const moveSubject = (item: Pick<MoveItem, 'symbol' | 'code' | 'name'>): string =>
  (item.symbol ?? item.code ?? item.name).trim().toLowerCase()

/** 只留属于 symbol 的行（不分大小写、前后空白不计）；symbol 为空时不筛，原样给出。一行属于哪个品种看 symbol，没有就看 code，再没有就看 name。 */
export function filterBySymbol(items: readonly MoveItem[], symbol: string | null | undefined): MoveItem[] {
  const want = symbol?.trim().toLowerCase()
  if (!want) return [...items]
  return items.filter((item) => moveSubject(item) === want)
}

/** 按选中的类型筛；一个都没选是全部。 */
export function filterMoves(items: readonly MoveItem[], selected: readonly string[]): MoveItem[] {
  return selected.length === 0 ? [...items] : items.filter((item) => selected.includes(item.type))
}

/** 各类型的条数：先按随包类型表与调用方类型表的次序，再按首次出现的次序；没出现的不列。 */
export function typeCounts(
  items: readonly MoveItem[],
  defs?: readonly MoveTypeDef[],
): { type: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const item of items) counts.set(item.type, (counts.get(item.type) ?? 0) + 1)
  const order = [...(defs?.map((def) => def.key) ?? []), ...Object.keys(MOVE_TYPE_TONES)]
  const known = order.filter((key, i) => order.indexOf(key) === i && counts.has(key))
  const rest = [...counts.keys()].filter((key) => !known.includes(key))
  return [...known, ...rest].map((type) => ({ type, count: counts.get(type)! }))
}

/** 切换一个类型的选中状态；返回新的选中表（保持点选次序）。 */
export function toggleType(selected: readonly string[], type: string): string[] {
  return selected.includes(type) ? selected.filter((key) => key !== type) : [...selected, type]
}

/** 数值的字与方向：取不到写「—」、方向 flat；percent 带正负号。 */
export function moveValue(item: Pick<MoveItem, 'value' | 'unit'>): { text: string; direction: 'up' | 'down' | 'flat' } {
  const { value } = item
  if (typeof value !== 'number' || !Number.isFinite(value)) return { text: DASH, direction: 'flat' }
  const unit = item.unit ?? 'percent'
  if (unit === 'amount') return { text: formatCnAmount(value), direction: 'flat' }
  if (unit === 'price') return { text: value.toFixed(2), direction: 'flat' }
  const fixed = value.toFixed(2)
  const zero = Number(fixed) === 0
  return {
    text: zero ? '0.00%' : `${value > 0 ? '+' : ''}${fixed}%`,
    direction: zero ? 'flat' : value > 0 ? 'up' : 'down',
  }
}

/**
 * 这一轮新出现的 id（上一轮没有的）；上一轮是 null（首次渲染）时没有新的。
 * 合并时拿行上最近一次的 id 来比：合并行又来了一次也算新（KATANAview #2849 按行 id 比，合并行再来一次不提示，这里补上）。
 */
export function freshIds(previous: ReadonlySet<string> | null, items: readonly MoveItem[]): Set<string> {
  if (previous === null) return new Set()
  return new Set(items.filter((item) => !previous.has(item.id)).map((item) => item.id))
}

/** 流里的一行：一条异动，或同一品种同一类型合起来的几条。 */
export type MoveRow = {
  /** Stable key of the row: the item id, or `type|subject` when merged. 行的稳定键。 */
  key: string
  /** The latest move of the row; its value, price and time are shown. 最近一次。 */
  item: MoveItem
  /** The earliest move of the row (the same as `item` when count is 1). 最早一次。 */
  first: MoveItem
  /** How many moves the row stands for. 几次。 */
  count: number
  /** Ids of all moves in the row, newest first. 合进这一行的全部 id，新的在前。 */
  ids: readonly string[]
  /** Any of them unread. 其中有没读的。 */
  unread: boolean
}

/**
 * 排成行，新的在上：merge 时同一品种（moveSubject）同一类型合成一行，行上是最近一次的条目，记最早一次、次数、全部 id 与有没有未读；
 * 行的次序按最近一次排（同 sortFeed：同一刻后传入的在上）。不 merge 时一条一行。不改原数组。
 */
export function mergeMoves(items: readonly MoveItem[], merge = true): MoveRow[] {
  const sorted = sortFeed(items)
  if (!merge) {
    return sorted.map((item) => ({
      key: item.id,
      item,
      first: item,
      count: 1,
      ids: [item.id],
      unread: item.unread === true,
    }))
  }
  const rows = new Map<string, MoveRow>()
  for (const item of sorted) {
    const key = `${item.type}|${moveSubject(item)}`
    const found = rows.get(key)
    if (found) {
      // 从新往旧走：后遇到的更早。
      rows.set(key, {
        ...found,
        first: item,
        count: found.count + 1,
        ids: [...found.ids, item.id],
        unread: found.unread || item.unread === true,
      })
    } else {
      rows.set(key, { key, item, first: item, count: 1, ids: [item.id], unread: item.unread === true })
    }
  }
  return [...rows.values()]
}

/** 相对时间（字由 labels 写，这里不碰语言）：不到一分钟是「刚刚」，一小时内按分钟，再往上按小时。 */
export type MoveAge = { unit: 'now' } | { unit: 'm' | 'h'; value: number }

/** 距今多久；事件比「现在」还晚（服务与页面的钟差一点）也算刚刚。 */
export function ageOf(at: number, now: number): MoveAge {
  const minutes = Math.floor((now - at) / 60_000)
  if (!(minutes >= 1)) return { unit: 'now' }
  if (minutes < 60) return { unit: 'm', value: minutes }
  return { unit: 'h', value: Math.floor(minutes / 60) }
}

/** 主值的字与方向：给了 detail 写 detail、方向看 direction；否则同 moveValue。 */
export function moveMain(item: Pick<MoveItem, 'value' | 'unit' | 'detail' | 'direction'>): {
  text: string
  direction: 'up' | 'down' | 'flat'
} {
  if (typeof item.detail === 'string' && item.detail.trim() !== '') {
    return { text: item.detail, direction: item.direction ?? 'flat' }
  }
  return moveValue(item)
}

/** 附值（价格）的写法：千分位，至少两位小数，最多八位（币价）；取不到是 null（不画，也不写「—」占位）。 */
export function movePrice(price: number | null | undefined): string | null {
  if (typeof price !== 'number' || !Number.isFinite(price)) return null
  return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 })
}
