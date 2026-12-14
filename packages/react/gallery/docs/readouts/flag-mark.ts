// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 260,
  id: 'flag-mark',
  group: 'readouts',
  cardHeight: 200,
  title: 'FlagMark 行旗标',
  summary:
    '自选表行最左端的彩色小旗（照 TradingView 自选表，主会话 2026-11-18 实看）：点一下插上最近用过的那面、再点拔掉；右键菜单里选色；表上方一排旗标按钮按旗过滤。颜色只用状态色（danger / warn / ok / neutral），几面旗、各叫什么由调用方给；不用品牌橙。',
  exports: ['FlagMark', 'FlagGlyph', 'FlagFilter', 'useFlags', 'setFlagIn', 'countFlags'],
  propParts: [
    {
      part: 'FlagMark',
      note: '插着是实心状态色旗，没插是空心灰旗、平时藏着（行悬停或键盘落在这一行才出）。没给 onToggle 是只读标记。',
    },
    { part: 'FlagFilter', note: '只出插了至少一行的旗与正在过滤的那面；按下的那面是当前过滤，再点取消。' },
    {
      part: 'useFlags({ flags, value?, defaultValue?, onValueChange?, filter?, defaultFilter?, onFilterChange? })',
      note: '受控或不受控：value 是「行 id → 旗 id」。返回 flagOf、setFlag、toggle（插最近用过的那面，头一次是第一面）、clearAll、counts、filter / setFilter、filterRows(rows, rowId)、menu(id, unflagLabel)（接 DataGrid 的 rowActions 或 menu）。',
    },
    { part: 'setFlagIn / countFlags', note: '插旗、数旗的纯函数，存盘与服务端同步用。' },
  ],
  states: [
    '插着：实心旗，颜色是这面旗的状态色。',
    '没插：空心三级灰，平时透明；行悬停或键盘落在这一行时出现。',
    '过滤中：过滤按钮浅底加描边，表里只剩插了这面旗的行。',
  ],
  donts: [
    '不要自己造旗的颜色：只在 danger / warn / ok / neutral 里挑，名字由调用方起。',
    '不要用品牌橙当旗色：橙只给焦点角括号。',
    '不要只靠颜色区分旗：菜单与过滤按钮都带旗名，读屏念名字。',
  ],
  composition: 'FlagMark（button | span）\n  FlagGlyph（svg 燕尾旗）\nFlagFilter（group）\n  按钮 × n（旗 + 个数）',
  keys: [
    ['Enter / Space', '在旗上：插上 / 拔掉（DataGrid 里旗不进 Tab 顺序，键盘走行菜单）'],
    [
      'Alt+Enter',
      '（DataGrid 演示）给键盘所在的行插旗 / 拔旗：照 TradingView 自选表，调用方用 useHotkeys 登记、作用在 onCursorChange 给的行上',
    ],
    ['Tab', '在过滤按钮间移动；Enter 切换过滤'],
  ],
} satisfies DocPage
