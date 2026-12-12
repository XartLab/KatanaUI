// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { Bezier, EaseFn, EngineToken, MOTION_TOKENS, MotionTokenName, SpringParams, bezierCss, cubicBezierEase, springCurve, staggerMs, toAnime, toCss, toGsap } from "./_shared/tokens.js";
/** 一帧的毫秒数：按帧步进、轨迹测试的默认步长（60Hz 取整）。 */
export declare const FRAME_MS = 16;
type FrameSource = {
  now: () => number;
  request: (callback: (time: number) => void) => number;
  cancel: (id: number) => void;
};
type ClockMode = 'raf' | 'manual';
type TickListener = (now: number, dt: number) => void;
type ModeListener = (mode: ClockMode) => void;
type MotionClock = {
  /** 当前时间（毫秒，与 performance.now 同一基准，manual 下停在最后一次 step / seek）。 */
  now: () => number;
  mode: () => ClockMode;
  /** 订每一帧；raf 模式下有订阅者时时钟才开 requestAnimationFrame。 */
  onTick: (listener: TickListener) => () => void;
  /** 订模式切换；订上时立刻按当前模式调一次。 */
  onMode: (listener: ModeListener) => () => void;
  manual: () => void;
  auto: () => void;
  step: (ms?: number) => void;
  seek: (time: number) => void;
};
export declare function createClock(source?: FrameSource): MotionClock;
/** 全局唯一的时钟。 */
export declare function motionClock(): MotionClock;
/** 换全局时钟（测试注入用）：已接的引擎从旧时钟摘下、接到新时钟；返回换回去的函数。 */
export declare function installClock(next: MotionClock): () => void;
/** 定格：所有引擎停在当前这一帧。 */
export declare const freezeMotion: () => void;
/** 定格时往前走 ms 毫秒（默认一帧）。 */
export declare const stepMotion: (ms?: number) => void;
/** 继续：回到跟 requestAnimationFrame。 */
export declare const resumeMotion: () => void;
type EngineName = 'anime' | 'gsap' | 'motion' | 'lottie' | 'css';
export declare class OwnershipError extends Error {
  name: string;
}
/** 开关运行时检查（默认：开发构建开、生产构建关）。 */
export declare const setOwnershipChecks: (on: boolean) => void;
/** 认领属性；检查关着时什么都不做。 */
export declare function claim(target: object, properties: readonly string[], engine: EngineName): () => void;
/** 某个属性现在归谁（检查关着时总是 undefined）。 */
export declare const holderOf: (target: object, property: string) => EngineName | undefined;
/** 这个元素这里要不要减少动态效果。 */
export declare function reducedAt(element: Element | null | undefined): boolean;
export declare const POSITION_TOLERANCE_PX = 0.5;
export declare const TIME_TOLERANCE_FRAMES = 1;
export declare const OPACITY_TOLERANCE = 0.01;
export declare const ROTATION_TOLERANCE_DEG = 0.5;
type FrameValues = {
  x: number;
  y: number;
  rotate: number;
  scaleX: number;
  scaleY: number;
  width: number;
  height: number;
  opacity: number;
};
type FrameSample = FrameValues & {
  t: number;
};
type Expected = (t: number) => Partial<FrameValues>;
type Mismatch = {
  t: number;
  key: keyof FrameValues;
  actual: number;
  expected: number;
};
export declare const TOLERANCE: Readonly<Record<keyof FrameValues, number>>;
/** 读元素这一刻计算后的 transform（位移、旋转、缩放）、布局宽高与透明度。 */
export declare function readFrame(element: Element): FrameValues;
/** 时钟必须在 manual 模式：从现在起每 frameMs 推一帧、读一次，直到走完 durationMs（含第 0 帧）。t 从 0 算。 */
export declare function traceTrajectory(clock: MotionClock, read: () => FrameValues, durationMs: number, frameMs?: number): FrameSample[];
/** 逐帧比对：返回对不上的点（空数组就是全对上）。纯函数。 */
export declare function compareTrajectory(samples: readonly FrameSample[], expected: Expected, { frameMs, tolerance }?: {
  frameMs?: number;
  tolerance?: Partial<typeof TOLERANCE>;
}): Mismatch[];
export { type Bezier, type ClockMode, type EaseFn, type EngineName, type EngineToken, type Expected, type FrameSample, type FrameSource, type FrameValues, MOTION_TOKENS, type Mismatch, type MotionClock, type MotionTokenName, type SpringParams, type TickListener, bezierCss, cubicBezierEase, springCurve, staggerMs, toAnime, toCss, toGsap };
