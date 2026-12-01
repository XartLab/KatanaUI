// SPDX-License-Identifier: MIT
// 提示框的两种模式（图表契约「提示框」，XartLab/KatanaUI#281 模块 A；规则取自 Dynatrace TimeseriesChart 页，2026-12-02 读：
// 默认只给离指针最近的一条序列（single），shared 给同一时刻的全部序列；提示框里的次序等于图上序列的次序）。纯函数，不碰 DOM。
// 产出 LcdTooltipRow[]，样子仍是 lcd-tooltip.tsx 的 LcdTooltip；标题、位置由调用方定。
import type { ReactNode } from 'react'
import type { LcdTooltipRow } from './lcd-tooltip.tsx'

/** nearest：只给离指针最近的一条；shared：同一时刻的全部序列。 */
export type TooltipMode = 'nearest' | 'shared'

/** 提示框要的序列：次序就是图上画的次序。 */
export type TooltipSeries = {
  key: string
  /** 行标签（序列名）。 */
  label: string
  /** 每个时刻一个值；没有值是 null / undefined / NaN。 */
  values: readonly (number | null | undefined)[]
  /** 序列的颜色色块。 */
  swatch?: string
  /** 这条序列的值怎么写，不给就用 options.format。 */
  format?: (value: number) => ReactNode
}

export type TooltipRowsOptions = {
  /** 值怎么写；序列自己的 format 优先。默认 String。 */
  format?: (value: number) => ReactNode
  /** 没有值的格子写什么，默认 '–'（一个符号，不是语言）。 */
  missing?: ReactNode
  /** 被图例隐去的序列的键：不进提示框，也不参与「最近」的比较。 */
  hidden?: readonly string[]
}

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const visible = (series: readonly TooltipSeries[], hidden: readonly string[] | undefined) =>
  hidden && hidden.length > 0 ? series.filter((line) => !hidden.includes(line.key)) : series

function rowOf(line: TooltipSeries, index: number, options: TooltipRowsOptions): LcdTooltipRow {
  const value = line.values[index]
  const write = line.format ?? options.format ?? String
  return {
    key: line.key,
    label: line.label,
    value: finite(value) ? write(value) : (options.missing ?? '–'),
    ...(line.swatch === undefined ? {} : { swatch: line.swatch }),
  }
}

/** shared：这一时刻所有没被隐去的序列，一条一行，次序等于 series 的次序；没有值的写 missing。 */
export function sharedRows(
  series: readonly TooltipSeries[],
  index: number,
  options: TooltipRowsOptions = {},
): LcdTooltipRow[] {
  return visible(series, options.hidden).map((line) => rowOf(line, index, options))
}

/**
 * 离指针最近的那条序列的键（没有可比的序列返回 null）。
 * pointer 与 yOf 要在同一个空间里：默认 yOf 取值本身（指针也用数据值），画布坐标的图把指针的 y 换成数据值，
 * 或者给 yOf 把值换成画布的 y（normalized 的图各条线纵轴不同，就得这样）。距离相等取次序在前的。没有值的序列不参与。
 */
export function nearestKey(
  series: readonly TooltipSeries[],
  index: number,
  pointer: number,
  options: Pick<TooltipRowsOptions, 'hidden'> & { yOf?: (line: TooltipSeries, value: number) => number } = {},
): string | null {
  const yOf = options.yOf ?? ((_line: TooltipSeries, value: number) => value)
  let best: { key: string; distance: number } | null = null
  for (const line of visible(series, options.hidden)) {
    const value = line.values[index]
    if (!finite(value)) continue
    const distance = Math.abs(yOf(line, value) - pointer)
    if (best === null || distance < best.distance) best = { key: line.key, distance }
  }
  return best?.key ?? null
}

/** nearest：只有离指针最近的一条（最多一行）；这一时刻谁都没有值就是空数组。 */
export function nearestRows(
  series: readonly TooltipSeries[],
  index: number,
  pointer: number,
  options: TooltipRowsOptions & { yOf?: (line: TooltipSeries, value: number) => number } = {},
): LcdTooltipRow[] {
  const key = nearestKey(series, index, pointer, options)
  const line = key === null ? undefined : series.find((candidate) => candidate.key === key)
  return line ? [rowOf(line, index, options)] : []
}

/** 按模式分派：shared 不看 pointer，nearest 看。 */
export function tooltipRows(
  mode: TooltipMode,
  series: readonly TooltipSeries[],
  index: number,
  pointer: number,
  options: TooltipRowsOptions & { yOf?: (line: TooltipSeries, value: number) => number } = {},
): LcdTooltipRow[] {
  return mode === 'shared' ? sharedRows(series, index, options) : nearestRows(series, index, pointer, options)
}
