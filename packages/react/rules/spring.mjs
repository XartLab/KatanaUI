// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
export const SPRING = [
  /\btype:\s*['"]spring['"]/g,
  /\b(?:useSpring|springValue|attachSpring)\b/g,
  /\bimport\s*\{[^}]*\bspring\b[^}]*\}\s*from\s*['"](?:motion|motion\/react|motion-dom|framer-motion)['"]/g,
  /\b(?:snappy|gentle|settle)\.(?:stiffness|damping|mass)\b/g,
]

export default {
  id: 'spring',
  why: '物理弹簧需要按手感选曲线',
  manual: '需要确定交互意图',
  find: (input) => matches(input, SPRING, 'motion'),
  bad: "type:'spring'",
  good: "type:'tween'",
}
