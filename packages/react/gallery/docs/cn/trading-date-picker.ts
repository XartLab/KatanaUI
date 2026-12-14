// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3480,
  id: 'trading-date-picker',
  group: 'cn',
  cardHeight: 420,
  title: 'TradingDatePicker 交易日选择',
  summary:
    '只能选交易日的日期选择：日期按钮点开日历（沿用 DateTimeInput 的日历皮肤，行为底座是 UI SDK 的 Calendar），休市的日子灰着点不了；两侧的按钮直接跳到上一个 / 下一个交易日（跳过周末与长假）。交易日历由调用方传，可以是一组 YYYY-MM-DD（数组或 Set），也可以是判定函数；包里不带日历数据，也不读时钟。min / max 圈出能选的范围，前后按钮到边界禁用。',
  exports: ['TradingDatePicker', 'tradingDayTest', 'shiftTradingDay', 'latestTradingDayOnOrBefore'],
  propParts: [
    { part: 'TradingDatePicker', note: '渲染一个 span；值是 YYYY-MM-DD 字符串，onValueChange 只会收到交易日。' },
    {
      part: 'tradingDayTest(calendar)',
      note: '纯函数：交易日历（数组、Set 或函数）转成判定函数；写不对的日期不是交易日。',
    },
    {
      part: 'shiftTradingDay(date, calendar, step, range)',
      note: '纯函数：沿一个方向找下一个交易日（不含起点），超出 min / max 或扫了 40 天没找到返回 null。',
    },
    {
      part: 'latestTradingDayOnOrBefore(date, calendar, range)',
      note: '纯函数：不晚于 date 的最近交易日（自己是交易日就是它）。',
    },
  ],
  states: [
    '默认：中间按钮写选中的日期，点开日历；前后按钮跳交易日。',
    '休市的日子：日历里灰色加删除线，点不了，键盘也走不到选中。',
    '选中的日子本身休市（调用方传了休市日）：日期文字灰色加删除线，data-closed 标出。',
    'value 为 null：按钮写占位字；前后按钮禁用。',
    '到 min / max 或再往前往后没有交易日：对应方向的按钮禁用。',
    '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
  ],
  donts: [
    '不要在包里放交易日历数据：日历由调用方按交易所与年份传。',
    '不要用它选任意日期或区间：用 DateTimeInput、DateRangePicker。',
    '不要在 onValueChange 里再校验是不是交易日：休市的日子到不了回调。',
  ],
  composition:
    'TradingDatePicker\n  上一个交易日按钮\n  日期按钮 → Popover\n    Calendar（UI SDK，休市日 unavailable）\n  下一个交易日按钮',
  keys: [
    ['← → ↑ ↓', '在日历里移动日子'],
    ['PageUp / PageDown', '上 / 下一个月'],
    ['Enter / Space', '选中；休市的日子选不中'],
    ['Esc', '关闭日历'],
  ],
  guidance: {
    aliases: ['交易日选择', '复盘日期', 'Trading day picker', 'Session date picker'],
    use: [
      '复盘、回放、龙虎榜日期切换：只能选开市的日子，前后按钮直接跳到上一个 / 下一个交易日。',
      '交易日历（一组日期或判定函数）由调用方传；包里没有日历数据。',
      '加事件点与洞察：财报、宏观数据（CPI、FOMC）、除权、期权到期、半日市这类会影响选日的事，用 events 标在格子上；一句提醒（「已避开 11-27 半日市」）用 insight。事件与文字都由调用方给，件里没有日历数据与语言。',
    ],
    avoid: ['任意日期或区间用 DateTimeInput、DateRangePicker。'],
    a11y: [
      '日历是 UI SDK 的 Calendar：方向键走日子，PageUp / PageDown 换月，Enter 选中。',
      '休市的日子是 aria-disabled（灰色加删除线），不只靠颜色。',
      '前后按钮有读屏名（上一个 / 下一个交易日），到边界时禁用。',
      '有事件的格子经 aria-describedby 读到当天的事（按语言的列表写法连起来）；格子下的点与读数行对读屏隐藏，免得念两遍；读数行写出文字，不只靠点的颜色。',
    ],
  },
} satisfies DocPage
