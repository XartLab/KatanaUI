// SPDX-License-Identifier: MIT
// motion 15 接到驱动层时钟（#409）。raf 模式：motion 照常跑自己的帧循环（能交给浏览器的 WAAPI 加速照旧）。
// manual 模式：MotionGlobalConfig.useManualTiming = true（motion 把原本交给 WAAPI 的动画也改在 JS 里跑），每帧 processFrame(时钟时间)。
// 已在 WAAPI 上跑着的动画仍跟浏览器时钟：要测的动画在 manual() 之后再开始。回到 raf 时 motion 的时间回到 performance.now，进行中的动画会跳到真实时间的位置。
import { frameData, MotionGlobalConfig, processFrame } from 'motion'
import { connectEngine, type MotionClock } from './clock.ts'

function attach(clock: MotionClock) {
  let untick: (() => void) | undefined
  const takeover = () => {
    // motion 的时间基准是它最后一帧的时间戳；时钟定格过再回来时比 performance.now 慢，差值补上，motion 看到的时间不回退。
    const offset = Math.max(0, frameData.timestamp - clock.now())
    MotionGlobalConfig.useManualTiming = true
    processFrame(clock.now() + offset)
    untick = clock.onTick((t) => processFrame(t + offset))
  }
  const release = () => {
    untick?.()
    untick = undefined
    MotionGlobalConfig.useManualTiming = false
  }
  const unmode = clock.onMode((mode) => (mode === 'manual' ? takeover() : untick && release()))
  return () => {
    unmode()
    if (untick) release()
  }
}

/** 把 motion 接到全局时钟上（幂等）。用 motion/react 的件在挂载时调一次。 */
export const connectMotion = () => connectEngine('motion', attach)
