// SPDX-License-Identifier: MIT
// 几何工业字（HUD 的 `//`、代号这类短拉丁串）：不用字体文件，按笔画骨架算出填充轮廓，输出纯 SVG path 数据。
// 出处：XartLab/design-pipeline（同组织，MIT）`skill/tools/template-bank/lettering.cjs`，2026-12-10 读 039d5e9；逐行移植成 TS 纯函数，
// 算法、字形表、字距表、参数与取值范围、两位小数的输出都不改，单测 lettering-engine.test.ts 拿原版的输出逐字对账。记在 NOTICE。
//
// 每个字形是单位方框（x 向右、y 向下，0..1）上的笔画骨架；渲染时把骨架加粗成带斜接的填充轮廓。
// 参数（除注明外都是相对字高 H 的比例）：
//   stroke        笔画宽 / H                         （默认 0.17）
//   width         基础字宽 / H                       （默认 0.60；0.45 是窄体）
//   chamfer       中线上的切角 / H                   （默认 0.10；0 = 方角）
//   chamfer_mode  all | diag（只切左上与右下）| none
//   stencil       模板字的断口 / H，0 = 不断         （默认 0）
//   tracking      额外字距，1/1000 em（em = H）      （默认 40）
//   slant         水平错切，tan(角度)                （默认 0）
//   sidebearing   左右边距 / H                       （默认 0.07）
// 步进 = 字宽 + 两侧边距 + 字距，再加成对字距表 KERN。

export type Point = readonly [number, number]
type Pt = [number, number]
type Glyph = { w?: number; p?: Pt[][]; c?: Pt[][]; cut?: Pt[] }

