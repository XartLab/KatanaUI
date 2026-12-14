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
  guidance: {
    aliases: ['Flag', 'Color label', 'Marker', 'Watchlist flag'],
    use: [
      '自选、筛选结果里给行做私人标记（要盯、待入场、已持有），再按旗过滤。照 TradingView 自选表（2026-11-18 实看）。',
      '旗在行最左端，10×12 燕尾旗，格子 16×18；没插时空心三级灰，平时透明，行悬停或键盘落在这一行才出。',
      '点旗：插着就拔掉，没插就插上最近用过的那面（头一次是第一面）；选别的颜色走右键菜单（useFlags 的 menu(id)，每面旗一项，最后「拔掉」）。',
      '颜色只用状态色：danger 玫瑰茜红、warn 镉黄、ok 铬绿、neutral 灰，最多 4 面；名字由调用方给。TradingView 有 7 色，我们不为它造新色（待用户定是否要更多）。',
      '按旗过滤：FlagFilter 一排旗加个数的按钮，按下的那面是浅底加描边，再点取消；过滤中挪行，藏起来的行留在原位。',
    ],
    avoid: ['表达状态好坏（成交、告警），用 status-icon 或 tag。', '不要用品牌橙当旗色：橙只给焦点角括号。'],
    a11y: [
      '可点的旗是 button，aria-pressed 表示插没插，读屏名由调用方给（「给 BTCUSDT 插旗」），插着时 title 带旗名。',
      '在 DataGrid 里设 focusable={false}：表只占一个 Tab 停靠点，键盘用户从行的右键菜单（菜单键 / Shift+F10）插旗、换色。',
      '过滤按钮是 role=group 里的 aria-pressed 按钮，读屏名是旗名加个数，不只靠颜色。',
      'Alt+Enter 插旗 / 拔旗（照 TradingView 自选表，#87）：DataGrid 不认识旗，由调用方用 useHotkeys 登记（scope 写 watchlist），作用在 onCursorChange 给的键盘所在行上；enabled 接表的焦点（focus-within），表没焦点时这个键留给别处。分节标题行上不插。',
    ],
  },
} satisfies DocPage
