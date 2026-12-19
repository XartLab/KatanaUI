// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 50,
  id: 'checkbox',
  group: 'forms',
  cardHeight: 48,
  title: 'Checkbox 勾选',
  summary:
    '14px 凹陷方框；选中后中心一块 6px 方块，框换亮中性底，符号弹进来。半选画 2px 横杠。可选 indicator="check"：一笔写出来的勾（改自 SmoothUI，MIT）。',
  exports: ['Checkbox'],
  propParts: [{ part: 'Checkbox', note: '其余属性透传给 UI SDK Checkbox。' }],
  states: [
    '未勾、已勾、半选（indeterminate）、禁用、禁用已勾、错误（aria-invalid）。',
    'indicator="check"：勾的路径从头画到尾，半选画横杠。',
  ],
  donts: [
    '不要让勾选框单独承载状态而不带文字。',
    '不要用勾选框做立刻生效的开关（那是 Switch），勾选框配「保存 / 应用」。',
    '半选只给「部分子项已勾」的父项用，不要拿它表示「未知」。',
  ],
  composition: 'Checkbox',
  keys: [
    ['Tab', '聚焦'],
    ['Space', '翻转选中'],
  ],
  guidance: {
    aliases: ['Checkbox (Salt / MUI / Radix)', '复选框', '勾选框'],
    use: ['设置页里独立的开关式选项，如「启用声音提醒」。', '多条记录里批量勾选。', '同意条款这类需要显式确认的项。'],
    avoid: ['立即生效的开关用 Switch。', '互斥的几项用 ToggleGroup。'],
    a11y: [
      'UI SDK Checkbox：role=checkbox，状态在 aria-checked，读屏读「已选中 / 未选中」。',
      '读屏名来自旁边关联的 Label，没有文字时必须传 aria-label。',
      '选中画的是一块方块（或描边的勾），状态同时由 aria-checked 传达，不只靠颜色；半选是 aria-checked=mixed。',
      'aria-invalid 时边框变危险色。',
    ],
  },
} satisfies DocPage