// 字形表照原版一字不改，不让格式化拆行。
// prettier-ignore
const G: Readonly<Record<string, Glyph>> = {
  A: { p: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0, 0.56], [1, 0.56]]], cut: [[0.5, 0]] },
  B: { p: [[[0, 0.5], [0.82, 0.5], [0.82, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0.82, 0.5]]], cut: [[0.4, 0], [0.5, 1]] },
  C: { p: [[[1, 0], [0, 0], [0, 1], [1, 1]]], cut: [[0.35, 0], [0.35, 1]] },
  D: { c: [[[0, 0], [0.72, 0], [1, 0.28], [1, 0.72], [0.72, 1], [0, 1]]], cut: [[0.4, 0], [0.4, 1]] },
  E: { p: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.78, 0.5]]], cut: [[0.35, 0], [0.35, 1], [0.35, 0.5]] },
  F: { p: [[[1, 0], [0, 0], [0, 1]], [[0, 0.52], [0.78, 0.52]]], cut: [[0.5, 0]] },
  G: { p: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.52], [0.55, 0.52]]], cut: [[0.35, 0], [0.35, 1]] },
  H: { p: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]] },
  I: { w: 0, p: [[[0.5, 0], [0.5, 1]]] },
  J: { w: 0.85, p: [[[1, 0], [1, 1], [0, 1], [0, 0.68]]], cut: [[0.5, 1]] },
  K: { p: [[[0, 0], [0, 1]], [[1, 0], [0.42, 0.52], [0, 0.52]], [[0.42, 0.52], [1, 1]]] },
  L: { w: 0.85, p: [[[0, 0], [0, 1], [1, 1]]] },
  M: { w: 1.3, p: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.5, 0], [0.5, 0.78]]], cut: [[0.25, 0], [0.75, 0]] },
  N: { p: [[[0, 1], [0, 0], [1, 1], [1, 0]]] },
  O: { c: [[[0, 0], [1, 0], [1, 1], [0, 1]]], cut: [[0.5, 0], [0.5, 1]] },
  P: { p: [[[0, 1], [0, 0], [1, 0], [1, 0.56], [0, 0.56]]], cut: [[0.5, 0]] },
  Q: { c: [[[0, 0], [1, 0], [1, 1], [0, 1]]], p: [[[0.58, 0.72], [1.0, 1.06]]], cut: [[0.5, 0], [0.3, 1]] },
  R: { p: [[[0, 1], [0, 0], [1, 0], [1, 0.54], [0, 0.54]], [[0.48, 0.54], [1, 1]]], cut: [[0.5, 0]] },
  S: { p: [[[1, 0.18], [1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1], [0, 0.82]]], cut: [[0.5, 0], [0.5, 1]] },
  T: { p: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]] },
  U: { p: [[[0, 0], [0, 1], [1, 1], [1, 0]]], cut: [[0.5, 1]] },
  V: { w: 1.05, p: [[[0, 0], [0.5, 1], [1, 0]]] },
  W: { w: 1.4, p: [[[0, 0], [0.24, 1], [0.5, 0.3], [0.76, 1], [1, 0]]] },
  X: { p: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]] },
  Y: { p: [[[0, 0], [0.5, 0.52], [1, 0]], [[0.5, 0.52], [0.5, 1]]] },
  Z: { p: [[[0, 0], [1, 0], [0, 1], [1, 1]]] },
  0: { w: 0.88, c: [[[0, 0], [1, 0], [1, 1], [0, 1]]], p: [[[0.72, 0.28], [0.28, 0.72]]], cut: [[0.5, 0], [0.5, 1]] },
  1: { w: 0.55, p: [[[0, 0.22], [0.62, 0], [0.62, 1]]] },
  2: { w: 0.88, p: [[[0, 0], [1, 0], [1, 0.5], [0, 0.5], [0, 1], [1, 1]]] },
  3: { w: 0.88, p: [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0.3, 0.5], [1, 0.5]]], cut: [[0.5, 0], [0.5, 1]] },
  4: { w: 0.88, p: [[[0, 0], [0, 0.64], [1, 0.64]], [[0.74, 0.28], [0.74, 1]]] },
  5: { w: 0.88, p: [[[1, 0], [0, 0], [0, 0.46], [1, 0.46], [1, 1], [0, 1]]] },
  6: { w: 0.88, p: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0, 0.5]]], cut: [[0.5, 1]] },
  7: { w: 0.88, p: [[[0, 0], [1, 0], [1, 0.26], [0.46, 1]]] },
  8: { w: 0.88, c: [[[0, 0], [1, 0], [1, 1], [0, 1]]], p: [[[0, 0.5], [1, 0.5]]], cut: [[0.5, 0], [0.5, 1]] },
  9: { w: 0.88, p: [[[1, 0.5], [0, 0.5], [0, 0], [1, 0], [1, 1], [0, 1]]], cut: [[0.5, 0]] },
  '/': { w: 0.55, p: [[[1, 0], [0, 1]]] },
  '\\': { w: 0.55, p: [[[0, 0], [1, 1]]] },
  '-': { w: 0.55, p: [[[0, 0.52], [1, 0.52]]] },
  _: { w: 0.8, p: [[[0, 1], [1, 1]]] },
  '+': { w: 0.75, p: [[[0, 0.52], [1, 0.52]], [[0.5, 0.2], [0.5, 0.84]]] },
  '.': { w: 0, p: [[[0.5, 0.9], [0.5, 1]]] },
  ':': { w: 0, p: [[[0.5, 0.22], [0.5, 0.32]], [[0.5, 0.9], [0.5, 1]]] },
  '[': { w: 0.32, p: [[[1, 0], [0, 0], [0, 1], [1, 1]]] },
  ']': { w: 0.32, p: [[[0, 0], [1, 0], [1, 1], [0, 1]]] },
  '<': { w: 0.55, p: [[[1, 0.14], [0, 0.52], [1, 0.9]]] },
  '>': { w: 0.55, p: [[[0, 0.14], [1, 0.52], [0, 0.9]]] },
  '|': { w: 0, p: [[[0.5, -0.08], [0.5, 1.08]]] },
  '#': { w: 0.9, p: [[[0.3, 0], [0.3, 1]], [[0.7, 0], [0.7, 1]], [[0, 0.33], [1, 0.33]], [[0, 0.7], [1, 0.7]]] },
  '%': { w: 0.95, p: [[[1, 0], [0, 1]], [[0, 0], [0, 0.22]], [[1, 0.78], [1, 1]]] },
  '!': { w: 0, p: [[[0.5, 0], [0.5, 0.68]], [[0.5, 0.9], [0.5, 1]]] },
  '?': { w: 0.8, p: [[[0, 0.2], [0, 0], [1, 0], [1, 0.42], [0.5, 0.42], [0.5, 0.68]], [[0.5, 0.9], [0.5, 1]]] },
  "'": { w: 0, p: [[[0.5, 0], [0.5, 0.26]]] },
  // 原版在模板库里补的几个（不在研究稿的 lettering.py 里）。
  ',': { w: 0.3, p: [[[0.8, 0.84], [0.8, 1], [0.25, 1.1]]] },
  ';': { w: 0.3, p: [[[0.8, 0.22], [0.8, 0.32]], [[0.8, 0.84], [0.8, 1], [0.25, 1.1]]] },
  '"': { w: 0.9, p: [[[0, 0], [0, 0.26]], [[1, 0], [1, 0.26]]] },
  '&': { w: 0.95, p: [[[1, 1], [0.2, 0.36], [0.2, 0], [0.72, 0], [0.72, 0.32], [0, 0.66], [0, 1], [0.66, 1], [1, 0.62]]] },
  '€': { w: 0.9, p: [[[1, 0], [0.2, 0], [0.2, 1], [1, 1]], [[0, 0.38], [0.72, 0.38]], [[0, 0.62], [0.72, 0.62]]], cut: [[0.55, 0], [0.55, 1]] },
  ' ': { w: 0.5, p: [] },
}

