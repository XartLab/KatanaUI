// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 330,
  id: 'date-range-picker',
  group: 'forms',
  cardHeight: 151,
  title: 'DateRangePicker 日期区间',
  summary:
    '起点—终点两个可逐段打字的日期框，右边的日历按钮打开双月日历，左边一列预设：今天、本周、本月、年初至今，不在预设里的显示「自定义」。回放、台账、报告的区间用它。有两种提交方式：immediate 点完终点就生效，apply 先挑再应用（脚上有状态字与「清除 / 应用」）。功能参照 Arc，实现原创；先挑再应用的交互借自 Jamie Merrill 的 Date range picker。',
  exports: ['DateRangePicker'],
  props: [
    {
      part: 'DateRangePicker',
      note: '值是 { start, end } 一对 YYYY-MM-DD（含两头），按哪个时区解读由调用方定。底座是 UI SDK 的 DateInput 与 Calendar（range 模式，双月）；浮层用我们的 Popover。',
      rows: [
        { name: 'value', type: '{ start: string; end: string } | null', desc: '当前区间；null 是没选。' },
        {
          name: 'onValueChange',
          type: '(range: DateRange) => void',
          desc: '凑成合法区间（起点不晚于终点）才回调；只填了一头不回调。commit=apply 时日历与预设的改动只改草稿，点「应用」才回调一次。旧名 onValue 留一个版本（@deprecated）。',
        },
        {
          name: 'commit',
          type: "'immediate' | 'apply'",
          default: "'immediate'",
          desc: 'immediate：点完终点、点预设就上报并收起（原来的行为）。apply：改动先放草稿，弹层脚上写状态字、有「清除」「应用」，点「应用」才上报并收起，Esc 或点外面丢草稿。选 apply 就必须传 labels 里多出来的四条文案。',
        },
        {
          name: 'today',
          type: 'string',
          desc: '今天（YYYY-MM-DD），预设从它算。由调用方按显示时区算好传进来，件里不读时钟。',
        },
        {
          name: 'weekStart',
          type: "'mon' | 'sun'",
          default: "'mon'",
          desc: '一周从哪天起；「本周」是它到今天。A 股与国际交易所都是周一。',
        },
        { name: 'min / max', type: 'string', desc: '能选的最早、最晚日期。' },
        {
          name: 'events',
          type: 'Record<string, CalendarDayEvent[]> | (day: string) => CalendarDayEvent[]',
          desc: '可选（#226）：每天的事件（{ label, tone? }）；有事件的格子画小点，悬停与聚焦读出。不传就没有。',
        },
        {
          name: 'insight',
          type: '{ text: string; icon?: ReactNode; tone?: Severity }',
          desc: '可选（#226）：日历脚上一行「图标加一句话」。',
        },
        {
          name: 'labels',
          type: 'DateRangeLabels',
          desc: '文字：start、end、pickRange、calendar、previousMonth、nextMonth、presets、preset（今天 / 本周 / 本月 / 年初至今）、custom；包里不带语言。commit=apply 再要四条（DateRangeApplyLabels）：pickFirst（还没点）、selected（已选 N 天：只收函数 (days) => string，英文在里面处理单复数，与别的带数字文案一致）、apply、clear。',
        },
        { name: 'locale', type: 'string', desc: '给日期各段与日历的语言：中文界面 zh-CN，英文界面 en-CA。' },
      ],
    },
  ],
  states: [
    '框内：起点、终点各一个分段输入；终点早于起点标红，不上报。',
    '预设：口径是截至今天（本周 = 周起始日到今天，本月 = 1 号到今天，年初至今 = 1 月 1 日到今天）；当前区间正好是某个预设时它高亮。',
    '预设受 min / max 约束：整段不在范围里的预设禁用（不裁剪，裁了以后「本月」就不是本月，高亮与状态字会对不上）。',
    '区间不在预设里：预设列末尾显示「自定义」。',
    '日历：双月；点两下选起止，起止之间的日子是淡底，今天的格子数字下有小点；immediate 选完自动收起。',
    'apply 的脚（状态字三档）：还没点是「选第一天」；点了起点是「已选 1 天」；悬停或点了终点是「已选 N 天」（含首尾，N 就是日历上高亮的格数，按日历日算）。悬停时区间在日历上预览；键盘选完起点焦点挪到下一天，所以键盘上是「已选 2 天」，是预期。读屏的播报另算：只在点选后更新（点起点、点终点、预设、清除），悬停不播报。',
    'apply 的框：点了起点后起点段落填好、终点仍是占位；框跟着草稿走，不是跟着已生效的值。',
    'apply 弹层开着时外部改了 value：草稿还没动过就跟着变（框、日历、状态字一起换），用户已经动过就保留用户的草稿；点「应用」上报的是草稿。想要「外部一改就重置草稿」的调用方，给组件换一个 key。',
    '点外面收起：点一次就收（日历里点过格子、翻过月也一样；以前 immediate 翻月后要点两次）。点弹层里面、触发钮、弹层里再弹出的子浮层不收。',
    'apply 的钮：「应用」在区间不完整时禁用，点了上报、收起、焦点回触发钮；「清除」清空草稿、不收起。Esc、点外面收起都丢草稿，下次打开从当前值重新开始。',
    'apply 里预设也只改草稿（日历翻到它的月份），要点「应用」才生效。挑到一半离开日历（Tab 走、点脚上的钮）放弃这次挑选，不替用户补终点。',
    '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
  ],
  donts: [
    '不要在件里取「今天」：时区是应用的事，由 today 传进来。',
    '预设是截至今天，不含未来的日子；要未来区间（日历、事件预告）另做，别改这组预设的口径。',
    '单日选择用 DateTimeInput，别拿起止同一天凑。',
    '不要在包里给 apply 的四条文案写后备语言：没传就是类型错误，不是悄悄显示英文。',
  ],
  composition:
    'DateRangePicker\n  DateField（起点）\n  DateField（终点）\n  Popover\n    预设按钮 × 4 + 自定义\n    RangeCalendar（两个 CalendarGrid）\n    脚（仅 commit=apply）：状态字 + 清除 + 应用',
  keys: [
    ['← → / Tab', '在日期框的年、月、日各段间走；数字直接打，↑↓ 加减'],
    ['日历按钮 Enter / 空格', '打开日历，焦点进日历'],
    ['方向键 / PageUp / PageDown', '日历里移动日期、翻月'],
    [
      'Enter / 空格',
      '日历里选起点，再选终点；immediate 选完收起，apply 选完等「应用」。键盘选完起点焦点会挪到下一天（迁移前 react-aria 的手感，见 date-parts.tsx），状态字随焦点那天变',
    ],
    ['Tab（apply）', '从日历到脚上的「清除」「应用」；挑到一半 Tab 走会放弃这次挑选'],
    ['Esc', '收起日历，焦点回到按钮；apply 丢掉草稿'],
  ],
  guidance: {
    aliases: ['Date range', 'DateRangePicker (Salt / MUI)', 'Range calendar', '日期区间'],
    use: [
      '回放、台账、绩效报告选起止日期。',
      '常用区间（本周、本月、年初至今）要一键选。',
      '加事件点与洞察：财报、宏观数据（CPI、FOMC）、除权、期权到期、半日市这类会影响选日的事，用 events 标在格子上；一句提醒（「已避开 11-27 半日市」）用 insight。事件与文字都由调用方给，件里没有日历数据与语言。',
      '两种提交方式：commit="immediate"（默认）点完终点就生效并收起，适合选错了代价小、随手改的筛选；commit="apply" 先挑再应用，挑的过程里不触发上报，点「应用」才生效，适合每次上报都会重拉数据或重算的报表与回放，也推荐新接入的调用方用它。',
      'apply 要多传四条文案（pickFirst、selected、apply、clear）：selected 只收函数 (days) => string，英文在里面分单复数；包里没有后备语言。',
      'apply 弹层开着时外部改了 value：草稿没动过就跟着变，动过就保留草稿，点「应用」上报草稿；要「外部一改就重置」的给组件换 key。',
      '预设受 min / max 约束：整段越界的预设禁用，不裁剪。',
      '改默认不动现有调用：旧代码不传 commit 就还是 immediate，也不用补文案。',
    ],
    avoid: [
      '选单个日期用 DateTimeInput。',
      '要选未来区间（事件日历）时预设不适用。',
      'apply 里别再另放「确认」钮：脚上的「应用」就是确认；也别在 onValueChange 里等第二步。',
    ],
    a11y: [
      '读屏播报的状态字是 role=status（polite、整句读），只在点选后更新（点起点、点终点、预设、清除），悬停不播报；脚上看得见的那份跟着悬停走，对读屏隐藏。键盘移动日期时焦点落到的日格读屏名就是日期。',
      '点外面收起点一次就收；点弹层里面不收。',
      '「应用」在区间不完整时是 disabled，Tab 到「清除」「应用」只在日历之后；挑到一半 Tab 走会放弃这次挑选，不替用户补终点。',
      'Esc 或点外面收起丢草稿，焦点回触发钮；点「应用」收起同样回触发钮。挑到一半时第一下 Esc 先放弃起点（UI SDK 的做法），第二下才收起。',
      '起点、终点各是一个 UI SDK 的分段日期框，读屏名分别取 labels.start、labels.end。',
      '预设列是 role=group，每项 aria-pressed；「自定义」带 aria-current。',
      '日历是 UI SDK 的 Calendar（range 模式），翻月按钮有读屏名。',
      '终点早于起点时按 aria 校验标红。',
      '有事件的格子经 aria-describedby 读到当天的事（按语言的列表写法连起来）；格子下的点与读数行对读屏隐藏，免得念两遍；读数行写出文字，不只靠点的颜色。',
    ],
  },
} satisfies DocPage
