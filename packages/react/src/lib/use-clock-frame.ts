// SPDX-License-Identifier: MIT
import { useCallback, useEffect, useRef } from 'react'
import { clockFrame } from './motion-driver/timers.ts'

/** 经统一时钟（clockFrame）调度单帧回调，并在组件卸载时自动取消全部未触发帧。 */
export function useClockFrame(): (fn: (now: number) => void) => () => void {
  const offs = useRef<Set<() => void> | null>(null)
  useEffect(
    () => () => {
      offs.current?.forEach((off) => off())
      offs.current?.clear()
    },
    [],
  )
  return useCallback((fn: (now: number) => void) => {
    const set = (offs.current ??= new Set())
    const off = clockFrame((now) => {
      set.delete(off)
      fn(now)
    })
    set.add(off)
    return () => {
      set.delete(off)
      off()
    }
  }, [])
}
