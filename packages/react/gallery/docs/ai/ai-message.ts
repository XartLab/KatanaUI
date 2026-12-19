// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2220,
  id: 'ai-message',
  group: 'ai',
  cardHeight: 320,
  title: 'AiMessage 对话消息',
  summary:
    '一条消息：气泡加不碍事的动作（复制、重试、赞踩）。动作从气泡自己的边上滑出来，悬停与键盘聚焦都显出，始终挂着只是淡掉，所以行高不跳。助手自带卡片的回合关掉气泡。改自 SmoothUI。',
  exports: ['AiMessage'],
  propParts: [{ part: 'AiMessage', note: '动作按钮用我们的 Button 图标款；哪个动作有 labels 里的名字才画哪个。' }],
  states: [
    '用户 / 助手：气泡朝向与底色不同。',
    '悬停或聚焦：动作滑出；复制后图标换成对勾并弹一下。',
    '赞踩只在助手消息上。',
  ],
  donts: ['别给自己的消息画赞踩。', '助手回合里有推理、工具、diff 卡片时用 bubble={false}。'],
  composition: 'AiMessage\n  div（avatar）\n  div（气泡）\n  div（时间戳 + 动作按钮）',
  keys: [
    ['Tab', '进入消息后依次聚焦各动作（聚焦时动作显出）'],
    ['Enter / Space', '触发动作'],
  ],
  guidance: {
    aliases: ['Chat bubble', 'Message', 'Turn', 'Chat message'],
    use: ['一条用户或助手的消息，带复制、重试、赞踩。', '助手回合里有自己的卡片时关掉气泡。'],
    avoid: ['流式文字用 ai-response 放进它里面。', '别给用户自己的消息画赞踩。'],
    a11y: [
      '动作是带读屏名的按钮，名字取 labels；赞踩带 aria-pressed。',
      '动作在悬停与键盘聚焦时都显出，键盘用户够得着。',
    ],
  },
} satisfies DocPage
