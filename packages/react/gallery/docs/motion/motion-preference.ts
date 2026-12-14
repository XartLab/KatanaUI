// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1970,
  id: 'motion-preference',
  group: 'motion',
  cardHeight: 220,
  title: 'MotionPreference 减少动态效果开关',
  summary:
    '减少动态效果的显式开关（用户 2026-12-06 定：支持跟随系统，但默认不减少）。三档：full（默认，不看系统）、reduce、system（跟 prefers-reduced-motion）。写 data-motion（CSS 读，往下继承），配好 motion/react 的 MotionConfig，并给 useMotionReduced() 上下文。减少时弹簧退化为 120ms 线性、位移与缩放归零只留淡入淡出、数据刷新直接赋值（motion.md §6、gamefeel.md §1）。',
  exports: ['MotionPreference', 'useMotionReduced', 'isReduced', 'reducedMotionOf'],
  propParts: [
    { part: 'MotionPreference', note: '外面包一层 display: contents 的 div（data-motion），不占排版。' },
    {
      part: 'useMotionReduced()',
      symbol: 'useMotionReduced',
      note: '钩子：最近的 MotionPreference，没有就读根元素的 data-motion，都没有是 full（false）。',
    },
    {
      part: 'isReduced(value, systemReduce)',
      symbol: 'isReduced',
      note: '纯函数：这一档在当前系统设置下算不算减少。',
    },
    {
      part: 'reducedMotionOf(value)',
      symbol: 'reducedMotionOf',
      note: '纯函数：映射到 motion/react 的 reducedMotion（never / always / user）。',
    },
  ],
  states: [
    'full（默认）：完整动效；系统设了减少也不减少。',
    'reduce：弹簧 120ms 线性，菜单、弹层、对话框、抽屉只淡入淡出；按下不沉、只有顶边高光变化；数值闪与新条目高亮不播；RollingText 直接换字；跑马灯静止。',
    'system：系统要求减少时同 reduce，否则同 full。',
  ],
  donts: [
    '不要在件里直接写 prefers-reduced-motion：读 --k-motion（CSS）或 useMotionReduced()（JS），默认才是 full。',
    '不要把它当安静模式以外的开关用：只管动效，不改颜色、不藏信息。',
  ],
  composition: 'MotionPreference\n  div[data-motion] display: contents\n    MotionConfig reducedMotion\n      children',
  keys: [],
} satisfies DocPage
