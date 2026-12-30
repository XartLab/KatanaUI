// SPDX-License-Identifier: MIT
// 图转到加载、空、出错时外框不缩（图表契约「三种状态」，#281）：图例、横轴字没了，外框仍留有数据时最后量到的高。
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

/** live 是正常画着数据；不是 live 时返回最后一次 live 的高（px），写成外框的 min-height。从没画过数据时是 undefined。 */
export function useHeldHeight(ref: RefObject<HTMLElement | null>, live: boolean): number | undefined {
  const [held, setHeld] = useState<number>()
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!live || !node || typeof ResizeObserver === 'undefined') return
    const read = () => setHeld(node.getBoundingClientRect().height)
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, live])
  return live ? undefined : held
}
