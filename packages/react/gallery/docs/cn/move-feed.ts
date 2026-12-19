// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3520,
  id: 'move-feed',
  group: 'cn',
  cardHeight: 520,
  title: 'MoveFeed 异动时间流',
  summary:
    '盘口异动的流：一行一条，时间 · 名称（带代码）· 类型胶囊 · 数值；按时间从新到旧排，新来的从顶上进（淡入一下，reduced-motion 时不播）。类型胶囊按涨 / 跌 / 量 / 板着色（涨跌读 --pnl-up / --pnl-down 跟 data-updown，量是中性强调，板是警示色），顶上一排类型多选筛（点一个只看它、再点取消，一个都没选是全部，带条数）。点行触发 onSelect 联动个股页，selectedId 标出联动的那一行。随包认识十三种类型（火箭发射、封涨停板、大笔卖出、5 分钟涨幅 / 跌幅…），也可以传自己的类型表。加密市场的用法（#245，照 OKX 的「市场异动」）：条目的 symbol 写币对，传 currentSymbol 就多一个「只看当前品种」开关（onlyCurrent 受控或 defaultOnlyCurrent 不受控），类型文字走 labels.types（「5 分钟涨幅」「15 分钟跌幅」…，没有的窗口用 types 自定）。条目由调用方给。与 NewsFeed（新闻阅读器）、EventTimeline（公司事件）不同。',
  exports: [
    'MoveFeed',
    'MOVE_TYPE_TONES',
    'moveTone',
    'sortFeed',
    'filterMoves',
    'filterBySymbol',
    'typeCounts',
    'toggleType',
    'moveValue',
    'clockText',
    'freshIds',
  ],
  propParts: [
    { part: 'MoveFeed', note: '渲染一个 section；类型筛选可受控也可不受控。' },
    {
      part: 'MoveItem',
      note: '一条异动：id、time、name、type，可选 code、value 与 unit（percent / amount / price）。',
    },
    { part: 'MoveTypeDef', note: '自定义类型：key、label、tone（up / down / volume / board）。' },
    { part: 'moveTone(type, defs)', note: '纯函数：类型的色调；自定义表优先，不认识的按 volume。' },
    { part: 'sortFeed(items)', note: '纯函数：按时间从新到旧排，同一时刻后传入的在上，写不对的时刻沉底。' },
    { part: 'filterMoves(items, selected)', note: '纯函数：按选中的类型筛，一个都没选是全部。' },
    {
      part: 'filterBySymbol(items, symbol)',
      note: '纯函数：只留属于这个品种的行（symbol，再 code，再 name），不分大小写；symbol 为空不筛。',
    },
    { part: 'typeCounts(items, defs)', note: '纯函数：各类型的条数，没出现的不列。' },
    { part: 'toggleType(selected, type)', note: '纯函数：切换一个类型的选中状态。' },
    { part: 'moveValue(item)', note: '纯函数：数值的字与方向；取不到写「—」。' },
    { part: 'clockText(time)', note: '纯函数：时刻写成 HH:MM:SS。' },
    { part: 'freshIds(previous, items)', note: '纯函数：这一轮新出现的 id；首次渲染没有。' },
    { part: 'MOVE_TYPE_TONES', note: '随包类型的色调表。' },
  ],
  states: [
    '默认：全部类型，按时间从新到旧排；顶上写总条数。',
    '选了类型：只列选中的（可多选），按钮标按下，条数是筛后的。',
    '新条目进来：排到该在的位置，新出现的那一行淡入；首次渲染不播。',
    '数值：百分数带正负号与涨跌色，金额写万 / 亿，取不到写「—」。',
    '给了 onSelect 行是按钮；selectedId 那一行高亮并标 aria-pressed。',
    '给了 currentSymbol 顶栏多一个「只看当前品种」勾选：勾上只列这个品种的行，类型条数与总条数都按筛后的算；currentSymbol 换了，筛的对象跟着换。',
    '没有条目：写一行空态文字。',
    '按下类型胶囊：走共用的按下规格（k-press-flat）：下沉 2px，按下用 --press-dur 跟手，松开走 snappy 弹回（gamefeel.md §2）。',
    'framed={false}：不画自己的底色、描边与内距，放进 PanelFrame 时用。',
  ],
  donts: [
    '不要拿它读新闻或公告：用 NewsFeed；公司事件用 EventTimeline。',
    '不要传色值：类型胶囊只靠 tone。',
    '不要在包里取数或轮询：条目由调用方推进来。',
  ],
  composition:
    'MoveFeed\n  顶栏（类型多选筛 · 只看当前品种（可选）· 总条数）\n  ul\n    li（时间 · 名称 + 代码 · 类型胶囊 · 数值）',
  keys: [
    ['Tab', '到类型筛选按钮与行（给了 onSelect 时）'],
    ['Enter / Space', '切换类型、勾选「只看当前品种」，或选中一行'],
  ],
  guidance: {
    aliases: ['异动', '盘口异动', '异动流', 'Intraday alerts feed', 'Tape'],
    use: [
      '盘中盘口异动的流：一行一条（时间 · 名称 · 类型 · 数值），新的从顶上进，点行联动个股。',
      '顶上的类型多选筛：点一个只看它，再点取消，一个都没选是全部。',
      '加密市场：条目的 symbol 写币对，传 currentSymbol 多出「只看当前品种」勾选；类型名写进 labels.types（「5 分钟涨幅」），没有的窗口用 types 自定色调。',
    ],
    avoid: ['新闻、公告用 NewsFeed；公司事件用 EventTimeline。'],
    a11y: [
      '类型筛选是一组 aria-pressed 的按钮；类型胶囊上有字，不只靠颜色。',
      '「只看当前品种」是带 label 的勾选框，Space 切换；勾上后顶上的总条数跟着变。',
      '给了 onSelect 行是 button，读屏名写时间、名称、类型与数值；联动那一行标 aria-pressed。',
      '新行淡入的动画在减少动态效果（MotionPreference 开到 reduce 或 system）下不播，列表不使用 aria-live（高频更新会吵）。',
    ],
  },
} satisfies DocPage
