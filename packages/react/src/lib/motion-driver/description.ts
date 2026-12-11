// SPDX-License-Identifier: MIT
// 动效描述（#417，#405 第 3 类「描述 + 解释执行」）：编排类效果先写成数据，再由驱动层解释成 anime / GSAP 调用（play.ts）。
// 轨道 = 语义目标（件里的 data-slot / data-role 名，不写选择器）× 属性 × 关键帧（from → to）；曲线只许令牌名（instant 是硬切，时长 0）；
// 延迟与错峰写成「--stagger 的倍数」或「本轨时长的比例」，都由令牌算得出，任何语言照算。本文件全是纯函数，采样就是判据。
// 先不公开（不进 motion-driver/index.ts）。
import { MOTION_TOKENS, STAGGER_MAX, STAGGER_S, type MotionTokenName } from './tokens.ts'

export type CurveName = MotionTokenName | 'instant'
export type TrackProperty = 'opacity' | 'x' | 'y' | 'scale' | 'rotate' | `--${string}`
/** 一段时间：数字是 --stagger 的倍数；{ duration: k } 是本轨时长的 k 倍。 */
export type Span = number | { duration: number }
export type StaggerSpec = {
  each: Span
  /** 错到第几项为止，之后同时进；默认 STAGGER_MAX，null 不封顶。 */
  max?: number | null
  from?: 'first' | 'last'
}
export type MotionTrack = {
  target: string
  property: TrackProperty
  from: number
  to: number
  curve: CurveName
  delay?: Span
  stagger?: StaggerSpec
}
/** mount：挂上就放；state：某个状态（key 名）变了再放；scroll：滚动进度驱动（只走 GSAP）。 */
export type MotionTrigger =
  | { kind: 'mount' }
  | { kind: 'state'; key: string }
  | { kind: 'scroll'; start: number; end: number }
export type MotionDescription = {
  version: 1
  name: string
  trigger: MotionTrigger
  tracks: readonly MotionTrack[]
}

const CURVES = new Set<string>(['instant', ...Object.keys(MOTION_TOKENS)])
const PROPERTY = /^(?:opacity|x|y|scale|rotate|--[a-z][\w-]*)$/

/** 格式检查：未知曲线、属性、非有限数都抛错。返回原描述。 */
export function validateDescription(desc: MotionDescription): MotionDescription {
  if (desc.version !== 1) throw new Error(`动效描述：只认 version 1，收到 ${String(desc.version)}`)
  const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
  const span = (s: Span | undefined) =>
    s === undefined || (typeof s === 'number' ? finite(s) && s >= 0 : finite(s.duration) && s.duration >= 0)
  for (const t of desc.tracks) {
    const at = `${desc.name} 的 ${t.target}.${t.property}`
    if (!t.target) throw new Error(`动效描述：${desc.name} 有轨道没写目标`)
    if (!PROPERTY.test(t.property)) throw new Error(`动效描述：${at} 的属性不认`)
    if (!CURVES.has(t.curve)) throw new Error(`动效描述：${at} 的曲线只许令牌名，收到 ${t.curve}`)
    if (!finite(t.from) || !finite(t.to)) throw new Error(`动效描述：${at} 的关键帧要是有限数`)
    if (!span(t.delay) || !span(t.stagger?.each)) throw new Error(`动效描述：${at} 的延迟 / 错峰要是非负有限数`)
  }
  return desc
}

/** 本轨的时长（毫秒）。 */
export const trackDurationMs = (track: MotionTrack) => (track.curve === 'instant' ? 0 : MOTION_TOKENS[track.curve].ms)

const EASES = new Map<CurveName, (p: number) => number>()
/** 本轨的缓动（instant 是阶跃）。 */
export function trackEase(track: MotionTrack) {
  const cached = EASES.get(track.curve)
  if (cached) return cached
  const ease = track.curve === 'instant' ? (p: number) => (p > 0 ? 1 : 0) : MOTION_TOKENS[track.curve].ease
  EASES.set(track.curve, ease)
  return ease
}

const spanMs = (span: Span | undefined, track: MotionTrack) =>
  span === undefined ? 0 : typeof span === 'number' ? span * STAGGER_S * 1000 : span.duration * trackDurationMs(track)

/** 第 index 项（共 count 项）的起步延迟（毫秒）；reduce 为真时 0。 */
export function trackDelayMs(track: MotionTrack, index: number, count: number, reduce = false) {
  if (reduce) return 0
  const s = track.stagger
  const base = spanMs(track.delay, track)
  if (!s) return base
  const k = s.from === 'last' ? count - 1 - index : index
  const cap = s.max === null ? Number.POSITIVE_INFINITY : (s.max ?? STAGGER_MAX)
  return base + Math.min(Math.max(k, 0), cap) * spanMs(s.each, track)
}

/** 第 index 项在 tMs 时的值：起步前是 from，之后按令牌曲线走到 to；reduce 为真时直接是 to。 */
export function sampleTrack(track: MotionTrack, index: number, count: number, tMs: number, reduce = false) {
  if (reduce) return track.to
  const local = tMs - trackDelayMs(track, index, count)
  if (local < 0) return track.from
  const d = trackDurationMs(track)
  const p = d === 0 ? 1 : Math.min(1, local / d)
  return track.from + (track.to - track.from) * trackEase(track)(p)
}

/** 整段放完的时长（毫秒）：counts 是每轨目标的个数。 */
export function descriptionDurationMs(desc: MotionDescription, counts: readonly number[]) {
  return desc.tracks.reduce(
    (m, t, i) => Math.max(m, trackDelayMs(t, Math.max(0, (counts[i] ?? 1) - 1), counts[i] ?? 1) + trackDurationMs(t)),
    0,
  )
}

/** 描述里没有的写法给 anime：x / y 是像素，rotate 是度，其余（含 CSS 变量）无单位。 */
const animeValue = (property: TrackProperty, v: number) =>
  property === 'x' || property === 'y'
    ? `${v}px`
    : property === 'rotate'
      ? `${v}deg`
      : property.startsWith('--')
        ? String(v)
        : v

/** 编译成 animeAnimate 的参数（不含 targets）。纯函数。 */
export function compileAnime(track: MotionTrack, reduce = false) {
  return {
    [track.property]: [animeValue(track.property, track.from), animeValue(track.property, track.to)],
    duration: trackDurationMs(track),
    ease: trackEase(track),
    delay: (_: unknown, index = 0, count = 1) => trackDelayMs(track, index, count, reduce),
  }
}

const GSAP_NAME: Partial<Record<TrackProperty, string>> = { rotate: 'rotation' }

/** 编译成 gsapTo 的参数（秒，起点写在 startAt）。scroll 触发时带 scrollTrigger 的起止（不含触发元素）。纯函数。 */
export function compileGsap(track: MotionTrack, trigger: MotionTrigger = { kind: 'mount' }, reduce = false) {
  const name = GSAP_NAME[track.property] ?? track.property
  return {
    [name]: track.to,
    startAt: { [name]: track.from },
    duration: trackDurationMs(track) / 1000,
    ease: trackEase(track),
    stagger: (index: number, _target: unknown, list: readonly unknown[]) =>
      trackDelayMs(track, index, list.length, reduce) / 1000,
    ...(trigger.kind === 'scroll'
      ? {
          scrollTrigger: {
            start: `top ${100 - trigger.start * 100}%`,
            end: `top ${100 - trigger.end * 100}%`,
            scrub: true,
          },
        }
      : null),
  }
}
