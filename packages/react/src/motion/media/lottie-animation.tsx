// SPDX-License-Identifier: MIT
// 设计师交付的矢量动画（Lottie / dotLottie）的最小播放件（#409 样板）：播放器经驱动层由统一时钟推（定格、步进、轨迹测试一起生效），
// 减少动态效果时停在最后一帧。运行时选型还没定（#405：Rive / dotLottie / 自研格式），所以只放在实验出口 @katana-ui/react/labs。
// wasm：默认从 CDN 取；用 setLottieWasmUrl 指到自己打包的那份（文档站与测试就是这样）。
import { useEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { driveLottie } from '../../lib/motion-driver/lottie.ts'

export type LottieAnimationProps = {
  /** The Lottie JSON (object or string) or dotLottie bytes to play. */
  data: Record<string, unknown> | string | ArrayBuffer
  /** Accessible name of the animation; without it the canvas is hidden from assistive technology. */
  label?: string
  /** Whether to start over when it reaches the end; otherwise it rests on the last frame. */
  loop?: boolean
  /** Extra class names for the canvas; give it a size, the animation fits inside. */
  className?: string
}

/** Plays a designer-made vector animation on a canvas, driven by the shared motion clock. */
export function LottieAnimation({ data, label, loop = false, className }: LottieAnimationProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const driven = driveLottie({ canvas, data, loop })
    return driven.destroy
  }, [data, loop])
  return (
    <canvas
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn('block size-full', className)}
      data-slot="lottie-animation"
      ref={ref}
      role={label ? 'img' : undefined}
    />
  )
}
