// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 890,
  id: 'calendar-heatmap',
  group: 'quant',
  cardHeight: 560,
  title: 'CalendarHeatmap 日历热力图',
  summary:
    '月历格：底色是收益（或换手）的低饱和发散热力，格内日期左上、数值右下，左下点阵事件点（最多 3 个，更多写 +n）；休市日灰底写「休」，今天强调色描边，周标 W40。切「事件」视图时格子不着色。mode 为 year 是整年的格子。对设计稿的 Calendar 卡；功能参照 Arc 的 Activity heatmap。',
  exports: ['CalendarHeatmap'],
  props: [
    {
      part: 'CalendarHeatmap',
      note: '日期是不带时区的日历日 YYYY-MM-DD，用 @internationalized/date 的 CalendarDate 算（不碰本地时区）。样式在 theme/calendar-heatmap.css。年视图用的是整年的格子（一周一列），不是 12 个缩小月历（待定：第一版先做整年格子）。',
      rows: [
        {
          name: 'view="level" / levelNames / levelShare',
          type: "'level' / [5 个档名] / { days, label }",
          desc: '#433：按 day.level（0–4，sentimentLevel 算）着情绪温度同一套五档色（混 40% 格底），休市与 level 为 null 的格不着色；levelNames 画档位图例；levelShare 在下面画近 N 个有档位的交易日（到 today 为止）各档占比条，每档写整数百分比、相加 100。',
        },
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'days',
          type: '{ date, value, open?, events? }[]',
          desc: 'value 没有数据传 null（与 0 持平分开）；open 为 false 是休市日；events 是事件点（tone 为 holding / high 的画琥珀点）。',
        },
        {
          name: 'mode / month',
          type: 'month | year / YYYY-MM',
          default: 'month',
          desc: '月历显示哪个月（不给取最晚那天所在的月）；year 用 from / to。',
        },
        {
          name: 'view',
          type: 'pnl | turnover | events',
          default: 'pnl',
          desc: '收益用发散色；换手用序数色 seq；事件视图格子不着色、列事件文字。',
        },
        { name: 'today', type: 'string', desc: '今天：强调色描边；晚于今天的日子不着色、只有事件点。' },
        { name: 'weekStart', type: '0 | 1', default: '1', desc: '一周从周日（0）还是周一（1）起。' },
        {
          name: 'weekdayLabels / monthLabels / weekLabel / closedLabel',
          type: 'strings',
          desc: '星期、月份、周标（W40）与「休」，文字由调用方按界面语言传。',
        },
        {
          name: 'formatValue / describe',
          type: 'functions',
          desc: '格里的数值怎么写；选中的一天读成一句（读数行与读屏）。',
        },
        {
          name: 'total / toolbar',
          type: '{ text, value } / ReactNode',
          desc: '顶行右侧的月合计（按正负用涨跌色）；左边放视图切换与月份说明。',
        },
        {
          name: 'actionLabels / tableHeads',
          type: 'object',
          desc: '右上角三件与表格视图的文字；导出与全屏回调不给就不画，表格视图总有。',
        },
        { name: 'onSelect', type: '(date: string) => void', desc: '点一天或选中后按 Enter（写联动 range）。' },
        {
          name: 'reveal',
          type: 'boolean',
          default: 'false',
          desc: '进场时格子依次淡入长大（年视图一列一列、月历一天一天）；月份或区间变了会重播。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（给了 emptyText 时）盖在格子区上，月历照画空格；色例换成共用色标图例：收益视图五档发散（最小 · 0 · 最大，两端是 legend 的字），换手视图五档顺序灰（0 · 一半 · 最大），事件视图不画。格里的数比格宽时不压隔壁格，调用方宜写缩写。',
    '默认：开市日按收益着色，休市日灰底写「休」，今天描边。',
    '格色：发散色浅档是大多数，深档只给超月内 80 分位的格；全饱和不出现。',
    '换手视图：序数色，格从暗到亮。',
    '事件视图：格子不着色，每格最多列两条事件文字。',
    '没有数据的日子：只有日期与「·」，与持平（中点灰）不同。',
    '悬停：tooltip 从 0.8 倍弹到 1，格子的描边与色平滑过渡；reveal 开着时进场格子依次淡入。',
  ],
  donts: [
    '不要用涨跌色填格：涨跌色不上面积，只有月合计的数字用。',
    '不要拿颜色深浅读精确值：数在格子右下，颜色只给方向与大概多大。',
    '不要做 streak、「连胜」计数。',
    '不要传带时区的时间戳：传日历日字符串，休市与否由调用方（交易日历）定。',
  ],
  composition:
    'CalendarHeatmap\n  顶行（toolbar · 月合计 · 表格视图 / 导出 / 全屏）\n  月历 div[role=grid]（周标 · 每天一个 button：日期 · 数值 · 事件点）或 年视图 svg\n  LCD tooltip · 读数行（aria-live）· 色例',
  keys: [
    ['← →', '前后一天；没选中时先落到最后一天'],
    ['↑ ↓', '前后一周'],
    ['Home / End', '区间第一天 / 最后一天'],
    ['Enter', '触发 onSelect'],
    ['Esc', '清掉选中'],
  ],
  guidance: {
    aliases: ['日历热力图', 'Activity heatmap', 'PnL Calendar', 'GitHub contributions', 'Calendar view'],
    use: [
      '回测或实盘按日看收益的分布，找连续亏损的日子。',
      '看换手、事件在月内的节奏。',
      '图第一次出现时想要进场感，给 reveal；之后换月、换视图不必再给。',
    ],
    avoid: [
      '要看宏观事件与时间用 event-calendar（页名「日历」）；这页叫「日历热力图」，两者不混用一个名字（2026-11-17 体检定）。',
      '要精确读数用表格视图，不要靠颜色深浅。',
    ],
    a11y: [
      '月历是 grid，行、列头与格子有读屏名。',
      '图头有「表格视图」；数值写在格内右下，不靠颜色。',
      '休市写「休」、无数据写「·」，与持平区分。',
    ],
  },
} satisfies DocPage
