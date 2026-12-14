// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 290,
  id: 'shortcut-sheet',
  group: 'forms',
  cardHeight: 420,
  title: 'ShortcutSheet 快捷键总览',
  summary:
    '按作用域分组列出注册表里现在的快捷键，可搜索，冲突标出来，可接 ShortcutRecorder 改键。照 TradingView 的 Keyboard shortcuts 面板（Ctrl/Cmd+/）：分节默认收起，点节名展开；搜索时命中的节自动展开。件只是内容，放进 Dialog 或侧栏由调用方定。',
  exports: ['ShortcutSheet'],
  propParts: [
    {
      part: 'ShortcutSheet',
      note: '读 useHotkeyEntries；文案（搜索、空态、或、冲突、作用域名、改键用的录键文案）全由调用方传。defaultOpenScopes 给一开始就展开的节，其余收起。',
    },
  ],
  states: [
    '收起（默认）：只有节名，三角朝右；点了展开，三角转下。',
    '搜索：按名字、作用域、按键过滤，命中的节都展开（节名钮这时不可点），没命中的节不出；清空回到用户展开过的样子；没有匹配显示空态。',
    '冲突：名字下一行 warn 色小字。',
    '改键：每行是 ShortcutRecorder。',
  ],
  donts: ['不要自己另写一份快捷键清单：总览读注册表，跟实际生效的一致。'],
  composition:
    'ShortcutSheet\n  搜索框\n  section × 作用域\n    h3 > button（aria-expanded，展开 / 收起）\n    ul（展开时）\n      li（名字 | Kbd 或 ShortcutRecorder）',
  keys: [
    ['打字', '在搜索框里过滤（命中的节自动展开）'],
    ['Enter / Space', '在节名上：展开 / 收起这一节'],
    ['Tab', '（改键时）在各行的录键框之间移动'],
  ],
  guidance: {
    aliases: ['Keyboard shortcuts dialog', 'Shortcut cheat sheet', 'Hotkey list', '快捷键总览'],
    use: [
      '照 TradingView 的 Keyboard shortcuts 面板（Ctrl/Cmd+/，2026-11-18 实看）：顶上「查找快捷键」搜索框，下面按作用域分节，行左名右键，几种按法之间写「或」。',
      '分节跟 TradingView 一样默认收起（#87）：节名是整行宽的展开钮，三角朝右是收起、展开转 90°；defaultOpenScopes 给一开始就展开的节。搜索时命中的节都展开、没命中的不出，节名钮这时不可点；清空搜索回到用户自己展开过的样子。',
      '行高 30、分节标题三级色小号大写；冲突的行名字下一行 warn 色小字写跟谁冲突；关掉的作用域整行 45% 透明。',
      '搜索认动作名、作用域名与按键（⌘K、Ctrl+K 都能搜到）。',
      '给 onComboChange 与 labels.recorder 时每行变成 ShortcutRecorder 改键，占用表是同作用域与 global 的别的动作；键位存哪由调用方定。',
      '件只是内容：放进 Dialog（文档站的做法，宽 460）、Sheet 或侧栏由调用方定；打开它的键一般是 Mod+/。',
    ],
    avoid: ['设置页里只改一两个键，直接用 shortcut-recorder。'],
    a11y: [
      '搜索框有屏外 label；每节是带标题的 section（aria-labelledby 指向节名钮），节名钮带 aria-expanded 与 aria-controls（照 APG Accordion），行是列表项。',
      '按键用 Kbd，读屏念整串（「⌘+K」），不逐块念。',
      '没有匹配时 role=status 念空态文字。',
    ],
  },
} satisfies DocPage
