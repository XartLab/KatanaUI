// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 320,
  id: 'date-time-input',
  group: 'forms',
  cardHeight: 148,
  title: 'DateTimeInput 日期时间框',
  summary: '可以逐段打字的「年-月-日」与「时:分」，日期框右边的日历按钮打开日历；不随浏览器语言变格式。',
  exports: ['DateTimeInput'],
  propParts: [
    {
      part: 'DateTimeInput',
      note: '值一律是字符串（日期 YYYY-MM-DD，时刻 HH:mm 或 HH:mm:ss，空串是没填完）；按哪个时区解读由调用方定。',
    },
  ],
  states: [
    '默认、聚焦、错误（日期或时间不合法）。',
    '日期框右边的日历按钮打开日历。',
    '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
  ],
  donts: [
    '不要依赖浏览器语言的日期格式：这个件不随它变。',
    '不要传 Date 对象或时间戳：值是字符串，时区由调用方换算好再传。',
    '选区间用 DateRangePicker，别并排放两个 DateTimeInput。',
  ],
  composition: 'DateTimeInput\n  DateField（年 月 日各一段）\n  Popover\n    Calendar\n  TimeField（时 分 [秒]）',
  keys: [
    ['0–9', '在当前段打字，满了跳到下一段'],
    ['← →', '在段之间走'],
    ['↑ ↓', '当前段加减'],
    ['Backspace', '清空当前段'],
    ['Enter（日历按钮上）', '打开日历；日历里方向键选日'],
  ],
  guidance: {
    aliases: ['Date field', 'DatePicker (Salt / MUI)', 'DateTimeField', '日期时间选择'],
    use: [
      '回放起点、报告日期、订单有效期。',
      '需要精确到分钟，又想直接打字的场合。',
      '加事件点与洞察：财报、宏观数据（CPI、FOMC）、除权、期权到期、半日市这类会影响选日的事，用 events 标在格子上；一句提醒（「已避开 11-27 半日市」）用 insight。事件与文字都由调用方给，件里没有日历数据与语言。',
    ],
    avoid: ['选起止两个日期用 DateRangePicker。', '只要时长（如 2 小时 30 分）用 DurationPicker。'],
    a11y: [
      '基于 UI SDK 的 DateInput：每一段是独立的可聚焦段，读屏读出段名与值。',
      '日期、时间、日历按钮、日历各有读屏名，由 labels 传入，文案不写死在件里。',
      '日期不合法时按 aria 校验标红，错误随控件读出。',
      '有事件的格子经 aria-describedby 读到当天的事（按语言的列表写法连起来）；格子下的点与读数行对读屏隐藏，免得念两遍；读数行写出文字，不只靠点的颜色。',
    ],
  },
} satisfies DocPage
