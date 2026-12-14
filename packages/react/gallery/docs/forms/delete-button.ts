// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 730,
  id: 'delete-button',
  group: 'forms',
  cardHeight: 133,
  title: 'DeleteButton 原地确认',
  summary:
    '危险操作不弹对话框：点一下按钮在原地展开出「确认」「取消」，垃圾桶的盖子掀开。Esc、点外面、Tab 走开都是取消。学自 rare-ui。',
  exports: ['DeleteButton'],
  propParts: [
    {
      part: 'DeleteButton',
      note: '外层是 div（data-phase：idle / armed / done / kept）；原按钮 aria-expanded 表达是否展开。文字都在 label 与 labels 里，包里不带语言。',
    },
  ],
  states: [
    '静止：垃圾桶图标按钮。',
    '展开：原地出现「确认」「取消」，垃圾桶的盖子掀开。',
    'Esc、点外面、Tab 走开都算取消。',
    '禁用：不响应。',
  ],
  donts: ['不要在它旁边再叠一个确认对话框。', '确认、取消与完成的文案由调用方传，包里不写。'],
  composition: 'DeleteButton\n  button（垃圾桶，aria-expanded）\n  button（确认）\n  button（取消，展开后默认焦点）',
  keys: [
    ['Enter / Space', '展开；在确认或取消上则执行它'],
    ['Esc', '取消并把焦点还给原按钮'],
    ['Tab', '确认与取消之间移动；走出去算取消'],
  ],
} satisfies DocPage
