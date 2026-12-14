// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 380,
  id: 'event-calendar',
  group: 'quant',
  cardHeight: 670,
  title: 'EventCalendar 日历（经济 / 财报 / 分红 / IPO）',
  summary:
    '照 TradingView 日历的布局（主会话 2026-11-15 登录态实测）：导航行（今天、选日期、按周翻页、范围文字、时区读数），周条（周一到周日七张日卡，列出当天各类别条数，点卡选日），类别药丸（经济 / 财报 / 分红 / IPO，给了哪类数据才有哪个），重要性单开关（只看高重要）、经济类别下拉（12 类，单选）、国家选择框（模态：搜索、全球与前 20 预设、按地区分组两列复选、取消 / 应用）。经济表：日期分隔行粘顶、数字列名写在它右侧；同一时间同一国家的事件合并；实际值加粗不上涨跌色；点开一行看说明、来源、历史值小图、下次发布（比 TradingView 多的部分）。财报表：时段图标 + 时间、徽标、代码、公司名，预期 / 实际 EPS 与营收，EPS 意外与营收意外（只有这两列上涨跌色），市值，币种小字，行下可选「财报材料 / 电话会」。分红、IPO 各有自己的列。数据、现在、时区、文字都由调用方传。',
  exports: ['EventCalendar'],
  props: [
    {
      part: 'EventCalendar',
      rows: [
        {
          name: 'events',
          type: 'EconomicEvent[]',
          desc: '经济事件：{ id, at（毫秒）, region, regionName, flag?, name, importance（1–3）, actual?, forecast?, previous?（格式化好的文字）, category?（12 类之一）, regionGroup?（国家框的地区分组）, description?, source?, history?（数字，从旧到新）, nextAt? }。给了说明 / 来源 / 历史值 / 下次发布任一项，这一行才能点开。',
        },
        {
          name: 'earnings / dividends / ipos',
          type: 'EarningsEvent[] / DividendEvent[] / IpoEvent[]',
          desc: '可选；给了哪类就多一个页签。数字都是原值（EPS、营收、市值、每股金额、股息率百分数），件按 formatVolume 等写；财报的实际对预期自己比，高于预期用涨色。分红的 at 是除权日，派息日用 payAt。',
        },
        {
          name: 'labels',
          type: 'EventCalendarLabels',
          desc: '类别、区间、重要程度、国家多选、各类列名、盘前盘后、倒计时、「现在」、详情小标题、日期标题、空态等文字，由调用方传。',
        },
        {
          name: 'now',
          type: 'number',
          desc: '现在（毫秒）：今天 / 本周 / 下周、倒计时与「现在」线从它算；件里不读时钟。',
        },
        {
          name: 'timeZone / locale',
          type: 'string',
          desc: '显示时区（IANA）与语言：分天、时间格式（时间列头带时区缩写）、周起点（周一）都按它。',
        },
        {
          name: 'defaultRange',
          type: "'yesterday' | 'today' | 'tomorrow' | 'week' | 'next'",
          desc: '起始区间，默认今天。',
        },
        { name: 'defaultCategory', type: 'CalendarCategory', desc: '起始类别，默认经济。' },
        {
          name: 'rowActions',
          type: '(event, category) => RowAction[]',
          desc: '悬停或键盘聚焦一行时浮在行尾的图标按钮（RowActions），不占列宽；右键出同一份菜单。',
        },
      ],
    },
  ],
  states: [
    '涨色 / 跌色：只给财报的 EPS 意外与营收意外（正涨色、负跌色，带正负号百分比）；实际值一律只加粗，不上色。',
    '已发布：时间与事件名用亮字；未发布：实际写「—」，还没到点的在下面写倒计时（「45 分后」）。',
    '同一时间同一国家的经济事件合并：时间与国家只在组首行写。',
    '现在线：只在今天那天的经济 / 财报页出现，插在已过与未到的行之间。',
    '行展开：点一行或在行上按 Enter / 空格，详情行在它下面；再点收起。',
  ],
  donts: [
    '不要把橙色用在数据上。',
    '不要在件里写死中文或国家表；文字与国家由调用方传。',
    '没有数据时不要放样本行，传空数组。',
  ],
  composition:
    'EventCalendar\n  导航行：今天 | 选日期 | ‹ › | 范围 | 时区\n  周条：七张日卡\n  类别药丸 | 重要性开关 | 经济类别下拉 | 国家 | 条数\n  table\n    天（rowgroup）：粘顶的日期标题 + 数字列名\n      行：按类别不同的列（行尾悬停浮出 RowActions）\n      现在线（今天）\n      详情行（经济，点开后）/ 动作行（财报）',
  keys: [
    ['Tab', '在行间移动焦点'],
    ['Enter / 空格', '展开或收起有详情的行'],
  ],
  guidance: {
    aliases: ['Economic Calendar', 'Earnings Calendar', 'ECO', 'Events calendar'],
    use: [
      '盘前看当天与本周的宏观数据发布、财报、分红、IPO。',
      '回测或研究时核对某个事件落在哪一天。',
      '营收与市值后的币种是共用的单位小字（.k-num-unit：10px w500 次要色，跟在数后空一格，#92），跟 DataGrid 的 format.unit 一样。',
    ],
    avoid: ['按日看收益或成交的月历格用 calendar-heatmap。', '没有数据时传空数组，别拿它放占位样本。'],
    a11y: [
      '经济与财报表用 table 语义，列头可被读屏关联。',
      'EPS / 营收意外带正负号，不只靠涨跌色。',
      '类别药丸、重要性开关用 aria-pressed 报状态；条数变化用 aria-live 播报。',
    ],
  },
} satisfies DocPage
