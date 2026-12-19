// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1000,
  id: 'duration-picker',
  group: 'forms',
  cardHeight: 141,
  title: 'DurationPicker 时长选择',
  summary:
    '平时是连成一整条的药丸「2 时 30 分」加笔钮；点笔钮三段用弹簧分开、内侧圆角长出来，数字变成可输入的框，笔变对勾；点对勾确认。输入超上限夹住并抖一下。学自 rare-ui。',
  exports: ['DurationPicker'],
  propParts: [
    {
      part: 'DurationPicker',
      note: '可受控（value）也可不受控（defaultValue）；打字时立刻回调夹好的值，确认另走 onConfirm。data-editing 表示在编辑。',
    },
  ],
  states: [
    '平时：连成一整条的药丸加笔钮。',
    '编辑中：三段分开，数字变成输入框，笔变对勾。',
    '输入超上限：夹住并抖一下。',
    '禁用：笔点不动。',
  ],
  donts: [
    '上限 maxHours、maxMinutes 由调用方定，不要省略。',
    '不要拿它输入时刻（几点几分）：那是 DateTimeInput 的时间段。',
    '要秒或天时别硬塞：它只有时、分两段。',
  ],
  composition: 'DurationPicker\n  div（时 + 数字框）\n  div（分 + 数字框）\n  button（笔 / 对勾）',
  keys: [
    ['Enter', '确认'],
    ['Esc', '放弃这次编辑，回到编辑前的值'],
    ['↑ ↓', '当前字段加减 1'],
  ],
  guidance: {
    aliases: ['Time duration input', 'Duration field', '时长输入'],
    use: ['订单有效时长、冷却时间、回放步长。', '值在一天以内，用「时 + 分」表达。'],
    avoid: ['选具体时刻用 DateTimeInput。', '长到天、周的时长不适用，上限由 maxHours、maxMinutes 定。'],
    a11y: ['整条药丸的名字取 label。', '笔钮读屏名随状态变：编辑中读 labels.save，否则读 labels.edit。'],
  },
} satisfies DocPage
