// SPDX-License-Identifier: MIT
// 全息盘口深度（HoloDepth，#371）的纯函数模型：累计量、清洗与空态、相机（yaw、pitch、透视）、世界坐标到屏幕的投影、视差的上限与收回，
// 以及把一串 L2 快照排成一整幅线框场景的几何。组件（holo-depth.tsx）只负责画，几何全在这里，单测与性质测试直接跑这些函数。
// 改自 XartLab/design-pipeline examples/computed-sheets-kit/build/holo-depth.cjs（青色）与 holo-space.cjs（琥珀）：
// 投影数学（绕 y 轴 yaw、绕 x 轴 pitch、Fo / (Z + DIST) 透视）、帘线 / 肋线 / 价格线 / 卖墙棱柱 / 底座环与刻度 / 浮空刻度轴的画法与常量取自原件；
// 相对原件：原件是 1920×1080 的静态图，这里按容器尺寸缩放；时间轴、档位宽、量的高度都归一化（任意快照数、档位数、量级都落在同一个体积里）；
// 新的快照在最前（原件 t=0 在最前、最亮）；地面网格收窄到相机前方（原件远端几条线落到相机背后）。

/** 一个时刻的盘口：mid 是中间价，bid / ask 是从近到远每一档的挂单量（不是累计）。 */
export type HoloDepthSnapshot = {
  mid: number
  bid: readonly number[]
  ask: readonly number[]
}

/** 高亮的档位（棱柱墙）：side 哪一侧，level 第几档（从 1 起）。 */
export type HoloDepthWall = {
  side: 'bid' | 'ask'
  level: number
  /** 墙旁的引线文字，如 `ASK WALL · L6`；不给就只画墙不出字。 */
  label?: string
}

/** 相机：绕竖轴转 yaw、绕横轴俯 pitch（弧度）。 */
export type HoloCamera = { yaw: number; pitch: number }
export type HoloViewport = { width: number; height: number }
/** 指针在件上的位置，归一化到 [-0.5, 0.5]（正中是 0）。 */
export type HoloPointer = { x: number; y: number }

/** 原件的画布与透视：1920×1080，焦距 1250，物体中心投在 (1020, 700)，相机距离 50。 */
export const DESIGN = { width: 1920, height: 1080, focal: 1250, originX: 1020, originY: 700, distance: 50 } as const
/** 原件的相机。指针在正中、离开、减少动态效果时都是它。 */
export const BASE_CAMERA: HoloCamera = { yaw: -0.62, pitch: 0.33 }
/** 视差时相机最多偏多少（弧度）：yaw ±0.14（约 8°）、pitch ±0.07（约 4°）。小范围，物体只是「被看的角度」稍变，不翻面。 */
export const PARALLAX_LIMIT = { yaw: 0.14, pitch: 0.07 } as const
/** 时间方向的世界长度（原件 46 个时刻排成 0…45）。 */
export const TIME_DEPTH = 45
/** 档位方向：一侧最远一档落在 x = ±10（原件 10 档、每档 1）。 */
export const BOOK_HALF_WIDTH = 10
/** 量的方向：整串快照里最高的累计量落在 y = 20（原件 ys = 1/115，最高约 20）。 */
export const BOOK_HEIGHT = 20
/** 中间价在地面上左右漂的幅度（原件 mid × 0.4，约 ±0.5）。 */
export const MID_DRIFT = 0.5
/** 一侧最多画几档：再多线挤成一片，也拖慢重算。 */
export const MAX_LEVELS = 50
/** 最多画几个时刻（新的在前，旧的丢掉）。 */
export const MAX_SNAPSHOTS = 120

/** HUD 三层的深度：远、中、近。位移 = 深度 × 指针偏移 × HUD_SHIFT_PX，方向与指针相反。 */
export const HUD_DEPTHS = { far: 0.35, mid: 0.7, near: 1 } as const
/** 最近一层（深度 1）在指针到边时最多平移多少像素。 */
export const HUD_SHIFT_PX = 18

