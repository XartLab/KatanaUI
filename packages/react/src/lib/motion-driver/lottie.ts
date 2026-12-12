// SPDX-License-Identifier: MIT
// dotLottie 接到驱动层时钟（#409）。播放器从不自己 play()（那会开它自己的 requestAnimationFrame），
// 而是每帧由时钟算出该到第几帧，setFrame(帧)：raf 模式下时钟在有播放器时开帧循环，manual 模式下跟 step / seek。
// wasm 默认从 CDN 取；文档站与测试用 setLottieWasmUrl 指到本地打包的那份（Vite 的 ?url）。
import { DotLottie, type Config } from '@lottiefiles/dotlottie-web'
import { motionClock } from './clock.ts'
import { claim } from './ownership.ts'
import { reducedAt } from './reduced.ts'

/** 设 dotLottie 播放器 wasm 的地址；要在第一个播放器建好之前调。 */
export const setLottieWasmUrl = (url: string) => DotLottie.setWasmUrl(url)

/**
 * 第 elapsed 毫秒该停在哪一帧：按素材自己的帧率（总帧数 / 时长）走；不循环时停在最后一帧（dotLottie 的帧号是 0 到 总帧数-1，
 * 再往后它也钳在最后一帧），循环时每过一个时长回到 0。纯函数。
 */
export function lottieFrameAt(elapsedMs: number, totalFrames: number, durationS: number, loop: boolean): number {
  if (!(totalFrames > 1) || !(durationS > 0)) return 0
  const last = totalFrames - 1
  const totalMs = durationS * 1000
  const elapsed = Math.max(0, elapsedMs)
  if (!loop) return elapsed >= totalMs ? last : Math.min((elapsed / totalMs) * totalFrames, last)
  return Math.min(((elapsed % totalMs) / totalMs) * totalFrames, last)
}

export type DrivenLottie = { player: DotLottie; destroy: () => void }

export type DriveLottieOptions = {
  canvas: HTMLCanvasElement
  data: Config['data']
  loop?: boolean
  onFrame?: (frame: number) => void
}

/** 建一个由时钟推的 dotLottie 播放器；减少动态效果时停在最后一帧（终态），不订时钟。 */
export function driveLottie({ canvas, data, loop = false, onFrame }: DriveLottieOptions): DrivenLottie {
  const release = claim(canvas, ['lottie-frame'], 'lottie')
  const player = new DotLottie({
    canvas,
    data,
    autoplay: false,
    loop: false,
    useFrameInterpolation: true,
    renderConfig: { autoResize: true, freezeOnOffscreen: false },
  })
  let untick: (() => void) | undefined
  let destroyed = false
  const show = (frame: number) => {
    player.setFrame(frame)
    onFrame?.(frame)
  }
  player.addEventListener('load', () => {
    if (destroyed) return
    const total = player.totalFrames
    const duration = player.duration
    if (reducedAt(canvas)) {
      show(Math.max(0, total - 1))
      return
    }
    const clock = motionClock()
    const startedAt = clock.now()
    show(0)
    untick = clock.onTick((now) => {
      const frame = lottieFrameAt(now - startedAt, total, duration, loop)
      show(frame)
      if (!loop && frame >= total - 1) {
        untick?.()
        untick = undefined
      }
    })
  })
  return {
    player,
    destroy: () => {
      destroyed = true
      untick?.()
      release()
      player.destroy()
    },
  }
}
