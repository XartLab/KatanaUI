// SPDX-License-Identifier: MIT
// ImageLoading 的数（#391，vibedesign.tips 024）：九种点阵呼吸图案与半调显影。
// 图案：输入点中心 (x, y)（px，框内坐标）与时钟 t（秒），输出亮度 v ∈ [0, 1]，对 t 以 period 为周期：
// 原作里的角频率、飘移、扫带周期都按 period 取整到整圈（loopRate），噪声的时间轴是按 period 绕回的格点（值噪声 fBm，4 个八度、倍频半幅）。
// 半调显影：每点取格内平均色，半径随显影进度 R 单调变大，R = 0.5 时到半个点距（相切），R = 1 时到半对角线（铺满整格）；
// 前一半各点的先后复用 dot-reveal-model 的显影键与阈值（默认暗部先长）。

import { revealAmount, revealKey, revealThreshold, type RevealOrder } from './dot-reveal-model.ts'

export const LOADING_PATTERNS = ['ripple', 'fbm', 'helix', 'grain', 'spiral', 'warp', 'plasma', 'band', 'snow'] as const
export type LoadingPattern = (typeof LOADING_PATTERNS)[number]

/** 一种图案的可调数（024 第 9 节的默认值加各图案的覆盖）。 */
export type PatternSettings = {
  /** 呼吸速度倍数（1 = 100%）。 */
  breathing: number
  /** 显影时长（ms），组件按 --dur-enter 折算。 */
  revealMs: number
  /** 点距 px。 */
  pitch: number
  /** 点最大半径占点距的比例。 */
  dotSize: number
  /** 噪声尺度 px。 */
  scale: number
  /** 出图时放大多少（0.1 = 10%）。 */
  zoom: number
}

export const BASE_SETTINGS: PatternSettings = {
  breathing: 1,
  revealMs: 1400,
  pitch: 20,
  dotSize: 0.15,
  scale: 180,
  zoom: 0.1,
}

export const PATTERN_SETTINGS: Readonly<Record<LoadingPattern, PatternSettings>> = {
  ripple: { ...BASE_SETTINGS, breathing: 0.9, revealMs: 1600, zoom: 0.06 },
  fbm: { ...BASE_SETTINGS, revealMs: 1600, zoom: 0.08 },
  helix: { ...BASE_SETTINGS, pitch: 18, breathing: 1.1 },
  grain: { ...BASE_SETTINGS, pitch: 16, dotSize: 0.13, revealMs: 1800, zoom: 0.12 },
  spiral: { ...BASE_SETTINGS, breathing: 1.2, revealMs: 1500 },
  warp: { ...BASE_SETTINGS, scale: 220, breathing: 1.2, revealMs: 1600 },
  plasma: { ...BASE_SETTINGS, scale: 200, revealMs: 1600 },
  band: { ...BASE_SETTINGS, breathing: 1.1, revealMs: 1300, zoom: 0.08 },
  snow: { ...BASE_SETTINGS, pitch: 15, dotSize: 0.14, revealMs: 1800 },
}

/** 默认的循环周期（秒）：图案在这么长的时钟后回到原样；够长，看不出绕回。 */
export const DEFAULT_PERIOD = 20

export type Field = { width: number; height: number; pitch: number; scale: number; period: number }

const TAU = Math.PI * 2
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const fract = (x: number) => x - Math.floor(x)
const mod = (a: number, n: number) => ((a % n) + n) % n

/** 角频率 ω 取整到 period 里整数圈（至少一圈）。 */
export const loopRate = (omega: number, period: number) =>
  (TAU * Math.max(1, Math.round((Math.abs(omega) * period) / TAU)) * Math.sign(omega || 1)) / period
/** 周期 p 取成能整除 period 的最近值。 */
export const loopPeriod = (p: number, period: number) => period / Math.max(1, Math.round(period / p))

