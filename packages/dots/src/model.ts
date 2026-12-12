// SPDX-License-Identifier: MIT
// 点阵场的纯数学（2026-12-04）：格子怎么排（布局）、点画成什么形（点形）、某一格在某一时刻有多亮（图案，0 到 1）、常用搭配（预设）。不碰画布与 React。
// 思路学自 Dots Engine（dotsengine.dev，Dobroslav Radosavljevič，2026-12-04 读首页与 registry 目录）：「一个引擎，图案 × 布局 × 点形自由组合，再给一层预设」。
// 只读了它公开的件名与分层（引擎 / 渲染器 / 例子），没读也没抄它的代码（许可证页没读到）；下面的公式、字形以外的一切都是本仓库原创。
// 文字用 5×7 字形（font.ts，取自 SmoothUI，MIT）。

import { textToGrid } from './font.ts'

/** 点阵签名：4px 方点、6px 点距（与 @katana-ui/react 的 DotMatrix 同一套）。 */
export const DOT_SIZE = 4
export const DOT_PITCH = 6

/** 格子排成什么形状。 */
export type DotLayout = 'square' | 'rounded' | 'circle' | 'ring' | 'capsule' | 'bar' | 'hex'
export const DOT_LAYOUTS: readonly DotLayout[] = ['square', 'rounded', 'circle', 'ring', 'capsule', 'bar', 'hex']

/** 每个点画成什么形。square 是本系统的点阵签名，默认用它。 */
export type DotShape = 'square' | 'round' | 'diamond' | 'plus' | 'cross' | 'ring' | 'tick' | 'dash'
export const DOT_SHAPES: readonly DotShape[] = ['square', 'round', 'diamond', 'plus', 'cross', 'ring', 'tick', 'dash']

/** 一格：格号、中心位置（CSS 像素）与几套归一化坐标，图案按需取用。 */
export type DotCell = {
  /** 列号、行号。 */
  ix: number
  iy: number
  /** 中心位置（CSS 像素，相对左上角）。 */
  x: number
  y: number
  /** 盒内坐标：左上 (0, 0)，右下 (1, 1)。 */
  u: number
  v: number
  /** 保持纵横比的坐标：中心 0，短边的边缘 ±1。 */
  nx: number
  ny: number
  /** 到中心的距离（同 nx、ny 的单位）。 */
  r: number
  /** 角度：正上方 0，顺时针到 1。 */
  a: number
  /** 沿布局路径的次序，0 到 1：圆与环按角度，条与胶囊从左到右，其余按行来回（蛇形）。 */
  k: number
  /** 在留下的格子里按行从左到右数的序号（wall 按它对应 items）。 */
  index: number
}

export type DotLattice = {
  cells: readonly DotCell[]
  cols: number
  rows: number
  /** 整片的大小（CSS 像素）。 */
  width: number
  height: number
  layout: DotLayout
}

const TAU = Math.PI * 2
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const fract = (x: number) => x - Math.floor(x)
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
const gauss = (d: number, w: number) => Math.exp(-(d * d) / (w * w))

/** 整数哈希到 [0, 1)：同一格、同一种子永远同一个数，截图稳定。 */
export function hash01(a: number, b = 0, seed = 0): number {
  let h =
    Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(seed + 1, 0x27d4eb2f)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  h = Math.imul(h, 0x297a2d39)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}

/** 按布局把格子排出来。cols、rows 至少 1；hex 的行距是点距的 √3/2，奇数行错开半格。 */
export function buildLattice(layout: DotLayout, cols: number, rows: number, pitch = DOT_PITCH): DotLattice {
  const c = Math.max(1, Math.round(cols))
  const rw = Math.max(1, Math.round(rows))
  const hex = layout === 'hex'
  const rowPitch = hex ? pitch * (Math.sqrt(3) / 2) : pitch
  const width = (c + (hex && rw > 1 ? 0.5 : 0)) * pitch
  const height = (rw - 1) * rowPitch + pitch
  const cx = (c - 1) / 2
  const cy = (rw - 1) / 2
  const half = Math.max((Math.min(c, rw) - 1) / 2, 0.5)
  const cells: DotCell[] = []
  for (let iy = 0; iy < rw; iy++) {
    for (let ix = 0; ix < c; ix++) {
      const shift = hex && iy % 2 === 1 ? 0.5 : 0
      const gx = ix + shift
      const nx = (gx - cx - (hex ? 0.25 : 0)) / half
      const ny = ((iy - cy) * (rowPitch / pitch)) / half
      const r = Math.hypot(nx, ny)
      if (!inside(layout, nx, ny, r, c, rw, half)) continue
      const a = fract(Math.atan2(nx, -ny) / TAU)
      cells.push({
        ix,
        iy,
        x: (gx + 0.5) * pitch,
        y: iy * rowPitch + pitch / 2,
        u: c > 1 ? ix / (c - 1) : 0.5,
        v: rw > 1 ? iy / (rw - 1) : 0.5,
        nx,
        ny,
        r,
        a,
        k: 0,
        index: cells.length,
      })
    }
  }
  // 路径次序：圆、环按角度；条、胶囊从左到右；其余按行来回（蛇形），让 snake、fill 在每种布局上都顺着走。
  const order =
    layout === 'circle' || layout === 'ring'
      ? (cell: DotCell) => cell.a
      : layout === 'bar' || layout === 'capsule'
        ? (cell: DotCell) => cell.ix + cell.iy / (rw + 1)
        : (cell: DotCell) => cell.iy * c + (cell.iy % 2 === 0 ? cell.ix : c - 1 - cell.ix)
  const sorted = cells.toSorted((p, q) => order(p) - order(q))
  const last = Math.max(sorted.length - 1, 1)
  sorted.forEach((cell, index) => {
    cell.k = index / last
  })
  return { cells, cols: c, rows: rw, width, height, layout }
}

