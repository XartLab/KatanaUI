// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2120,
  id: 'scramble-text',
  group: 'motion',
  cardHeight: 300,
  title: 'ScrambleText 乱码解码',
  summary:
    '文字先乱成随机字符再落回真字：trigger="hover" 在悬停或键盘聚焦时扰一次（SmoothUI scramble-hover）；trigger="change" 在文字变了时扰一次，代码、价格换了用它。数字只换成数字、字母只换成字母、标点不动，宽度跟着原字走；settle="left-to-right" 从左到右一位一位定下来，比整串一起定更好读。',
  exports: ['ScrambleText', 'scrambleFrame'],
  propParts: [
    {
      part: 'ScrambleText',
      note: '读屏读真实文字（sr-only），乱码是 aria-hidden；hover 只在有悬停的指针设备上生效。',
    },
    {
      part: 'scrambleFrame',
      note: '纯函数 (原文, 进度, settle, glyphs)：算某一刻的一帧乱码，进度越大 left-to-right 定下的位越多。',
    },
  ],
  states: [
    '静止：显示真文字。',
    '扰动中：根上有 data-scrambling，按 speed 一帧一帧换字符，duration 到了落回真字。',
    '悬停中途移开或失焦：立刻回到真字。',
  ],
  donts: [
    '不要在比例字体里扰数字：数字宽度不一样会晃，价格配等宽字体（--font-mono）。',
    '不要拿它当唯一的变化提示：涨跌另有颜色和符号。',
  ],
  composition: 'ScrambleText\n  span.sr-only\n  span（当前一帧，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['scramble-hover', 'Text scramble', 'Decode effect', 'Glitch text'],
    use: [
      '代码与价格换了时扰一次（trigger="change"），配等宽字体。',
      '次要按钮、链接的悬停反馈（trigger="hover"）。',
      '数字较长时用 settle="left-to-right"，一位一位定下来更好读。',
    ],
    avoid: ['不要当作涨跌的唯一提示，涨跌另有颜色和符号。', '比例字体里数字宽度不同，扰动时会晃。'],
    a11y: [
      '读屏读真实文字，乱码是 aria-hidden。',
      'hover 同样在键盘聚焦时触发；只有带悬停的指针设备才会在悬停时触发。',
    ],
  },
} satisfies DocPage
