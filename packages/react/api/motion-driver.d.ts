// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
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
type EaseFn = (progress: number) => number;
type SpringParams = {
  stiffness: number;
  damping: number;
  mass: number;
};
type SpringCurve = {
  ease: EaseFn;
  seconds: number;
  ms: number;
};
/** 弹簧从 0 到 1 的位移曲线，时长到它停下为止；ease(1) 记为 1（停下时离 1 不到千分之一）。纯函数。 */
export declare function springCurve({ stiffness, damping, mass }: SpringParams): SpringCurve;
type Bezier = readonly [number, number, number, number];
/** CSS cubic-bezier(x1, y1, x2, y2) 的进度函数：先按 x 解出曲线参数（牛顿法，端点切线竖直时二分），再取 y。纯函数。 */
export declare function cubicBezierEase([x1, y1, x2, y2]: Bezier): EaseFn;
/** cubic-bezier 的 CSS 写法，与 tokens.json 里的写法同格式。 */
export declare const bezierCss: ([x1, y1, x2, y2]: Bezier) => string;
type MotionTokenName = 'snappy' | 'gentle' | 'settle' | 'exit' | 'hover';
type EngineToken = {
  ease: EaseFn;
  ms: number;
  s: number;
  /** 缓动的 CSS 写法：弹簧是指向 tokens.css 里 linear() 的变量引用，补间是 cubic-bezier(...)。 */
  css: string;
  /** 时长的 CSS 写法。 */
  cssDuration: string;
};
export declare const MOTION_TOKENS: Readonly<Record<MotionTokenName, EngineToken>>;
/** anime.js 5 的写法：{ duration（毫秒）, ease（函数） }。 */
export declare const toAnime: (name: MotionTokenName) => {
  duration: number;
  ease: EaseFn;
};
/** GSAP 的写法：{ duration（秒）, ease（函数） }。 */
export declare const toGsap: (name: MotionTokenName) => {
  duration: number;
  ease: EaseFn;
};
/** CSS 的写法：transition 的时长与缓动。 */
export declare const toCss: (name: MotionTokenName) => {
  duration: string;
  easing: string;
};
/** 第 i 项的错峰延迟（毫秒），anime 用；规则同 lib/motion.ts 的 staggerDelay。 */
export declare const staggerMs: (index: number, reduce?: boolean) => number;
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
export type { Bezier, ClockMode, EaseFn, EngineName, EngineToken, Expected, FrameSample, FrameSource, FrameValues, Mismatch, MotionClock, MotionTokenName, SpringParams, TickListener };
