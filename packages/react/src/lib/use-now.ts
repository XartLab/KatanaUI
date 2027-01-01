// SPDX-License-Identifier: MIT
// 「现在」每秒走一格的钩子（#316，搬自 KATANAview #2722 的 src/ui/use-now.ts，同一作者，按 KatanaUI #316 以 MIT 收进来；
// 收进来时补了两样：标签页隐藏时停、回来马上走一格；跳点对齐到整秒）。
// 「3 秒前」这种读数每秒要变：状态放在用它的那个小件里，只让它重画，不牵动整块（新鲜度徽标、取数状况一类）。
// 跳点对齐到 intervalMs 的整数倍（整秒）：同一屏上几枚徽标在同一刻变，不会各走各的、此起彼伏。
// 标签页隐藏时停（visibilitychange，同 patterns/refresh-control.tsx 的 useAutoRefresh），回来时先走一格再接着对齐跳。

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'
import { clockTimeout, clockWallNow } from './motion-driver/timers.ts'

/** 默认一秒一格：读数写到秒（「3 秒前」）。 */
export const NOW_TICK_MS = 1000

/** 从 at 起到下一个 step 整数倍还有多少毫秒（正好落在整数倍上就是一整格）；负的时间戳（测试车道拨过的时钟）也对齐。 */
export function nextTickDelay(at: number, step: number): number {
  const size = Math.max(1, step)
  return size - (((at % size) + size) % size)
}

const subscribeVisibility = (notify: () => void) => {
  if (typeof document === 'undefined') return () => {}
  document.addEventListener('visibilitychange', notify)
  return () => document.removeEventListener('visibilitychange', notify)
}
const visibleNow = () => typeof document === 'undefined' || document.visibilityState !== 'hidden'

/**
 * The current time (epoch ms), re-read every `intervalMs` (default 1000) on the interval's boundaries; only the component that calls it re-renders.
 * Pauses while the tab is hidden and ticks once as soon as it is visible again.
 * `clock` reads the time (default `Date.now`); pass the data source's clock when tests move time. It may be an inline function.
 *
 * 每隔 intervalMs 读一次「现在」，跳点落在 intervalMs 的整数倍上；标签页隐藏时停，回来马上走一格。clock 可以每次渲染都是新函数（不会重置计时）。
 */
export function useNow(intervalMs: number = NOW_TICK_MS, clock: () => number = clockWallNow): number {
  const visible = useSyncExternalStore(subscribeVisibility, visibleNow, () => true)
  const [now, setNow] = useState(clock)
  const read = useEffectEvent(() => clock())
  useEffect(() => {
    if (!visible) return
    let stop: (() => void) | undefined
    const schedule = (delay: number) => {
      stop = clockTimeout(() => {
        const at = read()
        setNow(at)
        // 下一跳落在下一个整数倍上；时钟被拨过（测试车道）也照新时间对齐。
        schedule(nextTickDelay(at, intervalMs))
      }, delay)
    }
    // 刚挂上或刚回到可见：0 延时先走一格（隐藏期间时间走了），之后对齐跳。
    schedule(0)
    return () => stop?.()
  }, [visible, intervalMs])
  return now
}
