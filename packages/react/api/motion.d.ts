// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { EaseFn, MotionTokenName, STAGGER_MAX, STAGGER_S, staggerDelay } from "./_shared/tokens.js";
/** 按下、开关、勾选、屏上位移：跟手。对应 --dur-snappy / --ease-snappy。 */
export declare const snappy: {
  type: 'tween';
  duration: number;
  ease: EaseFn;
};
/** 面板、侧栏、浮层升起。对应 --dur-gentle / --ease-gentle。 */
export declare const gentle: {
  type: 'tween';
  duration: number;
  ease: EaseFn;
};
/** 松手后落位、跟随滚动：慢一点、稳。对应 --dur-settle / --ease-settle。 */
export declare const settle: {
  type: 'tween';
  duration: number;
  ease: EaseFn;
};
/** 退场：慢起、全速离开，比入场短。对应 --dur-exit / --ease-exit。 */
export declare const exit: {
  type: 'tween';
  duration: number;
  ease: readonly [0.42, 0, 1, 1];
};
/** 悬停、按下、淡入、颜色与不透明度的小变化：先快后缓。对应 --dur-hover / --ease-hover。 */
export declare const hover: {
  type: 'tween';
  duration: number;
  ease: readonly [0, 0, 0.58, 1];
};
/** 接速度的令牌曲线：从静止起与同名令牌一样，被打断或拖拽松手时接上当时的速度。transition 里用，或 useFollowValue(源, carry('settle'))。 */
export declare const carry: (name?: MotionTokenName) => {
  type: import("motion").GeneratorFactory;
};
/** 匀速一圈的周期（秒），配 ease: 'linear'、repeat: Infinity。对应 --dur-spin。 */
export declare const SPIN_S = 1;
/** 拒绝 / 校验失败的横向抖动时长（秒）。对应 --dur-shake。 */
export declare const SHAKE_S = 0.36;
/** 拒绝抖动的关键帧（px，横向）。与 CSS 的 kc-shake 同形：先大后小、回到原位。 */
export declare const SHAKE_X: number[];
export { STAGGER_MAX, STAGGER_S, staggerDelay };