function inside(layout: DotLayout, nx: number, ny: number, r: number, cols: number, rows: number, half: number) {
  switch (layout) {
    case 'circle':
      return r <= 1.08
    case 'ring':
      return r <= 1.08 && r >= 0.56
    case 'rounded': {
      // 圆角矩形：角上切掉半径为短边 35% 的一块。
      const ex = Math.max(0, Math.abs(nx) - ((cols - 1) / 2 / half - 0.7))
      const ey = Math.max(0, Math.abs(ny) - ((rows - 1) / 2 / half - 0.7))
      return Math.hypot(ex, ey) <= 0.78
    }
    case 'capsule': {
      // 两头半圆的跑道：沿长边的直段长度是长短边之差。
      const longX = cols >= rows
      const along = Math.max(0, Math.abs(longX ? nx : ny) - Math.abs(cols - rows) / 2 / half)
      return Math.hypot(along, longX ? ny : nx) <= 1.08
    }
    case 'hex': {
      // 尖顶六边形：|y| 与 |x|·√3/2 + |y|/2 都不超过 1。
      const ax = Math.abs(nx)
      const ay = Math.abs(ny)
      return ay <= 1.04 && ax * 0.866 + ay * 0.5 <= 1.04
    }
    default:
      return true
  }
}

/** 图案的输入：除了时间，还有进度、电平、文字与种子。 */
export type FieldInput = {
  /** 进度 0 到 1；fill、progress 用它，不给就是不定长的循环。 */
  value?: number
  /** 电平 0 到 1；equalizer、pulse 跟它走。 */
  level?: number
  /** text 图案的文字。 */
  text?: string
  /** bars、line 的序列（一维），或 matrix 的格子（二维，行优先）。 */
  data?: readonly number[] | readonly (readonly number[])[]
  /** data 的取值范围 [低, 高]；不给按数据自己的最小、最大（含 0）算。 */
  range?: readonly [number, number]
  /** wall 图案：每格一个状态（按行从左到右排）。 */
  items?: readonly DotStatusItem[]
  seed: number
}

/** 状态墙的一格：一路连接、一个 bot、一个数据源。flash 每加一就闪一下（成交、重连这类事件）。 */
export type DotStatusItem = { status: DotStatus; flash?: number }
export type DotStatus = 'ok' | 'info' | 'warn' | 'danger' | 'idle' | 'off'

/** 有状态的图案（生命游戏、文字）在这里放自己的东西；每个实例一份。 */
export type PatternRuntime = {
  /** ticker：每个字最近一次变化的时刻与方向（1 涨、-1 跌、0 只是变了）。 */
  charAt?: number[]
  charDir?: number[]
  flashSeen?: number[]
  flashAt?: number[]
  grid?: Uint8Array
  prev?: Uint8Array
  generation?: number
  lastStep?: number
  glyph?: number[][]
  glyphText?: string
}

/** 一个图案的定义；自己写图案用 definePattern 包一下，直接传给 DotField 的 pattern。 */
export type PatternDef = {
  /** 这一格在 t 秒（从图案生效起算，已乘过速度）时有多亮，0 到 1。 */
  at: (cell: DotCell, t: number, input: FieldInput, lattice: DotLattice, run: PatternRuntime) => number
  /** 每帧在逐格取值前调一次（有状态的图案在这里推进）。 */
  tick?: (t: number, input: FieldInput, lattice: DotLattice, run: PatternRuntime) => void
  /** 减少动态（prefers-reduced-motion）与截图时停在哪一刻：挑一个读得出这个图案的画面。 */
  still: number
  /** 这一格用第几号颜色：0 是组件的主色（或 palette），1 起对应 colors。不写就全用主色。 */
  hue?: (cell: DotCell, t: number, input: FieldInput, lattice: DotLattice, run: PatternRuntime) => number
  /** hue 1 起对应的默认颜色（组件的 colors 属性可以盖掉）。 */
  colors?: readonly string[]
}

const HOT_SPOTS = [
  { radius: 0.55, speed: 2.1, phase: 0, spread: 0.42 },
  { radius: 0.35, speed: -1.6, phase: 2.2, spread: 0.36 },
  { radius: 0.75, speed: 1.1, phase: 4.1, spread: 0.34 },
] as const

/** 心电图的一拍：x 在 0 到 1，返回 v（0 上 1 下）。几个高斯叠出 P 波、QRS、T 波；数是自己调的。 */
function ecg(x: number): number {
  return (
    0.62 -
    0.07 * gauss(x - 0.3, 0.035) +
    0.08 * gauss(x - 0.45, 0.012) -
    0.5 * gauss(x - 0.48, 0.014) +
    0.22 * gauss(x - 0.51, 0.012) -
    0.12 * gauss(x - 0.66, 0.045)
  )
}

/** 一格到折线的最短距离（nx、ny 单位）。 */
function distanceToPolyline(px: number, py: number, points: readonly (readonly [number, number])[], reveal: number) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  let budget = lengths.reduce((s, l) => s + l, 0) * clamp01(reveal)
  let best = Infinity
  for (let i = 0; i < lengths.length && budget > 0; i++) {
    const [ax, ay] = points[i]
    const [bx, by] = points[i + 1]
    const part = Math.min(1, budget / lengths[i])
    budget -= lengths[i]
    const ex = ax + (bx - ax) * part
    const ey = ay + (by - ay) * part
    const dx = ex - ax
    const dy = ey - ay
    const len2 = dx * dx + dy * dy || 1e-9
    const s = clamp01(((px - ax) * dx + (py - ay) * dy) / len2)
    best = Math.min(best, Math.hypot(px - (ax + dx * s), py - (ay + dy * s)))
  }
  return best
}

/** 线宽：大约一格半（换成 nx、ny 单位），小盘也读得出。 */
const stroke = (lattice: DotLattice) => 0.75 / Math.max((Math.min(lattice.cols, lattice.rows) - 1) / 2, 0.5)

const CHECK: readonly (readonly [number, number])[] = [
  [-0.62, 0.02],
  [-0.18, 0.46],
  [0.62, -0.42],
]
const CROSS_A: readonly (readonly [number, number])[] = [
  [-0.55, -0.55],
  [0.55, 0.55],
]
const CROSS_B: readonly (readonly [number, number])[] = [
  [0.55, -0.55],
  [-0.55, 0.55],
]

const LIFE_STEP = 0.14
const LIFE_MAX_GENERATIONS = 160

function seedLife(lattice: DotLattice, seed: number, round: number): Uint8Array {
  const grid = new Uint8Array(lattice.cols * lattice.rows)
  for (let i = 0; i < grid.length; i++) grid[i] = hash01(i, round, seed) < 0.32 ? 1 : 0
  return grid
}

