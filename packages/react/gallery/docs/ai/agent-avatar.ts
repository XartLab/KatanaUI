// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2350,
  id: 'agent-avatar',
  group: 'ai',
  cardHeight: 250,
  title: 'AgentAvatar Agent 头像',
  summary:
    'Agent 的像素头像：由字符串种子确定地生成 6×6 的色块，同一个种子永远同一张脸；带呼吸、脉动、斜扫、闪点四种环境动效。多个 Agent（研究员、风控、执行）并存时一眼认出是谁说的话。改自 SmoothUI。',
  exports: ['AgentAvatar'],
  propParts: [
    { part: 'AgentAvatar', note: '画在 canvas 上，role=img，读屏名取 label。颜色是按种子生成的身份色，不跟主题。' },
  ],
  states: ['动画：四种环境动效叠加。', 'animated=false：画静止的一帧。'],
  donts: ['不要拿它当用户头像。', '同一个 Agent 的种子要稳定，别用随机数或时间。'],
  composition: 'AgentAvatar\n  canvas（requestAnimationFrame）',
  keys: [],
} satisfies DocPage
