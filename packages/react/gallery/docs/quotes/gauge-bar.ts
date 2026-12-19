// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1430,
  id: 'gauge-bar',
  group: 'quotes',
  cardHeight: 300,
  title: 'GaugeBar 进度条',
  summary:
    '上面一行名字、数和档位词，中间一条进度条标出数的位置，下面一句说明数是怎么来的。取不到时不画填充，数那里写原因。从应用的分析视图提来。',
  exports: ['GaugeBar'],
  propParts: [
    {
      part: 'GaugeBar',
      note: 'share 是 0 到 1 的位置（null 表示取不到）；名字、数、档位词与说明都是调用方写好的字。',
    },
  ],
  states: [
    '有位置：填充占轨道的 share，宽度按 snappy 弹簧变。',
    '取不到（share 为 null）：不画填充，数换成弱色小字并写原因。',
    '越界的 share 按边画。',
    '分段（给了 segments）：轨道按各段的量切成色块（色调只有 up / down / muted / accent），段间 1px 缝，标签（含家数）写在条下面；不看 share。',
  ],
  donts: [
    '不要用单段的 share 表达多值：多值给 segments。',
    '不要省掉说明一句：数怎么来的要写在 note 里。',
    '不要给 segments 传色值：只选色调名。',
  ],
  composition:
    'GaugeBar\n  figcaption（label · value · level）\n  div（轨道）\n    span（填充）| span × n（分段）\n  ul（分段标签）\n  p（note）',
  keys: [],
  guidance: {
    aliases: ['Meter', 'Progress bar', 'Level indicator', 'Scale bar'],
    use: [
      '一个数在区间里的位置，带档位词（如估值分位）。',
      '需要附一句数是怎么来的。',
      'share 是 NaN 当取不到、不画填充；要写原因用 unavailable。',
    ],
    avoid: ['表示任务进度用 progress。', '上下界都有的现价位置用 range-bar。', '多值用 meter 或 attribution-bars。'],
    a11y: ['轨道对读屏隐藏，名字、数、档位词与说明都是普通文本，按顺序读出。', '取不到数时写原因的文字会被读到。'],
  },
} satisfies DocPage
