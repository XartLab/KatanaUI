// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2320,
  id: 'ai-artifact',
  group: 'ai',
  cardHeight: 260,
  title: 'AiArtifact 产出框',
  summary:
    '模型产出的东西的框：标题、预览 / 代码两个视图、复制。两个视图沿同一条水平轴走，预览永远在代码左边，所以切换有方向；选中指示块是一个共享元素在页签间滑。改自 SmoothUI。',
  exports: ['AiArtifact'],
  propParts: [
    { part: 'AiArtifact', note: '只给 preview 或只给 code 时不画页签；copyText 与 labels.copy 都给了才画复制钮。' },
  ],
  states: ['预览 / 代码：内容横向挪 24px 淡入淡出。', '复制：图标换对勾约 1.6 秒。'],
  donts: ['两个视图内容要对得上：预览是代码的渲染结果。'],
  composition: 'AiArtifact\n  div（标题 + role=tablist + 复制钮）\n  div role=tabpanel（预览 / 代码）',
  keys: [
    ['← →', '在页签间移动并切换'],
    ['Tab', '页签、复制钮'],
  ],
} satisfies DocPage
