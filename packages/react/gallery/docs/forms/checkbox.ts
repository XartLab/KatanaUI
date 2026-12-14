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
} satisfies DocPage
