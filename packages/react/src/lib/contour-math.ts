// SPDX-License-Identifier: MIT
// 出处：XartLab/design-pipeline（同组织，MIT）skill/tools/template-bank/parts/contours.cjs，d65bff7；逐行移植，同参数同输出（contour-math.test.ts 快照对账）。
// 带种子的梯度噪声高度场 + 行进方块等高线 + RDP 化简。我们加的：levelAt 的 phase（等级整体平移，按等级间距计，周期 1）。

export type ContourPoint = [number, number]
export type ContourLine = { points: ContourPoint[]; closed: boolean }

export type HeightFieldOptions = {
  seed: number
  /** Feature size, share of the short side. */
  scale: number
  octaves: number
  roughness: number
  /** Domain warp, in feature sizes. */
  warp: number
  stretch: number
  /** Degrees. */
  angle: number
  offset: readonly [number, number]
  short: number
}

/** 32 位整数哈希，[0, 1)。 */
export function hash(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1) ^ Math.imul(seed + 0x9e3779b9, 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

export function gradientNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const g = (i: number, j: number, dx: number, dy: number) => {
    const a = hash(i, j, seed) * 2 * Math.PI
    return Math.cos(a) * dx + Math.sin(a) * dy
  }
  const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
  const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
  const a = g(ix, iy, fx, fy)
  const b = g(ix + 1, iy, fx - 1, fy)
  const c = g(ix, iy + 1, fx, fy - 1)
  const d = g(ix + 1, iy + 1, fx - 1, fy - 1)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

export function fbm(x: number, y: number, seed: number, octaves: number, roughness: number): number {
  let sum = 0
  let amp = 1
  let norm = 0
  let f = 1
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * gradientNoise(x * f + o * 17.31, y * f - o * 9.17, seed + o * 101)
    norm += amp
    amp *= roughness
    f *= 2.03
  }
  return sum / norm
}

/** (x, y) 处的高度（特征尺寸为单位）。纯函数：同种子同参数同值。 */
export function heightField(o: HeightFieldOptions): (x: number, y: number) => number {
  const a = (o.angle * Math.PI) / 180
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  const unit = o.scale * o.short
  return (x, y) => {
    const px = (x - o.offset[0]) / unit
    const py = (y - o.offset[1]) / unit
    let u = (px * ca + py * sa) / o.stretch
    const v = -px * sa + py * ca
    let w = v
    if (o.warp > 0) {
      u += o.warp * 2 * fbm(u + 3.7, w - 1.3, o.seed + 7, 2, 0.5)
      w += o.warp * 2 * fbm(u - 5.1, w + 2.9, o.seed + 13, 2, 0.5)
    }
    return fbm(u, w, o.seed, o.octaves, o.roughness)
  }
}

export type HeightGrid = {
  grid: Float64Array
  nx: number
  ny: number
  step: number
  x0: number
  y0: number
  lo: number
  hi: number
}

/** 在 box 上按 step 采样高度场（原版 lines() 的采样部分）。 */
export function sampleGrid(
  box: readonly [number, number, number, number],
  step: number,
  field: (x: number, y: number) => number,
): HeightGrid {
  const [bx, by, bw, bh] = box
  const nx = Math.ceil(bw / step) + 1
  const ny = Math.ceil(bh / step) + 1
  const grid = new Float64Array(nx * ny)
  let lo = Infinity
  let hi = -Infinity
  for (let j = 0; j < ny; j += 1)
    for (let i = 0; i < nx; i += 1) {
      const v = field(bx + i * step, by + j * step)
      grid[j * nx + i] = v
      if (v < lo) lo = v
      if (v > hi) hi = v
    }
  return { grid, nx, ny, step, x0: bx, y0: by, lo, hi }
}

/** 第 k 条等级（共 levels 条）。phase 按等级间距平移、周期 1：phase 0 与原版一致，phase 1 与 phase 0 是同一组等级。 */
export function levelAt(lo: number, hi: number, k: number, levels: number, phase = 0): number {
  const share = (k + 0.5 + phase) / levels
  return lo + (share - Math.floor(share)) * (hi - lo)
}

