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
  guidance: {
    aliases: ['geometric-title', 'Industrial lettering', 'Stencil title', 'Kinetic title'],
    use: [
      '封面、章节页的一到三个词：笔画 0.2 字高、字距 0、对角切角 0.1；stencil 0.06 出模板字断口。',
      'reveal="stroke" 一笔一笔切入，"char" 一个字一个字；第 i 个单位晚 i × --stagger（30ms），40 笔约 1.2 秒。',
      '字形引擎与 Lettering 同一个（design-pipeline 的 lettering.cjs 移植），字形只有拉丁大写、数字与常用符号。',
    ],
    avoid: ['汉字标题用正文字体：画不出的字符整串回退成普通文字。', '长串用 reveal="none"。'],
    a11y: ['svg 是 role=img、aria-label=原文；减少动态效果时整串一帧出现。'],
  },
} satisfies DocPage
