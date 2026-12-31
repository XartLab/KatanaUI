// SPDX-License-Identifier: MIT
// motion 15 接到驱动层时钟（#409）。没定格过时：motion 照常跑自己的帧循环（能交给浏览器的 WAAPI 加速照旧）。
// manual 模式：MotionGlobalConfig.useManualTiming = true（motion 把原本交给 WAAPI 的动画也改在 JS 里跑），每帧 processFrame(时钟时间)。
// 回到 raf 时不还给 motion 自己的时间（#415）：时钟的时间从定格处接着走、比 performance.now 慢了定格那么久，motion 若改回读
// performance.now，进行中的动画会一下跳到墙上时间的位置。所以定格过一次之后 motion 一直跟时钟走（raf 模式下由时钟的帧循环推），
// 不再交给 WAAPI；只有文档站审核与测试会定格，应用里不受影响。已在 WAAPI 上跑着的动画仍跟浏览器时钟：要测的动画在 manual() 之后再开始。
import { frameData, MotionGlobalConfig, processFrame } from 'motion'
import { connectEngine, type MotionClock } from './clock.ts'

function attach(clock: MotionClock) {
  let untick: (() => void) | undefined
  let offset = 0
  const takeover = () => {
    if (untick) return
    // motion 的时间基准是它最后一帧的时间戳；时钟比它慢时差值补上，motion 看到的时间不回退。
    offset = Math.max(0, frameData.timestamp - clock.now())
    MotionGlobalConfig.useManualTiming = true
    processFrame(clock.now() + offset)
    untick = clock.onTick((t) => processFrame(t + offset))
  }
  // 已经接过时钟、又定格一次：时钟停住的时刻比 motion 最后画的那一帧晚（机器忙时晚几百毫秒），当场走到停住的时刻。
  // 不对齐的话定格后的第一步会把这段一次补上，刚开始的动画直接跳到半路（#566 grid-loader 截图时红时绿）。
  const freezeAgain = () => processFrame(clock.now() + offset)
  const unmode = clock.onMode((mode) => {
    if (mode !== 'manual') return
    if (untick) freezeAgain()
    else takeover()
  })
  return () => {
    unmode()
    if (!untick) return
    untick()
    untick = undefined
    MotionGlobalConfig.useManualTiming = false
  }
}

/** 把 motion 接到全局时钟上（幂等）。用 motion/react 的件在挂载时调一次。 */
export const connectMotion = () => connectEngine('motion', attach)
