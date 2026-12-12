// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
export type EaseFn = (progress: number) => number;
export type SpringParams = {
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
export type Bezier = readonly [number, number, number, number];
/** CSS cubic-bezier(x1, y1, x2, y2) 的进度函数：先按 x 解出曲线参数（牛顿法，端点切线竖直时二分），再取 y。纯函数。 */
export declare function cubicBezierEase([x1, y1, x2, y2]: Bezier): EaseFn;
/** cubic-bezier 的 CSS 写法，与 tokens.json 里的写法同格式。 */
export declare const bezierCss: ([x1, y1, x2, y2]: Bezier) => string;
export type MotionTokenName = 'snappy' | 'gentle' | 'settle' | 'exit' | 'hover';
export type EngineToken = {
  ease: EaseFn;
  ms: number;
  s: number;
  /** 缓动的 CSS 写法：弹簧是指向 tokens.css 里 linear() 的变量引用，补间是 cubic-bezier(...)。 */
  css: string;
  /** 时长的 CSS 写法。 */
  cssDuration: string;
  /** 接速度时速度项的阶数（carryCurve 的 k）：弹簧取自己的阻尼，补间取 snappy 的。 */
  carryK: number;
};
/** 错峰步长（秒）。对应 --stagger。 */
export declare const STAGGER_S = 0.03;
/** 错峰最多错几项，之后同时进，免得长列表拖尾。 */
export declare const STAGGER_MAX = 6;
/** 第 i 项的错峰延迟（秒）。reduce 为真（减少动态效果）时为 0。 */
export declare const staggerDelay: (index: number, reduce?: boolean) => number;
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
/** 第 i 项的错峰延迟（毫秒），anime 用；规则同 staggerDelay。 */
export declare const staggerMs: (index: number, reduce?: boolean) => number;
export {};
