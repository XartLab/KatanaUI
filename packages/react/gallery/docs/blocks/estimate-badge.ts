// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1170,
  id: 'estimate-badge',
  group: 'blocks',
  cardHeight: 90,
  title: 'EstimateBadge 估算标记',
  summary:
    '琥珀色描边的小字标记（例如「按 K 线估算」），悬停写规则摘要；字与规则由调用方传。是 Tag 的 warn、描边、md 档。',
  exports: ['EstimateBadge'],
  propParts: [
    {
      part: 'EstimateBadge',
      note: '就是 <Tag tone="warn" outlined>：caption 500、左右 6px、1px 同色边、圆角 radius-sm。',
    },
  ],
  states: ['只有一种样子：琥珀字、同色描边的小标。', '悬停：title 写估算依据（浏览器原生提示）。'],
  donts: ['不要在精确值上挂估算标记。', '不要省略 title 里的依据。', '别的语气的行内标记直接用 Tag，不要拿它改色。'],
  composition: 'EstimateBadge\n  Tag（warn · outlined · md）',
  keys: [],
  guidance: {
    aliases: ['Estimated tag', 'Approximation marker', 'Caveat label', 'Warning tag'],
    use: ['数值是按规则估出来的，不是真实成交，比如按 K 线估算。', '悬停要给出估算依据。'],
    avoid: ['数据本身有问题，用 alert。', '一般的状态标签，用 tag（它就是 Tag 的 warn 描边档）。'],
    a11y: [
      '就是一个 span（Tag），读屏名是它的文字，没有额外角色。',
      '依据放在 title 里，触屏与读屏未必读到；关键规则请同时写进正文。',
    ],
  },
} satisfies DocPage
