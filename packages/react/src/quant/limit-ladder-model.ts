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
  const sealedAt = new Map<number, number>()
  for (const level of levels) {
    if (!Number.isInteger(level.board) || level.board < 1) continue
    const n = level.items.filter((item) => item.status === 'sealed').length
    sealedAt.set(level.board, (sealedAt.get(level.board) ?? 0) + n)
  }
  const boards = [...sealedAt].filter(([, n]) => n > 0).map(([board]) => board)
  const height = boards.length > 0 ? Math.max(...boards) : null
  let twoPlus = 0
  for (const [board, n] of sealedAt) if (board >= 2) twoPlus += n
  let completeness: number | null = null
  if (height !== null && height >= 3) {
    let filled = 0
    for (let board = 2; board <= height; board++) if ((sealedAt.get(board) ?? 0) > 0) filled += 1
    completeness = filled / (height - 1)
  }
  return { firstBoard: sealedAt.get(1) ?? 0, twoPlus, height, completeness }
}
