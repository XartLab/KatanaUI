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
  guidance: {
    aliases: ['Password field', 'PasswordInput (Salt / Mantine)', '密钥输入', 'API key 输入'],
    use: ['券商 API Key、密钥、令牌的录入。', '需要临时显示明文核对的敏感字段。'],
    avoid: ['不需要遮住的内容用 Input。', '要强度提示时件里没有，自己在 Field 里写说明。'],
    a11y: [
      '遮住时是原生 password 输入框，读屏名来自关联的 Label 或 aria-label。',
      '眼睛按钮读屏名取 labels.toggle（必传），名字不随状态变，是否显示由 aria-pressed 表达。',
      '切换后输入框保持焦点与选区。',
    ],
  },
} satisfies DocPage
