// SPDX-License-Identifier: MIT
// 动效统一的棘轮（#350，用户 2026-12-10 定：全库动画交互统一成一套，别家只参考功能）。
// 扫 src 下的源码（spring 一类连 gallery 一起扫），数几类「绕过令牌 / 没接统一手感」的写法，逐文件计数，跟 motion-baseline.json 比：只许少、不许多。
//   css    样式里 transition / animation 写死的时长或曲线（不经 var(--dur-*|--ease-*|--press-*|--stagger|--k-*)）
//   class  TSX 类名里的 duration-100 / duration-[120ms] / delay-* / ease-[…] / ease-in-out
//   js     motion/react 与 WAAPI 手写的 duration / delay / stiffness / damping / bounce / ease:[…]（只许从 lib/motion.ts 取）
//   press  原生 <button> 所在文件里没有任何 k-press*（按下没有第一帧反馈）
//   engine 绕过动效驱动层（#409）：直接 import anime.js / GSAP / dotLottie，碰 motion 的帧循环（MotionGlobalConfig、processFrame、frameData），
//          或写引擎自带的缓动名（GSAP 的 'power2.out'、anime 的 'outQuad' 这类）。只能经 src/lib/motion-driver/ 的适配文件与令牌导出；那个目录不扫。
//   spring motion 的物理弹簧（#415，用户 2026-12-12 定：全部走令牌曲线）：type: 'spring'、useSpring / springValue / attachSpring、
//          从 motion 引 spring 生成器、读令牌的 .stiffness / .damping / .mass。跟手、跟滚动的值用 useFollowValue(源, carry(名))。基线 0。
//   clock  直接调 setTimeout / setInterval / requestAnimationFrame / performance.now / Date.now / new Date()（#589 A1）：
//          绕过统一时钟，测试与截图里 freezeMotion 冻不住。改用 src/lib/motion-driver/timers.ts 的 clockTimeout / clockInterval / clockFrame / clockNow / clockWallNow。
//   random 直接调 Math.random()（#589 A1）：测试与截图里不能固定随机序列。改用 src/lib/motion-driver/random.ts 的 clockRandom。基线 0。
// 合理的例外（在「跑」的转圈、刻意的装饰节奏、指针跟随）在那一行或上一行写 `motion-ok: 原因`，原因不能空；不计数。
// 用法：node scripts/motion-ratchet.mjs          → 打印当前计数与基线的差
//       node scripts/motion-ratchet.mjs --lower  → 把基线降到当前值（只降不升；新文件不进基线，必须为 0）

import { fileURLToPath } from 'node:url'
import { ratchet } from './rule-baselines.mjs'
/** 每类超标时的改法提示（CLI 与单测共用，报错里直接告诉怎么改）。 */
export const HINTS = {
  css: '改用 var(--dur-*|--ease-*|--press-*|--stagger|--k-*) 令牌',
  class: '改用令牌类或 var(--dur-*|--ease-*)，去掉手写 duration-* / delay-* / ease-*',
  js: '从 lib/motion.ts 取令牌曲线（snappy / gentle / settle / exit / hover / carry）',
  press: '给可点原生 <button> 补 k-press* 按下反馈类',
  engine: '经 src/lib/motion-driver/ 适配层调用动效引擎，不要直接引引擎或写引擎缓动名',
  spring: '改用 lib/motion.ts 的令牌曲线或 useFollowValue(源, carry(名))，不用物理弹簧',
  clock: '改用 src/lib/motion-driver/timers.ts 的 clockTimeout / clockInterval / clockFrame / clockNow / clockWallNow',
  random: '改用 src/lib/motion-driver/random.ts 的 clockRandom',
}
export const { KINDS, BASELINE_PATH, scan, compare, readBaseline, run } = ratchet('motion', HINTS)
if (process.argv[1] === fileURLToPath(import.meta.url)) await run()
import engine, { ENGINE } from '../rules/engine.mjs'
import spring, { SPRING } from '../rules/spring.mjs'
import clock, { CLOCK } from '../rules/clock.mjs'
import random, { RANDOM } from '../rules/random.mjs'
export { ENGINE, SPRING, CLOCK, RANDOM }
export const countEngine = (text) => engine.find({ text }).length
export const countSpring = (text) => spring.find({ text }).length
export const countClock = (text) => clock.find({ text }).length
export const countRandom = (text) => random.find({ text }).length
