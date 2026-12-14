// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 720,
  id: 'password-input',
  group: 'forms',
  cardHeight: 171,
  title: 'PasswordInput 密钥输入',
  summary:
    '带眼睛按钮的输入框：默认遮住，点一下显示或遮住；上下眼睑用弹簧开合，输入框不丢焦点与选区。学自 rare-ui（不要强度条）。',
  exports: ['PasswordInput'],
  propParts: [
    {
      part: 'PasswordInput',
      note: '其余属性透传给 Input（不含 type）；ref 指向里面的 input。自动填充、拼写检查、自动大写默认关。',
    },
  ],
  states: [
    '默认：内容遮住，眼睛是闭着的。',
    '点眼睛：显示明文，输入框不丢焦点与选区，眼睑睁开；再点遮回去。',
    '禁用：按钮不可点。',
  ],
  donts: [
    '眼睛按钮的读屏名 labels.toggle 必须传，包里不写文案（旧名 toggleLabel 留一个版本）。',
    '不要用它放不需要遮住的普通文本。',
  ],
  composition: 'PasswordInput\n  Input\n  button（眼睛，aria-pressed）',
  keys: [
    ['Tab', '从输入框到眼睛按钮'],
    ['Enter / Space', '显示或遮住（按钮上）'],
  ],
} satisfies DocPage