const DESIGN_ORIGIN_X = DESIGN.originX / DESIGN.width
const DESIGN_ORIGIN_Y = DESIGN.originY / DESIGN.height
/** 透视分母的下限：点跑到相机背后时不除以 0、不翻转。 */
const MIN_DEPTH = 4

const finite = (value: number) => Number.isFinite(value)
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
/** 非有限数当 0，再夹进 [-1, 1]。 */
const unitAxis = (value: number) => (finite(value) ? clamp(value, -1, 1) : 0)

/** 挂单量的清洗：NaN、Infinity、负数都当 0（没有挂单）。 */
export const sizeOf = (value: number | undefined): number =>
  value !== undefined && finite(value) && value > 0 ? value : 0

/** 逐档累计量：第 k 档 = 前 k 档之和。坏值按 0 加，所以结果单调不减、从不为负。 */
export function cumulative(values: readonly number[], levels = values.length): number[] {
  const out: number[] = []
  let sum = 0
  for (let k = 0; k < levels; k += 1) {
    sum += sizeOf(values[k])
    out.push(sum)
  }
  return out
}

export type HoloEmptyReason = 'empty' | 'single' | 'no-levels'

/** 清洗后的输入：只留 mid 有限的快照（最多 MAX_SNAPSHOTS 个，新的在后），档位取整并封顶。 */
export type HoloBook = {
  snapshots: readonly HoloDepthSnapshot[]
  levels: number
  /** 画不出来的原因；null 表示能画。 */
  empty: HoloEmptyReason | null
}

/**
 * 清洗快照与档位。规则：mid 不是有限数的快照整个丢掉；量里的坏值按 0；档位不是有限正数算 0 档。
 * 至少要 2 个可用快照、至少 1 档才画（时间方向要有长度），否则 empty 写原因，组件显示空态说明。
 */
export function prepareBook(snapshots: readonly HoloDepthSnapshot[] | null | undefined, levels: number): HoloBook {
  const usable = (snapshots ?? []).filter((s) => s && finite(s.mid)).slice(-MAX_SNAPSHOTS)
  const lv = finite(levels) ? Math.min(MAX_LEVELS, Math.max(0, Math.floor(levels))) : 0
  const empty: HoloEmptyReason | null =
    usable.length === 0 ? 'empty' : usable.length === 1 ? 'single' : lv === 0 ? 'no-levels' : null
  return { snapshots: usable, levels: lv, empty }
}

/** 视口相对原件画布的缩放：按短的一边（宽、高谁先到边）。 */
export const viewportScale = ({ width, height }: HoloViewport): number =>
  Math.max(0, Math.min(width / DESIGN.width, height / DESIGN.height))

/** 世界坐标 → 屏幕（像素）。z 是已经以物体为中心的时间坐标。depth 是相机空间的 Z（越大越远）。 */
export function project(
  x: number,
  y: number,
  z: number,
  camera: HoloCamera,
  viewport: HoloViewport,
): { x: number; y: number; depth: number } {
  const cy = Math.cos(camera.yaw)
  const sy = Math.sin(camera.yaw)
  const cp = Math.cos(camera.pitch)
  const sp = Math.sin(camera.pitch)
  const X = x * cy + z * sy
  const Z0 = -x * sy + z * cy
  const Y = y * cp - Z0 * sp
  const Z = y * sp + Z0 * cp
  const s = (DESIGN.focal * viewportScale(viewport)) / Math.max(MIN_DEPTH, Z + DESIGN.distance)
  return { x: viewport.width * DESIGN_ORIGIN_X + X * s, y: viewport.height * DESIGN_ORIGIN_Y - Y * s, depth: Z }
}

