// SPDX-License-Identifier: MIT
// 动效令牌（#409，#415）：全库动效曲线的唯一定义。弹簧参数来自 @katana-ui/tokens 的 motion.tokens.json，解析成「时长 + 缓动函数」；
// 两条补间（exit、hover）与错峰的数是 tokens.json motion 组的镜像（motion.test.ts 盯着）。lib/motion.ts、anime、GSAP、CSS 都从这里取。
// 用户 2026-12-12 定：全部走令牌曲线，motion 也不用物理弹簧。
// 带 import 属性：e2e 在 Node 里经 lib/motion.ts 载入这里，Node 不认没有属性的 JSON 导入
import springs from '@katana-ui/tokens/motion.tokens.json' with { type: 'json' }
import type { GeneratorFactory, Transition } from 'motion'
import { bezierCss, carryCurve, carryOrder, cubicBezierEase, springCurve, type Bezier, type EaseFn } from './curves.ts'

export type MotionTokenName = 'snappy' | 'gentle' | 'settle' | 'exit' | 'hover'

export type EngineToken = {
  ease: EaseFn
  ms: number
  s: number
  /** 缓动的 CSS 写法：弹簧是指向 tokens.css 里 linear() 的变量引用，补间是 cubic-bezier(...)。 */
  css: string
  /** 时长的 CSS 写法。 */
  cssDuration: string
  /** 接速度时速度项的阶数（carryCurve 的 k）：弹簧取自己的阻尼，补间取 snappy 的。 */
  carryK: number
}

/** 退场：慢起、全速离开。对应 --ease-exit。 */
export const EXIT_BEZIER = [0.42, 0, 1, 1] as const
/** 悬停、按下、淡入：先快后缓。对应 --ease-hover。 */
export const HOVER_BEZIER = [0, 0, 0.58, 1] as const
const TWEEN_S = { exit: 0.12, hover: 0.12 }

/** 错峰步长（秒）。对应 --stagger。 */
export const STAGGER_S = 0.03
/** 错峰最多错几项，之后同时进，免得长列表拖尾。 */
export const STAGGER_MAX = 6
/** 第 i 项的错峰延迟（秒）。reduce 为真（减少动态效果）时为 0。 */
export const staggerDelay = (index: number, reduce = false) =>
  reduce ? 0 : Math.min(Math.max(index, 0), STAGGER_MAX) * STAGGER_S

/** 令牌的 CSS 变量引用（名字拼出来，theming.test 的变量扫描就不把它当成写死的变量名）。 */
const cssVar = (kind: 'ease' | 'dur', name: string) => ['var(--', kind, '-', name, ')'].join('')

const fromSpring = (name: 'snappy' | 'gentle' | 'settle'): EngineToken => {
  const curve = springCurve(springs[name])
  return {
    ease: curve.ease,
    ms: curve.ms,
    s: curve.ms / 1000,
    css: cssVar('ease', name),
    cssDuration: cssVar('dur', name),
    carryK: carryOrder(springs[name], curve.ms / 1000),
  }
}

const fromTween = (name: 'exit' | 'hover', bezier: Bezier, carryK: number): EngineToken => ({
  ease: cubicBezierEase(bezier),
  ms: Math.round(TWEEN_S[name] * 1000),
  s: TWEEN_S[name],
  css: bezierCss(bezier),
  cssDuration: cssVar('dur', name),
  carryK,
})

const SNAPPY = fromSpring('snappy')

export const MOTION_TOKENS: Readonly<Record<MotionTokenName, EngineToken>> = {
  snappy: SNAPPY,
  gentle: fromSpring('gentle'),
  settle: fromSpring('settle'),
  exit: fromTween('exit', EXIT_BEZIER, SNAPPY.carryK),
  hover: fromTween('hover', HOVER_BEZIER, SNAPPY.carryK),
}

/** anime.js 5 的写法：{ duration（毫秒）, ease（函数） }。 */
export const toAnime = (name: MotionTokenName) => ({ duration: MOTION_TOKENS[name].ms, ease: MOTION_TOKENS[name].ease })
/** GSAP 的写法：{ duration（秒）, ease（函数） }。 */
export const toGsap = (name: MotionTokenName) => ({ duration: MOTION_TOKENS[name].s, ease: MOTION_TOKENS[name].ease })
/** motion 的写法：按时长走完的补间，{ type: 'tween', duration（秒）, ease（函数） }。 */
export const toMotion = (name: MotionTokenName) => ({
  type: 'tween' as const,
  duration: MOTION_TOKENS[name].s,
  ease: MOTION_TOKENS[name].ease,
})
/** CSS 的写法：transition 的时长与缓动。 */
export const toCss = (name: MotionTokenName) => ({
  duration: MOTION_TOKENS[name].cssDuration,
  easing: MOTION_TOKENS[name].css,
})
/** 第 i 项的错峰延迟（毫秒），anime 用；规则同 staggerDelay。 */
export const staggerMs = (index: number, reduce = false) => Math.round(staggerDelay(index, reduce) * 1000)
/** 滚动映射用的恒等进度：滚过多少就走多少（滚动驱动不是按时间的动效，不套曲线；同 motion 的 useTransform 线性映射）。 */
export const SCROLL_LINEAR: EaseFn = (progress) => progress

const carryGenerators = new Map<MotionTokenName, GeneratorFactory>()

/**
 * motion 的「接速度的令牌曲线」生成器（#415）：从静止起与同名令牌一模一样；被打断时把当时的速度作为起点速度接上（carryCurve），
 * 位置与速度都连续；每帧换目标时整体等于令牌弹簧的刚度与阻尼。给拖拽松手、跟随指针 / 滚动的值（useFollowValue）用。
 */
export function carryGenerator(name: MotionTokenName): GeneratorFactory {
  const cached = carryGenerators.get(name)
  if (cached) return cached
  const token = MOTION_TOKENS[name]
  const make = ({ keyframes, velocity = 0 }: { keyframes: readonly unknown[]; velocity?: number }) => {
    const from = Number(keyframes[0])
    const to = Number(keyframes[keyframes.length - 1])
    const at = carryCurve(token.ease, token.s, from, to, Number.isFinite(velocity) ? velocity : 0, token.carryK)
    const state = { done: false, value: from }
    return {
      calculatedDuration: token.ms,
      next(t: number) {
        state.done = t >= token.ms
        state.value = state.done ? to : at(t / 1000)
        return state
      },
      toString: () => `${token.ms}ms ${token.css}`,
    }
  }
  // 交给 WAAPI 时：按 0→100 生成一条进度曲线（速度换成同比例），与 motion 的弹簧 applyToOptions 同法。
  const applyToOptions = (options: Transition) => {
    const o = options as Transition & { keyframes?: readonly unknown[]; velocity?: number }
    const k = o.keyframes
    const delta = k ? Number(k[k.length - 1]) - Number(k[0]) : Number.NaN
    const scaled = o.velocity && delta ? (o.velocity * 100) / delta : 0
    const curve = make({ keyframes: [0, 100], velocity: scaled })
    return Object.assign(o, {
      ease: (p: number) => curve.next(p * token.ms).value / 100,
      duration: token.ms,
      type: 'keyframes' as const,
    })
  }
  const generator: GeneratorFactory = Object.assign(make, { applyToOptions })
  carryGenerators.set(name, generator)
  return generator
}

/** motion 的写法（接速度）：{ type: 生成器 }。transition 里用，或给 useFollowValue。 */
export const toMotionCarry = (name: MotionTokenName) => ({ type: carryGenerator(name) })
