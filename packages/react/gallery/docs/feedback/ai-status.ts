// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 760,
  id: 'ai-status',
  group: 'feedback',
  cardHeight: 171,
  title: 'AiStatus 行内 AI 状态',
  summary:
    '一行：随状态变的小图标加状态文字（进行中带流光），可带细节与耗时。换状态时图标缩放着换、文字上下滑着换、整行宽度弹簧伸缩。学自 rare-ui。',
  exports: ['AiStatus'],
  propParts: [{ part: 'AiStatus', note: '整行是 role=status，状态变了读屏播报。' }],
  states: [
    '按 status（状态机：thinking、searching、writing、done、error）换图标与文字；进行中带流光。旧的 state 留一个版本。',
    '可带 detail 与耗时 elapsed。',
    '换状态时图标缩放、文字上下滑、整行宽度弹簧伸缩。',
  ],
  donts: [
    '没有真实进展时不要显示进行中。',
    '状态变了要换 label：图标换了文字没换，读屏听不到。',
    '不要给 done、error 传耗时：只在进行中显示，结束就收起。',
  ],
  composition: 'AiStatus\n  span（图标，按 status 换）\n  span（文字，按 label 换）\n  span（细节）\n  span（耗时）',
  keys: [],
  guidance: {
    aliases: ['Typing indicator', 'Thinking status', 'Agent status', 'Progress text'],
    use: [
      '一行说明 AI 在思考、检索、书写、完成或出错。',
      '长任务里显示耗时。',
      '换文字时宽度在同一帧算好交给弹簧，不先跳一帧。',
    ],
    avoid: ['有真实百分比用 progress。', '只想要状态球用 matrix-orb。', '步骤清单用 task-list。'],
    a11y: ['整行是 role=status，状态变了读屏会播报。', '图标对读屏隐藏，文字是唯一的读法；status 换了要同时换 label。'],
  },
} satisfies DocPage
