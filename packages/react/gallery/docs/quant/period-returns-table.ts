// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1730,
  id: 'period-returns-table',
  group: 'quant',
  cardHeight: 760,
  title: 'PeriodReturnsTable 周期收益表',
  summary:
    '年 × 月的收益热力表，可切季与周，行尾是年度合计。调用方给细粒度的收益样本（日收益或逐笔），件按周期复利聚合（时区由调用方给，周按 ISO 周）。色阶是涨跌发散色，两端是发散色 token、零附近中性灰，没有彩虹色阶；涨跌色只给年度合计与读数的字。周视图格子窄，数字收进读数区与 title。日历热力图（CalendarHeatmap）是按日的月历格，没有年度合计也不聚合，所以这里新做一件，色用同一套发散 token。',
  exports: ['PeriodReturnsTable', 'aggregateReturns', 'compound', 'isoWeek'],
  props: [
    {
      part: 'PeriodReturnsTable',
      note: '文字与数值写法全由 props 传；周期可受控。',
      rows: [
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'samples',
          type: '{ time, value }[]',
          desc: 'time 毫秒时刻，value 小数收益；件把同一周期的样本复利。',
        },
        { name: 'unit / onUnitChange', type: "'month' | 'quarter' | 'week'", default: 'month', desc: '周期。' },
        {
          name: 'utcOffsetMinutes',
          type: 'number',
          default: '0',
          desc: '时区相对 UTC 的分钟数（东八区 480）；决定样本落进哪个月。',
        },
        {
          name: 'formatPercent / formatPeriod',
          type: 'function',
          desc: '收益的写法、读数里一格的名字（如「2026 年 3 月」）。',
        },
        {
          name: 'scaleLimit',
          type: 'number',
          desc: '着色上限（绝对值，小数）；不给取表里最大格。固定它几张表可用同一把尺。',
        },
        { name: 'labels', type: 'PeriodReturnsLabels', desc: '开关、列头（月名、季名、第几周）、全年、空态的文字。' },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在表的位置上；色条换成共用色标图例（−上限 · 0 · +上限）；月、季视图每格至少 52px，放不下整表横向滚，不让数叠在一起。',
    '默认：月视图，每格写收益，行尾加粗写全年合计。',
    '没有样本的周期是空格（不是 0%）；收益在零附近的格子中性灰。',
    '周视图：52 列放不下数字，格子只留颜色，表格自己横向滚动，数在读数区与 title。',
    '悬停或聚焦一格：读数区写它的名字与收益。',
  ],
  donts: [
    '不要用彩虹色阶：只有涨跌两端和中间灰。',
    '不要把年度合计画进色阶的上限：一年的合计会把月份压成灰。',
    '不要在件里猜时区：样本归哪个月由 utcOffsetMinutes 定。',
  ],
  composition:
    'PeriodReturnsTable\n  头（月/季/周开关 · 色条）\n  table（年 × 周期的格 · 行尾全年合计）\n  读数区 · 来源行',
  keys: [
    ['Tab', '进表，停在一格上'],
    ['方向键', '在格间走'],
    ['Home / End', '到行首 / 行尾'],
  ],
  guidance: {
    aliases: ['Monthly returns table', 'Returns heatmap', 'Calendar returns', 'Period analysis'],
    use: ['看策略各年各月的收益分布与季节性。', '切季、切周看收益是否集中在个别周期。'],
    avoid: ['按日看收益的月历格用 calendar-heatmap。', '收益样本要给小数收益与毫秒时刻，别传已经按月汇总的数。'],
    a11y: [
      '用 table 语义，列头与行头可被读屏关联；每格仍写数字。',
      '周视图格子窄只留颜色，数字在读数区与 title 里；格可聚焦，方向键走。',
      '颜色是辅助：涨跌也写正负号（由 formatPercent 定）。',
    ],
  },
} satisfies DocPage
