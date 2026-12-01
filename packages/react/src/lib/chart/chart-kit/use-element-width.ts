// SPDX-License-Identifier: MIT
// 量一个元素的内容盒宽度（px），随 ResizeObserver 更新（#288：横轴默认刻度按绘图区宽度定个数，窄了不叠字）。
// 同 use-chart-tier 的 useElementHeight，只是量宽；没有 ResizeObserver（服务端、单测）时一直是 fallback。
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

export function useElementWidth(ref: RefObject<Element | null>, fallback = 0): number {
  const [width, setWidth] = useState(fallback)
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const read = (box: number) => setWidth((previous) => (previous === box ? previous : box))
    read(node.getBoundingClientRect().width)
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1)
      if (entry) read(entry.contentRect.width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return width
}

/**
 * 横轴默认刻度的个数：每个刻度字约占 TIME_TICK_PX（一个「2026-01-28」num-sm 约 70px，左右各留一些空），放得下几个画几个，2 到 5 个。
 * 还没量到（0）当 5 个（同以前）。130 是按日期字宽估的，待定。
 */
export const TIME_TICK_PX = 130
export const timeTickCount = (width: number): number =>
  width > 0 ? Math.max(2, Math.min(5, Math.floor(width / TIME_TICK_PX))) : 5
