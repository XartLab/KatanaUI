// SPDX-License-Identifier: MIT
// 出处：XartLab/design-pipeline（同组织，MIT）skill/tools/template-bank/camera.cjs（projector）、parts/terrain.cjs（groundBounds）、parts/grid.cjs（方格线位置），d65bff7；
// 逐行移植，同参数同输出（ground-camera.test.ts 快照对账）。我们加的：runs（path 的点版本，给 canvas 画）。

export type Vec3 = readonly [number, number, number]
export type Box = readonly [number, number, number, number]
export type ScreenPoint = [number, number]

export type ProjectorOptions = {
  /** Screen point the plane centre lands on. */
  cx: number
  cy: number
  /** How far the plane leans back, degrees (0 = straight down). */
  tilt: number
  /** Lens angle over the short side of the box, degrees; 0 = orthographic. */
  fov?: number
  box: Box
}

export type Projector = {
  /** Screen point, or null behind the lens. */
  point: (p: Vec3) => ScreenPoint | null
  /** Line of sight through a screen point: origin + t·dir (t > 0). */
  ray: (sx: number, sy: number) => { origin: Vec3; dir: Vec3 }
  /** Screen runs of a polyline with the part behind the lens cut off. */
  runs: (points: readonly Vec3[], closed?: boolean) => ScreenPoint[][]
  /** Same as runs, as SVG path data at one decimal (原版 P.path). */
  path: (points: readonly Vec3[], closed?: boolean) => string
  /** Focal length in px (0 when orthographic). */
  focal: number
}

const f1 = (v: number) => v.toFixed(1)

/** 焦距：短边一半除以半视角的正切。 */
export const focalLength = (box: Box, fov: number) =>
  fov > 0 ? Math.min(box[2], box[3]) / 2 / Math.tan((fov * Math.PI) / 360) : 0

export function projector({ cx, cy, tilt, fov = 0, box }: ProjectorOptions): Projector {
  const el = ((90 - tilt) * Math.PI) / 180
  const se = Math.sin(el)
  const ce = Math.cos(el)
  let space: (p: Vec3) => [number, number, number]
  let screen: (c: readonly [number, number, number]) => ScreenPoint
  let near: number
  let ray: Projector['ray']
  let focal = 0
  if (fov > 0) {
    const [bx, by, bw, bh] = box
    const mx = bx + bw / 2
    const my = by + bh / 2
    const f = focalLength(box, fov)
    focal = f
    const px = (cx - mx) / f
    const py = (cy - my) / f
    const n = Math.hypot(px, py, 1)
    const distance = f * n
    const sin = Math.hypot(px, py) / n
    const cos = 1 / n
    const k = sin > 1e-12 ? [-py / n / sin, px / n / sin] : [1, 0]
    space = ([u, v, z]) => {
      const x = u
      const y = v * se - z * ce
      const w = distance - v * ce - z * se
      const dot = k[0]! * x + k[1]! * y
      return [
        x * cos + k[1]! * w * sin + k[0]! * dot * (1 - cos),
        y * cos - k[0]! * w * sin + k[1]! * dot * (1 - cos),
        w * cos + (k[0]! * y - k[1]! * x) * sin,
      ]
    }
    screen = ([x, y, w]) => [mx + (f * x) / w, my + (f * y) / w]
    near = 0.12 * f
    ray = (sx, sy) => {
      const x = (sx - mx) / f
      const y = (sy - my) / f
      const w = 1
      const dot = k[0]! * x + k[1]! * y
      const x0 = x * cos - k[1]! * w * sin + k[0]! * dot * (1 - cos)
      const y0 = y * cos + k[0]! * w * sin + k[1]! * dot * (1 - cos)
      const w0 = w * cos - (k[0]! * y - k[1]! * x) * sin
      return { origin: [0, ce * distance, se * distance], dir: [x0, se * y0 - ce * w0, -ce * y0 - se * w0] }
    }
  } else {
    space = ([u, v, z]) => [u, v * se - z * ce, 1]
    screen = ([x, y]) => [cx + x, cy + y]
    near = 0
    const far = 1e6
    ray = (sx, sy) => ({
      origin: [sx - cx, (sy - cy) * se + far * ce, -(sy - cy) * ce + far * se],
      dir: [0, -ce, -se],
    })
  }
  const point = (p: Vec3) => {
    const c = space(p)
    return c[2] > near ? screen(c) : null
  }
  const cameraRuns = (points: readonly Vec3[], closed: boolean): [number, number, number][][] => {
    const cam = points.map(space)
    if (closed && cam.every((c) => c[2] > near)) return [[...cam, cam[0]!]]
    if (closed) cam.push(cam[0]!)
    const cross = (a: readonly number[], b: readonly number[]): [number, number, number] => {
      const t = (near * 1.0001 - a[2]!) / (b[2]! - a[2]!)
      return [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t, near * 1.0001]
    }
    const out: [number, number, number][][] = []
    let run: [number, number, number][] | null = null
    for (let i = 0; i < cam.length; i += 1) {
      const c = cam[i]!
      const prev = cam[i - 1]
      if (c[2] > near) {
        if (!run) {
          run = prev ? [cross(prev, c)] : []
          out.push(run)
        }
        run.push(c)
      } else if (run) {
        run.push(cross(prev!, c))
        run = null
      }
    }
    return out.filter((r) => r.length > 1)
  }
  const runs = (points: readonly Vec3[], closed = false) => cameraRuns(points, closed).map((r) => r.map(screen))
  const path = (points: readonly Vec3[], closed = false) => {
    const cam = points.map(space)
    if (closed && cam.every((c) => c[2] > near))
      return `M${cam
        .map((c) => {
          const [x, y] = screen(c)
          return `${f1(x)} ${f1(y)}`
        })
        .join('L')}Z`
    return cameraRuns(points, closed)
      .map(
        (r) =>
          `M${r
            .map((c) => {
              const [x, y] = screen(c)
              return `${f1(x)} ${f1(y)}`
            })
            .join('L')}`,
      )
      .join('')
  }
  return { point, ray, runs, path, focal }
}

