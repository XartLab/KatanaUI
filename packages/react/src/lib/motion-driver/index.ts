// SPDX-License-Identifier: MIT
export { freezeMotion, stepMotion, resumeMotion } from './control.ts'
export {
  FRAME_MS,
  createClock,
  motionClock,
  installClock,
  type MotionClock,
  type ClockMode,
  type FrameSource,
  type TickListener,
} from './clock.ts'
export { MOTION_TOKENS, toAnime, toGsap, toCss, staggerMs, type MotionTokenName, type EngineToken } from './tokens.ts'
export { springCurve, cubicBezierEase, bezierCss, type EaseFn, type Bezier, type SpringParams } from './curves.ts'
export { claim, holderOf, OwnershipError, setOwnershipChecks, type EngineName } from './ownership.ts'
export { reducedAt } from './reduced.ts'
export {
  POSITION_TOLERANCE_PX,
  TIME_TOLERANCE_FRAMES,
  OPACITY_TOLERANCE,
  ROTATION_TOLERANCE_DEG,
  TOLERANCE,
  readFrame,
  traceTrajectory,
  compareTrajectory,
  type FrameValues,
  type FrameSample,
  type Expected,
  type Mismatch,
} from './trajectory.ts'
