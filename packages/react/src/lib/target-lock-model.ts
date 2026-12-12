// SPDX-License-Identifier: MIT
// TargetLock 的时间线：全是离散帧（steps），不做连续插值。第 k 帧（k ≥ 0）：
//   [0, B)         括号收拢：四角离目标盒的距离 gap = startGap·(1 − k/B)，按像素格向下取整；第 B 帧起为 0（贴合）。
//   [B, B + S)     光柱：从底往上升，第 j 帧（j = k − B）亮 ceil(rows·(j + 1)/S) 行，S 帧到顶。
//   B + S 起       锁定：光柱撤掉，括号贴合；偶发像素块与细线由种子按帧决定。
import { hash } from './contour-math.ts'

export const LOCK_BRACKET_STEPS = 6
export const LOCK_BEAM_STEPS = 8
/** 每帧时长（毫秒）：12 帧每秒，步进的节奏感来自低帧率。 */
export const LOCK_FRAME_MS = 1000 / 12
/** 括号起点离目标盒的距离（px）。 */
export const LOCK_START_GAP = 18
/** 像素格（px）：括号位置、光柱行、像素块都落在这个格上。 */
export const LOCK_PIXEL = 3
/** 锁定后每帧出现偶发干扰的概率。 */
export const LOCK_GLITCH_CHANCE = 0.12

export type LockPhase = 'bracket' | 'beam' | 'locked'
export type LockRect = { x: number; y: number; w: number; h: number }

export const lockPhase = (frame: number, bracketSteps: number, beamSteps: number): LockPhase =>
  frame < bracketSteps ? 'bracket' : frame < bracketSteps + beamSteps ? 'beam' : 'locked'

/** 从开始播放到现在的帧号：向下取整，永远是整数帧。 */
export const frameAt = (elapsedMs: number, frameMs = LOCK_FRAME_MS) => Math.max(0, Math.floor(elapsedMs / frameMs))

/** 括号离目标盒的距离（px，落在像素格上）。 */
export function bracketGap(frame: number, steps: number, startGap = LOCK_START_GAP, pixel = LOCK_PIXEL): number {
  if (steps <= 0 || frame >= steps) return 0
  const raw = startGap * (1 - Math.max(0, frame) / steps)
  return Math.floor(raw / pixel) * pixel
}

/** 括号围出的框（相对目标盒左上角）：目标盒向外各扩 gap。 */
export const bracketRect = (gap: number, w: number, h: number): LockRect => ({
  x: -gap,
  y: -gap,
  w: w + 2 * gap,
  h: h + 2 * gap,
})

/** 光柱亮的行数（行高 = pixel）；不在光柱阶段为 0。 */
export function beamRows(frame: number, bracketSteps: number, beamSteps: number, height: number, pixel = LOCK_PIXEL) {
  const j = frame - bracketSteps
  if (beamSteps <= 0 || j < 0 || j >= beamSteps) return 0
  const rows = Math.ceil(height / pixel)
  return Math.ceil((rows * (j + 1)) / beamSteps)
}

/** 光柱顶沿的锯齿：每一列在顶上多冒 0–2 个像素块（按帧与种子定）。 */
export function beamEdge(frame: number, seed: number, columns: number): number[] {
  return Array.from({ length: columns }, (_, c) => Math.floor(hash(c, frame, seed) * 3))
}

export type Glitch = { blocks: LockRect[]; lines: LockRect[] }

/** 第 frame 帧的偶发干扰：由 (frame, seed) 决定，同帧同种子同结果。 */
export function glitchAt(frame: number, seed: number, w: number, h: number, pixel = LOCK_PIXEL): Glitch {
  if (hash(frame, 0x51, seed) >= LOCK_GLITCH_CHANCE || w <= 0 || h <= 0) return { blocks: [], lines: [] }
  const rnd = (k: number) => hash(frame, k, seed)
  const cols = Math.max(1, Math.floor(w / pixel))
  const rows = Math.max(1, Math.floor(h / pixel))
  const blocks: LockRect[] = []
  const count = 1 + Math.floor(rnd(1) * 4)
  const cx = Math.floor(rnd(2) * cols)
  const cy = Math.floor(rnd(3) * rows)
  for (let i = 0; i < count; i += 1) {
    const x = Math.min(cols - 1, cx + Math.floor(rnd(10 + i) * 4)) * pixel
    const y = Math.min(rows - 1, cy + Math.floor(rnd(20 + i) * 3)) * pixel
    blocks.push({ x, y, w: pixel * (1 + Math.floor(rnd(30 + i) * 2)), h: pixel })
  }
  const lines: LockRect[] = rnd(4) < 0.5 ? [{ x: 0, y: Math.floor(rnd(5) * rows) * pixel, w, h: 1 }] : []
  return { blocks, lines }
}

/** 一次完整锁定的总帧数（含最后的锁定帧）。 */
export const lockFrames = (bracketSteps: number, beamSteps: number) => bracketSteps + beamSteps + 1
