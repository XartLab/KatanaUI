// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 980,
  id: 'task-list',
  group: 'forms',
  cardHeight: 231,
  title: 'TaskList 任务清单',
  summary:
    '点一行打勾：圆圈填上强调色、对勾一笔画出来、文字被一道线划掉，划完这一行沉到底部，其余行弹簧补位；再点取消，回到原位。学自 rare-ui。',
  exports: ['TaskList'],
  propParts: [{ part: 'TaskList', note: '每行是 role=checkbox 的按钮；屏外有 role=status 的区播报勾上与取消。' }],
  states: ['未勾：空圈。', '已勾：圆圈填强调色、对勾画出、文字划掉，沉到底部。', '再点取消，回到原位。'],
  donts: [
    '任务文案与标签由调用方传。',
    '不要拿它做多选筛选：勾上的行会沉底换位置，筛选用 ChipGroup 或 Checkbox。',
    '任务的真实状态以数据为准：勾选只回调 onValueChange，写不写回由调用方定。',
  ],
  composition:
    'TaskList\n  li（layout 动画）\n    button role=checkbox（圆圈 + 对勾 + 划线文字）\n  li role=status（播报）',
  keys: [
    ['Tab', '在各行之间移动'],
    ['Space / Enter', '勾上或取消'],
  ],
  guidance: {
    aliases: ['Checklist', 'To-do list', 'Task checklist', '待办清单'],
    use: ['开盘前检查、复盘步骤这类要逐项勾掉的清单。', '已完成项想自动沉到底部。'],
    avoid: ['设置项的开关用 Checkbox 或 Switch。', '需要进度条或步骤状态时用 Progress。'],
    a11y: [
      '每行是 role=checkbox 的按钮，aria-checked 表示是否完成，整行都能点。',
      '屏外有 role=status 的 aria-live=polite 区，勾上与取消时播报「某某已完成 / 已重开」。',
      '整份清单的名字取 label。',
    ],
  },
} satisfies DocPage
