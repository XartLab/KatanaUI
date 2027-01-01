// SPDX-License-Identifier: MIT
// 定格 / 按帧步进 / 继续（#409）：一次接上 anime、GSAP、motion 与统一定时器（dotLottie 的播放器本来就跟时钟），再切时钟的模式。
// 测试与文档站的演示用它；件里不用（件只经各引擎的适配文件建动画）。
import { connectAnime } from './anime.ts'
import { FRAME_MS, motionClock } from './clock.ts'
import { drivenGsap } from './gsap.ts'
import { connectMotion } from './motion-engine.ts'
import { connectTimers } from './timers.ts'

/** 把各引擎与统一定时器都接到全局时钟上（幂等）。 */
export function connectAllEngines() {
  connectAnime()
  drivenGsap()
  connectMotion()
  connectTimers()
  return motionClock()
}

/** 定格：所有引擎停在当前这一帧。 */
export const freezeMotion = () => connectAllEngines().manual()
/** 定格时往前走 ms 毫秒（默认一帧）。 */
export const stepMotion = (ms = FRAME_MS) => connectAllEngines().step(ms)
/** 继续：回到跟 requestAnimationFrame。 */
export const resumeMotion = () => connectAllEngines().auto()
