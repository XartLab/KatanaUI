// SPDX-License-Identifier: MIT
// 统一定时器、单帧调度与墙上时钟（#589 A1）：全库组件不再直接调 setTimeout / setInterval / requestAnimationFrame / performance.now / Date.now。
// raf 模式下透传浏览器原生定时器与 Date.now()（不改变运行时手感，vi.useFakeTimers / page.clock 也继续透明生效）；
// manual 模式（freezeMotion / motionClock().manual()）下所有定时器、单帧回调与墙上时间一并冻结，仅在 step / seek 时按到期时间顺序推进。
import { connectEngine, motionClock, type ClockMode, type MotionClock } from './clock.ts'

type Entry = {
  clock: MotionClock
  fn: () => void
  origin: number
  ticks: number
  due: number
  interval: number | null
  timeoutId: ReturnType<typeof setTimeout> | null
  intervalId: ReturnType<typeof setInterval> | null
  clearTimeoutFn: typeof clearTimeout | null
  clearIntervalFn: typeof clearInterval | null
  armedWithTimeout: typeof setTimeout | null
  armedWithInterval: typeof setInterval | null
  cancelled: boolean
}

const MAX_MANUAL_STEPS = 10_000
const entries = new Set<Entry>()
let mode: ClockMode = 'raf'
let defaultClock: MotionClock | null = null
let monoShifted = false
let manualCursor: number | null = null
let frozenWall = 0
let frozenMono = 0
let pinnedWall: number | null = null
let pinnedMono = 0

const safeDelay = (ms: number) => (Number.isFinite(ms) && ms > 0 ? ms : 0)
const nowOf = (clock: MotionClock) => manualCursor ?? clock.now()

function isStaleNative(entry: Entry) {
  return (
    (entry.armedWithTimeout !== null && entry.armedWithTimeout !== globalThis.setTimeout) ||
    (entry.armedWithInterval !== null && entry.armedWithInterval !== globalThis.setInterval)
  )
}

function clearNative(entry: Entry) {
  if (entry.timeoutId !== null) {
    const clear = entry.clearTimeoutFn ?? globalThis.clearTimeout
    clear.call(globalThis, entry.timeoutId)
    entry.timeoutId = null
  }
  if (entry.intervalId !== null) {
    const clear = entry.clearIntervalFn ?? globalThis.clearInterval
    clear.call(globalThis, entry.intervalId)
    entry.intervalId = null
  }
}

function armNative(entry: Entry, clock: MotionClock, initial = false, initialDelay?: number) {
  clearNative(entry)
  if (entry.cancelled) return
  if (entry.interval !== null) {
    const period = entry.interval
    const onTick = () => {
      if (entry.cancelled || mode !== 'raf') return
      entry.origin = clock.now()
      entry.ticks = 1
      entry.due = entry.origin + period
      entry.fn()
    }
    if (initial) {
      entry.armedWithInterval = globalThis.setInterval
      entry.clearIntervalFn = globalThis.clearInterval
      entry.intervalId = globalThis.setInterval(onTick, period)
    } else {
      const wait = Math.max(0, entry.due - clock.now())
      entry.armedWithTimeout = globalThis.setTimeout
      entry.clearTimeoutFn = globalThis.clearTimeout
      entry.timeoutId = globalThis.setTimeout(() => {
        entry.timeoutId = null
        if (entry.cancelled || mode !== 'raf') return
        onTick()
        if (!entry.cancelled && mode === 'raf') {
          entry.armedWithInterval = globalThis.setInterval
          entry.clearIntervalFn = globalThis.clearInterval
          entry.intervalId = globalThis.setInterval(onTick, period)
        }
      }, wait)
    }
    return
  }
  const wait = initial && initialDelay !== undefined ? initialDelay : Math.max(0, entry.due - clock.now())
  entry.armedWithTimeout = globalThis.setTimeout
  entry.clearTimeoutFn = globalThis.clearTimeout
  entry.timeoutId = globalThis.setTimeout(() => {
    entry.timeoutId = null
    if (entry.cancelled || mode !== 'raf') return
    entries.delete(entry)
    entry.fn()
  }, wait)
}

function flushManual(clock: MotionClock, now: number) {
  let guard = 0
  while (guard < MAX_MANUAL_STEPS) {
    let next: Entry | null = null
    for (const entry of entries) {
      if (entry.cancelled || entry.clock !== clock || entry.due > now) continue
      if (next === null || entry.due < next.due) next = entry
    }
    if (next === null) break
    guard += 1
    const due = next.due
    if (next.interval !== null) {
      next.ticks += 1
      next.due = next.origin + next.ticks * next.interval
    } else {
      entries.delete(next)
    }
    const prevCursor = manualCursor
    manualCursor = due
    try {
      next.fn()
    } finally {
      manualCursor = prevCursor
    }
  }
}