function hash(x: number, y: number, z: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1103515245)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/** 三维值噪声，z 轴每 zPeriod 格绕回；输出 [0, 1)。 */
function valueNoise(x: number, y: number, z: number, zPeriod: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = x - ix
  const fy = y - iy
  const fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const uz = fz * fz * (3 - 2 * fz)
  const z0 = mod(iz, zPeriod)
  const z1 = mod(iz + 1, zPeriod)
  const lerpXY = (zz: number) =>
    mix(mix(hash(ix, iy, zz), hash(ix + 1, iy, zz), ux), mix(hash(ix, iy + 1, zz), hash(ix + 1, iy + 1, zz), ux), uy)
  return mix(lerpXY(z0), lerpXY(z1), uz)
}

/** 噪声时间轴的速度（每秒几格，原作 0.32）。 */
export const NOISE_TIME_RATE = 0.32
const OCTAVES = 4
const AMP_SUM = 1 + 0.5 + 0.25 + 0.125

/** fBm：(u, v) 是噪声格坐标，t 秒；对 t 以 period 为周期，值在 [0, 1)。 */
export function fbm(u: number, v: number, t: number, period: number): number {
  const cells = Math.max(1, Math.round(NOISE_TIME_RATE * period))
  const z = (t / period) * cells
  let sum = 0
  let amp = 1
  let freq = 1
  for (let o = 0; o < OCTAVES; o += 1) {
    sum += amp * valueNoise(u * freq + o * 17.3, v * freq - o * 9.1, z * freq, cells * freq)
    amp /= 2
    freq *= 2
  }
  return sum / AMP_SUM
}

const HELIX_UNIT = 306

function helix(x: number, y: number, t: number, f: Field, n: number): number {
  const u = f.height / HELIX_UNIT
  const phase = x / (44 * u) - loopRate(1.8, f.period) * t
  const amp = 72 * u * Math.sin(phase)
  const dy = y - f.height / 2
  // 原作股宽 10（螺旋单位）；框小时不到半个点距就漏采，至少取半个点距，股才连得成线。
  const width = Math.max(10 * u, f.pitch / 2)
  const near = Math.cos(phase)
  const g1 = Math.exp(-(((dy - amp) / width) ** 2)) * (0.55 + 0.45 * near)
  const g2 = Math.exp(-(((dy + amp) / width) ** 2)) * (0.55 - 0.45 * near)
  const column = Math.round(x / f.pitch - 0.5)
  const pair = column % 2 === 0 && Math.abs(dy) < Math.abs(amp) ? 0.4 : 0
  return clamp01(Math.max(g1, g2, pair, 0.12 * n))
}

function grain(x: number, y: number, t: number, f: Field, n: number): number {
  const ix = Math.round(x / f.pitch - 0.5)
  const iy = Math.round(y / f.pitch - 0.5)
  const levels = Math.max(1, Math.round(2.5 * f.period))
  const s = (t / f.period) * levels + hash(ix, iy, 7)
  const k = Math.floor(s)
  const g = mix(hash(ix, iy, mod(k, levels) + 11), hash(ix, iy, mod(k + 1, levels) + 11), smoothstep(0, 1, s - k))
  return mix(n, g, 0.42)
}

function warp(x: number, y: number, t: number, f: Field): number {
  // 连续往一个方向飘、又要对 t 周期：两份错开半拍的飘移交叉淡化（flow map 的做法），每拍飘 (0.22, −0.1) × 拍长。
  const beat = loopPeriod(8, f.period)
  const at = (phase: number) => {
    const s = phase * beat
    const dx = 0.22 * s
    const dy = -0.1 * s
    const qx = x / f.scale
    const qy = y / f.scale
    const wx = fbm(qx * 1.1 + dx, qy * 1.1 + dy, t, f.period)
    const wy = fbm(qx * 1.1 + dx + 5.2, qy * 1.1 + dy + 5.2, t, f.period)
    return fbm(qx + 4 * (wx - 0.5) + 1.6 * dx, qy + 4 * (wy - 0.5) + 1.6 * dy, t, f.period)
  }
  const p1 = fract(t / beat)
  const p2 = fract(t / beat + 0.5)
  const w = Math.abs(1 - 2 * p1)
  return smoothstep(0.34, 0.7, mix(at(p1), at(p2), w))
}

