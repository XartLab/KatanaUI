// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 780,
  id: 'matrix-orb',
  group: 'readouts',
  cardHeight: 261,
  title: 'MatrixOrb 点阵状态球',
  summary:
    '一盘方点排成圆：待命慢呼吸，聆听同心波跟输入电平（麦克风音量）走，思考几个热点绕着转；另有流式、完成、出错三态（并入自 SmoothUI siri-orb / ai-core 的六态约定，用点阵自己的方式表达）。点阵签名件的动态版，用来表达 Agent 在做什么。学自 rare-ui。',
  exports: ['MatrixOrb'],
  propParts: [
    { part: 'MatrixOrb', note: '画在 canvas 上，role=img；状态用文字另外读出。颜色取元素的 color，跟主题走。' },
  ],
  states: [
    '待命：慢呼吸。',
    '聆听：同心波跟 level（输入电平）走。',
    '思考：几个热点绕着转。',
    '流式：由内向外的脉冲环，节奏固定、不跟电平（并入自 SmoothUI 的六态约定）。',
    '完成：亮而平，点变绿。',
    '出错：亮斑在原地乱跳，点变红。',
  ],
  donts: [
    '只表达 Agent 真实在做的事，不当装饰。',
    'label 要传（读屏名字）；状态用 status 传（状态机，旧的 state 留一个版本）。',
  ],
  composition: 'MatrixOrb\n  canvas（requestAnimationFrame 循环）',
  keys: [],
  guidance: {
    aliases: ['Voice orb', 'AI orb', 'Activity indicator', 'Agent status'],
    use: [
      '展示 Agent 正在待命、聆听、思考、流式输出、完成或出错。',
      '语音输入时让波纹跟着音量走。',
      '同一个状态名也传给 AiPromptInput 的 state，整面一起动。',
    ],
    avoid: ['要写具体进展用 ai-status。', '后台任务进度用 progress。'],
    a11y: ['role=img，读屏名取 label，必传。', '状态变化不会自动播报，要读出变化时配 ai-status。'],
  },
} satisfies DocPage