/** 行进方块：一条等级的折线，端点在网格边上按线性插值落到 level。 */
export function trace(
  grid: ArrayLike<number>,
  nx: number,
  ny: number,
  step: number,
  x0: number,
  y0: number,
  level: number,
): { line: ContourPoint[]; closed: boolean }[] {
  const at = (i: number, j: number) => grid[j * nx + i]!
  const points = new Map<number, ContourPoint>()
  const point = (edge: number) => {
    if (points.has(edge)) return edge
    const vertical = edge % 2 === 1
    const k = Math.floor(edge / 2)
    const i = k % nx
    const j = Math.floor(k / nx)
    const a = at(i, j)
    const b = vertical ? at(i, j + 1) : at(i + 1, j)
    const t = (level - a) / (b - a)
    points.set(edge, vertical ? [x0 + i * step, y0 + (j + t) * step] : [x0 + (i + t) * step, y0 + j * step])
    return edge
  }
  const links = new Map<number, number[]>()
  const link = (e1: number, e2: number) => {
    for (const [p, q] of [
      [e1, e2],
      [e2, e1],
    ] as const) {
      if (!links.has(p)) links.set(p, [])
      links.get(p)!.push(q)
    }
  }
  for (let j = 0; j < ny - 1; j += 1) {
    for (let i = 0; i < nx - 1; i += 1) {
      const tl = at(i, j)
      const tr = at(i + 1, j)
      const br = at(i + 1, j + 1)
      const bl = at(i, j + 1)
      const code = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0)
      if (code === 0 || code === 15) continue
      const top = point((j * nx + i) * 2)
      const bottom = point(((j + 1) * nx + i) * 2)
      const left = point((j * nx + i) * 2 + 1)
      const right = point((j * nx + i + 1) * 2 + 1)
      const centre = (tl + tr + br + bl) / 4 > level
      switch (code) {
        case 1:
        case 14:
          link(left, bottom)
          break
        case 2:
        case 13:
          link(bottom, right)
          break
        case 3:
        case 12:
          link(left, right)
          break
        case 4:
        case 11:
          link(top, right)
          break
        case 6:
        case 9:
          link(top, bottom)
          break
        case 7:
        case 8:
          link(left, top)
          break
        case 5:
          if (centre) {
            link(left, top)
            link(bottom, right)
          } else {
            link(left, bottom)
            link(top, right)
          }
          break
        case 10:
          if (centre) {
            link(top, right)
            link(left, bottom)
          } else {
            link(left, top)
            link(bottom, right)
          }
          break
        default:
          break
      }
    }
  }
  const seen = new Set<number>()
  const lines: { line: ContourPoint[]; closed: boolean }[] = []
  const walk = (start: number) => {
    const line = [start]
    seen.add(start)
    let prev = -1
    let current = start
    for (;;) {
      const next = (links.get(current) ?? []).find((e) => e !== prev && !seen.has(e))
      if (next === undefined) {
        const closes = (links.get(current) ?? []).includes(start) && line.length > 2
        return { line: line.map((e) => points.get(e)!), closed: closes }
      }
      seen.add(next)
      line.push(next)
      prev = current
      current = next
    }
  }
  for (const [edge, list] of links) if (list.length === 1 && !seen.has(edge)) lines.push(walk(edge))
  for (const edge of links.keys()) if (!seen.has(edge)) lines.push(walk(edge))
  return lines
}

/** Ramer–Douglas–Peucker。 */
export function simplify(pts: ContourPoint[], tolerance: number): ContourPoint[] {
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = 1
  keep[pts.length - 1] = 1
  const stack: [number, number][] = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    const [ax, ay] = pts[a]!
    const [bx, by] = pts[b]!
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    let worst = -1
    let at = -1
    for (let k = a + 1; k < b; k += 1) {
      const dist = Math.abs((pts[k]![0] - ax) * dy - (pts[k]![1] - ay) * dx) / len
      if (dist > worst) {
        worst = dist
        at = k
      }
    }
    if (worst > tolerance) {
      keep[at] = 1
      stack.push([a, at], [at, b])
    }
  }
  return pts.filter((_, k) => keep[k])
}

/** 化简容差：原版 min(0.6, step × 0.15)。 */
export const simplifyTolerance = (step: number) => Math.min(0.6, step * 0.15)

export type ContourLevel = { level: number; value: number; lines: ContourLine[] }

/** 一张采样网格上全部等级的折线（原版 lines() 去掉 progress 截断；phase 0 与原版同输出）。 */
export function contourLevels(sampled: HeightGrid, levels: number, phase = 0): ContourLevel[] {
  const { grid, nx, ny, step, x0, y0, lo, hi } = sampled
  const out: ContourLevel[] = []
  for (let k = 0; k < levels; k += 1) {
    const value = levelAt(lo, hi, k, levels, phase)
    const lines = trace(grid, nx, ny, step, x0, y0, value)
      .map(({ line, closed }) => ({ points: simplify(line, simplifyTolerance(step)), closed }))
      .filter(({ points }) => points.length >= 2)
    out.push({ level: k, value, lines })
  }
  return out
}

/** 原版 smoothPath 的画法：过各段中点的二次曲线。 */
export function tracePath(context: CanvasRenderingContext2D, points: ContourPoint[], closed: boolean) {
  if (points.length < 3) {
    context.moveTo(points[0]![0], points[0]![1])
    for (const [x, y] of points.slice(1)) context.lineTo(x, y)
    return
  }
  const mid = (p: ContourPoint, q: ContourPoint) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const
  if (closed) {
    const start = mid(points.at(-1)!, points[0]!)
    context.moveTo(start[0], start[1])
    for (let k = 0; k < points.length; k += 1) {
      const m = mid(points[k]!, points[(k + 1) % points.length]!)
      context.quadraticCurveTo(points[k]![0], points[k]![1], m[0], m[1])
    }
    context.closePath()
    return
  }
  context.moveTo(points[0]![0], points[0]![1])
  for (let k = 1; k < points.length - 1; k += 1) {
    const m = mid(points[k]!, points[k + 1]!)
    context.quadraticCurveTo(points[k]![0], points[k]![1], m[0], m[1])
  }
  const last = points.at(-1)!
  context.lineTo(last[0], last[1])
}
