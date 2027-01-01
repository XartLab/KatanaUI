// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
export const ENGINE = [
  /\bfrom\s+['"](?:animejs|gsap|@lottiefiles\/dotlottie-web)(?:\/[^'"]*)?['"]/g,
  /\bimport\(\s*['"](?:animejs|gsap|@lottiefiles\/dotlottie-web)(?:\/[^'"]*)?['"]/g,
  /\b(?:MotionGlobalConfig|processFrame|useManualTiming|frameData)\b/g,
  /\bease:\s*['"](?:none|power[0-4]|back|bounce|circ|elastic|expo|sine|steps|quad|cubic|quart|quint|strong)(?:\.\w+)?(?:\([^'"]*\))?['"]/g,
  /\bease:\s*['"](?:in|out|inOut|outIn)(?:Quad|Cubic|Quart|Quint|Sine|Expo|Circ|Back|Elastic|Bounce)?(?:\([^'"]*\))?['"]/g,
]

export default {
  id: 'engine',
  why: '引擎调用需要适配驱动层',
  manual: '需要确定交互意图',
  find: (input) => matches(input, ENGINE, 'motion'),
  bad: "import x from 'gsap'",
  good: "import x from './adapter'",
}
