// SPDX-License-Identifier: MIT
// 轨迹测试（#409）：manual 时钟下按帧推进整段动画，每帧读元素「实际画出来」的位移、旋转、宽高、透明度，跟模型给的期望曲线比。
// 容差：位置（位移、宽高）±0.5px（半个像素，再小就是亚像素抗锯齿的量级）；时间 ±1 帧（16ms：引擎各自按帧取整，
// 第一帧落在 0 还是 16ms 不算错）；透明度 ±0.01；旋转 ±0.5°。比法：某一帧的实测值，只要等于期望曲线在 [t-1帧, t+1帧] 里
// 某一时刻的值（差在容差内）就算对上。
import { FRAME_MS, type MotionClock } from './clock.ts'

export const POSITION_TOLERANCE_PX = 0.5
export const TIME_TOLERANCE_FRAMES = 1
export const OPACITY_TOLERANCE = 0.01
export const ROTATION_TOLERANCE_DEG = 0.5

export type FrameValues = {
  x: number
  y: number
  rotate: number
  scaleX: number
  scaleY: number
  width: number
  height: number
  opacity: number
}
export type FrameSample = FrameValues & { t: number }
export type Expected = (t: number) => Partial<FrameValues>
export type Mismatch = { t: number; key: keyof FrameValues; actual: number; expected: number }

export const TOLERANCE: Readonly<Record<keyof FrameValues, number>> = {
  x: POSITION_TOLERANCE_PX,
  y: POSITION_TOLERANCE_PX,
  width: POSITION_TOLERANCE_PX,
  height: POSITION_TOLERANCE_PX,
  rotate: ROTATION_TOLERANCE_DEG,
  scaleX: OPACITY_TOLERANCE,
  scaleY: OPACITY_TOLERANCE,
  opacity: OPACITY_TOLERANCE,
}

/** 读元素这一刻计算后的 transform（位移、旋转、缩放）、布局宽高与透明度。 */
export function readFrame(element: Element): FrameValues {
  const style = getComputedStyle(element)
  const m = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform)
  const box = element.getBoundingClientRect()
  return {
    x: m.m41,
    y: m.m42,
    rotate: (Math.atan2(m.b, m.a) * 180) / Math.PI,
    scaleX: Math.hypot(m.a, m.b),
    scaleY: Math.hypot(m.c, m.d),
    width: (element as HTMLElement).offsetWidth ?? box.width,
    height: (element as HTMLElement).offsetHeight ?? box.height,
    opacity: Number(style.opacity),
  }
}

/** 时钟必须在 manual 模式：从现在起每 frameMs 推一帧、读一次，直到走完 durationMs（含第 0 帧）。t 从 0 算。 */
export function traceTrajectory(
  clock: MotionClock,
  read: () => FrameValues,
  durationMs: number,
  frameMs = FRAME_MS,
): FrameSample[] {
  const samples: FrameSample[] = [{ t: 0, ...read() }]
  for (let t = frameMs; t <= durationMs + frameMs / 2; t += frameMs) {
    clock.step(frameMs)
    samples.push({ t, ...read() })
  }
  return samples
}

/** 逐帧比对：返回对不上的点（空数组就是全对上）。纯函数。 */
export function compareTrajectory(
  samples: readonly FrameSample[],
  expected: Expected,
  { frameMs = FRAME_MS, tolerance = TOLERANCE }: { frameMs?: number; tolerance?: Partial<typeof TOLERANCE> } = {},
): Mismatch[] {
  const tol = { ...TOLERANCE, ...tolerance }
  const window = TIME_TOLERANCE_FRAMES * frameMs
  const out: Mismatch[] = []
  for (const sample of samples) {
    const center = expected(sample.t)
    for (const key of Object.keys(center) as (keyof FrameValues)[]) {
      const actual = sample[key]
      let hit = false
      for (let dt = -window; dt <= window && !hit; dt += 0.5) {
        const value = expected(sample.t + dt)[key]
        if (value !== undefined && Math.abs(actual - value) <= tol[key] + 1e-9) hit = true
      }
      if (!hit) out.push({ t: sample.t, key, actual, expected: center[key]! })
    }
  }
  return out
}
