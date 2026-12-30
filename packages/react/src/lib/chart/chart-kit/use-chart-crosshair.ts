// SPDX-License-Identifier: MIT
// 十字线与联动（#283，图表契约「十字线与联动」）：建在 lib/use-scrubber 与 lib/link-group 上。
// 指针（或键盘）在这张图上走，就把那一格的时刻写进联动组的 crosshairTime；同组的别的图订阅它，在同一时刻画线；指针离开写 null。
// 只订阅 crosshairTime 一个字段：品种、周期、区间变了这张图不重画。group 为 null 时不联动，行为同单用 useScrubber。
// 手感：十字线带一点滑（用户 2026-12-24 定，过渡写在 chart-kit.css），读数立刻换；联动的一方只画线，不出提示窗。
// 联动的一方在自己的读数位写那一刻的数值（#288，照 TradingView 多窗格同步十字线：每格更新自己图例上的读数，不出浮窗）：钩子给出 linkedIndex，
// 是这张图里离联动时刻最近的那一格；时刻落在这张图的首末格之外是 null（不读数，线照旧按 time 画或不画）。
import { useEffect, useRef } from 'react'
import { useLinkGroup, useLinkHub, type LinkField, type LinkHub } from '../../link-group.tsx'
import { useScrubber, type ScrubMode } from '../../use-scrubber.ts'

const FIELDS: readonly LinkField[] = ['crosshairTime']

/**
 * 升序的 times 里离 time 最近的下标（二分）；time 落在首末之外、或 times 为空、或 time 不是有限数，返回 null。距离相等取前一格（同 K 线图：读数停在已发生的那一根）。
 * 纯函数，联动读数用。
 */
export function nearestTimeIndex(times: readonly number[], time: number | null): number | null {
  const count = times.length
  if (count === 0 || time === null || !Number.isFinite(time)) return null
  if (time < times[0]! || time > times[count - 1]!) return null
  let lo = 0
  let hi = count - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (times[mid]! <= time) lo = mid
    else hi = mid
  }
  return time - times[lo]! <= times[hi]! - time ? lo : hi
}

// 收线：只收自己写的那条。别的图已经把时刻改成它的了（指针从这张直接移到那张），就不动，免得把它的线清掉。
function retract(hub: LinkHub, group: string, wrote: { current: number | null }) {
  const mine = wrote.current
  wrote.current = null
  if (hub.get(group).crosshairTime === mine) hub.set(group, { crosshairTime: null })
}

export type UseChartCrosshairOptions = {
  /** 联动组 id；null 是不联动。 */
  group: string | null
  /** 这张图每一格的时刻（毫秒），按下标对应、升序。 */
  times: readonly number[]
  mode?: ScrubMode
  /** 受控的选中格（同 useScrubber；图自己有 hover 状态时传进来）。 */
  index?: number | null
  onIndexChange?: (index: number | null) => void
  /** 同 useScrubber 的 page。 */
  page?: number
}

export type ChartCrosshair = {
  /** 扫读器：图自己的指针 / 键盘；要改选中格一律调 scrub.set（它会同时写联动组）。 */
  scrub: ReturnType<typeof useScrubber>
  /** 该画十字线的时刻（毫秒）：自己选中格的时刻，没有就取联动组里别的图写的；都没有是 null。 */
  time: number | null
  /** 这条线是别的图带来的：只画线，不出提示窗；读数写在图自己的读数位（见 linkedIndex）。 */
  linked: boolean
  /** linked 时这张图里离联动时刻最近的格（nearestTimeIndex）；不在联动、或时刻在首末格之外是 null。给读数位用，不是选中格。 */
  linkedIndex: number | null
}

export function useChartCrosshair({
  group,
  times,
  mode,
  index,
  onIndexChange,
  page,
}: UseChartCrosshairOptions): ChartCrosshair {
  const [shared] = useLinkGroup(group, { fields: FIELDS })
  const hub = useLinkHub()
  // 这张图写过什么（只在 group 非 null 时有意义）：用来在选中格被清掉、换组、卸载时把线收掉，不在别的图上留残线。
  const wrote = useRef<number | null>(null)
  const publish = (next: number | null) => {
    if (group === null) return
    const time = next === null ? null : (times[next] ?? null)
    wrote.current = time
    hub.set(group, { crosshairTime: time })
  }
  const scrub = useScrubber({
    count: times.length,
    mode,
    index,
    page,
    onIndexChange: (next) => {
      publish(next)
      onIndexChange?.(next)
    },
  })
  const own = scrub.index === null ? null : (times[scrub.index] ?? null)
  // 格数变少、选中格越界时 useScrubber 当没选中但不会通知：这里补写 null。
  useEffect(() => {
    if (group !== null && own === null && wrote.current !== null) retract(hub, group, wrote)
  })
  // 换组或卸载：收掉自己写的线（cleanup 里的 group 是旧的那个）。
  useEffect(
    () => () => {
      if (group !== null && wrote.current !== null) retract(hub, group, wrote)
    },
    [hub, group],
  )
  const linkedTime = group === null ? null : (shared.crosshairTime ?? null)
  const linked = own === null && linkedTime !== null
  return {
    scrub,
    time: own ?? linkedTime,
    linked,
    linkedIndex: linked ? nearestTimeIndex(times, linkedTime) : null,
  }
}
