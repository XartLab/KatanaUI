// SPDX-License-Identifier: MIT
// 显示器图形件的入场序列（#488）：每件「第 f 帧画到哪」的纯函数与序列帧数。终态是第 frames 帧，等于 still 的画面（性质测试守着）。

/** 阶梯缓动：n 级硬切，不插值（CSS 的 steps(n, end)）。 */
export const stepsEase = (n: number) => (p: number) => (p >= 1 ? 1 : Math.floor(Math.max(0, p) * n) / n)

/** 第 frame 帧亮了几个：每帧 perFrame 个，封顶 count。 */
export const revealed = (frame: number, count: number, perFrame = 1) =>
  Math.max(0, Math.min(count, Math.floor(frame) * perFrame))

/** 刻度尺：约 12 帧画完，每帧一批。 */
export const RULER_FRAMES = 12
export const rulerPerFrame = (count: number) => Math.max(1, Math.ceil(count / RULER_FRAMES))
export const rulerFrames = (count: number) => Math.ceil(count / rulerPerFrame(count))

/** 十字场 double：第 i 个十字（按行、行内从左到右）在第 3i 帧出现，编号晚一帧。 */
export const CROSS_GAP_FRAMES = 3
export const crossFrame = (i: number) => i * CROSS_GAP_FRAMES
export const labelFrame = (i: number) => crossFrame(i) + 1
/** 十字场 grid：高线 8 帧画到底，之后每帧弹出一个十字。 */
export const TALL_FRAMES = 8
export const gridCrossFrame = (i: number) => TALL_FRAMES + i
export const crossSequenceFrames = (count: number, variant: 'double' | 'grid') =>
  count === 0
    ? variant === 'grid'
      ? TALL_FRAMES
      : 0
    : variant === 'double'
      ? labelFrame(count - 1)
      : gridCrossFrame(count - 1) + 1

/** 标签：0 空；1 上左两条边；2 整个框；3 小标题；4 正文。计数从第 5 帧起，第 j 位在第 5 + j 帧停下。 */
export const LABEL_BOX_FRAMES = 4
export const labelFrames = (digits: number) => (digits > 0 ? LABEL_BOX_FRAMES + 1 + digits : LABEL_BOX_FRAMES)

/** 计数滚动：没停下的数字每帧跳 3；停下的是原字。非数字的字符原样。 */
export function rollDigits(text: string, frame: number): string {
  let j = 0
  return text
    .split('')
    .map((ch) => {
      if (ch < '0' || ch > '9') return ch
      const settle = LABEL_BOX_FRAMES + 1 + j
      const index = j
      j += 1
      if (frame >= settle) return ch
      return String((Number(ch) + 3 * (frame + 1) + index * 7) % 10)
    })
    .join('')
}

export const digitCount = (text: string) => text.split('').filter((ch) => ch >= '0' && ch <= '9').length

/** 游标横扫、线从左往右：10 帧。 */
export const SWEEP_FRAMES = 10
export const sweepShare = (frame: number) => Math.min(1, Math.max(0, frame / SWEEP_FRAMES))

/** 同步条：每帧两块，满了在 loop 里停 16 帧。 */
export const SYNC_HOLD = 16
export const syncFrames = (total: number) => Math.ceil(total / 2)

/** 扇区：第 k 块晚 2 帧开始，6 帧伸到全长。 */
export const SECTOR_LAG = 2
export const SECTOR_GROW = 6
export const sectorShare = (frame: number, k: number) =>
  Math.min(1, Math.max(0, (frame - SECTOR_LAG * k) / SECTOR_GROW))
export const sectorFrames = (count: number) => SECTOR_LAG * Math.max(0, count - 1) + SECTOR_GROW

/** 字卡：每 4 帧切一次，先话数（card），再一行一行标题，最后英文。 */
export const CARD_CUT = 4
export function titleCardStage(frame: number, lines: number, kicker: boolean) {
  const stage = Math.floor(frame / CARD_CUT)
  const first = kicker ? 2 : 1
  return {
    kicker: kicker && stage >= 1,
    lines: Math.max(0, Math.min(lines, stage - first + 1)),
    caption: stage >= first + lines,
  }
}
export const titleCardFrames = (lines: number, kicker: boolean) => CARD_CUT * ((kicker ? 2 : 1) + lines)