/** 指针 → 相机：正中是 BASE_CAMERA，到边偏到上限；null（指针离开）、坏值都回 BASE_CAMERA。 */
export function parallaxCamera(pointer: HoloPointer | null): HoloCamera {
  if (!pointer) return BASE_CAMERA
  return {
    yaw: BASE_CAMERA.yaw + unitAxis(pointer.x * 2) * PARALLAX_LIMIT.yaw,
    pitch: BASE_CAMERA.pitch + unitAxis(pointer.y * 2) * PARALLAX_LIMIT.pitch,
  }
}

/** 某一层 HUD 的平移（像素）：深度 × 指针偏移 × HUD_SHIFT_PX，方向与指针相反；|位移| ≤ 深度 × HUD_SHIFT_PX。 */
export function hudOffset(depth: number, pointer: HoloPointer | null): { x: number; y: number } {
  if (!pointer) return { x: 0, y: 0 }
  const d = finite(depth) ? clamp(depth, 0, 1) : 0
  // + 0 把 -0 归成 0：指针在正中时位移就是 0。
  return { x: -d * unitAxis(pointer.x * 2) * HUD_SHIFT_PX + 0, y: -d * unitAxis(pointer.y * 2) * HUD_SHIFT_PX + 0 }
}

/** 指针事件 → 归一化指针（夹进 [-0.5, 0.5]）。矩形没有面积时是正中。 */
export function pointerIn(clientX: number, clientY: number, rect: DOMRectReadOnly | HoloRect): HoloPointer {
  if (!(rect.width > 0 && rect.height > 0)) return { x: 0, y: 0 }
  return {
    x: clamp((clientX - rect.left) / rect.width - 0.5, -0.5, 0.5),
    y: clamp((clientY - rect.top) / rect.height - 0.5, -0.5, 0.5),
  }
}
export type HoloRect = { left: number; top: number; width: number; height: number }

// ---- 场景 ----

export type HoloPoint = { x: number; y: number }
export type HoloCurtain = { d: string; opacity: number; bold: boolean }

/** 一整幅线框。路径都是像素坐标；组件把它们原样塞进 <path d>。 */
export type HoloScene = {
  /** 每个时刻一条帘线（买侧远 → 近、中间价缺口、卖侧近 → 远），新的在前、更亮，每 5 条加亮。 */
  curtains: readonly HoloCurtain[]
  /** 每档沿时间方向一条肋线（合成一条路径）。 */
  ribs: string
  /** 地面上的中间价线。 */
  price: string
  /** 高亮档位的棱柱面（合成一条路径）与竖杆。 */
  wallFaces: string
  wallStems: string
  /** 底座：三道同心环（不透明度递减）、刻度、一道会转的虚线环。 */
  rings: readonly { d: string; opacity: number }[]
  ticks: string
  spinRing: string
  /** 浮空的竖向刻度轴：轴线、刻度、刻度字（值是累计量）。 */
  axisLine: string
  axisTicks: string
  axisLabels: readonly { x: number; y: number; value: number }[]
  /** 地面网格。 */
  grid: string
  /** 投影台：光锥与台面光斑。 */
  beam: string
  pad: HoloPoint & { rx: number; ry: number }
  /** 最新一刻的中间价落点（LAST 引线从这里出）。 */
  last: HoloPoint
  /** 第一面墙的竖杆顶（墙的引线从这里出）；没有墙是 null。 */
  wallTip: HoloPoint | null
  /** 屏幕尺寸缩放（引线长度、光斑大小跟着它）。 */
  scale: number
}

const r1 = (v: number) => Math.round(v * 10) / 10
const pt = (p: HoloPoint) => `${r1(p.x)},${r1(p.y)}`
const polyline = (points: readonly HoloPoint[]) => (points.length ? `M${points.map(pt).join('L')}` : '')
const deg = (a: number) => (a * Math.PI) / 180

