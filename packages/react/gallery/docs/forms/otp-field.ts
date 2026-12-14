// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1940,
  id: 'otp-field',
  group: 'forms',
  cardHeight: 190,
  title: 'OtpField 验证码输入',
  summary:
    '一次性验证码输入（交易二次验证、短信码）：每格一个字，当前格的外框用弹簧滑到下一格，字翻进来，空格里一根闪的光标。一个透明的真输入框接键盘、粘贴与自动填充。改自 SmoothUI（MIT）。',
  exports: ['OtpField'],
  propParts: [{ part: 'OtpField', note: '其余属性透传给里面真正的 input。' }],
  states: [
    '空：第一格显示光标；输入：字翻进格里，外框滑到下一格；填满：触发 onComplete。',
    'mask：格里显示圆点。groupSize：分组之间留一道间隔。',
    '错误（invalid）：格与外框变危险色，aria-invalid。禁用：降到 45%。',
  ],
  donts: [
    '不要拿它收不定长的口令，长度固定才用。',
    '它只在末尾输入与退格，不做格间方向键；输错了退格重来。',
    '读屏名（aria-label）必须传，格子本身对读屏隐藏。',
  ],
  composition: 'OtpField\n  span（格子 × length，aria-hidden）\n  span（当前格的外框）\n  input（透明，真正的输入）',
  keys: [
    ['Tab', '聚焦'],
    ['0-9', '输入一位（pattern=alphanumeric 时字母也行）'],
    ['Backspace', '删最后一位'],
    ['Ctrl/⌘ + V', '粘贴整串，超出长度的截掉'],
  ],
} satisfies DocPage
