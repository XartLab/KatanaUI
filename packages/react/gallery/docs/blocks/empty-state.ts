// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1050,
  id: 'empty-state',
  group: 'blocks',
  cardHeight: 260,
  title: 'EmptyState 空态',
  summary: '面板的「空」态：点阵小标签、一行标题、说明与动作。没有连接、没选品种、没有数据时摆它，不画假数据。',
  exports: ['EmptyState'],
  propParts: [
    {
      part: 'EmptyState',
      note: 'role=status；标题是 h3。点阵标签、说明、动作都可省；classNames 按部位挂额外的类。',
    },
  ],
  states: ['有操作：标题、说明下面带操作区。', '无操作：只有标题与说明。'],
  donts: ['不要拿空态当加载中；加载用 Loading。', '不要写没有下一步的空态说明。'],
  composition: 'EmptyState（role=status）\n  标签\n  标题（h3）\n  说明\n  动作',
  keys: [],
} satisfies DocPage
