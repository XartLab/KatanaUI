// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2810,
  id: 'count-badge',
  group: 'readouts',
  cardHeight: 300,
  title: 'CountBadge 角标',
  summary:
    '贴在任何元素角上的角标：点、数字、状态点三种；数字变了按增减方向上下滚，0 时淡出，超过上限写「99+」；可选向外扩散的一圈。与 NotificationBell 的分工：铃是「铃 + 未读数」一个整件，CountBadge 是通用的、贴在头像、标签页、图标按钮上的那一颗。',
  exports: ['CountBadge'],
  propParts: [
    { part: 'CountBadge', note: 'label 必填且要带数字（「3 条未读」），变了会播报；不给 children 就只画角标。' },
  ],
  states: [
    'count：数字，0 时淡出（showZero 保留）；增减时数字上下滚。',
    'dot：纯点，ping 时外扩一圈。',
    'status：online 绿、away 琥珀、busy 红、offline 灰，带底色描边。',
  ],
  donts: ['不要只用颜色传状态：label 里写出状态词。', '不要在同一个元素上叠两颗角标。'],
  composition:
    'CountBadge\n  span\n    children\n    motion.span（role=status）\n      span（数字）\n      span（ping）',
  keys: [],
  guidance: {
    aliases: ['Badge', 'Notification dot', 'Counter', 'Status dot'],
    use: ['头像、标签页、图标按钮角上的未读数或状态点。', '数字会涨会落，想看到增减方向。'],
    avoid: ['铃加未读数用 notification-bell。', '品种名后的上标用 badge。'],
    a11y: ['角标是 role=status，读屏名取 label（要带数字），变了会播报。', '状态点除了颜色，label 里写状态词。'],
  },
} satisfies DocPage
