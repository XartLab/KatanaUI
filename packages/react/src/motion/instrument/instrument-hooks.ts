// SPDX-License-Identifier: MIT
// 显示器图形件共用的钩子：按帧硬切的入场序列与循环节拍（经动效驱动层的 anime.js，跟全局时钟走），量盒子尺寸。
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { animeAnimate } from '../../lib/motion-driver/anime.ts'
import { reducedAt } from '../../lib/motion-driver/reduced.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { stepsEase } from './instrument-sequence.ts'

/** loop：入场放完停 hold 帧再从头，循环节拍一直走；enter：入场放一次停在终态；still：直接画终态，不动。 */
export type InstrumentPlay = 'loop' | 'enter' | 'still'

export type InstrumentPlayOptions = {
  /** 入场序列的帧数（终态是第 frames 帧）。 */
  frames: number
  /** 一帧的毫秒数（83 是 2s、125 是 3s）。 */
  frameMs: number
  /** loop 时入场放完停几帧再从头。 */
  hold?: number
  /** 循环节拍的一拍毫秒数；不给就没有节拍。 */
  tickMs?: number
  /** 节拍什么时候走：只在 loop（默认），或 loop 与 enter 都走。 */
  tickIn?: 'loop' | 'always'
  /** loop 时入场序列要不要从头再放（默认要）；false 时只放一次，之后只有节拍在走。 */
  repeat?: boolean
}

type Progressed = { iterationProgress: number }

/** 节拍一圈的拍数：动画要有限的终点，转完一圈从 0 再来。 */
const TICK_SPAN = 100_000

/**
 * 入场帧号 frame（0…frames）与循环拍号 tick：都由 animeAnimate 在元素上推一个自定义属性（阶梯缓动，硬切），onUpdate 读进度。
 * 跟全局时钟（manual 时钟可按帧步进）；减少动态效果或 still 时 frame 直接是 frames、tick 是 0。
 */
export function useInstrumentPlay(
  ref: RefObject<Element | null>,
  play: InstrumentPlay,
  { frames, frameMs, hold = 0, tickMs, tickIn = 'loop', repeat = true }: InstrumentPlayOptions,
) {
  const reduced = useMotionReduced()
  const end = Math.max(0, Math.round(frames))
  const still = play === 'still' || reduced
  const [frame, setFrame] = useState(still ? end : 0)
  const [tick, setTick] = useState(0)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || still || reducedAt(element)) {
      setFrame(end)
      setTick(0)
      return
    }
    setFrame(0)
    setTick(0)
    const sequence =
      end > 0
        ? animeAnimate([element], {
            '--k-instrument-frame': [0, end],
            duration: end * frameMs,
            ease: stepsEase(end),
            loop: play === 'loop' && repeat,
            loopDelay: hold * frameMs,
            onUpdate: (self: Progressed) => setFrame(Math.min(end, Math.floor(self.iterationProgress * end + 1e-6))),
            onLoop: () => setFrame(0),
            onComplete: () => setFrame(end),
          })
        : undefined
    const beat =
      tickMs && (play === 'loop' || tickIn === 'always')
        ? animeAnimate([element], {
            '--k-instrument-tick': [0, TICK_SPAN],
            duration: TICK_SPAN * tickMs,
            ease: stepsEase(TICK_SPAN),
            loop: true,
            onUpdate: (self: Progressed) => setTick(Math.floor(self.iterationProgress * TICK_SPAN + 1e-6)),
          })
        : undefined
    return () => {
      sequence?.stop()
      beat?.stop()
    }
  }, [ref, play, still, end, frameMs, hold, tickMs, tickIn, repeat])

  return { frame: still ? end : frame, tick: still ? 0 : tick, still }
}

/** 盒子的 CSS 像素尺寸（ResizeObserver）；没量到之前是 0 × 0。 */
export function useBoxSize(ref: RefObject<Element | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      const box = entry!.contentRect
      setSize((current) =>
        current.width === box.width && current.height === box.height
          ? current
          : { width: box.width, height: box.height },
      )
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return size
}
