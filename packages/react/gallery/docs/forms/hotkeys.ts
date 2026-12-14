// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 280,
  id: 'hotkeys',
  group: 'forms',
  cardHeight: 220,
  title: 'useHotkeys 快捷键注册表',
  summary:
    '组件里声明快捷键：useHotkeys 挂上登记、卸下注销，注册表一个 window 监听分发。作用域、冲突检测、平台 Mod 映射（Mac ⌘、别处 Ctrl）、输入框与输入法组字里不误触发。ShortcutSheet 列出来，CommandPalette 用它开。没有 HotkeysProvider 时用默认注册表。',
  exports: [
    'useHotkeys',
    'HotkeysProvider',
    'createHotkeyRegistry',
    'useHotkeyRegistry',
    'useHotkeyEntries',
    'normalizeCombo',
    'comboOfEvent',
    'comboKeys',
    'partLabelFor',
    'detectPlatform',
    'isEditableTarget',
    'findConflicts',
    'GLOBAL_SCOPE',
  ],
  propParts: [
    {
      part: 'useHotkeys(bindings)',
      note: '每条 HotkeyBinding：id、combo（可写 Mod，数组是几种按法）、label、scope（省略 global）、handler、enabled、allowInInput、preventDefault（默认 true）。handler 总读最新的，不用 useCallback。',
    },
    {
      part: 'createHotkeyRegistry({ platform?, target? }) / HotkeysProvider',
      note: '注册表：register、entries、conflicts、setActiveScopes（null 全开，global 总在）、dispatch（测试与宿主自己的监听用）、subscribe。有登记才挂 keydown 监听。',
    },
    { part: 'useHotkeyEntries(registry?)', note: '读现在的登记与冲突（变了会重画），ShortcutSheet 用它。' },
    {
      part: 'normalizeCombo / comboOfEvent / comboKeys / partLabelFor / detectPlatform / isEditableTarget / findConflicts',
      note: '纯函数：声明串规范化（Mod、cmd、option、esc 这类别名）、按键的规范串（组字中返回 null）、按平台写成键帽字、可打字的目标、冲突（同作用域或碰上 global）。',
    },
  ],
  states: ['作用域关掉：它的快捷键不触发，总览里灰着。', '冲突：同组合两条以上都开着，总览两行都标出。'],
  donts: [
    '不要在 global 里登记单个无修饰键：会跟读屏和表单的键撞。',
    '不要只给快捷键不给可点的入口。',
    '不要在包里写死键位：默认键位与改过的键位都是调用方的。',
  ],
  composition: 'HotkeysProvider（可省）\n  组件 × n（useHotkeys 登记）\n注册表（window keydown → 匹配 → handler）',
  keys: [
    ['Mod+/', '（演示）打开快捷键总览'],
    [
      'Mod+K',
      '（演示）打开命令面板（照 TradingView）；演示的注册表挂在 document 上，先于文档站目录搜索（window 上的默认注册表）接到这一下',
    ],
    ['Alt+R', '（演示）图表作用域：重置图表；在输入框里不触发'],
  ],
  guidance: {
    aliases: ['Keyboard shortcuts', 'Hotkey manager', 'Keybindings', '快捷键注册表'],
    use: [
      '组件里用 useHotkeys 声明自己的快捷键（id、组合、名字、作用域、处理函数），挂上登记、卸下注销，ShortcutSheet 与冲突检测都读同一张表。',
      '组合写 Mod 跨平台：Mac 是 ⌘，别处 Ctrl；规范串同 ShortcutRecorder（Ctrl、Alt、Shift、Meta 的次序加主键），录出来的直接能用。',
      '同一个组合多条都开着：非 global 作用域的先得，同类里后登记的先得（打开的面板盖过底下的）；setActiveScopes 整组关掉某个作用域。',
      '焦点在文本框、textarea、select、contenteditable 里不触发，Esc、Mod+K 这类写 allowInInput；输入法组字中（isComposing、keyCode 229）一律不触发（照 modern-web-guidance ime-safe-enter-submit）。',
      '同作用域或碰上 global 的同组合算冲突，ShortcutSheet 在两行上都标出来；不同作用域的同键不算（自选表与图表都用 ↑↓ 很正常）。',
    ],
    avoid: ['只在一个输入框里处理 Enter 这类键，直接写 onKeyDown。', '展示固定的快捷键用 Kbd。'],
    a11y: [
      '不抢方向键、Tab、Enter 这类读屏与表单要用的键：用 global 作用域登记单个无修饰键前先想清楚，最好放进有焦点的组件的作用域里。',
      '每条快捷键都要有可点的入口（按钮、菜单项），快捷键只是加速，不是唯一的路（WCAG 2.1.1）。',
      '单字符快捷键（没有修饰键）要能关或改（WCAG 2.1.4）：配 ShortcutSheet 的改键。',
    ],
  },
} satisfies DocPage
