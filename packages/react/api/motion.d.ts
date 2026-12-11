// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
export declare const snappy: {
  stiffness: number;
  damping: number;
  mass: number;
  restDelta: number;
  type: 'spring';
};
export declare const gentle: {
  stiffness: number;
  damping: number;
  mass: number;
  restDelta: number;
  type: 'spring';
};
export declare const settle: {
  stiffness: number;
  damping: number;
  mass: number;
  restDelta: number;
  type: 'spring';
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
/** 匀速一圈的周期（秒），配 ease: 'linear'、repeat: Infinity。对应 --dur-spin。 */
export declare const SPIN_S = 1;
/** 错峰步长（秒）。对应 --stagger。用 staggerDelay(i)，不要自己乘。 */
export declare const STAGGER_S = 0.03;
/** 错峰最多错几项，之后同时进，免得长列表拖尾。 */
export declare const STAGGER_MAX = 6;
/** 拒绝 / 校验失败的横向抖动时长（秒）。对应 --dur-shake。 */
export declare const SHAKE_S = 0.36;
/** 第 i 项的错峰延迟（秒）。reduce 为真（减少动态效果）时为 0。 */
export declare const staggerDelay: (index: number, reduce?: boolean) => number;
/** 拒绝抖动的关键帧（px，横向）。与 CSS 的 kc-shake 同形：先大后小、回到原位。 */
export declare const SHAKE_X: number[];