function stepLife(grid: Uint8Array, cols: number, rows: number): Uint8Array {
  const next = new Uint8Array(grid.length)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let n = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue
          // 环面：左右、上下接起来，小盘上也不会很快死光。
          n += grid[((y + dy + rows) % rows) * cols + ((x + dx + cols) % cols)]
        }
      const alive = grid[y * cols + x] === 1
      next[y * cols + x] = n === 3 || (alive && n === 2) ? 1 : 0
    }
  }
  return next
}

/** 把一维序列重采样成 n 个：长的按桶取平均，短的按最近的拉伸。 */
export function resampleSeries(data: readonly number[], n: number): number[] {
  const clean = data.map((x) => (Number.isFinite(x) ? x : 0))
  if (clean.length === 0) return Array.from({ length: n }, () => 0)
  return Array.from({ length: n }, (_, i) => {
    if (clean.length <= n) return clean[Math.min(clean.length - 1, Math.floor((i * clean.length) / n))]
    const from = Math.floor((i * clean.length) / n)
    const to = Math.max(from + 1, Math.floor(((i + 1) * clean.length) / n))
    let sum = 0
    for (let j = from; j < to; j++) sum += clean[j]
    return sum / (to - from)
  })
}

type Scaled = { values: number[]; lo: number; hi: number; diverging: boolean }

/** 序列的取值范围：给了 range 用它，否则数据的最小、最大（includeZero 时把 0 包进去）；跨过 0 就算「有正有负」。 */
function scaleSeries(
  input: FieldInput,
  n: number,
  run: PatternRuntime & { scaled?: Scaled; scaledKey?: unknown },
  includeZero = true,
): Scaled {
  const key = input.data
  if (run.scaled && run.scaledKey === key && run.scaled.values.length === n) return run.scaled
  const flat = Array.isArray(input.data?.[0]) ? (input.data as number[][]).flat() : ((input.data ?? []) as number[])
  const values = resampleSeries(flat, n)
  // bars 要有零轴，把 0 包进去；line 只看数据自己的高低（价格贴在顶上读不出起伏）。
  const min = Math.min(...values)
  const max = Math.max(...values)
  const lo = input.range?.[0] ?? (includeZero ? Math.min(0, min) : min)
  const hi = input.range?.[1] ?? (includeZero ? Math.max(0, max) : max)
  run.scaled = { values, lo, hi: hi === lo ? lo + 1 : hi, diverging: lo < 0 && hi > 0 }
  run.scaledKey = key
  return run.scaled
}

/** 值在格子里的行位置 v（0 顶 1 底）。 */
const rowOf = (x: number, s: Scaled) => 1 - (x - s.lo) / (s.hi - s.lo)

function matrixAt(input: FieldInput, cell: DotCell, lattice: DotLattice): number | undefined {
  const grid = input.data
  if (!grid || !Array.isArray(grid[0])) return undefined
  const rows = grid as readonly (readonly number[])[]
  const r = rows[Math.min(rows.length - 1, Math.floor((cell.iy * rows.length) / lattice.rows))]
  const x = r?.[Math.min(r.length - 1, Math.floor((cell.ix * r.length) / lattice.cols))]
  return Number.isFinite(x) ? x : undefined
}

const rangeCache = new WeakMap<object, readonly [number, number]>()
function matrixRange(input: FieldInput): readonly [number, number] {
  if (input.range) return input.range
  const grid = input.data
  if (!grid) return [0, 1]
  const hit = rangeCache.get(grid)
  if (hit) return hit
  const flat = (grid as readonly (readonly number[])[]).flat().filter(Number.isFinite)
  const range = [Math.min(...flat), Math.max(...flat)] as const
  rangeCache.set(grid, range)
  return range
}

const nodeCache = new Map<number, (readonly [number, number])[]>()
/** 思考图案的节点：6 个，落在半径 0.75 以内，按种子定。 */
function synapseNodes(seed: number) {
  const hit = nodeCache.get(seed)
  if (hit) return hit
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const angle = hash01(i, 1, seed) * TAU
    const radius = 0.25 + 0.5 * hash01(i, 2, seed)
    return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const
  })
  nodeCache.set(seed, nodes)
  return nodes
}