/** 成对字距，1/1000 em（负数是收紧）。 */
export const KERN: ReadonlyMap<string, number> = new Map([
  ['LT', -60],
  ['TA', -30],
  ['AT', -30],
  ['LY', -40],
  ['//', -40],
  ['[ ', -80],
  [' ]', -80],
  ['F.', -60],
  ['T.', -60],
  ['P.', -40],
])

export type ChamferMode = 'all' | 'diag' | 'none'
export type LetteringParams = {
  stroke: number
  width: number
  chamfer: number
  chamfer_mode: ChamferMode
  stencil: number
  tracking: number
  slant: number
  sidebearing: number
}
type NumericParam = Exclude<keyof LetteringParams, 'chamfer_mode'>

export const DEFAULTS: Readonly<LetteringParams> = Object.freeze({
  stroke: 0.17,
  width: 0.6,
  chamfer: 0.1,
  chamfer_mode: 'diag',
  stencil: 0,
  tracking: 40,
  slant: 0,
  sidebearing: 0.07,
})
export const PARAM_RANGES: Readonly<Record<NumericParam, readonly [number, number]>> = Object.freeze({
  stroke: [0.05, 0.5],
  width: [0.25, 1.2],
  chamfer: [0, 0.3],
  stencil: [0, 0.2],
  tracking: [-200, 1200],
  slant: [-0.4, 0.4],
  sidebearing: [0, 0.3],
})
export const CHAMFER_MODES: readonly ChamferMode[] = ['all', 'diag', 'none']

const sub = (a: Point, b: Point): Pt => [a[0] - b[0], a[1] - b[1]]
const add = (a: Point, b: Point): Pt => [a[0] + b[0], a[1] + b[1]]
const mul = (a: Point, k: number): Pt => [a[0] * k, a[1] * k]
const len = (a: Point) => Math.hypot(a[0], a[1])
const unit = (a: Point): Pt => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l]
}
const perp = (a: Point): Pt => [-a[1], a[0]]
const at = <T>(list: readonly T[], index: number): T => list[((index % list.length) + list.length) % list.length]!

