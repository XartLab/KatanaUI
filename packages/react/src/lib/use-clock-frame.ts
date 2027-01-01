// SPDX-License-Identifier: MIT
import { useCallback, useEffect, useRef } from 'react'
import { clockFrame } from './motion-driver/timers.ts'

/** 经统一时钟（clockFrame）调度单帧回调，并在组件卸载时自动取消全部未触发帧。 */
export function useClockFrame(): (fn: (now: number) => void) => () => void {
  const offs = useRef<Set<() => void> | null>(null)
  useEffect(
    () => () => {
      offs.current?.forEach((f) => f())
      offs.current = null
    },
    [],
  )
  return useCallback((fn: (now: number) => void) => {
    const s = (offs.current ??= new Set())
    const off = clockFrame((now) => {
      s.delete(off)
      fn(now)
    })
    s.add(off)
    return () => {
      s.delete(off)
      off()
    }
  }, [])
}
