// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1040,
  id: 'link-group',
  group: 'blocks',
  cardHeight: 260,
  title: 'useLinkGroup 联动组',
  summary:
    '同一联动组的件共用品种、周期、十字线时刻、可见区间（#22 G8）：自选点一行，同组的图换品种；一张图上移动十字线，同组的图跟着画。照 TradingView 多图布局的同步（品种、周期、十字线、时间、日期区间）与自选联动。组 id 一般是面板头色点的 LinkGroup（A–D），null 不联动。纯 context，不带宿主、不存盘。标题栏里放 LinkGroupPicker 选组（A–D 或不联动，#150）。',
  exports: [
    'useLinkGroup',
    'LinkGroupProvider',
    'createLinkHub',
    'useLinkHub',
    'LINK_FIELDS',
    'LinkGroupPicker',
    'joinLinkGroup',
  ],
  propParts: [
    {
      part: 'useLinkGroup(group, { fields?, initial? })',
      note: '返回 [状态, 改]：状态是 { symbol?, interval?, crosshairTime?, range? }，改是合并几个字段。group 为 null 时不联动，状态只在这个件里（initial 起头）；联动时组里没设过的字段取 initial（件自己的默认品种、周期）。fields 只订阅这几个字段：十字线一直在变，只订阅 symbol 的自选不跟着重画。',
    },
    {
      part: 'createLinkHub(initial?) / LinkGroupProvider / useLinkHub',
      note: '联动表：get、set（值没变的字段不算改，什么都没变不通知；range 按 from / to 比）、select（订阅的字段没变时返回同一个对象）、subscribe（回调拿到改了哪些字段）。没有 Provider 时整个应用一张默认表；测试、多窗口、要隔开两套联动时自己建一张包上。',
    },
    {
      part: 'LinkGroupPicker',
      note: '标题栏里 22×22 的小按钮，中间是联动灯；点开是 A–D 四组加「不联动」的单选菜单，每组行尾写联动表里这组现在的品种。不存组，value / onValueChange 由调用方接（同 useLinkGroup 的 group）；carry 传 useLinkGroup 返回的状态，进组时交给组里还没设过的字段。文字经 labels 传，组没给名字时写字母。',
    },
    {
      part: 'joinLinkGroup(hub, group, carry)',
      note: '选组件进组时调的那一步，自己做选组界面时也用它：组里还没设过的品种、周期、可见区间取 carry（经 hub.set），设过的不动；十字线时刻不交。',
    },
  ],
  states: [
    '联动：同组的件读写同一份状态，一边改另一边马上跟。',
    '不联动（group 为 null）：件自己记，跟谁都不同步；面板头的色点画熄灭的环。',
    '换组：读到新组的状态；新组没设过的字段用 initial。',
    '选组件：在组里灯是组色（8px，带同色光晕）；不联动是一圈 3:1 的空环；菜单开着按钮底色深一档，当前那组打勾。',
    '从选组件进组：进有品种的组改看组的；进空组时组取这件的品种与周期，件不跳回 initial；不联动时件回到自己记的状态。',
  ],
  donts: [
    '不要把十字线时刻存进存档：它只活在指针移动的这一会儿（离开图写 null）。',
    '不要让只关心品种的件订阅全部字段：十字线每帧都在变，会跟着重画。',
    '不要拿它传下单参数：联动只管看什么，不管交易（下单走执行网关）。',
    '不要在同一个标题栏里既放 LinkGroupPicker 又给 PanelFrameHeader 传 linkGroup：两个灯会重复。',
    '不要自己造组色：只有 link-a…d 四色；要第五组先问用户。',
  ],
  composition:
    'LinkGroupProvider（可省）\n  件 × n（useLinkGroup(组, 字段)）\n    标题栏：LinkGroupPicker（button · Led）\n      DropdownMenu（单选：A · B · C · D ｜ 不联动）\n联动表：组 → { symbol, interval, crosshairTime, range }',
  keys: [
    ['Enter / Space / ↓', '在选组件上：打开组菜单'],
    ['↑ / ↓', '菜单里换项；Home / End 到头尾'],
    ['Enter / Space', '选中这一组（或不联动），菜单收起，焦点回到按钮'],
    ['Esc', '收起菜单，不换组'],
  ],
  guidance: {
    aliases: ['Symbol link', 'Chart sync', 'Linked panels', 'Link color', '联动'],
    use: [
      '自选、图、盘口、新闻这些面板跟着同一个品种走：照 TradingView 自选点一行联动的图换品种、多图布局同步品种 / 周期 / 十字线 / 时间 / 日期区间（#22 对齐表 L802–L808、L843；帮助中心没逐项写，待核对）。',
      '组 id 用面板头色点的 LinkGroup（A–D），面板头的 Led 画同一个颜色，用户一眼看出谁跟谁一组；null 是不联动（面板头画熄灭的环）。',
      '写的一方只写自己改了的字段：自选写 symbol，图的周期分段写 interval，十字线 pointermove 写 crosshairTime、离开写 null，拖动可见区间写 range。',
      '读的一方 fields 只订阅要的：自选只要 symbol，图要全部。DataGrid 的 onCursorChange 接 set({ symbol })，就是「上下键在自选里走，联动的图跟着换」（TradingView 自选的空格 / 上下键，对齐表 L836）。',
      '四组 A–D，颜色是 token link-a…d：A 赭（signal-orange）、B 玫瑰茜红、C 铬绿、D 土黄，取自 Graphite 信号色（2026-11-15 用户定），不用 TradingView 蓝，也不为更多组造新色。',
      '让用户自己换组用 LinkGroupPicker（#150，照 TradingView 符号联动，帮助中心 Symbol syncing between tabs，2026-11-23 读）：放在标题栏最左，即 PanelFrameHeader 静态色点的位置；22×22 透明按钮、8px 联动灯、圆角 4；悬停与菜单开着各深一档底色（--k-actionable-subtle-*）。',
      '选组件的菜单最窄 140px：A–D 四项在上，分隔线下是「不联动」；当前那项打勾；每组行尾用小字写联动表里这组现在的品种，进组前就看得到会换成什么。',
      '从选组件进组走 joinLinkGroup：进有品种的组，件改看组的；进空组，组取这件现在的品种、周期、可见区间（经 hub.set），件不跳回 initial；十字线时刻不交。不联动时件回到自己记的状态（useLinkGroup 的规则）。帮助中心没写进组、离组的细节，是我们定的，待在 TradingView 里实看核对。',
    ],
    avoid: [
      '跨窗口、跨设备的同步：这里只在一个页面里，要存盘或广播由宿主自己接。',
      '下单相关的值（价格、数量）不走联动：联动只管看什么。',
    ],
    a11y: [
      '联动的变化要看得见：面板头的 object 写当前品种，色点有读屏名（「联动组 A」）。',
      '十字线同步只是视觉辅助，不发读屏通知；读数另有文字（图自己的读数行）。',
      '选组件是 button（aria-haspopup=menu、aria-expanded），读屏名是「labels.trigger: 当前组名」；按钮里的灯对读屏隐藏，不读两遍。',
      '选组件的菜单是单选菜单（menuitemradio + aria-checked，Radix），菜单名是 labels.trigger；组名由调用方给，没给的组读字母 A–D；组色不单独传意，每项都写组名。',
      '选组件的焦点环画在按钮里面（outline-offset -2px），贴着标题栏边也不被裁掉。',
    ],
  },
} satisfies DocPage
