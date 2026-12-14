// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2510,
  id: 'breadcrumb',
  group: 'layout',
  cardHeight: 48,
  title: 'Breadcrumb 面包屑',
  summary: '路径导航：一节一节从左侧轻滑进来（错开 40ms），最后一节是当前页、不是链接；分隔符可换。',
  exports: ['Breadcrumb'],
  propParts: [{ part: 'Breadcrumb' }],
  states: ['有 href 的节：链接，悬停提亮。', '没有 href 的中间节：纯文字。', '最后一节：aria-current="page"，ink 色。'],
  donts: [
    '不要超过五节：太深的路径用折叠或换导航方式。',
    '不要拿它当标签页：它只表达位置，不切换并列视图（那是 Tabs）。',
  ],
  composition: 'Breadcrumb\n  nav\n    ol\n      li（每节）\n        a / span',
  keys: [],
} satisfies DocPage
