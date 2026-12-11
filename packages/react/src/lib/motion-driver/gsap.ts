// SPDX-License-Identifier: MIT
// GSAP 接到驱动层时钟（#409）。按模块引入：gsap/gsap-core + CSSPlugin + ScrollTrigger，不引整包 gsap/all。
// raf 模式：GSAP 自己的 ticker 推根时间线。manual 模式：从 ticker 上摘掉 gsap.updateRoot，改由时钟每帧
// gsap.updateRoot(进入时的根时间 + 时钟走过的秒数)；回到 raf 时把根时间线的起点挪一下，让 ticker 的时间接上，不跳。
// ScrollTrigger 读的是滚动位置（输入），照常在 ticker 上更新；按时间走的补间（含 scrub 的追赶）都跟时钟。
// gsap 的子路径类型是 types/index.d.ts 里的 declare module，类型导入把它带进来（不进打包）。
import type {} from 'gsap'
import { gsap } from 'gsap/gsap-core'
import { CSSPlugin } from 'gsap/CSSPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { connectEngine, type MotionClock } from './clock.ts'
import type { EaseFn } from './curves.ts'
import { claim } from './ownership.ts'
import { reducedAt } from './reduced.ts'

gsap.registerPlugin(CSSPlugin, ScrollTrigger)

function attach(clock: MotionClock) {
  let untick: (() => void) | undefined
  let base = 0
  let entered = 0
  let lastRoot = 0
  const takeover = () => {
    gsap.ticker.remove(gsap.updateRoot)
    base = gsap.ticker.time
    entered = clock.now()
    lastRoot = base
    untick = clock.onTick((t) => {
      lastRoot = base + (t - entered) / 1000
      gsap.updateRoot(lastRoot)
    })
  }
  const release = () => {
    untick?.()
    untick = undefined
    const root = gsap.globalTimeline
    root.startTime(root.startTime() + (gsap.ticker.time - lastRoot))
    gsap.ticker.add(gsap.updateRoot)
  }
  const unmode = clock.onMode((mode) => (mode === 'manual' ? takeover() : untick && release()))
  return () => {
    unmode()
    if (untick) release()
  }
}

/** 接上时钟后的 gsap 与 ScrollTrigger；件里只从这里拿。 */
export function drivenGsap() {
  connectEngine('gsap', attach)
  return { gsap, ScrollTrigger }
}

/** GSAP 的特殊参数（认领属性时跳过）。 */
const SPECIAL = new Set([
  'duration',
  'delay',
  'ease',
  'repeat',
  'repeatDelay',
  'yoyo',
  'stagger',
  'overwrite',
  'immediateRender',
  'paused',
  'scrollTrigger',
  'startAt',
  'keyframes',
  'lazy',
  'id',
  'data',
  'inherit',
  'runBackwards',
  'callbackScope',
])

type TweenVars = NonNullable<Parameters<typeof gsap.to>[1]>
type Tween = ReturnType<typeof gsap.to>

export type GsapVars = TweenVars & {
  /** 只收函数：令牌经 toGsap(名) 给，不写 GSAP 自带的缓动名。 */
  ease?: EaseFn
}

/** 认领一组元素上 vars 写到的属性，返回释放函数。 */
export function claimGsap(targets: readonly Element[], vars: TweenVars) {
  const properties = Object.keys(vars).filter((key) => !SPECIAL.has(key) && !key.startsWith('on'))
  const releases = targets.map((target) => claim(target, properties, 'gsap'))
  return () => {
    for (const release of releases) release()
  }
}

/**
 * 经驱动层建一段 GSAP 补间：认领属性、跟时钟走、减少动态效果时直接落到终态（不建滚动触发）。
 * 返回补间与 stop（停掉并释放认领）。
 */
export function gsapTo(targets: readonly Element[], vars: GsapVars) {
  const { gsap: g } = drivenGsap()
  if (targets.length > 0 && reducedAt(targets[0])) {
    const { scrollTrigger: _skip, ...rest } = vars
    const tween = g.to([...targets], { ...rest, duration: 0, delay: 0, stagger: 0 })
    tween.progress(1)
    return { tween, stop: () => tween.kill() }
  }
  const release = claimGsap(targets, vars)
  const userComplete = vars.onComplete
  const tween = g.to([...targets], {
    ...vars,
    onComplete(this: Tween, ...args: unknown[]) {
      if (!vars.scrollTrigger && this.repeat() !== -1) release()
      ;(userComplete as ((...a: unknown[]) => void) | undefined)?.apply(this, args)
    },
  })
  return {
    tween,
    stop: () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      release()
    },
  }
}