function offsetPolyline(pts: readonly Pt[], half: number, closed: boolean): [Pt[], Pt[]] {
  const n = pts.length
  const L: Pt[] = []
  const R: Pt[] = []
  for (let i = 0; i < n; i += 1) {
    let p0: Pt | null
    let p1: Pt
    let p2: Pt | null
    if (closed) {
      p0 = at(pts, i - 1)
      p1 = pts[i]!
      p2 = at(pts, i + 1)
    } else {
      p1 = pts[i]!
      p0 = i > 0 ? pts[i - 1]! : null
      p2 = i < n - 1 ? pts[i + 1]! : null
    }
    if (p0 === null) {
      const nrm = perp(unit(sub(p2!, p1)))
      L.push(add(p1, mul(nrm, half)))
      R.push(sub(p1, mul(nrm, half)))
      continue
    }
    if (p2 === null) {
      const nrm = perp(unit(sub(p1, p0)))
      L.push(add(p1, mul(nrm, half)))
      R.push(sub(p1, mul(nrm, half)))
      continue
    }
    const n0 = perp(unit(sub(p1, p0)))
    const n1 = perp(unit(sub(p2, p1)))
    const m = unit(add(n0, n1))
    const cosv = m[0] * n0[0] + m[1] * n0[1]
    const k = half / Math.max(cosv, 0.25)
    if (cosv >= 0.6) {
      // 转角不超过约 106°：普通斜接。
      L.push(add(p1, mul(m, k)))
      R.push(sub(p1, mul(m, k)))
      continue
    }
    // 尖角：外侧切平（工业的平头），内侧斜接。
    const d0 = unit(sub(p1, p0))
    const d1 = unit(sub(p2, p1))
    const turn = sub(d1, d0)
    const leftInner = (n0[0] + n1[0]) * turn[0] + (n0[1] + n1[1]) * turn[1] > 0
    const inner = mul(m, k)
    if (leftInner) {
      L.push(add(p1, inner))
      R.push(sub(p1, mul(n0, half)))
      R.push(sub(p1, mul(n1, half)))
    } else {
      R.push(sub(p1, inner))
      L.push(add(p1, mul(n0, half)))
      L.push(add(p1, mul(n1, half)))
    }
  }
  return [L, R]
}

function chamferPoints(pts: Pt[], closed: boolean, c: number, cornerOk: (p: Pt) => boolean): Pt[] {
  if (c <= 0) return pts
  const out: Pt[] = []
  const n = pts.length
  for (let i = 0; i < n; i += 1) {
    const p1 = pts[i]!
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(p1)
      continue
    }
    const p0 = at(pts, i - 1)
    const p2 = at(pts, i + 1)
    const d0 = unit(sub(p1, p0))
    const d1 = unit(sub(p2, p1))
    const rightAngle = Math.abs(d0[0] * d1[0] + d0[1] * d1[1]) < 0.15
    if (rightAngle && cornerOk(p1)) {
      const cc = Math.min(c, len(sub(p1, p0)) * 0.45, len(sub(p2, p1)) * 0.45)
      out.push(sub(p1, mul(d0, cc)))
      out.push(add(p1, mul(d1, cc)))
    } else {
      out.push(p1)
    }
  }
  return out
}

type Cap = 'square' | 'butt' | null
type Piece = [Pt[], Cap, Cap]

