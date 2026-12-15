// SPDX-License-Identifier: MIT
// 风场草地的数学（#470）：底风 + 一对反向旋转的 Rankine 涡（带下洗外流），草丝的布局与弯折，水面同心波。
// 画面是时间的纯函数：同 t 同画面，周期 WIND_PERIOD_S 秒回到起点，可定格、可步进。坐标是 CSS px，y 向下。

export type Vec = readonly [number, number]

export interface Vortex {
  /** 中心。 */
  center: Vec
  /** 环量符号与大小：正为屏幕上顺时针（y 向下），负为逆时针。 */
  circulation: number
  /** 核半径：核内速度随半径线性增长，中心为 0。 */
  core: number
  /** 下洗外流强度：核边缘处的径向速度。 */
  outflow: number
}

export interface Stream {
  /** 河道中线在 y 方向的位置（占高度的比例）。 */
  y: number
  /** 河道半宽（px）。 */
  halfWidth: number
  /** 蜿蜒的振幅（px）与波长（px）。 */
  amplitude: number
  wavelength: number
}

export interface WindScene {
  width: number
  height: number
  /** 底风（px/s）。 */
  base: Vec
  vortices: Vortex[]
  stream: Stream | null
}

export interface Strand {
  root: Vec
  /** 静止时根到梢的向量（屏幕上朝上，略带朝向）。 */
  rest: Vec
  length: number
  /** 0–1：根色到梢色之间取哪一份，也决定这根的亮度。 */
  shade: number
}

/** 一个周期的秒数：涡旋对走完一圈 8 字、阵风回到相位 0。 */
export const WIND_PERIOD_S = 16
/** 弯折饱和速度：风速到这个数时弯折到最大的 76%（tanh 1）。 */
export const BEND_REFERENCE = 120
/** 最大弯折：草长的这个比例。 */
export const MAX_BEND = 0.9
export const MAX_STRANDS = 100_000
/** 水波：波长（px）与外扩速度（px/s），振幅随距离按 e^(-r/RIPPLE_DECAY) 衰减。 */
export const RIPPLE_WAVELENGTH = 14
export const RIPPLE_SPEED = 28
export const RIPPLE_DECAY = 50

const TAU = Math.PI * 2

/** mulberry32：同种子同序列。 */
export function seeded(seed: number) {
  let a = seed >>> 0 || 0x9e3779b9
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 单个涡旋在 p 处的速度：切向（Rankine）+ 径向外流（同样的核内线性、核外 1/r）。 */
export function vortexVelocity(vortex: Vortex, p: Vec): Vec {
  const dx = p[0] - vortex.center[0]
  const dy = p[1] - vortex.center[1]
  const r = Math.hypot(dx, dy)
  if (r === 0) return [0, 0]
  const R = vortex.core
  // 核内 r/R，核外 R/r：在 r=R 处连续，峰值 1。
  const profile = r < R ? r / R : R / r
  const tangential = vortex.circulation * profile
  const radial = vortex.outflow * profile
  const ux = dx / r
  const uy = dy / r
  // 切向单位向量 (-uy, ux)：y 向下的屏幕上是顺时针。
  return [tangential * -uy + radial * ux, tangential * ux + radial * uy]
}

/** 河道中线在 x 处的 y。 */
export function streamCenter(stream: Stream, height: number, x: number) {
  return stream.y * height + stream.amplitude * Math.sin((TAU * x) / stream.wavelength)
}

export function inStream(stream: Stream | null, height: number, p: Vec) {
  if (!stream) return false
  return Math.abs(p[1] - streamCenter(stream, height, p[0])) < stream.halfWidth
}

/** 总风速：底风（带周期阵风）+ 各涡旋。 */
export function windAt(scene: WindScene, p: Vec, t: number): Vec {
  // 阵风：沿底风方向传播的一条带，周期与场景同步（频率是 1/WIND_PERIOD_S 的整数倍）。
  const speed = Math.hypot(scene.base[0], scene.base[1])
  let gust = 1
  if (speed > 0) {
    const along = (p[0] * scene.base[0] + p[1] * scene.base[1]) / speed
    gust = 1 + 0.45 * Math.sin((TAU * along) / 240 - (TAU * 4 * t) / WIND_PERIOD_S)
  }
  let vx = scene.base[0] * gust
  let vy = scene.base[1] * gust
  for (const vortex of scene.vortices) {
    const [ax, ay] = vortexVelocity(vortex, p)
    vx += ax
    vy += ay
  }
  return [vx, vy]
}

/** 风把梢推开的位移：方向随风，大小按 tanh 饱和，最多 MAX_BEND 倍草长。 */
export function bendOf(wind: Vec, length: number): Vec {
  const speed = Math.hypot(wind[0], wind[1])
  if (speed === 0) return [0, 0]
  const amount = length * MAX_BEND * Math.tanh(speed / BEND_REFERENCE)
  return [(wind[0] / speed) * amount, (wind[1] / speed) * amount]
}

/** 草丝上参数 s（0 根、1 梢）处的点：静止向量线性走，弯折按 s² 走（根不动、梢弯得最多）。 */
export function strandPoint(strand: Strand, bend: Vec, s: number): Vec {
  return [strand.root[0] + strand.rest[0] * s + bend[0] * s * s, strand.root[1] + strand.rest[1] * s + bend[1] * s * s]
}

export interface LayoutOptions {
  seed: number
  /** 每 100 px² 几根。 */
  density: number
  /** 草长（px）。 */
  length: number
  /** 朝向（弧度，0 为正上，正为偏右）与散布。 */
  facing: number
  spread: number
}

/** 抖动网格布局：一格一根，格内随机；落在河道里的不长。超过 MAX_STRANDS 时放大格子。 */
export function layoutStrands(width: number, height: number, stream: Stream | null, options: LayoutOptions): Strand[] {
  const random = seeded(options.seed)
  const area = Math.max(1, width * height)
  const wanted = Math.min(MAX_STRANDS, Math.max(1, Math.round((area / 100) * options.density)))
  const cell = Math.sqrt(area / wanted)
  const columns = Math.max(1, Math.floor(width / cell))
  const rows = Math.max(1, Math.floor(height / cell))
  const cw = width / columns
  const ch = height / rows
  const strands: Strand[] = []
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const root: Vec = [(column + random()) * cw, (row + random()) * ch]
      const length = options.length * (0.6 + 0.8 * random())
      const angle = options.facing + (random() - 0.5) * 2 * options.spread
      const shade = random()
      if (inStream(stream, height, root)) continue
      // 远处（上方）的草略短，给一点纵深。
      const depth = 0.75 + 0.25 * (root[1] / height)
      const l = length * depth
      strands.push({ root, rest: [Math.sin(angle) * l, -Math.cos(angle) * l], length: l, shade })
    }
  }
  return strands
}

