// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 250,
  id: 'kbd',
  group: 'readouts',
  cardHeight: 88,
  title: 'Kbd 快捷键方块',
  summary: '把一个快捷键组合画成一串小方块：20 高、圆角 4、6% 白底 12% 白边。',
  exports: ['Kbd'],
  propParts: [{ part: 'Kbd', note: '怎么把「Mod+Shift+H」拆成块、Mod 在这个平台叫什么，是调用方的事。' }],
  states: ['一个组合画成一串小方块；单键与多键。', '读屏读 label（整串，如「Ctrl+Shift+H」），不逐块读。'],
  donts: [
    '不要把快捷键写成普通文字加方括号。',
    '不要在件里拆「Mod」：平台上叫 Ctrl 还是 ⌘ 由调用方定好再传 parts。',
    '不要拿它画可点的按钮：它只是标注，按键录入用 ShortcutRecorder。',
  ],
  composition: 'Kbd',
  keys: [],
} satisfies DocPage