/** 视野里的地面范围 [u0, v0, u1, v1]：box 上 9×9 条视线落到平面（高 0 与 lift）的点，远处截在 6 倍长边（原版 terrain.cjs 的 groundBounds）。 */
export function groundBounds(P: Pick<Projector, 'ray'>, box: Box, lift = 0): [number, number, number, number] {
  const [bx, by, bw, bh] = box
  const cap = 6 * Math.max(bw, bh)
  let u0 = Infinity
  let v0 = Infinity
  let u1 = -Infinity
  let v1 = -Infinity
  for (let j = 0; j <= 8; j += 1)
    for (let i = 0; i <= 8; i += 1) {
      const { origin, dir } = P.ray(bx + (bw * i) / 8, by + (bh * j) / 8)
      for (const z of [0, lift]) {
        const t = dir[2] < -1e-9 ? (z - origin[2]) / dir[2] : Infinity
        let u = origin[0] + dir[0] * t
        let v = origin[1] + dir[1] * t
        if (!(t > 0) || !Number.isFinite(t) || Math.hypot(u, v) > cap) {
          const h = Math.hypot(dir[0], dir[1]) || 1
          u = (dir[0] / h) * cap
          v = (dir[1] / h) * cap
        }
        if (u < u0) u0 = u
        if (u > u1) u1 = u
        if (v < v0) v0 = v
        if (v > v1) v1 = v
      }
    }
  const pad = 0.04 * Math.max(u1 - u0, v1 - v0) + 2
  return [u0 - pad, v0 - pad, u1 + pad, v1 + pad]
}

const wrap = (value: number, pitch: number) => ((value % pitch) + pitch) % pitch

/** 方格线位置：线穿过 box 中心，offset 平移、按 pitch 回绕（原版 grid.cjs 的 columns / rows）。 */
export function gridLines(box: Box, pitch: number, offset: readonly [number, number] = [0, 0]) {
  const [bx, by, bw, bh] = box
  const ox = offset[0] + bw / 2
  const oy = offset[1] + bh / 2
  const columns: number[] = []
  const rows: number[] = []
  for (let x = bx + wrap(ox, pitch); x <= bx + bw + 1e-6; x += pitch) columns.push(x)
  for (let y = by + wrap(oy, pitch); y <= by + bh + 1e-6; y += pitch) rows.push(y)
  return { columns, rows }
}
