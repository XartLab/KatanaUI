// SPDX-License-Identifier: MIT
// 图变矮时的取舍（图表契约「变矮的取舍」，XartLab/KatanaUI#281 模块 A）：按容器高度分三档，矮到放不下的东西先让位，图本身最后让。
// 阈值取自 Dynatrace Strato 的 TimeseriesChart / XYChart 页（developer.dynatrace.com/design/data-visualizations/charts/TimeseriesChart，2026-12-02 读）：
//   ≥ 160px：画图区、轴与标注；≥ 50px：画图区与轴，标注隐去；< 50px：只画图区，轴与标注隐去。
// 那一页没写图例与右上角按钮在这几档怎么办；「50–160px 一并不画图例与右上角按钮」是 #281 里我们自己定的，跟标注轨道同一档让位。只取规则，不取它的代码。
// 量的是「调用方给定的外框高度」（最外层那个盒子），不是绘图区：绘图区的高度随图例、轴出没而变，量它会反过来改自己的档（抖）。
// 自己撑开外框的图（外框高度 = 图例 + 绘图区 + 轴）也不会来回翻：让位只会让外框更矮，矮了还落在同一档或更低档，不会升回去。
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'

/** 外框高度 ≥ 这个值（px）：全画（图区、轴、标注轨道、图例、右上角按钮）。取自 Dynatrace，见文件头。 */
export const CHART_TIER_FULL_MIN = 160
/** 外框高度 ≥ 这个值（px）、不到 CHART_TIER_FULL_MIN：不画标注轨道、图例、右上角按钮，轴照画；再矮就只画数据。取自 Dynatrace，见文件头。 */
export const CHART_TIER_COMPACT_MIN = 50
/**
 * 从矮档回到高档要多越过阈值几个 px（防抖）：外框高度正好卡在阈值上、又被内容出没拉动时，不来回翻。往矮走照阈值，一个 px 都不迁就。
 * 4px 没有出处，是留给亚像素与滚动条出没的余量，待定。
 */
export const CHART_TIER_HYSTERESIS = 4

export type ChartTier = 'full' | 'compact' | 'minimal'

/** 一档里画哪几样。件只读这个，不自己比高度。 */
export type ChartTierParts = {
  /** 坐标轴与刻度字。 */
  axes: boolean
  /** 标注轨道（事件、阈值标注，模块 B）。 */
  annotations: boolean
  /** 图例。 */
  legend: boolean
  /** 图右上角的按钮（表格视图、导出、全屏）。 */
  actions: boolean
}

const PARTS: Record<ChartTier, ChartTierParts> = {
  full: { axes: true, annotations: true, legend: true, actions: true },
  compact: { axes: true, annotations: false, legend: false, actions: false },
  minimal: { axes: false, annotations: false, legend: false, actions: false },
}

export const chartTierParts = (tier: ChartTier): ChartTierParts => PARTS[tier]

/** 高度（px）落在哪一档。纯函数；还没排版（0、NaN）当最高档，免得第一帧闪一下矮档。 */
export function chartTierOf(height: number): ChartTier {
  if (!(height > 0)) return 'full'
  if (height >= CHART_TIER_FULL_MIN) return 'full'
  if (height >= CHART_TIER_COMPACT_MIN) return 'compact'
  return 'minimal'
}

const RANK: Record<ChartTier, number> = { minimal: 0, compact: 1, full: 2 }

/**
 * 在上一档 previous 的基础上，高度变成 height 以后是哪一档。往矮走照阈值；往高走要多越过 CHART_TIER_HYSTERESIS（见上）。纯函数。
 * 静止时（previous 与 chartTierOf 一致）结果永远等于 chartTierOf(height)。
 */
export function nextChartTier(previous: ChartTier, height: number): ChartTier {
  const exact = chartTierOf(height)
  if (RANK[exact] <= RANK[previous]) return exact
  // 往高走：按加了余量的高度再判一次，够不着就留在原档。
  const padded = chartTierOf(height - CHART_TIER_HYSTERESIS)
  return RANK[padded] > RANK[previous] ? padded : previous
}

/**
 * 纵轴刻度数随绘图区高度走：太矮时 4 个刻度字叠在一起（外框 100px 的图，绘图区不到 60px）。< 90px 取 2 个，< 140px 取 3 个，否则 4 个（makePlot 的默认）。
 * 90 与 140 没有出处，按一行刻度字约 16px、相邻至少隔一行估的，待定。
 */
export function chartTickCount(plotHeight: number): number {
  if (plotHeight < 90) return 2
  if (plotHeight < 140) return 3
  return 4
}

// 服务端渲染没有 layout effect，React 会报警；浏览器里要在绘制前量好，免得第一帧画错档。
const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect

/** 量一个元素的内容盒高度（px），随 ResizeObserver 更新；没有 ResizeObserver（服务端、单测）时一直是 fallback。 */
export function useElementHeight(ref: RefObject<Element | null>, fallback = 0): number {
  const [height, setHeight] = useState(fallback)
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const read = (box: number) => setHeight((previous) => (previous === box ? previous : box))
    read(node.getBoundingClientRect().height)
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1)
      if (entry) read(entry.contentRect.height)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return height
}

/**
 * 量 ref 指到的外框的高度，返回现在在哪一档。ref 要挂在调用方定高的最外层盒子上（见文件头）。
 * 没有 ResizeObserver 或还没量到时是 full。
 */
export function useChartTier(ref: RefObject<Element | null>): ChartTier {
  const height = useElementHeight(ref)
  const [tier, setTier] = useState<ChartTier>('full')
  // 在绘制前改档（layout effect），第一帧不会先画错一档。
  useIsomorphicLayoutEffect(() => {
    setTier((previous) => nextChartTier(previous, height))
  }, [height])
  return tier
}
