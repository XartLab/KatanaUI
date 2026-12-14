// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2300,
  id: 'ai-prompt-input',
  group: 'ai',
  cardHeight: 380,
  title: 'AiPromptInput 提示词输入框',
  summary:
    '多行自动长高（到 8 行封顶再滚）、回车发送、Shift+回车换行；流式中发送钮变停止；附件一排小标；字数到上限的 80% 才显示计数。中文输入法选词时的回车不发送。改自 SmoothUI。',
  exports: ['AiPromptInput'],
  propParts: [
    {
      part: 'AiPromptInput',
      note: 'label 与 labels.send / labels.stop 必传；state 为 streaming 时发送钮是停止，error / done 画一圈语义色。',
    },
  ],
  states: [
    '空：发送钮禁用。',
    'streaming：发送钮变停止（scale 与淡入淡出换字形）。',
    'error / done：边上一圈红 / 绿。',
    '附件：一排小标，可移除。',
  ],
  donts: ['别靠 placeholder 当读屏名：label 必传。', '不要在流式中禁用停止钮。'],
  composition: 'AiPromptInput\n  ul（附件）\n  textarea\n  div（附件钮 + children + 计数 + 发送钮）',
  keys: [
    ['Enter', '发送（输入法选词中的回车不发送）'],
    ['Shift + Enter', '换行'],
  ],
} satisfies DocPage
