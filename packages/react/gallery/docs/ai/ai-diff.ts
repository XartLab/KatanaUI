// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2270,
  id: 'ai-diff',
  group: 'ai',
  cardHeight: 360,
  title: 'AiDiff 改动对比',
  summary:
    '一份等人点头的修改：新增行从左往右擦进来，上下文行不动；接受闪一下绿，拒绝闪一下红并把各行收到零高让出版面。交易里用来展示 AI 改了哪些策略参数。改自 SmoothUI。',
  exports: ['AiDiff'],
  propParts: [
    { part: 'AiDiff', note: '只有给了 onAccept / onReject 才画对应按钮；决定后按钮收起，状态词在 role=status 里。' },
  ],
  states: [
    '待决定：标题栏 +N -M，底部两个按钮。',
    '接受：绿色一闪，写「已接受」。',
    '拒绝：红色一闪，行收起，写「已拒绝」。',
  ],
  donts: ['别用它做长文件的行级审阅：它没有折叠与跳转。', '改动要真的落地，调用方在 onAccept 里做，组件只记录决定。'],
  composition:
    'AiDiff\n  div（标题 + 增删计数）\n  div role=list（行：行号 + 符号 + 内容）\n  div（拒绝 / 接受）\n  p role=status',
  keys: [
    ['Tab', '依次聚焦拒绝、接受'],
    ['Enter / Space', '触发'],
  ],
  guidance: {
    aliases: ['Change preview', 'Proposed edit', 'Code diff', 'Review changes'],
    use: ['AI 要改参数或配置时，让人先看前后差再点头。', '少量行的改动：策略参数、阈值、过滤条件。'],
    avoid: ['大文件的行级审阅不用它。', '要真的落地的动作交给 ai-approval，diff 只负责看差。'],
    a11y: ['每一行读屏先读「新增 / 删除 / 未变」，符号与行号 aria-hidden。', '决定后状态词在 role=status 里播报。'],
  },
} satisfies DocPage
