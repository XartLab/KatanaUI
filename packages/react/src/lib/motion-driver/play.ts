// SPDX-License-Identifier: MIT
// 动效描述的解释器（#417）：按描述在 root 里找语义目标，先把每轨的起点值写上（错峰没轮到的停在 from，同 CSS 的 fill: both），
// 再每轨经 animeAnimate / gsapTo 建一段（认领属性、跟时钟、减少动态效果直接到终态都照驱动层的规矩）。
import { set as animeSet } from 'animejs/utils'
import { animeAnimate } from './anime.ts'
import {
  compileAnime,
  compileGsap,
  validateDescription,
  type MotionDescription,
  type MotionTrack,
} from './description.ts'
import { drivenGsap, gsapTo } from './gsap.ts'
import { reducedAt } from './reduced.ts'

export type DescriptionEngine = 'anime' | 'gsap'
export type PlayedDescription = { finished: Promise<void>; stop: () => void }

/** root 里（含 root 自己）data-slot 或 data-role 等于 name 的元素，按文档顺序。 */
export function resolveTargets(root: Element, name: string): Element[] {
  const selector = `[data-slot="${CSS.escape(name)}"], [data-role="${CSS.escape(name)}"]`
  return [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll(selector)]
}

const setFrom = (engine: DescriptionEngine, targets: Element[], track: MotionTrack) => {
  if (engine === 'gsap') {
    const { gsap } = drivenGsap()
    const vars = compileGsap(track)
    gsap.set(targets, vars.startAt)
  } else {
    const params = compileAnime(track)
    animeSet(targets, { [track.property]: (params[track.property] as unknown[])[0] as string | number })
  }
}

/** 放一段描述。没有目标的轨道跳过；全部轨道放完（或减少动态效果时立即）finished 落定。 */
export function playDescription(
  root: Element,
  desc: MotionDescription,
  { engine = 'anime' }: { engine?: DescriptionEngine } = {},
): PlayedDescription {
  validateDescription(desc)
  if (desc.trigger.kind === 'scroll' && engine !== 'gsap')
    throw new Error(`动效描述：${desc.name} 是滚动触发，只走 GSAP`)
  const reduce = reducedAt(root)
  const stops: (() => void)[] = []
  const waits: Promise<void>[] = []
  for (const track of desc.tracks) {
    const targets = resolveTargets(root, track.target)
    if (targets.length === 0) continue
    if (!reduce) setFrom(engine, targets, track)
    const { promise, resolve } = Promise.withResolvers<void>()
    waits.push(promise)
    if (engine === 'gsap') {
      const vars = compileGsap(track, desc.trigger, reduce)
      const scroll =
        'scrollTrigger' in vars && vars.scrollTrigger
          ? { scrollTrigger: { ...vars.scrollTrigger, trigger: root } }
          : null
      const run = gsapTo(targets, { ...vars, ...scroll, onComplete: () => resolve() })
      if (reduce) resolve()
      stops.push(run.stop)
    } else {
      const run = animeAnimate(targets, { ...compileAnime(track, reduce), onComplete: () => resolve() })
      if (reduce) resolve()
      stops.push(run.stop)
    }
  }
  return {
    finished: Promise.all(waits).then(() => undefined),
    stop: () => {
      for (const stop of stops) stop()
    },
  }
}
