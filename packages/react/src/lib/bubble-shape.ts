// SPDX-License-Identifier: MIT
// MessageBubble 的几何：圆角矩形加一条贝塞尔尾巴，合成一条外轮廓（clip-path 与描边共用）；尾尖就是弹出的 transform-origin。
// 坐标是气泡盒（border box）内的 CSS 像素，x 向右、y 向下；尾巴在盒外，x 可以为负（start 侧）或大于 w（end 侧）。

export type BubbleSide = 'start' | 'end'
export type BubblePosition = 'single' | 'first' | 'middle' | 'last'
export type Point = readonly [number, number]
export type Radii = { tl: number; tr: number; br: number; bl: number }

/** 尾巴伸出盒外的宽度与贴着侧边的高度（px）。 */
export const TAIL_W = 7
export const TAIL_H = 14
/** 外圆角与连续消息贴着的那一侧的小圆角（px）。 */
export const BUBBLE_R = 16
export const BUBBLE_R_JOINED = 4
/** 弹出从多大开始（scale）。 */
export const POP_FROM = 0.4

/** 这一条有没有尾巴：只有一组里的最后一条（或单条）带。 */
export const hasTail = (position: BubblePosition, tail = true) => tail && (position === 'single' || position === 'last')

/**
 * 连续消息合并圆角：尾巴一侧挨着上一条的上角、挨着下一条的下角用小圆角，另一侧永远是大圆角。
 * 带尾巴的那个下角由尾巴接管（bubbleOutline 不读它）。
 */
export function bubbleRadii(position: BubblePosition, side: BubbleSide, r = BUBBLE_R, joined = BUBBLE_R_JOINED): Radii {
  const above = position === 'middle' || position === 'last'
  const below = position === 'first' || position === 'middle'
  const top = above ? joined : r
  const bottom = below ? joined : r
  return side === 'start' ? { tl: top, tr: r, br: r, bl: bottom } : { tl: r, tr: top, br: bottom, bl: r }
}

/** 尾尖：start 在盒左下角外 TAIL_W，end 在右下角外。弹出的 transform-origin。 */
export function tailTip(side: BubbleSide, w: number, h: number, tw = TAIL_W): Point {
  return side === 'start' ? [-tw, h] : [w + tw, h]
}

export type BubbleSegment =
  | { kind: 'line'; from: Point; to: Point }
  | { kind: 'arc'; from: Point; to: Point; r: number }
  | { kind: 'cubic'; from: Point; c1: Point; c2: Point; to: Point }

/**
 * 外轮廓（顺时针）：先按 start 侧算，end 侧整条镜像。tail 为假时是普通圆角矩形。
 * 尾巴两段三次贝塞尔：下沿从底边 (TAIL_W, h) 几乎平着收到尾尖，上沿从尾尖弯回侧边 (0, h − TAIL_H)。
 */
export function bubbleOutline(
  w: number,
  h: number,
  radii: Radii,
  side: BubbleSide,
  tail: boolean,
  tw = TAIL_W,
  th = TAIL_H,
): BubbleSegment[] {
  // 镜像前，尾巴一侧在左：左边的两个角用尾巴侧的半径。
  const near = side === 'start' ? { top: radii.tl, bottom: radii.bl } : { top: radii.tr, bottom: radii.br }
  const far = side === 'start' ? { top: radii.tr, bottom: radii.br } : { top: radii.tl, bottom: radii.bl }
  const cap = (r: number) => Math.max(0, Math.min(r, w / 2, h / 2))
  const nt = cap(near.top)
  const ft = cap(far.top)
  const fb = cap(far.bottom)
  const nb = cap(near.bottom)
  const join = Math.min(tw, w / 2)
  const sideTop = Math.max(nt, h - Math.min(th, h - nt))
  const segs: BubbleSegment[] = []
  const push = (s: BubbleSegment) => {
    const [a, b] = [s.from, s.to]
    if (s.kind !== 'line' || a[0] !== b[0] || a[1] !== b[1]) segs.push(s)
  }
  push({ kind: 'line', from: [nt, 0], to: [w - ft, 0] })
  if (ft > 0) push({ kind: 'arc', from: [w - ft, 0], to: [w, ft], r: ft })
  push({ kind: 'line', from: [w, ft], to: [w, h - fb] })
  if (fb > 0) push({ kind: 'arc', from: [w, h - fb], to: [w - fb, h], r: fb })
  if (tail) {
    const tip: Point = [-tw, h]
    push({ kind: 'line', from: [w - fb, h], to: [join, h] })
    push({ kind: 'cubic', from: [join, h], c1: [join * 0.35, h], c2: [-tw * 0.45, h], to: tip })
    push({ kind: 'cubic', from: tip, c1: [-tw * 0.15, h - th * 0.18], c2: [0, h - th * 0.5], to: [0, sideTop] })
    push({ kind: 'line', from: [0, sideTop], to: [0, nt] })
  } else {
    push({ kind: 'line', from: [w - fb, h], to: [nb, h] })
    if (nb > 0) push({ kind: 'arc', from: [nb, h], to: [0, h - nb], r: nb })
    push({ kind: 'line', from: [0, h - nb], to: [0, nt] })
  }
  if (nt > 0) push({ kind: 'arc', from: [0, nt], to: [nt, 0], r: nt })
  if (side === 'start') return segs
  const m = ([x, y]: Point): Point => [w - x, y]
  // 镜像会把顺时针翻成逆时针：倒序并交换首尾，保持顺时针（arc 的 sweep 不用改）。
  return segs.toReversed().map((s): BubbleSegment => {
    if (s.kind === 'cubic') return { kind: 'cubic', from: m(s.to), c1: m(s.c2), c2: m(s.c1), to: m(s.from) }
    return { ...s, from: m(s.to), to: m(s.from) }
  })
}

const f = (n: number) => Number(n.toFixed(2))
const p = ([x, y]: Point, dx: number) => `${f(x + dx)} ${f(y)}`

/** 轮廓转成 SVG path 的 d（dx 是整体平移：clip-path 的盒子从尾尖那边开始时要右移 TAIL_W）。 */
export function outlinePath(segs: readonly BubbleSegment[], dx = 0): string {
  if (segs.length === 0) return ''
  const parts = [`M${p(segs[0]!.from, dx)}`]
  for (const s of segs) {
    if (s.kind === 'line') parts.push(`L${p(s.to, dx)}`)
    else if (s.kind === 'arc') parts.push(`A${f(s.r)} ${f(s.r)} 0 0 1 ${p(s.to, dx)}`)
    else parts.push(`C${p(s.c1, dx)} ${p(s.c2, dx)} ${p(s.to, dx)}`)
  }
  return `${parts.join(' ')}Z`
}

/** 弹出的第 progress 帧：从尾尖原点放大并淡入。progress 0 是 POP_FROM、透明，1 是原大、不透明。 */
export function popFrame(progress: number): { scale: number; opacity: number } {
  const t = Math.min(1, Math.max(0, progress))
  return { scale: POP_FROM + (1 - POP_FROM) * t, opacity: Math.min(1, t * 2) }
}

/** 以 origin 为原点缩放一个点（单测用：尾尖缩放后不动）。 */
export const scaleAbout = ([x, y]: Point, [ox, oy]: Point, s: number): Point => [ox + (x - ox) * s, oy + (y - oy) * s]
