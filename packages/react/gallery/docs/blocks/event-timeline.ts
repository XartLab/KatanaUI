// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1400,
  id: 'event-timeline',
  group: 'blocks',
  cardHeight: 597,
  title: 'EventTimeline 事件时间线',
  summary:
    '发现区的统一事件流（公告、告警、成交、数据源事件）：按显示时区的自然日分组，新的在前，每条一个钟点、一个按类型上色的圆点、标题加来源标签与说明。对设计稿的 EventTimeline 卡。功能参照 Arc，实现原创。',
  exports: ['EventTimeline'],
  props: [
    {
      part: 'EventTimeline',
      note: '件只管分组与排版：事件从哪来、怎么翻页由应用定。region 角色；每天一段 section，日标题是 h3，事件是有序列表里的 li，钟点是 time。',
      rows: [
        {
          name: 'events',
          type: '{ id: string; at: number; title: string; detail?: string; source?: string; tone?: TimelineTone }[]',
          desc: '事件。at 是毫秒时间戳；tone 是圆点颜色：neutral（默认）、up、down、warn、info。传进来的顺序不用排，件自己排；同一刻保持传入的先后。',
        },
        {
          name: 'timeZone',
          type: 'string',
          desc: '显示时区（IANA 名）：决定事件落在哪一天、钟点写几点。必填：件不读系统时区。',
        },
        { name: 'label', type: 'string', desc: '整条时间线的读屏名。' },
        {
          name: 'dayLabel',
          type: '(day: string, count: number) => ReactNode',
          desc: '一天的标题：day 是 YYYY-MM-DD，count 是这天的事件数；今天 / 昨天怎么写由调用方定。',
        },
        { name: 'emptyText', type: 'ReactNode', desc: '没有事件时写的字。' },
        {
          name: 'onSelect',
          type: '(event: TimelineEvent) => void',
          desc: '给了，每条事件变成按钮；不给就是纯展示。',
        },
      ],
    },
  ],
  states: [
    '有事件：每天一段，日标题粘在滚动容器顶上；竖线穿过当天的圆点。',
    '圆点颜色：up / down 跟红涨绿跌设置走，warn 琥珀，info 蓝，neutral 灰。',
    '可点（给了 onSelect）：悬停有底色，键盘焦点有环。',
    '空：只写 emptyText。',
  ],
  donts: [
    '不要在件里取今天、昨天：日标题的字由 dayLabel 给，「今天」是应用知道的。',
    '不要一次传几万条：它不做虚拟滚动，翻页或分段加载由应用管。',
    '不要拿它画行情或逐笔成交：那些用 DataGrid。',
  ],
  composition:
    'EventTimeline\n  section × 天\n    h3 日标题\n    ol\n      li × 事件：time、圆点、正文（标题 + 来源标签、说明；可点时是 button）',
  keys: [['Tab（可点时）', '在事件间走；Enter / 空格选中']],
  guidance: {
    aliases: ['Timeline', 'Activity log', 'Session timeline', 'Audit trail'],
    use: [
      '按交易时段排下委托、成交等事件，看先后与聚集。',
      '想拖选一段，或切到表格逐条核对。',
      '新事件进来时对应标记（表格里是那一行）高亮 1.2 秒；「现在」线跟着传入的 now 走，调用方定时更新它。',
    ],
    avoid: ['要看行情或逐笔成交，用 data-grid。', '要读文字的消息流，用 news-feed。'],
    a11y: [
      '事件数「共 n 条」是 output（隐含 role=status、polite），新事件进来时读条数，不逐条读。',
      '外层是 role=region，读屏名取自 label；类别筛选是带名字的 group，按钮带 aria-pressed。',
      '标记是按钮，读屏名是「类别 名称」；悬停的 tooltip 是 role=tooltip。',
      '「切到表格」按钮给读屏一份逐条的数据。',
      '没有事件时是 role=status 的文字。',
    ],
  },
} satisfies DocPage
