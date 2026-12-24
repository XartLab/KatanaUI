// SPDX-License-Identifier: MIT
/**
 * Pure geometry of HeatTerrain: one orbit camera for the flat heatmap and the raised terrain, fitted into its box, plus paint order and hit test.
 * 平面热力图和立体地形的几何（#554）：一个绕着看的镜头，平面就是从正上方看、柱高压到 0。这里只有算术，不碰画布。
 * 坐标：u 向右是列，v 向下是行（往眼前走），z 是柱高；格子的中心在整数加半格，原点在网格正中。
 */

export type Vec2 = readonly [number, number]
export type Vec3 = readonly [number, number, number]

export type TerrainView = 'plane' | 'terrain'

export type TerrainCamera = {
  /** 绕竖轴转多少（弧度）；0 是列横着排。 */
  yaw: number
  /** 从正上方往下倒多少（弧度）；0 是正俯视。 */
  tilt: number
  /** 柱高的系数：0 压平，1 全高。 */
  lift: number
  zoom: number
  /**
   * 0 对准整张图，1 对准 at 那一点。at 是离网格正中几列、几行，和柱高的份数（0–1）：不带宽高比，框的尺寸怎么变都还是那一格。
   */
  focus: number
  at: Vec3
}

const rad = (degrees: number) => (degrees * Math.PI) / 180

export const PLANE_CAMERA: TerrainCamera = { yaw: 0, tilt: 0, lift: 0, zoom: 1, focus: 0, at: [0, 0, 0] }
/** 立体的默认视角：左转 32°、倒 52°，近处一条边斜着，前后几行都露得出来。 */
export const TERRAIN_CAMERA: TerrainCamera = { yaw: rad(-32), tilt: rad(52), lift: 1, zoom: 1, focus: 0, at: [0, 0, 0] }
/** 拖动时倒的范围：太平柱子叠成一条，太直就成了平面。 */
export const TILT_RANGE = [rad(22), rad(76)] as const
export const ZOOM_RANGE = [1, 3] as const
/** 点一根柱子推近到几倍。 */
export const FLY_ZOOM = 1.7
/** 镜头离网格多远（以网格对角线计）：越小近大远小越明显。 */
const DISTANCE = 2.6
/** 格子之间的缝（占一格）。 */
export const CELL_GAP = 0.1
/** 最高的柱子有多高（占网格长边）。 */
const PEAK = 0.24

const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const mixCamera = (a: TerrainCamera, b: TerrainCamera, t: number): TerrainCamera => ({
  yaw: mix(a.yaw, b.yaw, t),
  tilt: mix(a.tilt, b.tilt, t),
  lift: mix(a.lift, b.lift, t),
  zoom: mix(a.zoom, b.zoom, t),
  focus: mix(a.focus, b.focus, t),
  at: [mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t), mix(a.at[2], b.at[2], t)],
})

/** 拖动 dx、dy 像素：横向转、纵向倒；倒的角度夹在 TILT_RANGE 里。 */
export function orbit(camera: TerrainCamera, dx: number, dy: number): TerrainCamera {
  const tilt = Math.min(TILT_RANGE[1], Math.max(TILT_RANGE[0], camera.tilt - dy * 0.006))
  return { ...camera, yaw: camera.yaw - dx * 0.008, tilt }
}

export type TerrainGrid = {
  rows: number
  cols: number
  /** 一格的宽是高的几倍：跟着框的形状走，平面铺得满。 */
  aspect: number
}

/** 格子宽高比：让平面差不多铺满框；夹在 1–3，立体时柱子不成薄片。 */
export function cellAspect(rows: number, cols: number, width: number, height: number): number {
  if (!(rows > 0 && cols > 0 && width > 0 && height > 0)) return 1
  return Math.min(3, Math.max(1, width / cols / (height / rows)))
}

export const cellCenter = (grid: TerrainGrid, row: number, col: number): Vec2 => [
  (col + 0.5 - grid.cols / 2) * grid.aspect,
  row + 0.5 - grid.rows / 2,
]

/** 镜头对准某一格时的 at：格子正中，高到柱子的一半。 */
export const aimAt = (grid: Pick<TerrainGrid, 'rows' | 'cols'>, row: number, col: number, share: number): Vec3 => [
  col + 0.5 - grid.cols / 2,
  row + 0.5 - grid.rows / 2,
  share / 2,
]

export const peakHeight = (grid: TerrainGrid) => PEAK * Math.max(grid.cols * grid.aspect, grid.rows)

export type TerrainPad = { left: number; right: number; top: number; bottom: number }

export type TerrainProjector = {
  /** 屏幕上的点；z 用格子单位，lift 在里面乘。 */
  point: (u: number, v: number, z: number) => [number, number]
  /** 越大越靠近眼睛。 */
  depth: (u: number, v: number) => number
}

