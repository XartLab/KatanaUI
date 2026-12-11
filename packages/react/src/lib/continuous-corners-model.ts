// SPDX-License-Identifier: MIT
// 连续圆角（#391，vibedesign.tips 004）：每个角是一段超椭圆 |x/R|^n + |y/R|^n = 1，n = 2 就是圆角矩形。
// CSS 的 corner-shape: superellipse(K) 里指数是 2^K（round = 1，squircle = 2），所以 K = log2(n)。
// 嵌套：内框比外框缩进 p，圆角 r = max(0, R − p)，两层角共用一个圆心（R ≥ p 时 p + r = R）。

export type Point = { x: number; y: number }

/** 默认指数：2^1.25 ≈ 2.38，即 corner-shape: superellipse(1.25)（tip 004 的取值，接近 iOS 的连续圆角）。 */
export const DEFAULT_EXPONENT = 2 ** 1.25
/** 每个角的折线段数。 */
export const CORNER_SEGMENTS = 24

/** 指数 n → CSS superellipse() 的参数 K。 */
export function cssSuperellipseK(n: number): number {
  return Math.log2(n)
}

/** 内框圆角：r = max(0, R − p)。 */
export function nestedRadius(outer: number, inset: number): number {
  return Math.max(0, outer - inset)
}

/** 同 CSS：圆角不超过短边的一半。 */
export function clampRadius(w: number, h: number, r: number): number {
  return Math.max(0, Math.min(r, w / 2, h / 2))
}

/** 一个角的超椭圆弧上的偏移（相对角心，朝外为正），t 从 0 到 π/2：从水平边走到竖直边。 */
export function cornerOffsets(r: number, n: number, segments = CORNER_SEGMENTS): Point[] {
  const e = 2 / n
  const out: Point[] = []
  for (let i = 0; i <= segments; i += 1) {
    const t = (i / segments) * (Math.PI / 2)
    // sin/cos 在端点处可能是 6e-17 这类小数，直接夹到 0/1，保证端点精确落在边上。
    const c = i === segments ? 0 : Math.cos(t)
    const s = i === 0 ? 0 : Math.sin(t)
    out.push({ x: r * c ** e, y: r * s ** e })
  }
  return out
}

/**
 * 整个外轮廓（顺时针，从上边左端起）：x 从 ox 到 ox + w，y 从 oy 到 oy + h。
 * 四个角用同一组偏移翻折出来，所以轮廓关于两条中轴严格对称。
 */
export function superellipseOutline(
  w: number,
  h: number,
  radius: number,
  n = DEFAULT_EXPONENT,
  origin: Point = { x: 0, y: 0 },
  segments = CORNER_SEGMENTS,
): Point[] {
  const r = clampRadius(w, h, radius)
  const cx = origin.x + w / 2
  const cy = origin.y + h / 2
  const hx = w / 2 - r
  const hy = h / 2 - r
  const arc = cornerOffsets(r, n, segments)
  const pts: Point[] = []
  // 右上：从上边（偏移 y 大）走到右边。
  for (const o of arc.toReversed()) pts.push({ x: cx + hx + o.x, y: cy - hy - o.y })
  for (const o of arc) pts.push({ x: cx + hx + o.x, y: cy + hy + o.y })
  for (const o of arc.toReversed()) pts.push({ x: cx - hx - o.x, y: cy + hy + o.y })
  for (const o of arc) pts.push({ x: cx - hx - o.x, y: cy - hy - o.y })
  return pts
}

const fmt = (v: number) => (Math.round(v * 1000) / 1000).toString()

/** 点列 → SVG / clip-path 的 path 字符串（闭合）。 */
export function toPathData(points: readonly Point[]): string {
  if (points.length === 0) return ''
  return `M${points.map((p) => `${fmt(p.x)} ${fmt(p.y)}`).join('L')}Z`
}

/** 描边路径：沿中线画，往里缩半个线宽，圆角按嵌套规则缩，线整个落在轮廓里面。 */
export function strokeOutline(w: number, h: number, radius: number, n: number, strokeWidth: number): Point[] {
  const half = Math.min(strokeWidth / 2, w / 2, h / 2)
  const r = clampRadius(w, h, radius)
  return superellipseOutline(w - 2 * half, h - 2 * half, nestedRadius(r, half), n, { x: half, y: half })
}
