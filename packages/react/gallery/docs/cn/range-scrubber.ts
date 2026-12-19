// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3530,
  id: 'range-scrubber',
  group: 'cn',
  cardHeight: 260,
  title: 'RangeScrubber 区间时间轴',
  summary:
    '一条 09:30–15:00 的交易时段轴（午休不占宽度，中间一条竖虚线是 11:30/13:00，每半小时一根刻度），在上面拖出一个时段，调用方拿它去算板块与个股的区间涨幅、净额、强度并排序（功能参照开盘啦「区间统计」，交互照 TradingView 图表底部的区间选择）。按住选区中间整段平移，按两端改起止，按在选区外近的那个把手跳过去；「近 N 分钟」快捷钮从现在往回数交易分钟；口径切换（涨幅 / 净额 / 强度，键名由调用方给）。「现在」之后的时段盖一层斜纹、选不进去。背景柱（每分钟成交额之类）可不给，选区里的亮、外面的暗。回调给的是时刻：起点正好在午休那一点写 13:00，终点写 11:30。',
  exports: [
    'RangeScrubber',
    'scrubIndex',
    'scrubClock',
    'scrubNow',
    'scrubRange',
    'scrubRangeOf',
    'shiftRange',
    'presetRange',
    'scrubBars',
    'SCRUB_TICKS',
    'SCRUB_LUNCH',
  ],
  propParts: [
    {
      part: 'RangeScrubber',
      note: '渲染一个 section：读数行（时段 · 快捷钮 · 口径）、轴、刻度。时段可受控也可不受控。',
    },
    { part: 'ScrubPoint', note: '一根背景柱：time（这一段的起点时刻）与 value（取不到是 null）。' },
    {
      part: 'scrubIndex(clock)',
      note: '纯函数：时刻 → 轴上第几个交易分钟（0 到 240），午休贴到 11:30，竞价与盘后返回 null。',
    },
    { part: 'scrubClock(index, side)', note: '纯函数：交易分钟 → HH:MM；午休那一点起点写 13:00、终点写 11:30。' },
    { part: 'scrubNow(now)', note: '纯函数：「现在」在轴上的位置；不给是全天。' },
    {
      part: 'scrubRange(range, now) / scrubRangeOf(value, now)',
      note: '纯函数：两端排好、夹在 0 到 now 之间；后者从时刻读。',
    },
    { part: 'shiftRange(range, delta, now)', note: '纯函数：整段平移，宽度不变，撞边就停。' },
    { part: 'presetRange(minutes, now)', note: '纯函数：从 now 往回数 N 个交易分钟，不早于 09:30。' },
    { part: 'scrubBars(points)', note: '纯函数：背景柱的位置与相对高度，每根画到下一个点。' },
    {
      part: 'SCRUB_TICKS / SCRUB_LUNCH',
      note: '常量：每半小时一根的刻度（整点与午休是大刻度）与午休那一点（120）。',
    },
  ],
  states: [
    '默认：开盘到现在整段选中；读数写起止时刻与交易分钟数。',
    '拖把手：改起点或终点，两把手不交叉；拖选区中间：整段平移。',
    '按在选区外：近的那个把手跳到这里，接着拖。',
    '给了 now：之后的时段盖斜纹，把手与选区都过不去。',
    '选区正好等于某个「近 N 分钟」：那个快捷钮标按下。',
    '没给 presets / metrics：读数行只有时段。',
  ],
  donts: [
    '不要按钟表时间拉开午休：轴是 240 个交易分钟。',
    '不要在包里算区间涨幅、净额或强度：口径与排序由调用方做，件只给时段与口径键。',
    '不要拿它选日期：跨日用 TradingDatePicker 或 DateRangePicker。',
  ],
  composition:
    'RangeScrubber\n  读数行（起止 · 分钟数）· 快捷钮 ToggleGroup · 口径 ToggleGroup\n  轴（背景柱 · 午休虚线 · 未到斜纹 · 选区 · 两个 role=slider 把手）\n  刻度（每半小时，整点写字）',
  keys: [
    ['← →', '把手移一分钟'],
    ['PageUp / PageDown', '把手移十分钟'],
    ['Home / End', '把手去 09:30 / 现在'],
    ['Tab', '在把手、快捷钮、口径之间移动'],
  ],
  guidance: {
    aliases: ['区间统计', '区间时间轴', '时段选择', 'Session range', 'Intraday range picker'],
    use: [
      '复盘或盘中看「这一段时间谁最强」：拖出一个时段，按区间涨幅、净额或强度给板块与个股排序。',
      '回调给的是时刻，调用方拿它去切分钟序列；轴按交易分钟走，午休不占宽度。',
    ],
    avoid: [
      '跨日的区间用 TradingDatePicker 或 DateRangePicker。',
      '不要把排序逻辑塞进件里：口径各家不同，由调用方算。',
    ],
    a11y: [
      '两个把手是 role=slider（APG 多把手滑块），aria-valuetext 写时刻；方向键一分钟、PageUp / PageDown 十分钟。',
      '快捷钮与口径是 ToggleGroup，按下的标 aria-pressed；读数行是 output。',
      '「现在」之后的斜纹不进读屏，把手的 aria-valuemax 就停在现在。',
    ],
  },
} satisfies DocPage
