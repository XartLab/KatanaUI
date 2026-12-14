// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3820,
  id: 'calendar',
  group: 'forms',
  cardHeight: 300,
  title: 'Calendar 月历',
  summary:
    '单独摆在页上的月历：选一天、翻月，非交易日用 unavailable 灰掉并加删除线。样子与 DateTimeInput 弹层里的日历同一套（.k-cal*），外面多一圈 container 的边与底；今天字提亮加下划线。行为底座是 UI SDK 的 Calendar，日期一律 YYYY-MM-DD 字符串。',
  exports: ['Calendar'],
  propParts: [
    {
      part: 'Calendar',
      note: '月份名、星期名按 locale 由 UI SDK 写；两个翻页钮的读屏名由 labels 给。value 传空字符串表示没选。',
    },
  ],
  states: [
    '选中：selectable bold 的底、字 600 粗。',
    '今天（没选中时）：字提到 primary、600 粗、下划线。',
    'min / max 之外：降色、点不了，翻页钮到头变禁用。',
    'unavailable 返回 true 的日子：降色加删除线、点不了（休市、周末）。',
    'weekStart：mon（默认）或 sun 开头。',
    '禁用：整张 45% 不透明度。',
    '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
  ],
  donts: [
    '要输入框加弹层的用 DateTimeInput，选区间的用 DateRangePicker；这一件只给页面上常驻的日历。',
    '不要在件里写交易日历：哪天休市由调用方给 unavailable。',
    '不要只靠降色说不可选：删除线是件自带的，别用 className 去掉。',
  ],
  composition: 'Calendar（UI SDK Calendar）\n  头部：上个月 | 月份标题 | 下个月\n  日格表（grid）',
  keys: [
    ['← → ↑ ↓', '按天、按周移动焦点'],
    ['PageUp / PageDown', '上一月 / 下一月'],
    ['Shift + PageUp / PageDown', '上一年 / 下一年'],
    ['Home / End', '到这一周的头 / 尾'],
    ['Enter / Space', '选中焦点所在的那天'],
  ],
} satisfies DocPage