function plasmaSum(x: number, y: number, t: number, f: Field): number {
  const u = x / f.scale
  const v = y / f.scale
  const r = Math.hypot(x - f.width / 2, y - f.height / 2) / f.scale
  const w = (o: number) => loopRate(o, f.period) * t
  return (
    Math.sin(2.6 * u + w(0.9)) +
    Math.sin(3.1 * v - w(1.1)) +
    Math.sin(2.2 * (u + v) + w(0.7)) +
    Math.sin(4.4 * r - w(1.5))
  )
}

/** 雪花：一格放一朵，格边 z；六臂、每臂半长处一根枝；折到十二分之一圈只画一臂一枝。 */
function snow(x: number, y: number, t: number, f: Field, n: number): number {
  const z = Math.max(0.27 * f.height, 11 * f.pitch)
  const flake = (
    side: number,
    speed: number,
    salt: number,
    draw: (dx: number, dy: number, i: number, j: number) => number,
  ) => {
    const rows = Math.max(Math.round((speed * f.period) / side), Math.ceil(f.height / side) + 1)
    const fall = (rows * side * t) / f.period
    const fy = y - fall
    const i0 = Math.floor(x / side)
    const j0 = Math.floor(fy / side)
    let best = 0
    for (let di = -1; di <= 1; di += 1)
      for (let dj = -1; dj <= 1; dj += 1) {
        const i = i0 + di
        const j = j0 + dj
        const jj = mod(j, rows)
        const cx = (i + 0.15 + 0.7 * hash(i, jj, salt)) * side
        const cy = (j + 0.15 + 0.7 * hash(i, jj, salt + 1)) * side
        best = Math.max(best, draw(x - cx, fy - cy, i, jj))
      }
    return best
  }
  const spin = loopRate(0.25, f.period) / 6
  const sway = loopRate(0.9, f.period)
  const arms = flake(z, 18, 21, (dx0, dy0, i, j) => {
    const dx = dx0 - 0.06 * z * Math.sin(sway * t + TAU * hash(i, j, 23))
    const dy = dy0
    const len = (0.37 + 0.13 * hash(i, j, 24)) * z
    const rot = spin * t + TAU * hash(i, j, 25)
    const rho = Math.hypot(dx, dy)
    if (rho > len + f.pitch) return 0
    let a = mod(Math.atan2(dy, dx) - rot, Math.PI / 3)
    if (a > Math.PI / 6) a = Math.PI / 3 - a
    const u = rho * Math.cos(a)
    const w = rho * Math.sin(a)
    const arm = u <= len ? Math.abs(w) : Math.hypot(u - len, w)
    const b0x = len / 2
    const blen = 0.3 * len
    const bx = Math.cos(Math.PI / 3)
    const by = Math.sin(Math.PI / 3)
    const s = Math.max(0, Math.min(blen, (u - b0x) * bx + w * by))
    const branch = Math.hypot(u - b0x - s * bx, w - s * by)
    return 1 - smoothstep(0.35 * f.pitch, 0.75 * f.pitch, Math.min(arm, branch))
  })
  const grains = flake(0.4 * z, 36, 31, (dx, dy, i, j) => {
    const d = Math.hypot(dx, dy)
    return (0.35 + 0.25 * hash(i, j, 33)) * (1 - smoothstep(0.3 * f.pitch, 0.6 * f.pitch, d))
  })
  return clamp01(Math.max(arms, grains, 0.12 * n))
}

