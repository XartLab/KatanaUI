// SPDX-License-Identifier: MIT
// 数据刷新的共用层（行情终端的通行做法：TradingView、Bloomberg、同花顺）：数值变了闪一下涨跌色、新条目高亮一阵、重排时行平滑换位、状态变了闪一次警示。
// 之前 RollingText、MarketHeatmap、Watchlist 各写一套闪烁，时长与写法都不一样，其余件数据变了就硬切；现在都从这里取，皮肤在 ../theme/live.css。
// 时长的源头是 @katana-ui/tokens 的 motion 组（--dur-flash / --dur-enter / --dur-reorder）；JS 要用毫秒数，这里镜像一份，live.test.ts 盯着两边一致。
// 同一格最短闪烁间隔只有 JS 用，不进 CSS，就定义在这里这一处。
// 状态都在渲染里按「上一次看到的」推导（照 React 文档的「渲染时调整状态」），不走 effect，避免先闪一帧旧样子；effect 只管到点清标记。

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { cssSeconds } from './css-duration.ts'
import { clockTimeout, clockWallNow } from './motion-driver/timers.ts'

/** 数值闪烁的时长；对应 --dur-flash。 */
export const LIVE_FLASH_MS = 600
/** 新条目高亮的时长；对应 --dur-enter。 */
export const LIVE_ENTER_MS = 1200
/** 重排位移的时长；对应 --dur-reorder。 */
export const LIVE_REORDER_MS = 240
/** 同一格两次闪烁之间至少隔多久：行情密的时候不晃眼（节流，只在 JS 里，不是 CSS 变量）。 */
export const LIVE_FLASH_GAP_MS = 1000

export type FlashDirection = 'up' | 'down'
export type ValueFlash = {
  /** 这一次变化的方向；没有变化、被节流、首次渲染、非数值时是 null；闪完（约 LIVE_FLASH_MS 后）自己回到 null。 */
  flash: FlashDirection | null
  /** 每闪一次加一；放在元素的 key 上，CSS 动画才会重放。 */
  key: number
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** 一段标记到点自己清掉：timer 不随依赖变化取消（前一批的清除不能被后一批吃掉），只在卸载时清。 */
function useExpiry(): (run: () => void, ms: number) => void {
  const timers = useRef(new Set<() => void>())
  useEffect(() => {
    const own = timers.current
    return () => {
      for (const stop of own) stop()
      own.clear()
    }
  }, [])
  return (run, ms) => {
    let stop = () => {}
    stop = clockTimeout(() => {
      timers.current.delete(stop)
      run()
    }, ms)
    timers.current.add(stop)
  }
}

/**
 * 数值变大返回 'up'、变小返回 'down'，并给一个递增的 key。
 * 首次渲染不闪；null、undefined、NaN、Infinity 不闪（下一个有效值也当作「首次」，不拿它跟没有的东西比）；
 * 同一实例 gapMs（默认 1 秒）内最多触发一次：窗口里的变化直接换值、不补闪（行情密时补闪只会拖尾，Bloomberg 的做法也是丢掉）。
 * enabled 为 false 时照常跟踪值，只是不闪。
 */
export function useValueFlash(
  value: number | null | undefined,
  { enabled = true, gapMs = LIVE_FLASH_GAP_MS }: { enabled?: boolean; gapMs?: number } = {},
): ValueFlash {
  const [state, setState] = useState<{ seen: number | null; flash: FlashDirection | null; key: number; at: number }>({
    seen: finite(value) ? value : null,
    flash: null,
    key: 0,
    at: -Infinity,
  })
  const expire = useExpiry()
  const next = finite(value) ? value : null
  if (next !== state.seen) {
    // 节流要看真实时间；渲染被丢弃重来时最多多闪或少闪一次，看不出来。
    const now = clockWallNow()
    const flashes = enabled && next !== null && state.seen !== null && now - state.at >= gapMs
    setState(
      flashes
        ? { seen: next, flash: next > state.seen! ? 'up' : 'down', key: state.key + 1, at: now }
        : { ...state, seen: next },
    )
  }
  const { key, flash } = state
  useEffect(() => {
    if (flash === null) return
    // 动画播完就摘掉标记：虚拟列表里行滚回来重新挂载时，不会拿着旧标记再闪一遍。
    expire(() => setState((s) => (s.key === key ? { ...s, flash: null } : s)), LIVE_FLASH_MS)
  }, [key, flash, expire])
  return { flash, key }
}

const sameIds = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id, i) => id === b[i])

/**
 * 返回本次新出现的 id 集合：上一次渲染没有、这一次有的。
 * 首次渲染的全部算旧的，不高亮；高亮 LIVE_ENTER_MS（1200ms）后自动清掉；一个 id 走了又回来算新的。
 */
export function useEnterMarks(ids: readonly string[]): ReadonlySet<string> {
  const [state, setState] = useState<{ ids: readonly string[]; marks: ReadonlySet<string>; fresh: readonly string[] }>({
    ids,
    marks: new Set(),
    fresh: [],
  })
  const expire = useExpiry()
  if (!sameIds(ids, state.ids)) {
    const before = new Set(state.ids)
    const fresh = ids.filter((id) => !before.has(id))
    setState({
      ids,
      marks: fresh.length ? new Set([...state.marks, ...fresh]) : state.marks,
      fresh: fresh.length ? fresh : state.fresh,
    })
  }
  const { fresh } = state
  useEffect(() => {
    if (fresh.length === 0) return
    expire(() => {
      setState((s) => {
        const marks = new Set(s.marks)
        for (const id of fresh) marks.delete(id)
        return marks.size === s.marks.size ? s : { ...s, marks }
      })
    }, LIVE_ENTER_MS)
  }, [fresh, expire])
  return state.marks
}

