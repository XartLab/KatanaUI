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
 * 横轴默认刻度的字宽（px）：一个「2026-01-28」在 num-sm（10px）下量出来 55–57px（#294 在文档站 Graphite 里用 canvas 量，系统字体与 Noto Sans SC 都在这个数上下），取整到 60 留余量。
 */
export const TIME_TICK_LABEL_PX = 60
/** 相邻两个刻度字之间至少空这么多（px）：两个 10px 字宽多一点，读的时候分得开是两个日期，不连成一串。 */
export const TIME_TICK_GAP_PX = 24
/**
 * 相邻两个刻度（中心到中心）至少隔多远：头尾的刻度贴边对齐（字整个落在一侧），中间的居中，最挤的是「贴边的一个 + 居中的一个」，
 * 要放下一个整字宽、半个字宽与间隔：60 × 1.5 + 24 = 114。原来的 130 是估的（#288），#294 按真实面板宽度校过：
 * 240 宽的面板（绘图区约 184px）2 个、360（约 304px）3 个、480（约 424px）4 个、680 起 5 个。
 */
export const TIME_TICK_PX = TIME_TICK_LABEL_PX * 1.5 + TIME_TICK_GAP_PX

/**
 * 横轴默认刻度的个数：宽 width 的绘图区里，相邻刻度隔 TIME_TICK_PX 以上，放得下几个画几个，2 到 5 个。
 * labelWidth 给了就按它算（调用方的刻度字比日期长或短时）。还没量到（0）当 5 个（同以前）。
 */
export function timeTickCount(width: number, labelWidth: number = TIME_TICK_LABEL_PX): number {
  if (!(width > 0)) return 5
  const step = labelWidth * 1.5 + TIME_TICK_GAP_PX
  return Math.max(2, Math.min(5, Math.floor(width / step) + 1))
}

/**
 * 一排等距的类别刻度（如季节性图的十二个月）每隔几个写一个字：每格宽 width / count，要放下 labelWidth 加 TIME_TICK_GAP_PX。
 * 从 1、2、3、4、6、12 里取最小的够用的（都能整除 12，月份字落在季度、半年上）；count 不在这些倍数上也照样跳着写。
 */
export function labelStride(width: number, count: number, labelWidth: number, gap: number = TIME_TICK_GAP_PX): number {
  if (!(width > 0) || count <= 1) return 1
  const cell = width / count
  for (const stride of [1, 2, 3, 4, 6, 12]) if (cell * stride >= labelWidth + gap) return stride
  return count
}