/** 第 kind 种图案在 (x, y)、t 秒的亮度，[0, 1]，对 t 以 f.period 为周期。 */
export function patternValue(kind: LoadingPattern, x: number, y: number, t: number, f: Field): number {
  const n = fbm(x / f.scale, y / f.scale, t, f.period)
  const cx = f.width / 2
  const cy = f.height / 2
  switch (kind) {
    case 'ripple': {
      const r = Math.hypot(x - cx, y - cy) / f.scale
      const w = 0.5 + 0.5 * Math.sin((r * 5.2 * Math.PI) / 2 - loopRate(2.6, f.period) * t)
      return smoothstep(0.15, 0.85, mix(n, w, 0.6) * (0.55 + 0.6 * n))
    }
    case 'fbm':
      return smoothstep(0.28, 0.74, n)
    case 'helix':
      return helix(x, y, t, f, n)
    case 'grain':
      return clamp01(grain(x, y, t, f, n))
    case 'spiral': {
      const r = Math.hypot(x - cx, y - cy) / f.scale
      const th = Math.atan2(y - cy, x - cx)
      const s = 0.5 + 0.5 * Math.sin(3 * th + 5.5 * r - loopRate(2.2, f.period) * t)
      return smoothstep(0.12, 0.85, mix(n, s, 0.55) * (0.6 + 0.5 * n))
    }
    case 'warp':
      return warp(x, y, t, f)
    case 'plasma':
      return smoothstep(0.2, 0.8, mix(0.5 + 0.125 * plasmaSum(x, y, t, f), n, 0.35))
    case 'band': {
      const sweep = loopPeriod(3.3, f.period)
      const s = (x / Math.max(1, f.width) + y / Math.max(1, f.height)) / 2
      // 扫带中心 c 在 [-0.3, 1.3) 里走一圈后跳回 -0.3。只画当前这一条时，绕回那一刻两头的点会突变 exp(-4) ≈ 0.018，
      // 刚好落在绕回点上的 t 与 t + period 因浮点舍入分到两边，周期性就断了（#431）。前后各补一条相隔 1.6 的影子带，绕回前后连续。
      const c = -0.3 + 1.6 * fract(t / sweep)
      const glow = (center: number) => Math.exp(-(((s - center) / 0.15) ** 2))
      return clamp01(0.5 * n + glow(c - 1.6) + glow(c) + glow(c + 1.6))
    }
    case 'snow':
      return snow(x, y, t, f, n)
  }
}

/** 等待时点的半径：v 0 → 0.55px，v 1 → dotSize × 点距。 */
export const DOT_MIN_R = 0.55
export const dotRadius = (v: number, pitch: number, dotSize: number) =>
  mix(DOT_MIN_R, Math.max(DOT_MIN_R, dotSize * pitch), clamp01(v))
/** 等待时点的不透明度：0.1 → 1。 */
export const dotAlpha = (v: number) => mix(0.1, 1, clamp01(v))
/** 靠边变暗：离框边 d px，0.45 + 0.55 × smoothstep(8, 72, d)。 */
export const vignette = (d: number) => 0.45 + 0.55 * smoothstep(8, 72, d)

/** 半调：R 到这里时所有点刚好相切（半个点距）。 */
export const HALFTONE_TOUCH = 0.5
/** 铺满整格的半径：半对角线。 */
export const coverRadius = (pitch: number) => (pitch * Math.SQRT2) / 2

/** 半调网点在显影进度 R 的半径：从 start（等待时的半径）起，前一半按显影键先后长到半个点距，后一半一起长到铺满。 */
export function halftoneRadius(
  R: number,
  lum: number,
  pitch: number,
  start: number,
  order: RevealOrder = 'dark-first',
): number {
  const p = clamp01(R)
  const half = pitch / 2
  const from = Math.min(start, half)
  if (p <= HALFTONE_TOUCH) {
    const amount = revealAmount(revealKey(lum, order), revealThreshold(p / HALFTONE_TOUCH))
    return mix(from, half, amount)
  }
  return mix(half, coverRadius(pitch), (p - HALFTONE_TOUCH) / (1 - HALFTONE_TOUCH))
}

/** 原图在后一半对焦：不透明度与剩下的模糊比例（1 = 最糊）。 */
export const focusAmount = (R: number) => smoothstep(HALFTONE_TOUCH, 1, R)
/** 起始模糊：4.5 级 mip 约 2^4.5 px 的方框平均，折成高斯 σ = 宽 / √12。 */
export const FOCUS_BLUR_PX = 2 ** 4.5 / Math.sqrt(12)
/** 出图放大：1 + zoom × (1 − R)。 */
export const zoomScale = (R: number, zoom: number) => 1 + zoom * (1 - clamp01(R))
