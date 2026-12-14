// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2260,
  id: 'ai-tool-call',
  group: 'ai',
  cardHeight: 360,
  title: 'AiToolCall 工具调用',
  summary:
    '一次工具调用，默认一行：名字、右侧小注、状态环。环是一个会变脸的东西：排队呼吸、运行缺一口并转、成功画对勾、失败画叉。参数与结果展开才看。改自 SmoothUI。',
  exports: ['AiToolCall'],
  propParts: [{ part: 'AiToolCall', note: 'args 与 result 是 ReactNode，原样渲染；都没有时整行不可展开。' }],
  states: [
    'pending 排队：环呼吸。',
    'running 运行：环缺一口并匀速转。',
    'success / error：环变绿 / 红并画出对勾 / 叉。',
  ],
  donts: ['状态读屏词在 labels.status，必传，别只靠颜色。', '长结果别塞进 summary，放 result。'],
  composition: 'AiToolCall\n  button（状态环 + 名字 + 小注 + 箭头）\n  div（参数 / 结果，展开时）',
  keys: [['Enter / Space', '展开或收起详情']],
} satisfies DocPage