function attach(clock: MotionClock) {
  defaultClock ??= clock
  monoShifted = clock !== defaultClock || clock.mode() === 'manual'
  let untick: (() => void) | undefined
  const onMode = (nextMode: ClockMode) => {
    mode = nextMode
    if (nextMode === 'manual') {
      monoShifted = true
      frozenMono = clock.now()
      frozenWall = pinnedWall !== null ? pinnedWall + (frozenMono - pinnedMono) : Date.now()
      for (const entry of [...entries]) {
        if (entry.clock !== clock) continue
        if (isStaleNative(entry)) {
          entry.cancelled = true
          entries.delete(entry)
          continue
        }
        clearNative(entry)
      }
      untick ??= clock.onTick((t) => flushManual(clock, t))
    } else {
      untick?.()
      untick = undefined
      for (const entry of [...entries]) {
        if (entry.cancelled || entry.clock !== clock) continue
        if (isStaleNative(entry)) {
          entry.cancelled = true
          entries.delete(entry)
          continue
        }
        if (entry.timeoutId === null && entry.intervalId === null) armNative(entry, clock)
      }
    }
  }
  const unmode = clock.onMode(onMode)
  return () => {
    unmode()
    untick?.()
    untick = undefined
  }
}

/** 把定时器与墙上时钟接到全局时钟上（幂等）。 */
export function connectTimers(): void {
  connectEngine('timers', attach)
}

/** 单调时钟（毫秒），替代 performance.now()；冻结后及恢复自动模式均保持同一条连续单调时间轴。 */
export function clockNow(): number {
  connectTimers()
  if (manualCursor !== null) return manualCursor
  return monoShifted ? motionClock().now() : performance.now()
}

/** 墙上时钟（epoch 毫秒），替代 Date.now() / new Date()；manual 模式或 setWallTime 下可定住。 */
export function clockWallNow(): number {
  connectTimers()
  const now = nowOf(motionClock())
  if (mode === 'manual') return frozenWall + (now - frozenMono)
  if (pinnedWall !== null) return pinnedWall + (now - pinnedMono)
  return Date.now()
}

/** 固定墙上时钟起点（传 null 恢复系统 Date.now()）；返回还原函数。 */
export function setWallTime(epochMs: number | null): () => void {
  connectTimers()
  const prevPinned = pinnedWall
  const prevMono = pinnedMono
  const prevFrozenWall = frozenWall
  const prevFrozenMono = frozenMono
  const now = nowOf(motionClock())
  if (epochMs === null) {
    pinnedWall = null
    if (mode === 'manual') {
      frozenWall = Date.now()
      frozenMono = now
    }
  } else {
    pinnedWall = epochMs
    pinnedMono = now
    if (mode === 'manual') {
      frozenWall = epochMs
      frozenMono = now
    }
  }
  return () => {
    pinnedWall = prevPinned
    pinnedMono = prevMono
    frozenWall = prevFrozenWall
    frozenMono = prevFrozenMono
  }
}

/** 单次定时：返回取消函数。替代 setTimeout / clearTimeout。 */
export function clockTimeout(fn: () => void, ms = 0): () => void {
  connectTimers()
  const clock = motionClock()
  const delay = safeDelay(ms)
  const origin = nowOf(clock)
  const entry: Entry = {
    clock,
    fn,
    origin,
    ticks: 1,
    due: origin + delay,
    interval: null,
    timeoutId: null,
    intervalId: null,
    clearTimeoutFn: null,
    clearIntervalFn: null,
    armedWithTimeout: null,
    armedWithInterval: null,
    cancelled: false,
  }
  entries.add(entry)
  if (mode === 'raf') armNative(entry, clock, true, delay)
  return () => {
    entry.cancelled = true
    if (!isStaleNative(entry)) clearNative(entry)
    entries.delete(entry)
  }
}

/** 周期定时：返回取消函数。替代 setInterval / clearInterval。 */
export function clockInterval(fn: () => void, ms: number): () => void {
  connectTimers()
  const clock = motionClock()
  const period = Math.max(1, safeDelay(ms))
  const origin = nowOf(clock)
  const entry: Entry = {
    clock,
    fn,
    origin,
    ticks: 1,
    due: origin + period,
    interval: period,
    timeoutId: null,
    intervalId: null,
    clearTimeoutFn: null,
    clearIntervalFn: null,
    armedWithTimeout: null,
    armedWithInterval: null,
    cancelled: false,
  }
  entries.add(entry)
  if (mode === 'raf') armNative(entry, clock, true)
  return () => {
    entry.cancelled = true
    if (!isStaleNative(entry)) clearNative(entry)
    entries.delete(entry)
  }
}

/** 单帧回调：返回取消函数。替代一次性 requestAnimationFrame / cancelAnimationFrame。 */
export function clockFrame(fn: (now: number) => void): () => void {
  const clock = motionClock()
  let active = true
  const off = clock.onTick((now) => {
    if (!active) return
    active = false
    off()
    fn(now)
  })
  return () => {
    if (!active) return
    active = false
    off()
  }
}
