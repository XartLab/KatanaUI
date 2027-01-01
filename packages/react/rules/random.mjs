// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
// 直接调 Math.random()（#589 A1）：测试与截图里不能固定随机序列。
export const RANDOM = [/\bMath\.random\s*\(/g]

export default {
  id: 'random',
  why: '直接调 Math.random()，测试与截图里不能固定随机序列',
  manual: '改用 src/lib/motion-driver/random.ts 的 clockRandom',
  find: (input) => matches(input, RANDOM, 'motion'),
  bad: 'Math.random()',
  good: 'clockRandom()',
}
