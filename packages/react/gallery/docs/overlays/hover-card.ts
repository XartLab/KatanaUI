// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 590,
  id: 'hover-card',
  group: 'overlays',
  cardHeight: 50,
  title: 'HoverCard 悬停卡',
  summary:
    '指针停在触发器上（或键盘焦点到了它）弹出的一小块补充信息，跟弹层同一块材质；延迟用 Radix 默认（700ms 开、300ms 关）。卡里不放必须操作的东西。',
  exports: ['HoverCard', 'HoverCardContent', 'HoverCardTrigger'],
  propParts: [
    { part: 'HoverCard', note: '其余属性透传给 Radix HoverCard.Root。openDelay、closeDelay 在这里改。' },
    { part: 'HoverCardContent', note: '其余属性透传给 Radix HoverCard.Content。' },
  ],
  states: ['悬停约 700ms 后出，移开约 300ms 后收；键盘焦点到触发器也出。', 'Esc 收起。'],
  donts: [
    '不要把必须读到的信息只放在悬停卡里，触屏没有悬停。',
    '不要放可点的主要操作，用 Popover。',
    '不要放太长的内容，它是补充。',
  ],
  composition: 'HoverCard\n  HoverCardTrigger\n  HoverCardContent',
  keys: [
    ['Tab', '焦点到触发器时卡也出来'],
    ['Esc', '收起'],
  ],
} satisfies DocPage
