// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 190,
  id: 'freshness-badge',
  group: 'readouts',
  cardHeight: 150,
  title: 'FreshnessBadge 新鲜度徽标',
  summary:
    '格头、面板工具条上的一枚小灯加一段读数（「3 秒前」）：这一路数据还新不新鲜。五种状态，悬停或聚焦出详情（来源、刷新周期、最近成功、最近错误），点一下或 Enter / Space 请调用方重新取数。20 高、micro 字号等宽数字。搬自 KATANAview #2722。',
  exports: ['FreshnessBadge', 'FRESHNESS_STATES', 'freshnessTone', 'useNow', 'NOW_TICK_MS'],
  propParts: [
    {
      part: 'FreshnessBadge',
      note: '只管画：状态、读数、详情都由调用方算好传进来，阈值（多久算延迟、停更）也是调用方定，件不内置秒数。不给 onReload 是只读的：仍可聚焦（能读详情），aria-disabled。',
    },
    { part: 'FRESHNESS_STATES', note: '五种状态的列表：live、delayed、stalled、closed、waiting。' },
    {
      part: 'freshnessTone',
      note: '状态对灯的语气（SeverityExt）：live ok、delayed warn、stalled danger、closed 与 waiting off。',
    },
    {
      part: 'useNow(intervalMs?, clock?)',
      symbol: 'useNow',
      note: '「现在」每 intervalMs（默认 1000）走一格，跳点对齐到整秒；只让调用它的件重画。标签页隐藏时停，回来马上走一格。clock 默认 Date.now，可以是每次渲染新建的函数。',
    },
    { part: 'NOW_TICK_MS', note: 'useNow 的默认间隔，1000 毫秒。' },
  ],
  states: [
    '实时（live）：灯亮铬绿（--k-status-ok-foreground），字是次级墨色，不染色。',
    '延迟（delayed）：灯与字都是土黄（--k-status-warn-foreground）。',
    '停更（stalled）：灯与字都是玫瑰茜红（--k-status-danger-foreground）。',
    '收盘数据（closed）：灯不亮状态色，画实心的三级墨色点（数据对、只是不再变），字是次级墨色；一般不写几秒前，写状态字。',
    '等待数据（waiting）：空心灯（还什么都没收到），字是次级墨色，写状态字。',
    '悬停或聚焦 500ms 出详情卡（提示框底座），第一行是状态字（实时、延迟、停更染状态色）加读数，下面几行「名 值」，有 onReload 时末行写 reloadHint。',
    '可点时悬停换 subtle 的底，按下下沉 2px（共用的 k-press-flat）；只读时没有悬停底、指针是默认箭头。',
    '读数放不下时不截半截词：给了 compactText 就换成短文案（「59s」），短文案也放不下或没给就只留灯；全称仍在读屏名与详情卡里。数字等宽，每秒走动时不跳宽。',
  ],
  donts: [
    '不要在件里写阈值：哪一路多久算延迟由调用方按数据源的刷新周期定，件只收状态。',
    '不要给读数加动效（闪色、滚动数字）：每秒都在变，动起来只会晃眼。',
    '不要把整格的状态放进 useNow 的那一层：把读数拆成一个小件，每秒只重画它。',
    '不要只放灯：收盘与等待都不亮，靠字分。',
  ],
  composition:
    'FreshnessBadge（button）\n  Led（小号）\n  读数或状态字（span）\n  详情卡（Tooltip）\n    状态 + 读数（b）\n    几行名值（dl）\n    提示（span，有 onReload 时）',
  keys: [
    ['Tab', '聚焦徽标，出详情卡'],
    ['Enter / Space', '重新取数（有 onReload 时）'],
    ['Esc', '收起详情卡'],
  ],
  guidance: {
    aliases: ['Data freshness', 'Last updated', 'Staleness indicator', 'Feed status', '数据新鲜度', '更新于'],
    use: [
      '格头、面板工具条上标一路数据还新不新鲜：一盏 6px 的灯加「3 秒前」，悬停看来源、刷新周期、最近成功、最近错误。',
      '五种状态的颜色：实时灯铬绿、字不染；延迟灯与字都是土黄（status warn）；停更灯与字都是玫瑰茜红（status danger）；收盘数据实心的灰点（content tertiary）、次级墨色字；等待数据空心灯、次级墨色字。',
      '阈值由调用方定，件不内置秒数：一般按数据源的刷新周期算（如两个周期内实时、十个周期内延迟、再久停更），收盘后不论多久都给 closed。',
      '读数每秒走一格用 useNow：把徽标单独拆成一个小件在里面调用它，每秒只重画这一枚，不牵动整格；几路数据时画最不新鲜的一路，详情里写共几路。',
      '能重取的来源给 onReload 与 reloadHint（「点一下重新取数」），点一下或 Enter 走调用方的重取；不能重取的不给，徽标只读。',
      '收盘数据与还没取到时不给 reading，徽标写状态字；什么时候取到的写进详情。',
      '放在窄处（表格格头、窄工具条）时传 compactText（「59s」「12m」这类数字加单位缩写）：读数放不下时换成它，再放不下只留灯；不要让它截成「59 …」。宽度够的地方不用传。',
    ],
    avoid: [
      '整个数据源断开、重连要告诉全站的，用 system-status。',
      '只表示在线 / 离线、没有「多久以前」的，用 led 加文字。',
      '要用户设刷新间隔、看下次倒计时的，用 refresh-control。',
    ],
    a11y: [
      '是一个原生 button：Tab 能到，Enter / Space 触发 onReload；只读时 aria-disabled 但仍在 Tab 次序里，详情卡照样能读。',
      '读屏名默认是「状态, 读数, 提示」用逗号连起来；要按语言写成一句的传 label（「延迟：12 秒前，点一下重新取数」）。',
      '详情卡是 Radix 提示框：聚焦或悬停 500ms 出，Esc 收起，经 aria-describedby 读出；里面只放可以错过的补充，状态与读数已在读屏名里。',
      '五种状态都有字，不只靠颜色；收盘与等待灯的形状也不同（实心灰点与空心环）。',
      '读数不进 aria-live：每秒变一次，读屏会读个不停。',
    ],
  },
} satisfies DocPage
