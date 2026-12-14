// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2540,
  id: 'collapsible',
  group: 'layout',
  cardHeight: 90,
  title: 'Collapsible 单项折叠',
  summary: '一个标题行加一块可收起的内容；内容高度从 0 长出来，箭头翻过来。成组、同时只开一项的用 Accordion。',
  exports: ['Collapsible', 'CollapsibleContent', 'CollapsibleTrigger'],
  propParts: [
    { part: 'Collapsible', note: '其余属性透传给 UI SDK Collapsible。' },
    {
      part: 'CollapsibleTrigger / CollapsibleContent',
      symbol: 'CollapsibleTrigger',
      note: '标题行（带箭头）与展开的内容，透传 UI SDK 同名部件。',
    },
  ],
  states: ['收起、展开。', '禁用：标题行降到 45% 不透明度，不响应。'],
  donts: ['不要把用户必须读的内容收起来。', '几项并列要互斥展开时用 Accordion。'],
  composition: 'Collapsible\n  CollapsibleTrigger\n  CollapsibleContent',
  keys: [['Enter / Space', '展开或收起']],
  guidance: {
    aliases: ['Disclosure', 'Expander', 'Show more'],
    use: [
      '单独一段次要内容默认收起（高级参数、说明）。',
      '全库的展开收起只有这一套：自己画触发处的件用 Collapsible 的 as / slot 与 CollapsibleTrigger、CollapsibleContent 的 bare，拿同一套测量高度，不另写 motion 的 height: auto。',
    ],
    avoid: ['几段并列、同时只看一两段，用 accordion。'],
    a11y: ['基于 UI SDK Collapsible：触发器是 button，带 aria-expanded 与 aria-controls；读屏名取自标题文字。'],
  },
} satisfies DocPage
