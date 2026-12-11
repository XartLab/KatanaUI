// SPDX-License-Identifier: MIT
// CardExit 的数：四种离场的每一帧（progress 0→1），邻居补位的布局（离场那张的高度与它下面的间距一起收到 0），碎裂的点阵。
// 组件的 CSS 终态从 exitFrame(·, 1) 来，定格帧（still）直接用这里的任意一帧，所以样子与单测是同一套数。
import { hash01 } from '../katana/dot-field-model.ts'

export type CardExitVariant = 'shrink' | 'slide' | 'collapse' | 'shatter'
export const CARD_EXIT_VARIANTS: readonly CardExitVariant[] = ['shrink', 'slide', 'collapse', 'shatter']

/** 缩小淡出的终点比例、侧滑的距离（占卡宽）、折叠时内容上提（px）。 */
export const SHRINK_TO = 0.86
export const SLIDE_TO = 0.6
export const COLLAPSE_LIFT = 4
/** 碎裂点阵的点距（px）与飞散距离（px，最远）。 */
export const SHATTER_PITCH = 8
export const SHATTER_SPREAD = 36

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export type ExitFrame = { opacity: number; scale: number; x: number; y: number }

/** 卡面在离场第 progress 帧的样子：x 是卡宽的比例，y 是像素。0 是原样，1 完全看不见。 */
export function exitFrame(variant: CardExitVariant, progress: number): ExitFrame {
  const t = clamp01(progress)
  switch (variant) {
    case 'shrink':
      return { opacity: 1 - t, scale: 1 - (1 - SHRINK_TO) * t, x: 0, y: 0 }
    case 'slide':
      return { opacity: 1 - t, scale: 1, x: SLIDE_TO * t, y: 0 }
    case 'collapse':
      return { opacity: 1 - t, scale: 1, x: 0, y: t > 0 ? -COLLAPSE_LIFT * t : 0 }
    case 'shatter':
      // 卡面一开始就换成点阵，点阵自己飞散。
      return { opacity: t > 0 ? 0 : 1, scale: 1, x: 0, y: 0 }
  }
}

/**
 * 整段离场的进度 p 拆成两段：卡面离场（face）与收高补位（collapse）。折叠两段同时走；其余先走卡面、再收高，
 * 各占一半（CSS 里是两段 --dur-exit，收高的 transition-delay 等于卡面那段）。
 */
export function exitPhases(variant: CardExitVariant, progress: number): { face: number; collapse: number } {
  const t = clamp01(progress)
  if (variant === 'collapse') return { face: t, collapse: t }
  return { face: clamp01(2 * t), collapse: clamp01(2 * t - 1) }
}

export const exitTransform = ({ scale, x, y }: ExitFrame) =>
  `translate(${(x * 100).toFixed(2)}%, ${y.toFixed(2)}px) scale(${scale.toFixed(4)})`

export type StackLayout = { tops: number[]; heights: number[]; total: number }

/**
 * 一列卡（竖排、间距 gap）在第 index 张离场到 progress 时的布局：那张的高度是 (1 − p)·h，它下面的间距也收掉 p·gap
 * （CSS 里是 margin-block-end: −p·gap），邻居跟着往上补。index 为 −1 时就是静止的布局。
 */
export function stackLayout(heights: readonly number[], gap: number, index = -1, progress = 0): StackLayout {
  const p = clamp01(progress)
  const tops: number[] = []
  const shown: number[] = []
  let y = 0
  heights.forEach((h, i) => {
    tops.push(y)
    const own = i === index ? (1 - p) * h : h
    shown.push(own)
    y += own + (i < heights.length - 1 ? gap : 0) - (i === index ? p * gap : 0)
  })
  return { tops, heights: shown, total: y }
}

export type ShatterDot = { x: number; y: number; dx: number; dy: number; step: number }

/**
 * 碎裂：卡面按 pitch 切成点（中心），每个点沿离卡心的方向飞出，距离按种子在 [0.5, 1]·SHATTER_SPREAD 抖动；
 * step 0–1 是起飞先后（从左往右扫）。同种子同一组点。
 */
export function shatterDots(w: number, h: number, pitch = SHATTER_PITCH, seed = 1): ShatterDot[] {
  const cols = Math.max(1, Math.ceil(w / pitch))
  const rows = Math.max(1, Math.ceil(h / pitch))
  const cx = w / 2
  const cy = h / 2
  const dots: ShatterDot[] = []
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < cols; i += 1) {
      const x = Math.min(w, (i + 0.5) * pitch)
      const y = Math.min(h, (j + 0.5) * pitch)
      const ox = x - cx
      const oy = y - cy
      const len = Math.hypot(ox, oy) || 1
      const jitter = hash01(i, j, seed)
      const dist = SHATTER_SPREAD * (0.5 + 0.5 * jitter)
      // 往上多飘一点，像被吹散。
      dots.push({
        x,
        y,
        dx: (ox / len) * dist,
        dy: (oy / len) * dist - dist * 0.35,
        step: cols > 1 ? i / (cols - 1) : 0,
      })
    }
  return dots
}
