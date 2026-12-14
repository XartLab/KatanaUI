// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 680,
  id: 'hold-to-confirm',
  group: 'forms',
  cardHeight: 195,
  title: 'HoldToConfirm 按住确认',
  summary:
    '不可撤的动作（全平、全撤、停策略）用的按钮：按住把底色从左填满才触发，松手往回退；键盘按住空格或回车同样。单击不触发。功能参照 Arc，实现原创。',
  exports: ['HoldToConfirm'],
  props: [
    {
      part: 'HoldToConfirm',
      note: '原生 button；进度逐帧直接写样式，不为每一帧重渲染。data-phase（idle / holding / done）与 data-progress（0 到 1）给样式与测试用。',
      rows: [
        { name: 'children', type: 'ReactNode', desc: '按钮上的字。' },
        { name: 'onConfirm', type: '() => void', desc: '填满时回调，一次按住只一次；松手再按才能再触发。' },
        {
          name: 'labels',
          type: 'HoldToConfirmLabels',
          desc: '{ hint, confirmed? }。hint 是读屏与悬停提示，如「按住 2 秒，全部平仓」，必填：没有它读屏用户不知道要按住；confirmed 是填满后的字，原地换掉 children，直到松手退完。旧名 hint、confirmedLabel 留一个版本（@deprecated）。',
        },
        {
          name: 'holdMs',
          type: 'number',
          default: '2000',
          desc: '按住多久填满。2000 取自 Emil Kowalski 的 hold-to-delete 写法（2026-11-14 读），对交易动作是否合适没有实测，默认值待定；越不可撤越长。',
        },
        { name: 'releaseMs', type: 'number', default: '200', desc: '松手后从满格退回空格要多久（同一出处）。' },
        {
          name: 'tone',
          type: 'Severity',
          default: "'danger'",
          desc: '填充色：danger 红、warn 琥珀、ok 绿（38% 语气色），neutral 中性（9% 白）。旧值 default 等于 neutral，留一个版本。',
        },
        { name: 'disabled', type: 'boolean', desc: '灰掉，按不动。' },
      ],
    },
  ],
  states: [
    '空闲：和普通按钮一样。',
    '按住：填充从左往右走；到 holdMs 填满并触发，字换成 labels.confirmed。',
    '松手：填充在 releaseMs 内退回；填满后手还按着，填充停在满格，松手才退。',
    '焦点移走或指针被抢走：按松手处理，退回。',
  ],
  donts: [
    '不要拿它做可撤销的动作：那些直接用 Button，确认框和按住都是摩擦。',
    '不要缩短 holdMs 到几百毫秒：那和单击没有区别。',
    'labels.hint 要写清按多久、做什么，读屏用户靠它。',
  ],
  composition:
    'HoldToConfirm\n  button\n    span.k-hold-fill（scaleX 填充）\n    span.k-hold-label\n    span.sr-only（hint）',
  keys: [
    ['空格 / Enter（按住）', '开始填充；松开退回；填满触发。长按产生的连发只算第一下'],
    ['Tab', '焦点移走即当作松手'],
  ],
  guidance: {
    aliases: ['Press and hold button', 'Hold to confirm', '长按确认', '按住确认'],
    use: [
      '全平、全撤、停止策略这类不可撤的动作。',
      '误触代价高、又不想弹对话框的面板。',
      '待命的字与 labels.confirmed 叠在同一格（grid-area: 1 / 1），宽度取较宽的那段，填满前后按钮不变宽、邻居不动。',
    ],
    avoid: ['可撤销的动作用 Button。', '要先预览内容再确认用 Dialog。'],
    a11y: [
      '原生 button，读屏名取按钮文字。',
      'labels.hint 写进屏外文字并挂在 aria-describedby 上，读屏用户靠它知道要按多久、做什么。',
      '填满后文字换成 labels.confirmed，按钮上同步更新。',
    ],
  },
} satisfies DocPage
