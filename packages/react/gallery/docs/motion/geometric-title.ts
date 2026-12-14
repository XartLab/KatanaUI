// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3010,
  id: 'geometric-title',
  group: 'motion',
  cardHeight: 200,
  title: 'GeometricTitle 几何标题',
  summary:
    '几何工业字标题：字形由笔画骨架加粗、斜接、切角算出（Lettering 引擎），不用字体文件；按笔画（stroke）或逐字（char）硬切进场，第 i 个单位晚 i × --stagger（30ms）出现。默认笔画 0.2 字高、字距 0、对角切角 0.1。适用封面、章节页的短标题，一到三个词。',
  exports: ['GeometricTitle'],
  propParts: [{ part: 'GeometricTitle' }],
  states: [
    '进场：挂上、text 或 replayKey 变了时播一遍；reveal="none" 直接出现。',
    '减少动态效果：整串一帧出现。',
    '有画不出的字符（汉字、emoji）：整串回退成普通文字并警告一次。',
  ],
  donts: ['不要用来排正文或汉字标题：字形只有拉丁大写、数字与常用符号。', '不要逐笔进场很长的串：40 笔就是 1.2 秒。'],
  composition: 'GeometricTitle\n  svg（role=img，aria-label=原文）\n    g × 字\n      path × 笔画',
  keys: [],
} satisfies DocPage