export interface PathOptions {
  /** 两旋翼间距（px）。 */
  span: number
  circulation: number
  core: number
  outflow: number
}

/** 旋翼对中点：横向 8 字（x 一圈、y 两圈），一个周期走完一圈。 */
export function pathPoint(width: number, height: number, t: number): Vec {
  const theta = (TAU * t) / WIND_PERIOD_S
  return [width / 2 + width * 0.34 * Math.sin(theta), height / 2 + height * 0.28 * Math.sin(2 * theta)]
}

/** 时刻 t 的一对旋翼：垂直于航向排开，左右反向旋转。 */
export function rotorPair(width: number, height: number, t: number, options: PathOptions): Vortex[] {
  const theta = (TAU * t) / WIND_PERIOD_S
  const mid = pathPoint(width, height, t)
  // 航向 = 路径导数。
  const hx = width * 0.34 * Math.cos(theta)
  const hy = height * 0.28 * 2 * Math.cos(2 * theta)
  const h = Math.hypot(hx, hy) || 1
  const nx = -hy / h
  const ny = hx / h
  const half = options.span / 2
  const shared = { core: options.core, outflow: options.outflow }
  return [
    { ...shared, center: [mid[0] + nx * half, mid[1] + ny * half], circulation: options.circulation },
    { ...shared, center: [mid[0] - nx * half, mid[1] - ny * half], circulation: -options.circulation },
  ]
}

/** 水面高度（-1..1 左右）：每个涡旋中心向外扩的同心波叠加。着色器里同一个式子。 */
export function rippleHeight(vortices: readonly Vortex[], p: Vec, t: number) {
  let sum = 0
  for (const vortex of vortices) {
    const r = Math.hypot(p[0] - vortex.center[0], p[1] - vortex.center[1])
    sum += Math.sin(TAU * ((r - RIPPLE_SPEED * t) / RIPPLE_WAVELENGTH)) * Math.exp(-r / RIPPLE_DECAY)
  }
  return sum
}

/** 风场网格的格距（CSS px）：GPU 在格点间双线性插值，草再多 CPU 也只算格点。 */
export const WIND_CELL_PX = 6

export function windGridSize(width: number, height: number) {
  return { columns: Math.ceil(width / WIND_CELL_PX) + 1, rows: Math.ceil(height / WIND_CELL_PX) + 1 }
}

/** 一帧的风场网格：格点 (i, j) 在 (i·格距, j·格距)，每点两个数，按行写进 out。 */
export function writeWindGrid(scene: WindScene, t: number, out: Float32Array) {
  const { columns, rows } = windGridSize(scene.width, scene.height)
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < columns; i += 1) {
      const [vx, vy] = windAt(scene, [i * WIND_CELL_PX, j * WIND_CELL_PX], t)
      const k = (j * columns + i) * 2
      out[k] = vx
      out[k + 1] = vy
    }
  }
}

/** 一帧的弯折，按草丝顺序写进 out（每根两个数）。参考实现：组件里同一个式子在着色器里按网格插值的风算。 */
export function writeBends(scene: WindScene, strands: readonly Strand[], t: number, out: Float32Array) {
  for (let i = 0; i < strands.length; i += 1) {
    const strand = strands[i]!
    const tip: Vec = [strand.root[0] + strand.rest[0], strand.root[1] + strand.rest[1]]
    const [bx, by] = bendOf(windAt(scene, tip, t), strand.length)
    out[i * 2] = bx
    out[i * 2 + 1] = by
  }
}
