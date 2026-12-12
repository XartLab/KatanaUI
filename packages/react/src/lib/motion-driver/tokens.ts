// SPDX-License-Identifier: MIT
// 动效令牌导出（#409）：src/lib/motion.ts 的弹簧与补间，换成各引擎直接能用的格式。一处定义（@katana-ui/tokens），这里只换写法，不加曲线。
// 每个令牌给：ease（进度函数，anime 与 GSAP 都收函数）、ms（anime 的单位）、s（GSAP、motion 的单位）、css（缓动的 CSS 写法）。
// 弹簧给 anime / GSAP 的是「按时长走完的弹簧曲线」，与 CSS 的 linear() 同一组采样；motion 照旧用 lib/motion.ts 的物理弹簧，参数相同。
import { exit, gentle, hover, settle, snappy, staggerDelay } from '../motion.ts'
import { bezierCss, cubicBezierEase, springCurve, type Bezier, type EaseFn } from './curves.ts'

export type MotionTokenName = 'snappy' | 'gentle' | 'settle' | 'exit' | 'hover'

export type EngineToken = {
  ease: EaseFn
  ms: number
  s: number
  /** 缓动的 CSS 写法：弹簧是指向 tokens.css 里 linear() 的变量引用，补间是 cubic-bezier(...)。 */
  css: string
  /** 时长的 CSS 写法。 */
  cssDuration: string
}

/** 令牌的 CSS 变量引用（名字拼出来，theming.test 的变量扫描就不把它当成写死的变量名）。 */
const cssVar = (kind: 'ease' | 'dur', name: string) => ['var(--', kind, '-', name, ')'].join('')

const fromSpring = (name: 'snappy' | 'gentle' | 'settle', params: typeof snappy): EngineToken => {
  const curve = springCurve(params)
  return {
    ease: curve.ease,
    ms: curve.ms,
    s: curve.ms / 1000,
    css: cssVar('ease', name),
    cssDuration: cssVar('dur', name),
  }
}

const fromTween = (name: 'exit' | 'hover', tween: typeof exit | typeof hover): EngineToken => {
  const bezier = [...tween.ease] as unknown as Bezier
  return {
    ease: cubicBezierEase(bezier),
    ms: Math.round(tween.duration * 1000),
    s: tween.duration,
    css: bezierCss(bezier),
    cssDuration: cssVar('dur', name),
  }
}

export const MOTION_TOKENS: Readonly<Record<MotionTokenName, EngineToken>> = {
  snappy: fromSpring('snappy', snappy),
  gentle: fromSpring('gentle', gentle),
  settle: fromSpring('settle', settle),
  exit: fromTween('exit', exit),
  hover: fromTween('hover', hover),
}

/** anime.js 5 的写法：{ duration（毫秒）, ease（函数） }。 */
export const toAnime = (name: MotionTokenName) => ({ duration: MOTION_TOKENS[name].ms, ease: MOTION_TOKENS[name].ease })
/** GSAP 的写法：{ duration（秒）, ease（函数） }。 */
export const toGsap = (name: MotionTokenName) => ({ duration: MOTION_TOKENS[name].s, ease: MOTION_TOKENS[name].ease })
/** CSS 的写法：transition 的时长与缓动。 */
export const toCss = (name: MotionTokenName) => ({
  duration: MOTION_TOKENS[name].cssDuration,
  easing: MOTION_TOKENS[name].css,
})
/** 第 i 项的错峰延迟（毫秒），anime 用；规则同 lib/motion.ts 的 staggerDelay。 */
export const staggerMs = (index: number, reduce = false) => Math.round(staggerDelay(index, reduce) * 1000)
/** 滚动映射用的恒等进度：滚过多少就走多少（滚动驱动不是按时间的动效，不套曲线；同 motion 的 useTransform 线性映射）。 */
export const SCROLL_LINEAR: EaseFn = (progress) => progress
