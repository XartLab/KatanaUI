// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
// 绕过统一时钟（#589 A1）：测试与截图里 freezeMotion 冻不住。
export const CLOCK = [
  /(?<!\.)\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/g,
  /\b(?:window|globalThis)\.(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/g,
  /\b(?:Date|performance)\.now\b/g,
  /\bnew\s+Date\s*\(\s*\)/g,
]

export default {
  id: 'clock',
  why: '直接用浏览器定时器与时间源，测试与截图里冻不住',
  manual: '改用 src/lib/motion-driver/timers.ts 的 clock* 函数',
  find: (input) => matches(input, CLOCK, 'motion'),
  bad: 'setTimeout(fn, 100)',
  good: 'clockTimeout(fn, 100)',
}
