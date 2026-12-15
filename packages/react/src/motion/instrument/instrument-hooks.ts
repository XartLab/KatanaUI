// SPDX-License-Identifier: MIT
// 显示器图形件共用的两个钩子：按帧步进（硬切，不插值）、量盒子尺寸。
import { useEffect, useRef, useState, type RefObject } from 'react'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { useMotionFrames } from '../../lib/use-motion-frames.ts'
import { useOnScreen } from '../shared.ts'

/**
 * 帧号：每 frameMs 毫秒加 1（2s 是 83、3s 是 125），只在帧号变的时候重渲染。
 * 暂停、减少动态效果、屏外或标签页隐藏时停在当前帧；reduced 为真时调用方画静止态。
 */
export function useFrameSteps(hostRef: RefObject<Element | null>, frameMs: number, paused = false) {
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(hostRef)
  const [frame, setFrame] = useState(0)
  const elapsed = useRef(0)
  useMotionFrames(onScreen && !paused && !reduced, (_, dt) => {
    elapsed.current += dt
    const next = Math.floor(elapsed.current / frameMs)
    setFrame((current) => (current === next ? current : next))
  })
  return { frame, reduced }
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
