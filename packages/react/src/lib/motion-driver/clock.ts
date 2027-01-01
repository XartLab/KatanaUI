// SPDX-License-Identifier: MIT
// 动效驱动层的时钟（#409）：全库一个，anime.js、GSAP、dotLottie、motion 都从它读时间。
// raf 模式跟 requestAnimationFrame（各引擎照常跑自己的帧循环，只有订了 onTick 的才由时钟推）；
// manual 模式时间只在 step / seek 时往前走，各引擎都改由时钟推：定格、按帧步进、轨迹测试一次对所有引擎生效。
// 时间只往前走（seek 到更早会抛错）：anime、GSAP 的已开始的动画回不去，宁可报错也不给出半对的画面。

/** 一帧的毫秒数：按帧步进、轨迹测试的默认步长（60Hz 取整）。 */
export const FRAME_MS = 16

export type FrameSource = {
  now: () => number
  request: (callback: (time: number) => void) => number
  cancel: (id: number) => void
}

export type ClockMode = 'raf' | 'manual'
export type TickListener = (now: number, dt: number) => void
export type ModeListener = (mode: ClockMode) => void

export type MotionClock = {
  /** 当前时间（毫秒，与 performance.now 同一基准，manual 下停在最后一次 step / seek）。 */
  now: () => number
  mode: () => ClockMode
  /** 订每一帧；raf 模式下有订阅者时时钟才开 requestAnimationFrame。 */
  onTick: (listener: TickListener) => () => void
  /** 订模式切换；订上时立刻按当前模式调一次。 */
  onMode: (listener: ModeListener) => () => void
  manual: () => void
  auto: () => void
  step: (ms?: number) => void
  seek: (time: number) => void
}

export const browserFrameSource = (): FrameSource => ({
  now: () => performance.now(),
  request: (callback) =>
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(callback)
      : (setTimeout(() => callback(performance.now()), FRAME_MS) as unknown as number),
  cancel: (id) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id)),
})

export function createClock(source: FrameSource = browserFrameSource()): MotionClock {
  let mode: ClockMode = 'raf'
  // raf 模式：now = source.now() - lag；manual 模式：now = frozen。
  let lag = 0
  let frozen = 0
  let last = Number.NEGATIVE_INFINITY
  let lastTick = Number.NaN
  let frame = 0
  const ticks = new Set<TickListener>()
  const modes = new Set<ModeListener>()

  const read = () => (mode === 'manual' ? frozen : source.now() - lag)
  const now = () => {
    const t = read()
    // raf 模式下 source 偶尔回退（不同来源的时间戳），钳住保证单调。
    last = Math.max(last, t)
    return last
  }
  // dt 是离上一次 tick 的时间（第一次是 0），与中间有没有人读过 now() 无关。
  const emit = (t: number) => {
    const dt = Number.isNaN(lastTick) ? 0 : t - lastTick
    lastTick = t
    const snapshot: TickListener[] = []
    for (const listener of ticks) snapshot.push(listener)
    for (const listener of snapshot) if (ticks.has(listener)) listener(t, dt)
  }
  const loop = (stamp: number) => {
    frame = 0
    if (mode !== 'raf' || ticks.size === 0) return
    const t = Math.max(last, stamp - lag)
    last = t
    emit(t)
    if (mode === 'raf' && ticks.size > 0) frame = source.request(loop)
  }
  const wake = () => {
    if (mode === 'raf' && ticks.size > 0 && !frame) frame = source.request(loop)
  }
  const sleep = () => {
    if (frame) source.cancel(frame)
    frame = 0
  }
  const setMode = (next: ClockMode) => {
    if (next === mode) return
    if (next === 'manual') {
      frozen = now()
      sleep()
    } else {
      lag = source.now() - frozen
      last = frozen
    }
    mode = next
    for (const listener of modes) listener(mode)
    wake()
  }
  const requireManual = (what: string) => {
    if (mode !== 'manual') throw new Error(`motion clock：${what} 只能在 manual 模式下用，先调 manual()`)
  }

  return {
    now,
    mode: () => mode,
    onTick(listener) {
      ticks.add(listener)
      wake()
      return () => {
        ticks.delete(listener)
        if (ticks.size === 0) sleep()
      }
    },
    onMode(listener) {
      modes.add(listener)
      listener(mode)
      return () => modes.delete(listener)
    },
    manual: () => setMode('manual'),
    auto: () => setMode('raf'),
    step(ms = FRAME_MS) {
      requireManual('step')
      if (!(ms >= 0) || !Number.isFinite(ms)) throw new RangeError(`motion clock：step 要非负有限的毫秒数，收到 ${ms}`)
      if (ms === 0) return
      frozen += ms
      last = frozen
      emit(frozen)
    },
    seek(time) {
      requireManual('seek')
      if (!Number.isFinite(time) || time < frozen)
        throw new RangeError(`motion clock：只能往后 seek（现在 ${frozen}，收到 ${time}）`)
      if (time === frozen) return
      frozen = time
      last = frozen
      emit(frozen)
    },
  }
}

type Engine = { name: string; attach: (clock: MotionClock) => () => void }
const engines = new Map<string, Engine>()
const detachers = new Map<string, () => void>()
let current: MotionClock | undefined

/** 全局唯一的时钟。 */
export function motionClock(): MotionClock {
  current ??= createClock()
  return current
}

/** 把引擎接到全局时钟上（同名只接一次）；换时钟时自动改接。各引擎的适配文件在第一次用时调。 */
export function connectEngine(name: string, attach: (clock: MotionClock) => () => void) {
  if (engines.has(name)) return
  engines.set(name, { name, attach })
  detachers.set(name, attach(motionClock()))
}

/** 换全局时钟（测试注入用）：已接的引擎从旧时钟摘下、接到新时钟；返回换回去的函数。 */
export function installClock(next: MotionClock): () => void {
  const previous = motionClock()
  const swap = (to: MotionClock) => {
    for (const detach of detachers.values()) detach()
    current = to
    for (const engine of engines.values()) detachers.set(engine.name, engine.attach(to))
  }
  swap(next)
  return () => swap(previous)
}