// 在模板断口处把骨架切开。返回 [点, 起端, 末端]：自然端是 square，断口是 butt；没切的闭环是 [点, null, null]。
function splitAtCuts(pts: Pt[], closed: boolean, cuts: readonly Pt[], gap: number): Piece[] {
  const segs: [Pt, Pt][] = []
  const ring = closed ? [...pts, pts[0]!] : pts
  for (let i = 0; i + 1 < ring.length; i += 1) segs.push([ring[i]!, ring[i + 1]!])
  const hits: [number, number][] = []
  for (const [cx, cy] of cuts) {
    for (let si = 0; si < segs.length; si += 1) {
      const [a, b] = segs[si]!
      const ab = sub(b, a)
      const l2 = ab[0] ** 2 + ab[1] ** 2
      if (l2 === 0) continue
      const t = ((cx - a[0]) * ab[0] + (cy - a[1]) * ab[1]) / l2
      const q = add(a, mul(ab, t))
      if (t > 0.02 && t < 0.98 && len(sub(q, [cx, cy])) < 1e-6) {
        hits.push([si, t])
        break
      }
    }
  }
  if (!hits.length) return closed ? [[pts, null, null]] : [[pts, 'square', 'square']]
  hits.sort((x, y) => x[0] - y[0] || x[1] - y[1])
  const point = (si: number, t: number) => {
    const [a, b] = segs[si]!
    return add(a, mul(sub(b, a), t))
  }
  const halfGap = gap / 2
  const trim = (from: Pt, to: Pt, amount: number) => add(from, mul(unit(sub(to, from)), amount))
  const pieces: Piece[] = []
  if (closed) {
    const order: [number, number][] = [...hits, [hits[0]![0] + segs.length, hits[0]![1]]]
    for (let k = 0; k < hits.length; k += 1) {
      const [s0, t0] = order[k]!
      const [s1, t1] = order[k + 1]!
      const seq = [point(s0 % segs.length, t0)]
      for (let s = s0 + 1; s <= s1; s += 1) seq.push(segs[s % segs.length]![0])
      seq.push(point(s1 % segs.length, t1))
      seq[0] = trim(seq[0]!, seq[1]!, halfGap)
      seq[seq.length - 1] = trim(seq[seq.length - 1]!, seq[seq.length - 2]!, halfGap)
      pieces.push([seq, 'butt', 'butt'])
    }
  } else {
    const bounds: [number, number, Cap][] = [
      [0, 0, 'square'],
      ...hits.map(([s, t]): [number, number, Cap] => [s, t, 'butt']),
      [segs.length - 1, 1, 'square'],
    ]
    for (let k = 0; k + 1 < bounds.length; k += 1) {
      const [s0, t0, c0] = bounds[k]!
      const [s1, t1, c1] = bounds[k + 1]!
      const seq = [point(s0, t0)]
      for (let s = s0 + 1; s <= s1; s += 1) seq.push(segs[s]![0])
      seq.push(point(s1, t1))
      if (c0 === 'butt') seq[0] = trim(seq[0]!, seq[1]!, halfGap)
      if (c1 === 'butt') seq[seq.length - 1] = trim(seq[seq.length - 1]!, seq[seq.length - 2]!, halfGap)
      pieces.push([seq, c0, c1])
    }
  }
  return pieces
}

// 0 附近的浮点噪声打成 0.00，不出 -0.00。
const num = (value: number) => {
  const text = value.toFixed(2)
  return text === '-0.00' ? '0.00' : text
}
const fmt = (p: Point) => `${num(p[0])},${num(p[1])}`

/** 参数对照默认值与取值范围；未知的参数名、越界的数抛错（与原版同一句话）。undefined / null 的项按默认。 */
export function resolveParams(overrides: Partial<Record<keyof LetteringParams, unknown>> = {}): LetteringParams {
  const params: LetteringParams = { ...DEFAULTS }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === null) continue
    if (!Object.hasOwn(DEFAULTS, key))
      throw new Error(`unknown lettering parameter ${key}; allowed: ${Object.keys(DEFAULTS).join(', ')}`)
    if (key === 'chamfer_mode') {
      if (!CHAMFER_MODES.includes(value as ChamferMode))
        throw new Error(`chamfer_mode must be one of ${CHAMFER_MODES.join(', ')}`)
      params.chamfer_mode = value as ChamferMode
      continue
    }
    const number = Number(value)
    const [min, max] = PARAM_RANGES[key as NumericParam]
    if (!Number.isFinite(number) || number < min || number > max)
      throw new Error(`lettering ${key} must be a number in [${min}, ${max}], got ${String(value as string | number)}`)
    params[key as NumericParam] = number
  }
  return params
}

