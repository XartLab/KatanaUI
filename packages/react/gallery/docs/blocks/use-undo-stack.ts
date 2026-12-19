// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1030,
  id: 'use-undo-stack',
  group: 'blocks',
  cardHeight: 240,
  title: 'useUndoStack 撤销与重做',
  summary:
    '通用的撤销 / 重做栈：存整份快照，值由调用方定。push 带 kind，同种操作在 800ms 内合并成一步（拖一次滑块只撤一次）；最多 100 步；可选绑定 Mod+Z 撤销、Mod+Shift+Z 与 Ctrl+Y 重做。用于列布局、行序、分组这类「拖错了」的恢复，不进存档。',
  exports: [
    'useUndoStack',
    'undoInit',
    'undoPush',
    'undoBack',
    'undoForward',
    'undoKeyOf',
    'useUndoHotkeys',
    'undoHotkeyBindings',
  ],
  propParts: [
    {
      part: 'useUndoStack(initial, { limit?, mergeMs?, hotkeys? })',
      note: '返回 { value, push, undo, redo, reset, canUndo, canRedo, undoCount, redoCount, undoKind, redoKind }，函数引用稳定。hotkeys：true 绑在 document，给 ref 只在那块有焦点时接；焦点在输入框、文本域、contenteditable 里不接（让浏览器的文字撤销生效）。',
    },
    {
      part: 'undoPush / undoBack / undoForward / undoInit',
      note: '钩子用的纯函数（状态是 { past, present, future }），单测与不用 React 的地方直接用。撤销或重做回来的那步封住，不再跟下一次 push 合并。',
    },
    {
      part: 'undoKeyOf(event, isMac)',
      note: '一次按键是 undo、redo 还是 null：Mac 上 ⌘Z / ⇧⌘Z，别处 Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y；带 Alt 的不算。',
    },
    {
      part: 'useUndoHotkeys(stack, { labels, scope?, enabled?, id? })',
      note: '用了 useHotkeys 注册表的面板用它（#87）：把同一套组合（Mod+Z；Mod+Shift+Z，非 Mac 加 Ctrl+Y）登记成两条，快捷键总览里列得出、能改键、一起查冲突；这时不开 useUndoStack 的 hotkeys。enabled 接面板的焦点，面板没焦点时键留给别处。undoHotkeyBindings(stack, options, platform) 是它的纯函数版。',
    },
  ],
  states: [
    '没有可撤：canUndo=false，撤销钮 disabled。',
    '撤过之后：canRedo=true；再 push 一步就清掉重做。',
    '合并中：同 kind 连续 push，undoCount 不涨。',
  ],
  donts: [
    '不要把它存进 localStorage：历史只活在这一次打开里（存档用 usePersistedState 存当前值）。',
    '不要每次按键都 push 不带 kind：连续输入要给 kind 合并，否则撤一次只退一个字。',
    '不要在两个地方同时绑 Mod+Z：用了 useHotkeys 注册表就关掉这里的 hotkeys，改用 useUndoHotkeys。',
  ],
  composition: 'useUndoStack\n  { past[], present, future[] }\n  键盘：Mod+Z · Mod+Shift+Z · Ctrl+Y（可选）',
  keys: [
    ['Mod+Z', '撤销（Mac 是 ⌘Z）'],
    ['Mod+Shift+Z', '重做'],
    ['Ctrl+Y', '重做（非 Mac）'],
  ],
  guidance: {
    aliases: ['Undo / Redo', 'History', 'useHistory', 'Ctrl+Z', '撤销'],
    use: [
      '「拖错了」的恢复：列宽、列序、行序、分组、旗标这类布局改动；TradingView 顶栏的撤销 / 重做（Ctrl+Z / Ctrl+Y）同一件事。',
      '每次改动 push 一份完整的新值；连续同种的（拖列宽、拖滑块）给同一个 kind，800ms 内合并成一步。',
      '最多留 100 步，再多丢最旧的；新 push 清掉重做。',
      '撤销钮的提示写「撤销 <kind>」，kind 用给人看的词（列宽、列序）；数字写可撤的步数。',
      '快捷键：Mac 上 ⌘Z / ⇧⌘Z，别处 Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y；给 hotkeys 一个 ref 就只在那块面板有焦点时接，不抢别的面板的撤销。',
    ],
    avoid: [
      '文字输入框自己的撤销交给浏览器：焦点在输入框、文本域、contenteditable 里时钩子不接 Mod+Z。',
      '历史不进存档；要记住当前布局用 usePersistedState 存当前值。',
      '用了 useHotkeys 注册表的面板，关掉这里的 hotkeys，改用 useUndoHotkeys 把同一套组合登记进注册表（#87），免得一次按键撤两步；enabled 接面板的焦点，面板没焦点时 Mod+Z 留给别处。',
    ],
    a11y: [
      '撤销、重做钮没得撤时 disabled；改动后的结果要在界面上看得见（列宽、列序真的变回去），不另发读屏通知。',
      '快捷键跳过输入法组字中的按键（isComposing）。',
    ],
  },
} satisfies DocPage
