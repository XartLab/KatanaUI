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
} satisfies DocPage
