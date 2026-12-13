// SPDX-License-Identifier: MIT
/**
 * The ladder's breadth figures (pure): first-board width, two-board-and-up width, height and ladder completeness.
 * 连板天梯的宽度读数（#433，纯函数）：首板宽度、2 板以上宽度、高度、梯队完整度。
 * 口径照 TSP 的每日梯队指标（docs/market-phase.md「每日梯队指标」与 backend/app/services/market_phase.py，MIT，读于 11a52d3）：
 * 只数封住的票（status 'sealed'，相当于 TSP 的收盘连板数）；完整度 = 2 到高度之间有票的档数 ÷（高度 − 1），高度小于 3 时没有意义给 null。
 * 只取口径，实现在这里重写。
 */
import type { LadderLevel } from './limit-ladder.tsx'

export type LadderBreadth = {
  /** 首板（1 板）封住的只数。 */
  firstBoard: number
  /** 2 板及以上封住的只数。 */
  twoPlus: number
  /** 有封住的票的最高板；一只都没有是 null。 */
  height: number | null
  /** 梯队完整度 0 到 1；高度小于 3 是 null。 */
  completeness: number | null
}

export function ladderBreadth(levels: readonly LadderLevel[]): LadderBreadth {
  let firstBoard = 0
  let twoPlus = 0
  let height: number | null = null
  const filled = new Set<number>()
  for (const { board, items } of levels) {
    if (!Number.isInteger(board) || board < 1) continue
    for (const item of items) {
      if (item.status !== 'sealed') continue
      if (board > (height ?? 0)) height = board
      if (board === 1) firstBoard++
      else {
        twoPlus++
        filled.add(board)
      }
    }
  }
  const completeness = height !== null && height >= 3 ? filled.size / (height - 1) : null
  return { firstBoard, twoPlus, height, completeness }
}

export type LadderDownSummary = {
  down: number
  highest: number | null
  opened: number
  priedOpen: number
  stopped: number
}

/** 跌停池只计仍在跌停的票。撬开过按只数计，翘板、止跌由调用方另标。 */
export function ladderDownSummary(levels: readonly LadderLevel[]): LadderDownSummary {
  let down = 0
  let highest: number | null = null
  let opened = 0
  let priedOpen = 0
  let stopped = 0
  for (const { board, items } of levels) {
    for (const item of items) {
      if (item.status === 'down') {
        down++
        if (Number.isInteger(board) && board > (highest ?? 0)) highest = board
        if ((item.opens ?? 0) > 0) opened++
      } else if (item.status === 'priedOpen') priedOpen++
      else if (item.status === 'stopped') stopped++
    }
  }
  return { down, highest, opened, priedOpen, stopped }
}
