// SPDX-License-Identifier: MIT
// anime.js 5 接到驱动层时钟（#409）。只按模块引入：animejs/animation、animejs/engine。
// raf 模式：动画照常由 anime 自己的 engine 帧循环推。manual 模式：engine.pause() 冻住所有 anime 计时器（含不经驱动层的），
// 经这里建的动画暂停后每帧按时钟 seek(now - 起点)——不用 engine.update(t)：engine 的计时器起点取 performance.now()，
// 时钟在测试里会比真实时间走得快，晚建的动画会一出来就跳到中间；seek 不看墙上时间，任意步长都确定。
// 回到 raf：engine.resume() 把计时器按当前进度重新对齐，动画 resume()，不跳。
import type { AnimationParams, FunctionValue } from 'animejs'
import { animate, type JSAnimation } from 'animejs/animation'
import { engine } from 'animejs/engine'
import { connectEngine, motionClock, type ClockMode, type MotionClock } from './clock.ts'
import type { EaseFn } from './curves.ts'
import { claim } from './ownership.ts'
import { reducedAt } from './reduced.ts'

type Run = { animation: JSAnimation; startedAt: number; release: () => void }
const runs = new Set<Run>()

function attach(clock: MotionClock) {
  let untick: (() => void) | undefined
  let hiddenPause = engine.pauseOnDocumentHidden
  const takeover = () => {
    hiddenPause = engine.pauseOnDocumentHidden
    engine.pauseOnDocumentHidden = false
    engine.pause()
    const now = clock.now()
    for (const run of runs) {
      run.animation.pause()
      run.startedAt = now - (run.animation.currentTime + run.animation._delay)
    }
    untick = clock.onTick((t) => {
      for (const run of runs) seekRun(run, t)
    })
  }
  const release = () => {
    untick?.()
    untick = undefined
    engine.pauseOnDocumentHidden = hiddenPause
    engine.resume()
    for (const run of runs) run.animation.resume()
  }
  const unmode = clock.onMode((mode: ClockMode) => (mode === 'manual' ? takeover() : untick && release()))
  return () => {
    unmode()
    if (untick) release()
  }
}

// seek 的时间不含动画层的延迟（anime 把各目标延迟里最小的那个提成 _delay，currentTime 从 −_delay 起算），先扣掉。
const seekRun = (run: Run, now: number) => {
  run.animation.seek(Math.max(0, now - run.startedAt - run.animation._delay))
  if (run.animation.completed) finish(run)
}

const finish = (run: Run) => {
  if (!runs.delete(run)) return
  run.release()
}

/** 把 anime 接到全局时钟上（幂等）。 */
export const connectAnime = () => connectEngine('anime', attach)

/** 不是动画属性的参数名（认领属性时跳过）。 */
const OPTION_KEYS = new Set([
  'duration',
  'delay',
  'ease',
  'loop',
  'loopDelay',
  'alternate',
  'reversed',
  'autoplay',
  'frameRate',
  'playbackRate',
  'playbackEase',
  'composition',
  'modifier',
  'keyframes',
  'id',
  'muted',
  'priority',
])

export type AnimeParams = Omit<AnimationParams, 'ease' | 'autoplay'> & {
  /** 只收函数：令牌经 toAnime(名) 给，不写 anime 自带的缓动名。 */
  ease: EaseFn
  duration: number | FunctionValue<number>
}

export type DrivenAnimation = { animation: JSAnimation | undefined; stop: () => void }

/**
 * 经驱动层建一段 anime 动画：认领属性、跟时钟走、减少动态效果时直接落到终态（无限循环的不建）。
 * targets 是同一组元素；属性按 anime 的写法。
 */
export function animeAnimate(targets: readonly Element[], params: AnimeParams): DrivenAnimation {
  connectAnime()
  const clock = motionClock()
  const infinite = params.loop === true || params.loop === Number.POSITIVE_INFINITY
  if (targets.length > 0 && reducedAt(targets[0])) {
    if (infinite) return { animation: undefined, stop: () => {} }
    const animation = animate([...targets], { ...params, autoplay: false } as AnimationParams)
    animation.complete()
    return { animation, stop: () => animation.revert() }
  }
  const properties = Object.keys(params).filter((key) => !OPTION_KEYS.has(key) && !key.startsWith('on'))
  const releases = targets.map((target) => claim(target, properties, 'anime'))
  const manual = clock.mode() === 'manual'
  const userComplete = params.onComplete as ((self: JSAnimation) => void) | undefined
  const run: Run = {
    animation: undefined as unknown as JSAnimation,
    startedAt: clock.now(),
    release: () => {
      for (const release of releases) release()
    },
  }
  run.animation = animate([...targets], {
    ...params,
    autoplay: !manual,
    onComplete: (self: JSAnimation) => {
      finish(run)
      userComplete?.(self)
    },
  } as AnimationParams)
  runs.add(run)
  if (manual) seekRun(run, run.startedAt)
  return {
    animation: run.animation,
    stop: () => {
      run.animation.cancel()
      finish(run)
    },
  }
}
