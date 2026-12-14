// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3730,
  id: 'emphasis-guide',
  group: 'decisions',
  cardHeight: 310,
  title: '这一块用哪档分量',
  summary:
    '三档分量各什么时候用：hero 给这个区里用户第一眼要看的那一个数（一个区最多一处），standard 给区里读、比、点的主体内容（拿不准就用它），compact 给看一眼就走的边角（边栏、列表项里）。选档看这一块在这个区里的重要程度，不看它摆在哪个位置。表里的件名链到各自的组件页；档位的具体样子见 Emphasis 分量页。',
  exports: [],
  propParts: [{ part: '三档', note: '没有属性：这一页是选法，不是组件。用法见 Emphasis 分量页。' }],
  states: [
    'hero：指数、账户权益、当前品种的价。一个区里最多一处。',
    'standard：完整的表、图、列表；不确定时用它，也是不包 Provider 时的样子。',
    'compact：边栏、列表项里、卡片的角落：标签加读数并排、表前几行、列表一行一条。',
  ],
  donts: [
    '不要把所有块都设成 hero：什么都是主角就没有主角。',
    '不要因为「空间小」就把应该读的表设成 compact：compact 的表只有前几行、没有表头、只剩两列。',
    '不要为了换个样子去改件的字号：改分量。',
  ],
  composition:
    'EmphasisProvider（hero，一个区一处）\nEmphasisProvider（standard，默认）\nEmphasisProvider（compact，边栏里的一行）',
  keys: [],
} satisfies DocPage