/** 把清洗过的盘口按相机投影成一整幅线框。book.empty 不为 null 时返回 null。 */
export function buildScene(
  book: HoloBook,
  walls: readonly HoloDepthWall[],
  camera: HoloCamera,
  viewport: HoloViewport,
): HoloScene | null {
  if (book.empty || viewport.width <= 0 || viewport.height <= 0) return null
  const { snapshots, levels } = book
  const n = snapshots.length
  const P = (x: number, y: number, z: number): HoloPoint => {
    const p = project(x, y, z, camera, viewport)
    return { x: p.x, y: p.y }
  }
  // 新的在前：age 0 是最后一个快照，落在 z = -TIME_DEPTH / 2（离相机最近的一端）。
  const dz = TIME_DEPTH / (n - 1)
  const zOf = (age: number) => age * dz - TIME_DEPTH / 2
  const xOf = (side: -1 | 1, level: number) => side * level * (BOOK_HALF_WIDTH / levels)
  const bids = snapshots.map((s) => cumulative(s.bid, levels))
  const asks = snapshots.map((s) => cumulative(s.ask, levels))
  const maxCum = Math.max(0, ...bids.map((c) => c.at(-1) ?? 0), ...asks.map((c) => c.at(-1) ?? 0))
  // 量 → 高度：先除以最高累计量再乘 BOOK_HEIGHT（不先算 BOOK_HEIGHT / maxCum：maxCum 是次正规数时那个比是 Infinity，0 × Infinity 得 NaN）。
  const h = (cum: number) => (maxCum > 0 ? (cum / maxCum) * BOOK_HEIGHT : 0)
  const mids = snapshots.map((s) => s.mid)
  const midMean = mids.reduce((a, b) => a + b, 0) / n
  const midDev = Math.max(...mids.map((m) => Math.abs(m - midMean)))
  const midX = (m: number) => (midDev > 0 ? ((m - midMean) / midDev) * MID_DRIFT : 0)

  const curtains: HoloCurtain[] = []
  for (let age = 0; age < n; age += 1) {
    const i = n - 1 - age
    const z = zOf(age)
    const b = bids[i]!
    const a = asks[i]!
    const points: HoloPoint[] = []
    for (let k = levels - 1; k >= 0; k -= 1) points.push(P(xOf(-1, k + 1), h(b[k]!), z))
    const mx = midX(mids[i]!)
    points.push(P(mx - 0.3, 0, z), P(mx + 0.3, 0, z))
    for (let k = 0; k < levels; k += 1) points.push(P(xOf(1, k + 1), h(a[k]!), z))
    const bold = age % 5 === 0
    const opacity = Math.min(1, (0.25 + 0.55 * (1 - age / n)) * (bold ? 1.6 : 1))
    curtains.push({ d: polyline(points), opacity: Math.round(opacity * 100) / 100, bold })
  }

  let ribs = ''
  for (const side of [-1, 1] as const) {
    const cums = side < 0 ? bids : asks
    for (let k = 0; k < levels; k += 1) {
      const points: HoloPoint[] = []
      for (let age = 0; age < n; age += 1) points.push(P(xOf(side, k + 1), h(cums[n - 1 - age]![k]!), zOf(age)))
      ribs += polyline(points)
    }
  }

  const price = polyline(Array.from({ length: n }, (_, age) => P(midX(mids[n - 1 - age]!), 0, zOf(age))))

  let wallFaces = ''
  let wallStems = ''
  let wallTip: HoloPoint | null = null
  const tipAge = Math.floor((n - 1) * 0.87)
  for (const wall of walls) {
    const level = Math.floor(wall.level)
    if (!(level >= 1 && level <= levels)) continue
    const side = wall.side === 'bid' ? -1 : 1
    const cums = side < 0 ? bids : asks
    const x0 = xOf(side, level - 0.5)
    const x1 = xOf(side, level + 0.5)
    const xm = xOf(side, level)
    for (let age = 0; age < n; age += 2) {
      const c = cums[n - 1 - age]!
      const lo = h(level >= 2 ? c[level - 2]! : 0)
      const hi = h(c[level - 1]!)
      const z = zOf(age)
      const z1 = z + dz * 1.6
      wallFaces += `${polyline([P(x0, lo, z), P(x1, hi, z), P(x1, hi, z1), P(x0, lo, z1)])}Z`
      const top = P(xm, hi * 1.9, z)
      wallStems += polyline([P(xm, lo, z), top])
      if (!wallTip && age >= tipAge - 1) wallTip = top
    }
  }

  // 底座：地面（y = -0.2）上的椭圆环，环心在物体正下方；时间方向拉长 1.4 倍（原件）。
  const ring = (radius: number, y = -0.2) =>
    `${polyline(
      Array.from({ length: 91 }, (_, j) => P(Math.cos(deg(j * 4)) * radius, y, Math.sin(deg(j * 4)) * radius * 1.4)),
    )}`
  const rings = [
    { d: ring(13), opacity: 0.55 },
    { d: ring(15.5), opacity: 0.3 },
    { d: ring(18), opacity: 0.18 },
  ]
  let ticks = ''
  for (let a = 0; a < 360; a += 6) {
    const c = Math.cos(deg(a))
    const s = Math.sin(deg(a))
    const outer = a % 30 ? 16.2 : 17.2
    ticks += polyline([P(c * 15.5, -0.2, s * 21.7), P(c * outer, -0.2, s * outer * 1.4)])
  }
  const spinRing = ring(16.8)

  let axisTicks = ''
  const axisLabels: { x: number; y: number; value: number }[] = []
  for (let v = 0; v <= BOOK_HEIGHT; v += BOOK_HEIGHT / 4) {
    const p = P(-BOOK_HALF_WIDTH - 2.5, v, zOf(0))
    axisTicks += `M${pt(p)}h${r1(14 * viewportScale(viewport))}`
    axisLabels.push({ x: r1(p.x), y: r1(p.y), value: (v / BOOK_HEIGHT) * maxCum })
  }
  const axisLine = polyline([P(-BOOK_HALF_WIDTH - 2.5, 0, zOf(0)), P(-BOOK_HALF_WIDTH - 2.5, BOOK_HEIGHT, zOf(0))])

  let grid = ''
  for (let x = -24; x <= 24; x += 2) grid += polyline([P(x, -3, -32), P(x, -3, 40)])
  for (let z = -32; z <= 40; z += 3) grid += polyline([P(-24, -3, z), P(24, -3, z)])

  const scale = viewportScale(viewport)
  const pc = P(0, -3, 0)
  const k = scale
  const beam = polyline([
    { x: pc.x - 40 * k, y: pc.y + 30 * k },
    { x: pc.x - 560 * k, y: pc.y - 520 * k },
    { x: pc.x + 520 * k, y: pc.y - 560 * k },
    { x: pc.x + 40 * k, y: pc.y + 30 * k },
  ])
  return {
    curtains,
    ribs,
    price,
    wallFaces,
    wallStems,
    rings,
    ticks,
    spinRing,
    axisLine,
    axisTicks,
    axisLabels,
    grid,
    beam: `${beam}Z`,
    pad: { x: pc.x, y: pc.y + 26 * k, rx: 90 * k, ry: 18 * k },
    last: P(midX(mids[n - 1]!), 0, zOf(0)),
    wallTip,
    scale,
  }
}

/** HUD 读数：最新快照两侧总量、失衡度（-1…1，两侧都 0 时 null）。 */
export function bookTotals(book: HoloBook): { bid: number; ask: number; imbalance: number | null; mid: number | null } {
  const last = book.snapshots.at(-1)
  if (!last || book.levels === 0) return { bid: 0, ask: 0, imbalance: null, mid: last?.mid ?? null }
  const bid = cumulative(last.bid, book.levels).at(-1) ?? 0
  const ask = cumulative(last.ask, book.levels).at(-1) ?? 0
  return { bid, ask, imbalance: bid + ask > 0 ? (bid - ask) / (bid + ask) : null, mid: last.mid }
}