/** 字符串里的数（去掉逗号、货币符号）；没有就是 0。 */
function numeric(text: string): number {
  const n = Number.parseFloat(text.replace(/[^0-9.+-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** 字符串哈希（FNV-1a，32 位）。 */
export function stringHash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return h >>> 0
}

function calendarAt(input: FieldInput, cell: DotCell): number | undefined {
  const days = input.data as readonly number[] | undefined
  if (!days || Array.isArray(days[0])) return undefined
  const x = days[cell.ix * 7 + cell.iy]
  return Number.isFinite(x) ? x : undefined
}

const calendarCache = new WeakMap<object, readonly [number, number]>()
function calendarRange(input: FieldInput): readonly [number, number] {
  if (input.range) return input.range
  const days = input.data as readonly number[] | undefined
  if (!days) return [0, 1]
  const hit = calendarCache.get(days)
  if (hit) return hit
  const clean = days.filter(Number.isFinite)
  const range = [Math.min(0, ...clean), Math.max(0, ...clean)] as const
  calendarCache.set(days, range)
  return range
}

const STATUS_HUE: Readonly<Record<DotStatus, number>> = { ok: 1, warn: 2, danger: 3, info: 4, idle: 5, off: 5 }

/** 内置图案。名字照它表达的事，不照长相：组件与文档站按这些名字给。 */
export const DOT_PATTERNS = {
  // —— 等待（不定长）——
  pulse: {
    still: 0.4,
    at: (cell, t, input) => {
      const base = input.level ?? 0.5 + 0.5 * Math.sin((t * TAU) / 1.6)
      return 0.25 + 0.75 * base * (1 - 0.25 * Math.min(cell.r, 1))
    },
  },
  breathe: {
    still: 0.6,
    at: (cell, t) => (0.5 + 0.5 * Math.sin(t * 2.4 - cell.r * 2.2)) * (1 - 0.35 * Math.min(cell.r, 1.2)),
  },
  ripple: {
    still: 0.5,
    at: (cell, t) =>
      Math.pow(Math.max(0, Math.cos((cell.r * 1.1 - t * 0.7) * TAU)), 8) * (1 - 0.4 * Math.min(cell.r, 1)),
  },
  spinner: {
    still: 0.3,
    at: (cell, t, _input, lattice) => {
      if (lattice.layout !== 'ring' && cell.r < 0.4) return 0
      const behind = fract(t * 0.9 - cell.a)
      return Math.pow(1 - behind, 3)
    },
  },
  orbit: {
    still: 0.7,
    at: (cell, t) => {
      let sum = 0
      for (const spot of HOT_SPOTS) {
        const angle = spot.phase + t * spot.speed
        sum += gauss(
          Math.hypot(cell.nx - Math.cos(angle) * spot.radius, cell.ny - Math.sin(angle) * spot.radius),
          spot.spread,
        )
      }
      return clamp01(sum)
    },
  },
  radar: {
    still: 1.2,
    at: (cell, t, input) => {
      const behind = fract(t * 0.5 - cell.a)
      const sweep = Math.pow(1 - behind, 6)
      // 回波：少数格被扫过后亮一会儿再慢慢暗。
      const blip = hash01(cell.ix, cell.iy, input.seed) < 0.07 && cell.r > 0.2 ? Math.pow(1 - behind, 1.4) : 0
      return Math.max(sweep, blip, cell.r > 0.97 ? 0.18 : 0)
    },
  },
  scan: {
    still: 0.3,
    at: (cell, t) => {
      const head = fract(t * 0.45) * 1.3 - 0.15
      const d = head - cell.v
      return d < 0 ? gauss(d, 0.06) : Math.max(gauss(d, 0.06), Math.exp(-d * 9) * 0.45)
    },
  },
  wave: {
    still: 0.2,
    at: (cell, t) => gauss(cell.v - (0.5 + 0.36 * Math.sin(cell.u * TAU * 1.2 - t * 3)), 0.09),
  },
  spiral: {
    still: 0.4,
    at: (cell, t) => Math.pow(Math.max(0, Math.cos(fract(cell.a * 2 + cell.r * 0.8 - t * 0.5) * TAU)), 4),
  },
  helix: {
    still: 0.25,
    at: (cell, t) => {
      const phase = cell.u * TAU * 1.4 + t * 3
      const depth = Math.cos(phase)
      const front = gauss(cell.v - (0.5 + 0.36 * Math.sin(phase)), 0.08) * (0.6 + 0.4 * depth)
      const back = gauss(cell.v - (0.5 - 0.36 * Math.sin(phase)), 0.08) * (0.6 - 0.4 * depth)
      return Math.max(front, back)
    },
  },
  snake: {
    still: 0.5,
    at: (cell, t) => {
      const behind = fract(fract(t * 0.32) - cell.k)
      return behind < 0.22 ? Math.pow(1 - behind / 0.22, 1.5) : 0
    },
  },
  bounce: {
    still: 0.25,
    at: (cell, t, _input, lattice) => {
      const bx = 0.5 + 0.38 * Math.sin(t * 1.7)
      const by = 0.88 - 0.76 * Math.abs(Math.sin(t * 3))
      const dx = (cell.u - bx) * (lattice.cols - 1)
      const dy = (cell.v - by) * (lattice.rows - 1)
      return Math.exp(-(dx * dx + dy * dy) / 1.4)
    },
  },
  typing: {
    still: 0.35,
    at: (cell, t, _input, lattice) => {
      let best = 0
      for (let i = 0; i < 3; i++) {
        const dx = (cell.u - (0.22 + i * 0.28)) * (lattice.cols - 1)
        const dy = (cell.v - 0.5) * (lattice.rows - 1)
        const lit = 0.3 + 0.7 * Math.max(0, Math.sin((t * TAU) / 1.2 - i * 0.7))
        best = Math.max(best, Math.exp(-(dx * dx + dy * dy) / 0.9) * lit)
      }
      return best
    },
  },
  // —— 数据感（流、电平、实时）——
  equalizer: {
    still: 0.6,
    at: (cell, t, input) => {
      const h0 = hash01(cell.ix, 7, input.seed)
      const h1 = hash01(cell.ix, 13, input.seed)
      const swing = 0.5 + 0.25 * Math.sin(t * (2.2 + h0 * 3) + h1 * 10) + 0.25 * Math.sin(t * (4.1 + h1 * 2) + h0 * 6)
      const height = 0.12 + 0.88 * swing * (input.level ?? 1)
      const fromBottom = 1 - cell.v
      if (fromBottom > height + 1e-6) return 0
      return height - fromBottom < 0.15 ? 1 : 0.7
    },
  },
  rain: {
    still: 0.8,
    at: (cell, t, input) => {
      const speed = 0.5 + hash01(cell.ix, 3, input.seed) * 0.7
      const head = fract(t * speed * 0.55 + hash01(cell.ix, 5, input.seed)) * 1.5 - 0.2
      const d = head - cell.v
      return d >= 0 && d < 0.4 ? Math.pow(1 - d / 0.4, 2) : 0
    },
  },
  sparkle: {
    still: 0.9,
    at: (cell, t, input) => {
      const period = 1 + hash01(cell.ix, cell.iy, input.seed) * 1.4
      const local = fract(t / period + hash01(cell.iy, cell.ix, input.seed + 1))
      return local < 0.16 ? Math.sin((local / 0.16) * Math.PI) : 0
    },
  },
  plasma: {
    still: 0.5,
    at: (cell, t) => {
      const s =
        Math.sin(cell.nx * 2.6 + t) +
        Math.sin(cell.ny * 2.9 - t * 1.3) +
        Math.sin((cell.nx + cell.ny) * 2 + t * 0.7) +
        Math.sin(cell.r * 3.6 - t * 1.6)
      return Math.pow(clamp01(0.5 + s / 8), 2.2)
    },
  },
  metaballs: {
    still: 1.1,
    at: (cell, t) => {
      let sum = 0
      for (let i = 0; i < 3; i++) {
        const bx = 0.55 * Math.sin(t * (0.9 + i * 0.35) + i * 2.1)
        const by = 0.55 * Math.cos(t * (1.1 + i * 0.27) + i * 1.3)
        sum += 0.11 / ((cell.nx - bx) ** 2 + (cell.ny - by) ** 2 + 0.02)
      }
      return smooth(0.85, 1.6, sum)
    },
  },
  heartbeat: {
    still: 1.5,
    at: (cell, t, _input, lattice) => {
      // 扫描式心电：光标从左往右走，身后的迹慢慢暗；陡的那几笔按「相邻两格之间穿过这一行」点亮，竖线不断。
      const cursor = fract(t * 0.45)
      const age = fract(cursor - cell.u)
      const halfStep = 0.5 / Math.max(lattice.cols - 1, 1)
      const y0 = ecg(cell.u - halfStep)
      const y1 = ecg(cell.u + halfStep)
      const rowHalf = 0.5 / Math.max(lattice.rows - 1, 1)
      const lo = Math.min(y0, y1) - rowHalf
      const hi = Math.max(y0, y1) + rowHalf
      if (cell.v < lo || cell.v > hi) return 0
      return age < 0.04 ? 1 : Math.pow(1 - age, 2.2)
    },
  },
  life: {
    still: 2.5,
    tick: (t, input, lattice, run) => {
      if (!run.grid || run.grid.length !== lattice.cols * lattice.rows || t < (run.lastStep ?? 0)) {
        run.grid = seedLife(lattice, input.seed, 0)
        run.prev = run.grid
        run.generation = 0
        run.lastStep = 0
      }
      while (t - (run.lastStep ?? 0) >= LIFE_STEP) {
        run.lastStep = (run.lastStep ?? 0) + LIFE_STEP
        run.generation = (run.generation ?? 0) + 1
        const next = stepLife(run.grid, lattice.cols, lattice.rows)
        const alive = next.reduce((s, x) => s + x, 0)
        const stuck = next.every((x, i) => x === run.prev?.[i])
        run.prev = run.grid
        // 死光、卡住（两代循环）或跑够了：换一盘新的。
        run.grid =
          alive < 3 || stuck || run.generation > LIFE_MAX_GENERATIONS
            ? seedLife(lattice, input.seed, Math.round(run.lastStep / LIFE_STEP))
            : next
        if (run.grid !== next) run.generation = 0
      }
    },
    at: (cell, _t, _input, lattice, run) => {
      const index = cell.iy * lattice.cols + cell.ix
      return run.grid?.[index] ? 1 : run.prev?.[index] ? 0.3 : 0
    },
  },
  // —— 直接喂数据（data / range）——
  bars: {
    still: 0,
    colors: ['var(--k-tone-up-foreground)', 'var(--k-tone-down-foreground)'],
    at: (cell, _t, input, lattice, run) => {
      const s = scaleSeries(input, lattice.cols, run)
      const x = s.values[cell.ix]
      const zero = rowOf(0, s)
      const top = rowOf(x, s)
      const half = 0.5 / Math.max(lattice.rows - 1, 1)
      const lo = Math.min(zero, top) - half
      const hi = Math.max(zero, top) + half
      if (cell.v < lo || cell.v > hi) return s.diverging && Math.abs(cell.v - zero) <= half ? 0.22 : 0
      // 柱顶最亮，柱身稍暗，读得出高度。
      return Math.abs(cell.v - top) <= half ? 1 : 0.75
    },
    hue: (cell, _t, input, lattice, run) => {
      const s = scaleSeries(input, lattice.cols, run)
      return s.diverging ? (s.values[cell.ix] >= 0 ? 1 : 2) : 0
    },
  },
  line: {
    still: 0,
    colors: ['var(--k-tone-up-foreground)', 'var(--k-tone-down-foreground)'],
    at: (cell, _t, input, lattice, run) => {
      const s = scaleSeries(input, lattice.cols, run, false)
      const y = rowOf(s.values[cell.ix], s)
      // 跟左右两列的中点连起来：陡的地方竖着连上，不断线。
      const left = rowOf(s.values[Math.max(0, cell.ix - 1)], s)
      const right = rowOf(s.values[Math.min(lattice.cols - 1, cell.ix + 1)], s)
      const half = 0.5 / Math.max(lattice.rows - 1, 1)
      const lo = Math.min(y, (y + left) / 2, (y + right) / 2) - half
      const hi = Math.max(y, (y + left) / 2, (y + right) / 2) + half
      if (cell.v >= lo && cell.v <= hi) return 1
      // 线下（或零轴到线之间）铺一层淡的面。
      const zero = s.diverging ? rowOf(0, s) : 1
      return cell.v > Math.min(y, zero) && cell.v < Math.max(y, zero) ? 0.16 : 0
    },
    hue: (cell, _t, input, lattice, run) => {
      const s = scaleSeries(input, lattice.cols, run, false)
      return s.diverging ? (s.values[cell.ix] >= 0 ? 1 : 2) : 0
    },
  },
  matrix: {
    still: 0,
    colors: ['var(--k-tone-up-foreground)', 'var(--k-tone-down-foreground)'],
    at: (cell, _t, input, lattice) => {
      const x = matrixAt(input, cell, lattice)
      if (x === undefined) return 0
      const [lo, hi] = matrixRange(input)
      if (lo < 0) return Math.min(1, Math.abs(x) / Math.max(Math.abs(lo), Math.abs(hi), 1e-9))
      return clamp01((x - lo) / (hi - lo || 1))
    },
    hue: (cell, _t, input, lattice) => {
      const [lo] = matrixRange(input)
      return lo < 0 ? ((matrixAt(input, cell, lattice) ?? 0) >= 0 ? 1 : 2) : 0
    },
  },
  wall: {
    still: 0.2,
    colors: [
      'var(--k-status-ok-foreground)',
      'var(--k-status-warn-foreground)',
      'var(--k-status-danger-foreground)',
      'var(--k-status-info-foreground)',
      'var(--k-content-tertiary-foreground)',
    ],
    tick: (t, input, _lattice, run) => {
      const items = input.items ?? []
      run.flashSeen ??= []
      run.flashAt ??= []
      for (let i = 0; i < items.length; i++) {
        const flash = items[i].flash ?? 0
        if (run.flashSeen[i] === undefined) run.flashSeen[i] = flash
        else if (flash !== run.flashSeen[i]) {
          run.flashSeen[i] = flash
          run.flashAt[i] = t
        }
      }
    },
    at: (cell, t, input, lattice, run) => {
      const index = cell.index
      const item = input.items?.[index]
      if (!item) return 0
      const since = t - (run.flashAt?.[index] ?? -Infinity)
      const flash = since >= 0 && since < 0.5 ? 1 - since / 0.5 : 0
      const base =
        item.status === 'danger'
          ? fract(t * 2) < 0.5
            ? 1
            : 0.3
          : item.status === 'warn'
            ? 0.55 + 0.45 * Math.sin(t * 3) ** 2
            : item.status === 'ok' || item.status === 'info'
              ? 0.6
              : item.status === 'idle'
                ? 0.25
                : 0
      return Math.max(base, flash)
    },
    hue: (cell, _t, input) => STATUS_HUE[input.items?.[cell.index]?.status ?? 'off'],
  },
  // —— 进度（给 value 就是确定的，不给就循环）——
  fill: {
    still: 0.6,
    at: (cell, t, input, lattice) => {
      const p = input.value === undefined ? fract(t * 0.28) * 1.15 : clamp01(input.value)
      const step = 1 / Math.max(lattice.cells.length - 1, 1)
      if (cell.k <= p - step) return 1
      if (cell.k <= p) return 0.55 + 0.45 * Math.sin(t * 9) ** 2
      return 0
    },
  },
  progress: {
    still: 0.6,
    at: (cell, t, input, lattice) => {
      const p = input.value === undefined ? fract(t * 0.3) * 1.15 : clamp01(input.value)
      const col = 1 / Math.max(lattice.cols - 1, 1)
      if (cell.u <= p - col) return 0.85
      if (cell.u <= p + 1e-9) return 1
      return 0
    },
  },
  // —— 读数与身份 ——
  ticker: {
    // 跳动的读数：靠右对齐；某几位变了，那几位先乱码约 0.18 秒（解码），再按涨跌色亮 0.6 秒，然后回到主色。
    still: 0,
    colors: ['var(--k-tone-up-foreground)', 'var(--k-tone-down-foreground)'],
    tick: (t, input, _lattice, run) => {
      const text = input.text ?? ''
      if (run.glyphText === text && run.glyph) return
      const prev = run.glyphText
      const dir = prev === undefined ? 0 : Math.sign(numeric(text) - numeric(prev))
      // 靠右对齐比：第 i 位对上旧串里同样离右边多远的那一位；变了记下此刻与方向，没变就沿用旧的记录。
      const shift = prev === undefined ? 0 : prev.length - text.length
      const oldAt = run.charAt ?? []
      const oldDir = run.charDir ?? []
      run.charAt = Array.from(text, (ch, i) =>
        prev === undefined ? -Infinity : prev[i + shift] === ch ? (oldAt[i + shift] ?? -Infinity) : t,
      )
      run.charDir = Array.from(text, (ch, i) =>
        prev !== undefined && prev[i + shift] !== ch ? dir : (oldDir[i + shift] ?? 0),
      )
      run.glyph = textToGrid(text)
      run.glyphText = text
    },
    at: (cell, t, input, lattice, run) => {
      const glyph = run.glyph
      if (!glyph) return 0
      const width = glyph[0]?.length ?? 0
      const gx = cell.ix - (lattice.cols - width)
      const gy = cell.iy - Math.floor((lattice.rows - glyph.length) / 2)
      if (gy < 0 || gy >= glyph.length || gx < 0 || gx >= width) return 0
      const char = Math.floor(gx / 6)
      const since = t - (run.charAt?.[char] ?? -Infinity)
      // 解码：刚变的那位先放随机点。
      if (since >= 0 && since < 0.18 && gx % 6 !== 5)
        return hash01(cell.ix * 31 + Math.floor(since * 40), cell.iy, input.seed) < 0.45 ? 0.9 : 0
      if (!glyph[gy][gx]) return 0
      return since >= 0 && since < 0.6 ? 1 : 0.85
    },
    hue: (cell, t, _input, lattice, run) => {
      const width = run.glyph?.[0]?.length ?? 0
      const gx = cell.ix - (lattice.cols - width)
      if (gx < 0) return 0
      const char = Math.floor(gx / 6)
      const since = t - (run.charAt?.[char] ?? -Infinity)
      const dir = run.charDir?.[char] ?? 0
      return since >= 0 && since < 0.6 && dir !== 0 ? (dir > 0 ? 1 : 2) : 0
    },
  },
  identicon: {
    // 身份图标：按 text（id）哈希出一个左右对称的图形，同一个 id 永远同一个样子。
    still: 0,
    at: (cell, _t, input, lattice) => {
      const half = Math.ceil(lattice.cols / 2)
      const col = cell.ix < half ? cell.ix : lattice.cols - 1 - cell.ix
      return hash01(stringHash(input.text ?? ''), cell.iy * half + col, 7) < 0.5 ? 1 : 0
    },
  },
  calendar: {
    // 日历热力：一列一周、一行一天（cols 周 × 7 行），data 按天从旧到新；有正有负按涨跌两色，深浅按大小。
    still: 0,
    colors: ['var(--k-tone-up-foreground)', 'var(--k-tone-down-foreground)'],
    at: (cell, _t, input) => {
      const x = calendarAt(input, cell)
      if (x === undefined) return 0
      const [lo, hi] = calendarRange(input)
      if (lo < 0) return 0.15 + 0.85 * Math.min(1, Math.abs(x) / Math.max(Math.abs(lo), Math.abs(hi), 1e-9))
      return 0.15 + 0.85 * clamp01((x - lo) / (hi - lo || 1))
    },
    hue: (cell, _t, input) => {
      const [lo] = calendarRange(input)
      const x = calendarAt(input, cell)
      return lo < 0 && x !== undefined ? (x >= 0 ? 1 : 2) : 0
    },
  },
  // —— Agent 专用 ——
  synapse: {
    // 思考：几个节点之间有火花来回跳，路过的连线短暂亮一下。节点位置按种子定。
    still: 0.9,
    at: (cell, t, input) => {
      const nodes = synapseNodes(input.seed)
      let v = 0
      for (const [x, y] of nodes) v = Math.max(v, 0.4 * gauss(Math.hypot(cell.nx - x, cell.ny - y), 0.13))
      for (let k = 0; k < 3; k++) {
        const phase = t / 0.62 + k * 0.37
        const hop = Math.floor(phase)
        const local = fract(phase)
        const a = nodes[Math.floor(hash01(hop, k, input.seed) * nodes.length)]
        let b = nodes[Math.floor(hash01(hop, k + 9, input.seed) * nodes.length)]
        if (a === b) b = nodes[(nodes.indexOf(a) + 1) % nodes.length]
        const e = local * local * (3 - 2 * local)
        const px = a[0] + (b[0] - a[0]) * e
        const py = a[1] + (b[1] - a[1]) * e
        v = Math.max(v, gauss(Math.hypot(cell.nx - px, cell.ny - py), 0.17))
        // 连线：跳的这一段淡淡地亮着，跳完消失。
        const dx = b[0] - a[0]
        const dy = b[1] - a[1]
        const len2 = dx * dx + dy * dy || 1e-9
        const s = clamp01(((cell.nx - a[0]) * dx + (cell.ny - a[1]) * dy) / len2)
        const d = Math.hypot(cell.nx - (a[0] + dx * s), cell.ny - (a[1] + dy * s))
        if (d < 0.09 && s <= e) v = Math.max(v, 0.22 * (1 - local))
      }
      return v
    },
  },
  plan: {
    // 规划：像在写清单，一行一行从左往右填，每行左边一个圆点；写满一轮重来。
    still: 2.2,
    at: (cell, t, input, lattice) => {
      const lines = Math.max(1, Math.floor((lattice.rows + 1) / 3))
      const line = Math.floor(cell.iy / 3)
      if (cell.iy % 3 !== Math.min(1, lattice.rows - 1) % 3 || line >= lines) return 0
      const slot = 0.8
      const local = (t % (lines * slot + 0.8)) / slot - line
      if (cell.ix === 0) return local > 0 ? 1 : 0.25
      const width = 0.45 + 0.55 * hash01(line, 3, input.seed)
      const p = clamp01(local) * width
      return cell.u <= p ? 0.85 : 0
    },
  },
  ask: {
    // 等用户确认：中间一个问号，慢慢明暗。
    still: 0.4,
    tick: (_t, _input, _lattice, run) => {
      if (run.glyphText !== '?') {
        run.glyph = textToGrid('?')
        run.glyphText = '?'
      }
    },
    at: (cell, t, _input, lattice, run) => {
      const glyph = run.glyph
      if (!glyph) return 0
      const gx = cell.ix - Math.floor((lattice.cols - glyph[0].length) / 2)
      const gy = cell.iy - Math.floor((lattice.rows - glyph.length) / 2)
      const on = gy >= 0 && gy < glyph.length && gx >= 0 && gx < glyph[0].length && glyph[gy][gx] === 1
      return on ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3)) : 0
    },
  },
  stop: {
    // 已取消：中间一个实心方块，不动。
    still: 0,
    // 环形没有中间：整圈常亮一半。
    at: (cell, _t, _input, lattice) =>
      lattice.layout === 'ring' ? 0.55 : Math.abs(cell.nx) <= 0.42 && Math.abs(cell.ny) <= 0.42 ? 0.8 : 0,
  },
  // —— 结果 ——
  check: {
    still: 1,
    at: (cell, t, _input, lattice) => {
      const d = distanceToPolyline(cell.nx, cell.ny, CHECK, t * 2.2)
      return d <= stroke(lattice) ? 1 : 0
    },
  },
  cross: {
    still: 1,
    at: (cell, t, _input, lattice) => {
      // 出错：画出来后左右抖一下（约 0.4 秒停住），之后不再动。
      const shake = Math.sin(t * 38) * 0.09 * Math.max(0, 1 - t * 2.5)
      const x = cell.nx - shake
      const reveal = t * 3
      const d = Math.min(
        distanceToPolyline(x, cell.ny, CROSS_A, reveal),
        distanceToPolyline(x, cell.ny, CROSS_B, reveal - 1),
      )
      return d <= stroke(lattice) ? 1 : 0
    },
  },
  // —— 文字（站牌、时钟、读数）——
  text: {
    still: 0,
    tick: (_t, input, _lattice, run) => {
      const text = input.text ?? ''
      if (run.glyph && run.glyphText === text) return
      run.glyph = textToGrid(text)
      run.glyphText = text
    },
    at: (cell, t, _input, lattice, run) => {
      const glyph = run.glyph
      if (!glyph) return 0
      const height = glyph.length
      const width = glyph[0]?.length ?? 0
      const top = Math.floor((lattice.rows - height) / 2)
      // 放得下就居中不动；放不下就从右往左滚（每秒 8 格），首尾留一屏空。
      const offset =
        width <= lattice.cols
          ? -Math.floor((lattice.cols - width) / 2)
          : (Math.floor(t * 8) % (width + lattice.cols)) - lattice.cols
      const gx = cell.ix + offset
      const gy = cell.iy - top
      return gy >= 0 && gy < height && gx >= 0 && gx < width && glyph[gy][gx] ? 1 : 0
    },
  },
} satisfies Record<string, PatternDef>

export type DotPattern = keyof typeof DOT_PATTERNS
export const DOT_PATTERN_NAMES = Object.keys(DOT_PATTERNS) as DotPattern[]

/** 内置图案的名字，或自己写的图案。 */
export type PatternSource = DotPattern | PatternDef

/** 自己写图案：只是给类型，原样返回。at 返回 0 到 1，still 是静帧停在哪一秒。 */
export function definePattern(def: PatternDef): PatternDef {
  return def
}

const resolvePattern = (pattern: PatternSource): PatternDef =>
  typeof pattern === 'string' ? ((DOT_PATTERNS[pattern] as PatternDef | undefined) ?? DOT_PATTERNS.pulse) : pattern

export function patternStill(pattern: PatternSource): number {
  return resolvePattern(pattern).still
}

/** 图案分类：文档站与 Playground 按这个分组。 */
export type DotPatternCategory =
  | 'loaders'
  | 'data'
  | 'progress'
  | 'results'
  | 'effects'
  | 'simulations'
  | 'text'
  | 'agent'
export const DOT_PATTERN_CATEGORY: Readonly<Record<DotPattern, DotPatternCategory>> = {
  pulse: 'loaders',
  breathe: 'loaders',
  ripple: 'effects',
  spinner: 'loaders',
  orbit: 'loaders',
  radar: 'loaders',
  scan: 'loaders',
  wave: 'effects',
  spiral: 'effects',
  helix: 'effects',
  snake: 'loaders',
  bounce: 'loaders',
  typing: 'loaders',
  equalizer: 'data',
  bars: 'data',
  line: 'data',
  matrix: 'data',
  wall: 'data',
  rain: 'effects',
  sparkle: 'effects',
  plasma: 'effects',
  metaballs: 'effects',
  heartbeat: 'data',
  life: 'simulations',
  fill: 'progress',
  progress: 'progress',
  check: 'results',
  cross: 'results',
  text: 'text',
  ticker: 'text',
  identicon: 'text',
  calendar: 'data',
  synapse: 'agent',
  plan: 'agent',
  ask: 'agent',
  stop: 'agent',
}

/** 推进有状态的图案，再逐格取亮度。返回与 lattice.cells 同序的数组（复用 out 免得每帧分配）。 */
export function sampleField(
  pattern: PatternSource,
  lattice: DotLattice,
  t: number,
  input: FieldInput,
  run: PatternRuntime,
  out = new Float32Array(lattice.cells.length),
  hues?: Uint8Array,
): Float32Array {
  const def = resolvePattern(pattern)
  def.tick?.(t, input, lattice, run)
  for (let i = 0; i < lattice.cells.length; i++) out[i] = clamp01(def.at(lattice.cells[i], t, input, lattice, run) || 0)
  if (hues) {
    if (def.hue)
      for (let i = 0; i < lattice.cells.length; i++) hues[i] = def.hue(lattice.cells[i], t, input, lattice, run) || 0
    else hues.fill(0)
  }
  return out
}

/** 图案自带的颜色（hue 1 起）。 */
export function patternColors(pattern: PatternSource): readonly string[] {
  return resolvePattern(pattern).colors ?? []
}

/** 状态色：neutral 是次要文字色，accent 是强调色，其余是状态色。 */
export type DotTone = 'neutral' | 'accent' | 'info' | 'ok' | 'warn' | 'danger'
export const DOT_TONE_COLOR: Readonly<Record<DotTone, string>> = {
  neutral: 'var(--k-content-secondary-foreground)',
  accent: 'var(--accent)',
  info: 'var(--k-status-info-foreground)',
  ok: 'var(--k-status-ok-foreground)',
  warn: 'var(--k-status-warn-foreground)',
  danger: 'var(--k-status-danger-foreground)',
}

export type DotFieldConfig = {
  pattern: DotPattern
  layout: DotLayout
  shape: DotShape
  cols: number
  rows: number
  tone: DotTone
  speed: number
}

/**
 * 预设：按工作台里真会出现的状态起名（连上交易所、同步数据、Agent 在想、行情在流、实时心跳……），不按长相。
 * 显式传的 pattern、layout 等会盖掉预设里的同名项。
 */
export const DOT_FIELD_PRESETS = {
  loading: { pattern: 'spinner', layout: 'circle', shape: 'square', cols: 9, rows: 9, tone: 'neutral', speed: 1 },
  idle: { pattern: 'breathe', layout: 'circle', shape: 'square', cols: 9, rows: 9, tone: 'neutral', speed: 1 },
  connecting: { pattern: 'radar', layout: 'ring', shape: 'square', cols: 11, rows: 11, tone: 'info', speed: 1 },
  syncing: { pattern: 'snake', layout: 'rounded', shape: 'square', cols: 8, rows: 8, tone: 'accent', speed: 1 },
  thinking: { pattern: 'metaballs', layout: 'circle', shape: 'square', cols: 11, rows: 11, tone: 'accent', speed: 1 },
  streaming: { pattern: 'equalizer', layout: 'bar', shape: 'square', cols: 12, rows: 5, tone: 'accent', speed: 1 },
  typing: { pattern: 'typing', layout: 'capsule', shape: 'round', cols: 9, rows: 3, tone: 'neutral', speed: 1 },
  live: { pattern: 'heartbeat', layout: 'bar', shape: 'square', cols: 28, rows: 9, tone: 'ok', speed: 1 },
  progress: { pattern: 'fill', layout: 'bar', shape: 'square', cols: 24, rows: 3, tone: 'accent', speed: 1 },
  'progress-ring': { pattern: 'fill', layout: 'ring', shape: 'square', cols: 11, rows: 11, tone: 'accent', speed: 1 },
  done: { pattern: 'check', layout: 'square', shape: 'square', cols: 9, rows: 9, tone: 'ok', speed: 1 },
  error: { pattern: 'cross', layout: 'square', shape: 'square', cols: 9, rows: 9, tone: 'danger', speed: 1 },
  departures: { pattern: 'text', layout: 'bar', shape: 'square', cols: 36, rows: 9, tone: 'warn', speed: 1 },
  life: { pattern: 'life', layout: 'square', shape: 'square', cols: 18, rows: 10, tone: 'neutral', speed: 1 },
} as const satisfies Record<string, DotFieldConfig>

export type DotFieldPreset = keyof typeof DOT_FIELD_PRESETS
export const DOT_FIELD_PRESET_NAMES = Object.keys(DOT_FIELD_PRESETS) as DotFieldPreset[]

/** 换场方式：换图案时每格按什么次序从旧画面变到新画面。 */
export type DotMorph = 'wave' | 'implode' | 'sweep' | 'dissolve' | 'flow' | 'none'
export const DOT_MORPHS: readonly DotMorph[] = ['wave', 'implode', 'sweep', 'dissolve', 'flow', 'none']

/**
 * 每格开始变的次序，0 先 1 后：wave 从中间往外、implode 从外往中间、sweep 从左到右、dissolve 随机、flow 与 none 全是 0。
 * 次序学自 Dots Engine 文档的 look.morph（2026-12-04 读），公式为本仓库原创。
 */
export function morphOrder(lattice: DotLattice, mode: DotMorph, seed = 1): Float32Array {
  const out = new Float32Array(lattice.cells.length)
  const maxR = Math.max(1e-9, ...lattice.cells.map((c) => c.r))
  lattice.cells.forEach((cell, i) => {
    out[i] =
      mode === 'wave'
        ? cell.r / maxR
        : mode === 'implode'
          ? 1 - cell.r / maxR
          : mode === 'sweep'
            ? cell.u
            : mode === 'dissolve'
              ? hash01(cell.ix, cell.iy, seed + 7)
              : 0
  })
  return out
}

/** 全暗：进场的起点、退场的终点。 */
export const DARK_PATTERN: PatternDef = { still: 0, at: () => 0 }
