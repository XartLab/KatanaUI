// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2200,
  id: 'ransom-note',
  group: 'motion',
  cardHeight: 220,
  title: 'RansomNote 剪报勒索信',
  summary:
    '文字像从报纸上剪下的纸片：每个字有自己的字体、底色、倾斜与大小，由种子决定（同种子同文字同排布）；可以飞进来拼好，或一直轻轻抖。纯装饰，与交易数据无关，给空状态和品牌页用；纸色与字体都取我们的 token。',
  exports: ['RansomNote', 'createSeededRandom', 'ransomScraps'],
  propParts: [
    { part: 'RansomNote', note: '整句放在 sr-only，纸片是 aria-hidden。' },
    { part: 'createSeededRandom', note: '纯函数 (seed)：返回一个同种子同序列的随机数函数（mulberry32）。' },
    {
      part: 'ransomScraps',
      note: '纯函数 (文字, 种子, 强度, 角度, 字体, 纸色)：算每张纸片的字体、底色、倾斜、大小与进场偏移。',
    },
  ],
  states: ['assemble：纸片从随机的位置与角度飞来拼好。', 'jitter：纸片在原位轻轻抖。', 'none：静止。'],
  donts: ['不要放数据或需要认真读的内容：纸片的字体和倾斜是故意不统一的。'],
  composition: 'RansomNote\n  div\n    span.sr-only\n    div（aria-hidden）\n      motion.span（一张纸片）',
  keys: [],
  guidance: {
    aliases: ['ransom-note', 'Cut-out text', 'Collage text'],
    use: ['空状态与品牌页的装饰标题。'],
    avoid: ['数据与要认真读的内容不要用：字体与倾斜是故意不统一的。'],
    a11y: ['整句在 sr-only，纸片 aria-hidden。', '纸色与字色取 token，换主题时对比度仍要自己检查。'],
  },
} satisfies DocPage