/**
 * 状态（字符串）变了，给一次性的 flash：key 每变一次加一（放在元素的 key 上让 CSS 动画重放），flash 在 LIVE_FLASH_MS 内为 true。
 * 首次渲染不闪；null、undefined 不算状态，也不闪。不节流：状态变化本来就少，每一次都该看见。
 */
export function useStatusFlash(status: string | null | undefined): { flash: boolean; key: number } {
  const [state, setState] = useState<{ seen: string | null; flash: boolean; key: number }>({
    seen: status ?? null,
    flash: false,
    key: 0,
  })
  const expire = useExpiry()
  const next = status ?? null
  if (next !== state.seen)
    setState({
      seen: next,
      flash: next !== null && state.seen !== null,
      key: next !== null && state.seen !== null ? state.key + 1 : state.key,
    })
  const { key, flash } = state
  useEffect(() => {
    if (!flash) return
    // 持续 1200ms（不是 600）：状态闪可能挂 .k-live-alert，它要闪两下共 1200ms，摘早了第二下会被截断；普通的 .k-live-flash 600ms 播完就停，多挂一会儿无害。
    expire(() => setState((s) => (s.key === key ? { ...s, flash: false } : s)), LIVE_ENTER_MS)
  }, [key, flash, expire])
  return { flash, key }
}

/** 一行相对容器内容区的位置（含滚动量）：容器滚了不算行动了。 */
type Spot = { left: number; top: number }

const rowsIn = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-live-id]')]

function spotsIn(container: HTMLElement): Map<string, Spot> {
  const box = container.getBoundingClientRect()
  const { scrollLeft, scrollTop } = container
  const spots = new Map<string, Spot>()
  for (const row of rowsIn(container)) {
    const rect = row.getBoundingClientRect()
    spots.set(row.dataset.liveId!, { left: rect.left - box.left + scrollLeft, top: rect.top - box.top + scrollTop })
  }
  return spots
}

/**
 * ids 的顺序变了，让行用 FLIP（First-Last-Invert-Play）从旧位置平滑移到新位置，LIVE_REORDER_MS（240ms），缓动 --ease-snappy。
 * 子元素用 data-live-id 标识；没渲染的行（虚拟列表之外的）没有元素，跳过；新出现的行没有旧位置，也跳过（它走 useEnterMarks）。
 * 用 Web Animations API 的 element.animate，只动 transform，不改 DOM 顺序，也不占用元素的 className / style。
 * layout（可选，如行高）跟 ids 一起变时不播、直接到位：行在变高，只挪位置会让挪动中的行互相盖住（#552）。
 * 旧位置在顺序要变的那次渲染里量：这时 DOM 还没动，量到的就是眼前看到的（播到一半的行带着它此刻的位移，所以接着走不跳），
 * 顺序没变的提交一次都不量。以前每次提交都量，刚写完 DOM 就读，逼浏览器当场重算（切页时每张表一次）。
 */
export function useFlipList(
  containerRef: RefObject<HTMLElement | null>,
  ids: readonly string[],
  layout?: string | number,
): void {
  const animations = useRef(new Map<string, Animation>())
  const lastIds = useRef<readonly string[]>(ids)
  const lastLayout = useRef(layout)
  const before = useRef<Map<string, Spot> | null>(null)
  // 只读 DOM、不改；渲染重跑或被丢掉都无妨，下次照样重量。
  // oxlint-disable-next-line react/refs -- 提交以后旧位置就没了，只能在渲染里量；它不影响渲染结果
  if (!sameIds(lastIds.current, ids)) before.current = containerRef.current ? spotsIn(containerRef.current) : null
  useLayoutEffect(() => {
    const sameLayout = lastLayout.current === layout
    lastLayout.current = layout
    if (sameIds(lastIds.current, ids)) return
    lastIds.current = ids
    const container = containerRef.current
    const from = before.current
    before.current = null
    if (!container) return
    for (const animation of animations.current.values()) animation.cancel()
    animations.current.clear()
    if (!sameLayout || !from?.size) return
    // 时长读容器上的 --dur-reorder（不是常量）：减少动态效果（data-motion，tokens.css 的 data-motion 块）把它改成 0s，这时直接到位不播。
    // 正式构建把 240ms 压成 .24s，得认单位：只取数字会变成 0.24 毫秒，等于没播。
    const duration = cssSeconds(container, '--dur-reorder', LIVE_REORDER_MS / 1000) * 1000
    if (duration <= 0) return
    const easing = getComputedStyle(container).getPropertyValue('--ease-snappy').trim() || 'ease-out'
    const to = spotsIn(container)
    for (const row of rowsIn(container)) {
      const id = row.dataset.liveId!
      const old = from.get(id)
      const now = to.get(id)
      if (!old || !now) continue
      const dx = old.left - now.left
      const dy = old.top - now.top
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
      if (typeof row.animate !== 'function') continue
      const animation = row.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
        duration,
        easing,
      })
      animation.addEventListener('finish', () => animations.current.delete(id))
      animations.current.set(id, animation)
    }
  })
}
