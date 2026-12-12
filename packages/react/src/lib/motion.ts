// SPDX-License-Identifier: MIT
// motion/react 用的动效令牌。用户 2026-12-12 定（#415）：全部走令牌曲线，不用物理弹簧。
// 曲线与时长的唯一定义在 motion-driver/tokens.ts（弹簧参数来自 @katana-ui/tokens 的 motion.tokens.json，解析成同一条 ease + 时长），
// 与 tokens.css 的 --ease-<名> / --dur-<名>、anime、GSAP 同轨。组件里只从这里取，不写数字（motion-ratchet 守着）。
// 每个角色一条曲线：入场与屏上位移 snappy / gentle / settle；退场 exit；悬停、按下、颜色与不透明度 hover；linear 只给在「跑」的东西。
// 曲线被打断时从当前位置重新起算、不接速度；拖拽松手与跟随指针 / 滚动的值要接速度，用 carry(名)（同一条曲线加起点速度项）。
import {
  EXIT_BEZIER,
  HOVER_BEZIER,
  MOTION_TOKENS,
  toMotion,
  toMotionCarry,
  type MotionTokenName,
} from './motion-driver/tokens.ts'

export { STAGGER_MAX, STAGGER_S, staggerDelay } from './motion-driver/tokens.ts'

/** 按下、开关、勾选、屏上位移：跟手。对应 --dur-snappy / --ease-snappy。 */
export const snappy = toMotion('snappy')
/** 面板、侧栏、浮层升起。对应 --dur-gentle / --ease-gentle。 */
export const gentle = toMotion('gentle')
/** 松手后落位、跟随滚动：慢一点、稳。对应 --dur-settle / --ease-settle。 */
export const settle = toMotion('settle')
/** 退场：慢起、全速离开，比入场短。对应 --dur-exit / --ease-exit。 */
export const exit = { type: 'tween' as const, duration: MOTION_TOKENS.exit.s, ease: EXIT_BEZIER }
/** 悬停、按下、淡入、颜色与不透明度的小变化：先快后缓。对应 --dur-hover / --ease-hover。 */
export const hover = { type: 'tween' as const, duration: MOTION_TOKENS.hover.s, ease: HOVER_BEZIER }

/** 接速度的令牌曲线：从静止起与同名令牌一样，被打断或拖拽松手时接上当时的速度。transition 里用，或 useFollowValue(源, carry('settle'))。 */
export const carry = (name: MotionTokenName = 'snappy') => toMotionCarry(name)

/** 匀速一圈的周期（秒），配 ease: 'linear'、repeat: Infinity。对应 --dur-spin。 */
export const SPIN_S = 1
/** 拒绝 / 校验失败的横向抖动时长（秒）。对应 --dur-shake。 */
export const SHAKE_S = 0.36

/** 拒绝抖动的关键帧（px，横向）。与 CSS 的 kc-shake 同形：先大后小、回到原位。 */
export const SHAKE_X = [0, -3, 2.5, -2, 1, 0]
