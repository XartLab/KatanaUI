// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 170,
  id: 'accordion',
  group: 'layout',
  cardHeight: 135,
  title: 'Accordion 折叠',
  summary: '一组可展开收起的标题与内容；展开时高度从 0 长出来。',
  exports: ['Accordion', 'AccordionContent', 'AccordionItem', 'AccordionTrigger'],
  propParts: [
    { part: 'Accordion', note: '其余属性透传给 UI SDK Accordion。' },
    { part: 'AccordionItem', note: '其余属性透传给 UI SDK AccordionItem。' },
    {
      part: 'AccordionTrigger / AccordionContent',
      symbol: 'AccordionTrigger',
      note: '标题行（带箭头）与展开的内容，透传 UI SDK 同名部件。',
    },
  ],
  states: ['展开、收起。', '键盘 ↑ ↓ 在标题间走，Enter 或 Space 展开。'],
  donts: [
    '不要把用户必须读的内容收起来。',
    '只有一段可收起时用 Collapsible。',
    '标题里不放按钮或链接，整行就是展开的触发。',
  ],
  composition: 'Accordion\n  AccordionItem\n    AccordionTrigger\n    AccordionContent',
  keys: [
    ['Enter / Space', '展开或收起'],
    ['↑ ↓', '在标题之间走'],
    ['Home / End', '跳到首、末标题'],
  ],
  guidance: {
    aliases: ['Collapsible', 'Expander', 'Disclosure', 'Collapse'],
    use: ['内容分成几段、多数时候只看其中一两段。', '说明、高级选项这类次要内容，默认收起省空间。'],
    avoid: ['并列视图要来回切换，用 tabs。', '只有一段内容要收起，直接用 Collapsible 式的单项折叠，不必成组。'],
    a11y: [
      '基于 UI SDK Accordion：标题是 button，带 aria-expanded 与 aria-controls；↑↓ 在标题间走、Home / End 到头尾、两头回绕，禁用的标题被跳过（迁移前 Radix 的做法，UI SDK 没有，这里补上）；Tab 也能到各个标题。',
      '读屏名取自标题文字，标题要写清内容是什么。',
    ],
  },
} satisfies DocPage
