// SPDX-License-Identifier: MIT
// PixelGrow 的生长顺序（#387，灵感 Soumik 的 pixel daisy）：原作手排编号，这里算出来。
// 把有色的格子当图（8 邻接），从种子格做广度优先：一格的步数 = 它到种子的最短格数；同一步的按绕种子的角度排（从正上方顺时针）。
// 不连通的块：上一块长完，下一块从离已长出部分最近的那一格接着长，步数接着往上数，所以整条顺序的步数单调不减。
// 性质（单测守着）：顺序是全部有色格的一个排列；步数单调不减；每块的第一格之外，每一格出场时都有一个已出场的邻格。

export type GrowFrom = 'bottom' | 'top' | 'left' | 'right' | 'center'

export type GrowCell = { x: number; y: number; ch: string; step: number }

export type PixelArt = { cols: number; rows: number; cells: { x: number; y: number; ch: string }[] }

const EMPTY = new Set(['.', ' '])
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const split = (line: string) => Array.from(graphemes.segment(line), (g) => g.segment)

/** 字符画 → 格子：'.' 与空格是空，其余每个字符是一种颜色。 */
export function parseArt(art: readonly string[]): PixelArt {
  const rows = art.length
  const cols = Math.max(0, ...art.map((line) => split(line).length))
  const cells: PixelArt['cells'] = []
  art.forEach((line, y) => {
    split(line).forEach((ch, x) => {
      if (!EMPTY.has(ch)) cells.push({ x, y, ch })
    })
  })
  return { cols, rows, cells }
}

const NEIGHBOURS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const

/** 从正上方起顺时针的角度，0 ≤ a < 2π；种子自己是 0。 */
export function clockAngle(dx: number, dy: number): number {
  if (dx === 0 && dy === 0) return 0
  const a = Math.atan2(dx, -dy)
  return a < 0 ? a + 2 * Math.PI : a
}

/** 第一块的种子：按 from 取最靠那一边的格，平手取离那条边中线最近的，再平手取更靠左上的。 */
export function pickSeed(art: PixelArt, from: GrowFrom): { x: number; y: number } {
  const cx = (art.cols - 1) / 2
  const cy = (art.rows - 1) / 2
  const score = (c: { x: number; y: number }): [number, number] => {
    switch (from) {
      case 'bottom':
        return [-c.y, Math.abs(c.x - cx)]
      case 'top':
        return [c.y, Math.abs(c.x - cx)]
      case 'left':
        return [c.x, Math.abs(c.y - cy)]
      case 'right':
        return [-c.x, Math.abs(c.y - cy)]
      case 'center':
        return [Math.hypot(c.x - cx, c.y - cy), 0]
    }
  }
  let best = art.cells[0]!
  let bestScore = score(best)
  for (const c of art.cells) {
    const s = score(c)
    if (
      s[0] < bestScore[0] - 1e-9 ||
      (Math.abs(s[0] - bestScore[0]) <= 1e-9 &&
        (s[1] < bestScore[1] - 1e-9 ||
          (Math.abs(s[1] - bestScore[1]) <= 1e-9 && (c.y < best.y || (c.y === best.y && c.x < best.x)))))
    ) {
      best = c
      bestScore = s
    }
  }
  return { x: best.x, y: best.y }
}

/** 全部有色格的出场顺序。 */
export function growthOrder(art: PixelArt, from: GrowFrom = 'bottom'): GrowCell[] {
  if (art.cells.length === 0) return []
  const key = (x: number, y: number) => y * art.cols + x
  const colour = new Map(art.cells.map((c) => [key(c.x, c.y), c.ch]))
  const seen = new Set<number>()
  const out: GrowCell[] = []
  let seed = pickSeed(art, from)
  let base = 0
  while (true) {
    const layer: { x: number; y: number }[][] = [[seed]]
    seen.add(key(seed.x, seed.y))
    for (let d = 0; layer[d]!.length > 0; d += 1) {
      const next: { x: number; y: number }[] = []
      for (const c of layer[d]!) {
        for (const [dx, dy] of NEIGHBOURS) {
          const x = c.x + dx
          const y = c.y + dy
          const k = key(x, y)
          if (x < 0 || y < 0 || x >= art.cols || y >= art.rows || seen.has(k) || !colour.has(k)) continue
          seen.add(k)
          next.push({ x, y })
        }
      }
      layer.push(next)
    }
    layer.forEach((cells, d) => {
      cells
        .map((c) => ({ ...c, a: clockAngle(c.x - seed.x, c.y - seed.y) }))
        .sort((p, q) => p.a - q.a || p.y - q.y || p.x - q.x)
        .forEach((c) => out.push({ x: c.x, y: c.y, ch: colour.get(key(c.x, c.y))!, step: base + d }))
    })
    if (out.length === art.cells.length) return out
    base = out[out.length - 1]!.step + 1
    let nearest: { x: number; y: number } | undefined
    let gap = Number.POSITIVE_INFINITY
    for (const c of art.cells) {
      if (seen.has(key(c.x, c.y))) continue
      for (const g of out) {
        const d = Math.hypot(c.x - g.x, c.y - g.y)
        if (d < gap - 1e-9) {
          gap = d
          nearest = c
        }
      }
    }
    seed = nearest!
  }
}

/** 五声音阶（半音数）：每一步往上走一级，三个八度后折回，音高随步数单调升（一轮之内）。 */
export const PENTATONIC = [0, 2, 4, 7, 9] as const
export const PITCH_SPAN = PENTATONIC.length * 3
export const PITCH_BASE_HZ = 392

export function stepPitch(step: number): number {
  const k = ((step % PITCH_SPAN) + PITCH_SPAN) % PITCH_SPAN
  const semis = PENTATONIC[k % PENTATONIC.length]! + 12 * Math.floor(k / PENTATONIC.length)
  return PITCH_BASE_HZ * 2 ** (semis / 12)
}
