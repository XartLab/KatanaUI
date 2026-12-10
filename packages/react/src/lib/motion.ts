// SPDX-License-Identifier: MIT
// 带 import 属性：e2e 在 Node 里经 workspace/model → styles/motion 载入这里，Node 不认没有属性的 JSON 导入
import tokens from '@katana-ui/tokens/motion.tokens.json' with { type: 'json' }

// 三个弹簧，一处定义（@katana-ui/tokens 包的 motion.tokens.json，design/katana-console/project/motion.md 的参数管线）：
// motion/react 直接用这里导出的参数；CSS 的 `linear()` 缓动与时长由那个包的 scripts/sync-tokens.mjs 按同一份参数算出，
// 写进它的 tokens.css 的 --ease-<名> / --dur-<名>，样式里 `transition: ... var(--dur-snappy) var(--ease-snappy)`。
export const snappy = { type: 'spring' as const, ...tokens.snappy }
export const gentle = { type: 'spring' as const, ...tokens.gentle }
export const settle = { type: 'spring' as const, ...tokens.settle }

// 两条补间与三个节奏量的 JS 镜像（#350）：源头是 @katana-ui/tokens 的 tokens.json motion 组，motion.test.ts 盯着两边一致。
// 不直接导入 tokens.json：那是整套 token，运行时只要这几个数。组件里只从这里取，不写数字（motion-tokens.test.ts 的棘轮守着）。
// 每个角色一条曲线：入场与屏上位移走上面的弹簧；退场 exit；悬停、按下、颜色与不透明度 hover；linear 只给在「跑」的东西。

/** 退场：慢起、全速离开，比入场短。对应 --dur-exit / --ease-exit。 */
export const exit = { type: 'tween' as const, duration: 0.12, ease: [0.42, 0, 1, 1] as const }
/** 悬停、按下、淡入、颜色与不透明度的小变化：先快后缓。对应 --dur-hover / --ease-hover。 */
export const hover = { type: 'tween' as const, duration: 0.12, ease: [0, 0, 0.58, 1] as const }
/** 匀速一圈的周期（秒），配 ease: 'linear'、repeat: Infinity。对应 --dur-spin。 */
export const SPIN_S = 1
/** 错峰步长（秒）。对应 --stagger。用 staggerDelay(i)，不要自己乘。 */
export const STAGGER_S = 0.03
/** 错峰最多错几项，之后同时进，免得长列表拖尾。 */
export const STAGGER_MAX = 6
/** 拒绝 / 校验失败的横向抖动时长（秒）。对应 --dur-shake。 */
export const SHAKE_S = 0.36

/** 第 i 项的错峰延迟（秒）。reduce 为真（减少动态效果）时为 0。 */
export const staggerDelay = (index: number, reduce = false) =>
  reduce ? 0 : Math.min(Math.max(index, 0), STAGGER_MAX) * STAGGER_S

/** 拒绝抖动的关键帧（px，横向）。与 CSS 的 kc-shake 同形：先大后小、回到原位。 */
export const SHAKE_X = [0, -3, 2.5, -2, 1, 0]
