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
} satisfies DocPage