/** 画得出的字符（不分大小写；空格也算）。 */
export const GLYPHS: readonly string[] = Object.keys(G)
export const hasGlyph = (ch: string): boolean => Object.hasOwn(G, ch.toUpperCase())
/** 文字里画不出的字符（去重，按出现次序）；空数组 = 整串都能画。 */
export const missingGlyphs = (text: string): string[] =>
  // 按码点切，同原版 setText 的 [...String(text)]（emoji 的组合序列拆成几个码点，反正都画不出）。
  // oxlint-disable-next-line typescript/no-misused-spread
  [...new Set([...text].filter((ch) => !hasGlyph(ch)))]

export type LetteringPath = { d: string; rule: 'evenodd' | 'nonzero' }
export type GlyphResult = { paths: LetteringPath[]; advance: number; ink: [number, number] | null }

/** 一个字形：字高 H，方框左上角在 (x0, y0)。画不出的非空白字符画成「?」（原版行为；Lettering 组件在这之前就回退成文字）。 */
export function glyphPaths(
  ch: string,
  H: number,
  x0 = 0,
  y0 = 0,
  overrides: Partial<Record<keyof LetteringParams, unknown>> = {},
): GlyphResult {
  const P = resolveParams(overrides)
  const g = G[ch.toUpperCase()] ?? (ch.trim() ? G['?']! : G[' ']!)
  const s = P.stroke * H
  const wf = g.w ?? 1
  const W = wf === 0 ? s : Math.max(s * 1.8, wf * P.width * H)
  const half = s / 2
  const M = (u: Pt): Pt => [x0 + (wf === 0 ? W / 2 : half + u[0] * (W - s)), y0 + half + u[1] * (H - s)]
  const c = P.chamfer * H
  const cornerOk = (p: Pt) => {
    if (P.chamfer_mode === 'all') return true
    if (P.chamfer_mode === 'none') return false
    const ux = (p[0] - x0 - half) / Math.max(W - s, 1e-6)
    const uy = (p[1] - y0 - half) / Math.max(H - s, 1e-6)
    return (ux < 0.5 && uy < 0.5) || (ux > 0.5 && uy > 0.5)
  }
  const shear = P.slant
  const sh = (p: Pt): Pt => [p[0] + shear * (y0 + H - p[1]), p[1]]
  let items: [Pt[], boolean][] = [
    ...(g.p ?? []).map((pl): [Pt[], boolean] => [pl, false]),
    ...(g.c ?? []).map((pl): [Pt[], boolean] => [pl, true]),
  ]
  if (ch === '0' && (W - s) / H < 0.32) items = items.filter((item) => item[1]) // 太窄放不下斜杠
  const paths: LetteringPath[] = []
  let inkMin = Infinity
  let inkMax = -Infinity
  const track = (list: readonly Pt[]) => {
    for (const p of list) {
      const x = sh(p)[0]
      inkMin = Math.min(inkMin, x)
      inkMax = Math.max(inkMax, x)
    }
  }
  for (const [pl, closed] of items) {
    const pts = pl.map(M)
    if (pts.length === 2 && pts[0]![0] === pts[1]![0] && pts[0]![1] === pts[1]![1]) continue
    const cuts = P.stencil > 0 ? (g.cut ?? []).map(M) : []
    const pieces: Piece[] = cuts.length
      ? splitAtCuts(pts, closed, cuts, P.stencil * H)
      : closed
        ? [[pts, null, null]]
        : [[pts, 'square', 'square']]
    for (const [rawSeq, c0, c1] of pieces) {
      const isLoop = closed && c0 === null
      const seq = chamferPoints(rawSeq, isLoop, c, cornerOk)
      if (isLoop) {
        const [Lp, Rp] = offsetPolyline(seq, half, true)
        track(Lp)
        track(Rp)
        paths.push({
          d: `M${Lp.map((p) => fmt(sh(p))).join(' L')} Z M${Rp.map((p) => fmt(sh(p))).join(' L')} Z`,
          rule: 'evenodd',
        })
        continue
      }
      if (c0 === 'square') seq[0] = sub(seq[0]!, mul(unit(sub(seq[1]!, seq[0]!)), half))
      if (c1 === 'square')
        seq[seq.length - 1] = add(
          seq[seq.length - 1]!,
          mul(unit(sub(seq[seq.length - 1]!, seq[seq.length - 2]!)), half),
        )
      const [Lp, Rp] = offsetPolyline(seq, half, false)
      const poly = [...Lp, ...Rp.reverse()]
      track(poly)
      paths.push({ d: `M${poly.map((p) => fmt(sh(p))).join(' L')} Z`, rule: 'nonzero' })
    }
  }
  return { paths, advance: W + 2 * P.sidebearing * H, ink: Number.isFinite(inkMin) ? [inkMin, inkMax] : null }
}

