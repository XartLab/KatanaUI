// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 750,
  id: 'status-icon',
  group: 'feedback',
  cardHeight: 139,
  title: 'StatusIcon 状态图标',
  summary:
    '提示条里的成功、失败、警告、说明、进行中：换状态时旧的缩小退出、新的弹入，对勾与叉一笔一笔画出来。学自 rare-ui 的 toast。',
  exports: ['StatusIcon'],
  propParts: [
    {
      part: 'StatusIcon',
      note: '16 见方，role=img。tone：Severity（ok 对勾、warn 叹号、danger 叉、neutral 说明）加 info（蓝的说明）与 pending（转圈）；旧的 status（success / error / warning）留一个版本。',
    },
  ],
  states: [
    'ok、danger、warn、info、neutral、pending 六种，颜色取 --k-status-*；pending 是一圈匀速转的弧。',
    '换状态时旧的缩小退出、新的弹入，对勾与叉一笔一笔画出来。',
  ],
  donts: ['不要单靠图标说话：旁边要有文字。', 'label 必须传（读屏名字）。'],
  composition: 'StatusIcon\n  svg（按 tone 换，笔画画出来）',
  keys: [],
  guidance: {
    aliases: ['Status glyph', 'Result icon', 'Check mark', 'Feedback icon'],
    use: ['提示条、列表行里的成功、失败、警告、进行中图标。', '状态切换要有明显动作时。'],
    avoid: ['只是一个在线点用 led。', '没有文字的状态不要单放图标。'],
    a11y: [
      '传了 label 是 role=img 并读出，不传就 aria-hidden。',
      '图标旁边必须有文字。',
      'ok、warn、danger 的字形各不相同（对勾、叹号、叉），不只靠颜色。',
    ],
  },
} satisfies DocPage
