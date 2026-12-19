// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 300,
  id: 'shortcut-recorder',
  group: 'forms',
  cardHeight: 193,
  title: 'ShortcutRecorder 快捷键录入',
  summary:
    '热键设置用的录键框：点一下进入录键态，按下组合键就记下来；冲突由调用方传的占用表判断，冲突时不写入并说占着的是谁。功能参照 Arc，实现原创。',
  exports: ['ShortcutRecorder'],
  props: [
    {
      part: 'ShortcutRecorder',
      note: '值是规范串：修饰键按 Ctrl、Alt、Shift、Meta 的次序再加主键，如 Ctrl+Shift+K；主键取物理键（event.code），Mac 的 Option 变形不影响。',
      rows: [
        { name: 'value', type: 'string | null', desc: '当前快捷键（规范串）；null 是没设。' },
        {
          name: 'onValueChange',
          type: '(next: string | null) => void',
          desc: '录到新的或清除。冲突与不合规的不回调。旧名 onValue 留一个版本（@deprecated）。',
        },
        { name: 'label', type: 'string', desc: '读屏名：哪个动作的快捷键。' },
        {
          name: 'labels',
          type: 'ShortcutRecorderLabels',
          desc: '文字：empty、recording、clear、conflict(action)、needModifier；包里不带语言。',
        },
        {
          name: 'conflicts',
          type: 'Record<string, string>',
          desc: '已被占用的组合：组合串 → 占着它的动作名。自己当前的值不算冲突。',
        },
        {
          name: 'partLabel',
          type: '(part: string) => string',
          desc: '规范串里一块怎么写（Meta → ⌘ 之类）；不给原样写。',
        },
        {
          name: 'requireModifier',
          type: 'boolean',
          default: 'false',
          desc: '要求至少带一个修饰键（单个字母键会和打字撞）。',
        },
        { name: 'disabled', type: 'boolean', desc: '灰掉，点不动。' },
      ],
    },
  ],
  states: [
    '空闲：显示当前快捷键的方块，没有就写「未设置」；右边有清除钮。',
    '录键：边框强调色，框里实时显示按着的修饰键；按下主键即记下并退出。',
    '冲突：边框红，框下说「已被 xx 使用」，不写入，留在录键态等下一次按键。',
  ],
  donts: [
    '不要在包里判断冲突：占用表由应用（热键表）给，件只比对。',
    '不要用它录文字：它只认一次按键组合。',
    '浏览器自己拦的组合（Ctrl+W、Ctrl+T 之类）网页收不到，录不到是预期。',
  ],
  composition:
    'ShortcutRecorder\n  button.k-rec-field\n    Kbd（当前值或按着的修饰键）\n  button.k-rec-clear\n  span[role=status]（冲突与提示）',
  keys: [
    ['Enter / 空格', '聚焦时进入录键态'],
    ['任意组合键', '录键态下记下；带冲突则提示不写入'],
    ['Esc', '退出录键态，不改值'],
    ['Backspace / Delete', '录键态下清除快捷键'],
    ['Tab', '移走焦点并退出录键态（不会把键盘用户困住）'],
  ],
  guidance: {
    aliases: ['Hotkey input', 'Keybinding recorder', '热键录入', '快捷键设置'],
    use: ['设置页里给下单、切图表等操作绑定热键。', '需要提示冲突并说明占用者的热键表。'],
    avoid: ['录入普通文字用 Input。', '固定快捷键的展示用 Kbd。'],
    a11y: [
      '录键框是 button，读屏名取 label，当前快捷键写在 aria-describedby 指向的屏外文字里。',
      '冲突与状态提示放在 role=status 区，出现时读屏播报。',
      '清除钮有独立读屏名（labels.clear）。',
      'Tab 在录键态也会移走焦点，不会把键盘用户困住。',
    ],
  },
} satisfies DocPage