export type SetTextOptions = Partial<LetteringParams> & {
  /** 对齐：start 是 x 在左端，middle 在中间，end 在右端。 */
  anchor?: 'start' | 'middle' | 'end'
  /** 按墨迹对齐（光学对齐）而不是按步进框。 */
  trimStart?: boolean
}
export type SetTextResult = {
  /** 各字形的 path，坐标以整串的步进框左上角为原点（原版 <g> 里的坐标）。 */
  paths: LetteringPath[]
  /** 原版 <g> 的平移量 ox：把整串放到 x 时要加的水平偏移。 */
  offsetX: number
  /** 步进宽：含两侧边距，不含最后一个字后的字距。 */
  width: number
  /** 看得见的宽：trimStart 时是墨迹宽，否则同 width。 */
  visibleWidth: number
  /** 摆好以后左缘的 x。 */
  left: number
}

/**
 * 把一串字排成 SVG path（原版 setText 的计算部分，不拼 SVG 字符串）。(x, y) 是字高方框顶上：anchor start 在左端、middle 在中间、end 在右端。
 * trimStart 时按墨迹摆：start 让最左的墨落在 x，middle 让墨迹中心落在 x，end 让最右的墨落在 x。
 */
export function setText(text: string, height: number, options: SetTextOptions & { x?: number } = {}): SetTextResult {
  const { anchor = 'start', trimStart = false, x = 0, ...overrides } = options
  const P = resolveParams(overrides)
  const H = height
  // 按码点切，与原版一致（画得出的全是 BMP 里的单码点字符）。
  // oxlint-disable-next-line typescript/no-misused-spread
  const chars = [...String(text)]
  const glyphs: LetteringPath[][] = []
  let cx = 0
  let inkLeft = Infinity
  let inkRight = -Infinity
  chars.forEach((ch, index) => {
    const glyph = glyphPaths(ch, H, cx + P.sidebearing * H, 0, P)
    glyphs.push(glyph.paths)
    if (glyph.ink) {
      inkLeft = Math.min(inkLeft, glyph.ink[0])
      inkRight = Math.max(inkRight, glyph.ink[1])
    }
    cx += glyph.advance + (P.tracking / 1000) * H
    if (index + 1 < chars.length)
      cx += ((KERN.get(`${ch.toUpperCase()}${chars[index + 1]!.toUpperCase()}`) ?? 0) / 1000) * H
  })
  const total = chars.length ? cx - (P.tracking / 1000) * H : 0
  const hasInk = Number.isFinite(inkLeft)
  const optical = trimStart && hasInk
  const lead = optical ? inkLeft : 0
  const visible = optical ? inkRight - inkLeft : total
  const ox = (anchor === 'start' ? x : anchor === 'middle' ? x - visible / 2 : x - visible) - lead
  return { paths: glyphs.flat(), offsetX: ox, width: total, visibleWidth: visible, left: ox + lead }
}

/** 两位小数的数，同原版 SVG 里的写法（给组件拼 transform 用）。 */
export const formatCoord = num
