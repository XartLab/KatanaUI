// SPDX-License-Identifier: MIT
// 件里订时钟帧的钩子（#417）：active 为真时订、为假时退；回调总是最新的那个，不因回调变化重订（elapsed 不归零）。
import { useEffect, useLayoutEffect, useRef } from 'react'
import { subscribeFrames, type FrameCallback } from './motion-driver/ticker.ts'

export function useMotionFrames(active: boolean, onFrame: FrameCallback, resetKey?: unknown) {
  const latest = useRef(onFrame)
  useLayoutEffect(() => {
    latest.current = onFrame
  })
  useEffect(() => {
    if (!active) return
    return subscribeFrames((elapsed, dt, now) => latest.current(elapsed, dt, now))
  }, [active, resetKey])
}
