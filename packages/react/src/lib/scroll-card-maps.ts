// SPDX-License-Identifier: MIT
// ScrollCards 的五种映射：容器的滚动进度 P（0 顶、1 底）→ 第 i 张卡（共 n 张）的变换。纯函数，组件拿它采样成
// ScrollTimeline 的关键帧（支持时）或在滚动回调里直接算（回退），定格帧也用它。

export type ScrollCardsMode = 'stack' | 'fan' | 'depth' | 'carousel' | 'parallax'
export const SCROLL_CARDS_MODES: readonly ScrollCardsMode[] = ['stack', 'fan', 'depth', 'carousel', 'parallax']

/** 舞台尺寸与卡宽（px）。 */
export type StageSize = { width: number; height: number; card: number }

export type CardFrame = {
  x: number
  y: number
  z: number
  rotate: number
  scale: number
  opacity: number
  /** 景深模糊（px）。 */
  blur: number
}

/** 堆叠：每压上一张，下面那张缩小与上提的量。 */
export const STACK_SCALE = 0.05
export const STACK_PEEK = 10
/** 扇形：相邻两张的夹角（度）与横向错开（占卡宽）。 */
export const FAN_STEP_DEG = 9
export const FAN_SPREAD = 0.12
/** 景深：相邻两张在 z 上的间距（px）与每个间距的模糊（px）。 */
export const DEPTH_STEP = 260
export const DEPTH_BLUR = 4
/** 横向卷轴：卡与卡的间距（px）。 */
export const CAROUSEL_GAP = 16
/** 视差：第 i 层的速度是 1 + i·PARALLAX_STEP，移动范围占舞台高。 */
export const PARALLAX_STEP = 0.4
export const PARALLAX_RANGE = 0.25
/** 视差各层横向错开（占卡宽），不随滚动变。 */
export const PARALLAX_X = 0.42 // 层间横向错开，按卡宽算；放不下时收到刚好铺满舞台宽
/** 每张卡占多少滚动距离（舞台高的倍数）。 */
export const SCROLL_PER_CARD = 0.6

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const clamp01 = (v: number) => clamp(v, 0, 1)
const BASE: CardFrame = { x: 0, y: 0, z: 0, rotate: 0, scale: 1, opacity: 1, blur: 0 }

export function scrollCardFrame(
  mode: ScrollCardsMode,
  progress: number,
  i: number,
  n: number,
  size: StageSize,
): CardFrame {
  const P = clamp01(progress)
  const last = Math.max(n - 1, 1)
  switch (mode) {
    case 'stack': {
      // 第 i 张在 P = (i−1)/last 到 i/last 之间从舞台底升到位；之后每压上一张就缩一点、上提一点。
      const enter = i === 0 ? 1 : clamp01(P * last - i + 1)
      const above = clamp(P * last - i, 0, n - 1 - i)
      return {
        ...BASE,
        y: (1 - enter) * size.height - STACK_PEEK * above,
        scale: 1 - STACK_SCALE * above,
      }
    }
    case 'fan': {
      const k = i - (n - 1) / 2
      return { ...BASE, rotate: k * FAN_STEP_DEG * P, x: k * FAN_SPREAD * size.card * P }
    }
    case 'depth': {
      // z > 0 是已经越过镜头的，淡出；z < 0 是远处的，越远越糊。
      const z = (P * last - i) * DEPTH_STEP
      return {
        ...BASE,
        z,
        opacity: z > 0 ? 1 - clamp01(z / DEPTH_STEP) : 1,
        blur: z < 0 ? (-z / DEPTH_STEP) * DEPTH_BLUR : 0,
      }
    }
    case 'carousel':
      return { ...BASE, x: (i - P * last) * (size.card + CAROUSEL_GAP) }
    case 'parallax':
      return {
        ...BASE,
        x:
          (i - (n - 1) / 2) *
          Math.min(PARALLAX_X * size.card, n > 1 ? Math.max(0, size.width - size.card) / (n - 1) : 0),
        y: (0.5 - P) * PARALLAX_RANGE * size.height * (1 + i * PARALLAX_STEP),
      }
  }
}

const n2 = (v: number) => Number(v.toFixed(2))

/** 帧 → CSS transform（加 filter 与 opacity 由调用方另写）。 */
export const cardTransform = (f: CardFrame) =>
  `translate3d(${n2(f.x)}px, ${n2(f.y)}px, ${n2(f.z)}px) rotate(${n2(f.rotate)}deg) scale(${Number(f.scale.toFixed(4))})`

/** 每张卡的进度区间里采几个点：映射分段线性，折点在 k/(n−1)，按它的整数倍采就落在折点上。 */
export const SAMPLES_PER_CARD = 10

/** 采样成 WAAPI 关键帧（offset 0–1）。 */
export function cardKeyframes(mode: ScrollCardsMode, i: number, n: number, size: StageSize): Keyframe[] {
  const steps = Math.max(n - 1, 1) * SAMPLES_PER_CARD
  return Array.from({ length: steps + 1 }, (_, s) => {
    const offset = s / steps
    const f = scrollCardFrame(mode, offset, i, n, size)
    return { offset, transform: cardTransform(f), opacity: f.opacity, filter: `blur(${n2(f.blur)}px)` }
  })
}