/** 整张网格（含最高的柱子）装进 width × height 去掉 pad 的框里，再按 zoom 与 focus 推近。 */
export function terrainProjector(
  grid: TerrainGrid,
  camera: TerrainCamera,
  width: number,
  height: number,
  pad: TerrainPad,
): TerrainProjector {
  const [cy, sy, ct, st] = [Math.cos(camera.yaw), Math.sin(camera.yaw), Math.cos(camera.tilt), Math.sin(camera.tilt)]
  const halfU = (grid.cols * grid.aspect) / 2
  const halfV = grid.rows / 2
  const far = DISTANCE * 2 * Math.hypot(halfU, halfV)
  const raw = (u: number, v: number, z: number): [number, number] => {
    const x = u * cy - v * sy
    const y = u * sy + v * cy
    const h = z * camera.lift
    const scale = far / (far - (y * st + h * ct))
    return [x * scale, (y * ct - h * st) * scale]
  }
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const u of [-halfU, halfU])
    for (const v of [-halfV, halfV])
      for (const z of [0, peakHeight(grid)]) {
        const [x, y] = raw(u, v, z)
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
  const innerW = Math.max(1, width - pad.left - pad.right)
  const innerH = Math.max(1, height - pad.top - pad.bottom)
  const fit = Math.min(innerW / (x1 - x0), innerH / (y1 - y0))
  const target = raw(camera.at[0] * grid.aspect, camera.at[1], camera.at[2] * peakHeight(grid))
  const ax = mix((x0 + x1) / 2, target[0], camera.focus)
  const ay = mix((y0 + y1) / 2, target[1], camera.focus)
  const k = fit * camera.zoom
  return {
    point: (u, v, z) => {
      const [x, y] = raw(u, v, z)
      return [pad.left + innerW / 2 + (x - ax) * k, pad.top + innerH / 2 + (y - ay) * k]
    },
    depth: (u, v) => u * sy + v * cy,
  }
}

export type TerrainFace = { kind: 'top' | 'u' | 'v'; points: [number, number][] }
export type TerrainBar = { row: number; col: number; faces: TerrainFace[] }

/** 有向面积：顺时针（屏幕 y 向下）为正。 */
const area = (points: readonly Vec2[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!
    return sum + x * ny - nx * y
  }, 0) / 2

/** 全部柱子，从远到近（先画远的）；每根只出看得见的面，顶面在最后。heights 按行优先，单位是 0–1（占最高柱）。 */
export function terrainBars(grid: TerrainGrid, P: TerrainProjector, heights: ArrayLike<number>): TerrainBar[] {
  const peak = peakHeight(grid)
  const hu = (grid.aspect - CELL_GAP) / 2
  const hv = (1 - CELL_GAP) / 2
  const bars: (TerrainBar & { order: number })[] = []
  for (let row = 0; row < grid.rows; row += 1)
    for (let col = 0; col < grid.cols; col += 1) {
      const [u, v] = cellCenter(grid, row, col)
      const z = (heights[row * grid.cols + col] ?? 0) * peak
      const quad = (corners: [number, number, number][]) => corners.map((c) => P.point(...c))
      const faces: TerrainFace[] = []
      if (z > 1e-3) {
        const c: Vec2[] = [
          [u - hu, v - hv],
          [u + hu, v - hv],
          [u + hu, v + hv],
          [u - hu, v + hv],
        ]
        c.forEach((from, i) => {
          const to = c[(i + 1) % 4]!
          const points = quad([
            [...from, z],
            [...to, z],
            [...to, 0],
            [...from, 0],
          ])
          // 近大远小时左右两侧露的面不一样，按投影后的转向逐面判，背面不画。
          if (area(points) < -0.05) faces.push({ kind: i % 2 === 0 ? 'v' : 'u', points })
        })
      }
      const top = quad([
        [u - hu, v - hv, z],
        [u + hu, v - hv, z],
        [u + hu, v + hv, z],
        [u - hu, v + hv, z],
      ])
      faces.push({ kind: 'top', points: top })
      bars.push({ row, col, faces, order: P.depth(u, v) })
    }
  return bars.sort((a, b) => a.order - b.order)
}

/** 点在凸或凹多边形里（奇偶规则）。 */
export function inside(points: readonly Vec2[], x: number, y: number): boolean {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i]!
    const [xj, yj] = points[j]!
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

/** 指针下最靠前的那根柱子；没有是 null。 */
export function hitBar(bars: readonly TerrainBar[], x: number, y: number): TerrainBar | null {
  return bars.findLast((bar) => bar.faces.some((face) => inside(face.points, x, y))) ?? null
}

/** 标行名、列名的那条边：离眼睛近的一条；正对着时行名在左、列名在下。 */
export const labelEdges = (camera: TerrainCamera): { u: 1 | -1; v: 1 | -1 } => ({
  u: Math.sin(camera.yaw) > 1e-6 ? 1 : -1,
  v: Math.cos(camera.yaw) >= 0 ? 1 : -1,
})

export type Color = readonly [number, number, number]

/** WCAG 相对亮度（sRGB 0–255）。 */
export const relativeLuminance = (color: Color) => {
  const [r, g, b] = color.map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrast = (a: Color, b: Color) => {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** 几个候选字色里：第一个够 4.5:1 的；都不够就取对比最大的。黑白两个都在候选里时一定够。 */
export const readableOn = <C extends Color>(background: Color, candidates: readonly C[]): C =>
  candidates.find((c) => contrast(c, background) >= 4.5) ??
  candidates.reduce((best, c) => (contrast(c, background) > contrast(best, background) ? c : best))
