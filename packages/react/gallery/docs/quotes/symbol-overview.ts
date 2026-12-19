// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1520,
  id: 'symbol-overview',
  group: 'quotes',
  cardHeight: 380,
  title: 'SymbolOverview 多品种走势卡',
  summary:
    '对 TradingView 的 Symbol Overview 小组件（KatanaUI #147）：上面一排品种页签（代码、名称、最新价、涨跌幅），中间一张走势，底下一排区间按钮（1D、1M、3M、1Y、5Y、All，字由调用方给）。price 口径只画选中的那只（面积或折线）；percent 口径（它的 scaleMode Percentage）把所有品种按相对各自起点的涨跌幅叠在一张图上比，选中的那条加粗，页签上的色块兼作图例。悬停或键盘走出 LCD 读数，列出这一刻每只的值。换区间只回调，数据由调用方按区间换。',
  exports: ['SymbolOverview'],
  propParts: [
    {
      part: 'SymbolOverview',
      note: 'items 是 { id, symbol, name?, last, changePct, values, times }：values 与 times 一一对应，横轴按时刻摆，几只品种的时刻可以不同。页签是 UI SDK Tabs，区间是 ToggleGroup。',
    },
  ],
  states: [
    'price：选中那只一条 2px 线，chartType=area 时线下一层很淡的同色渐变；末端一个实心点。',
    'percent：每只一条线（颜色按 items 的次序取 series-*，切页签不换色），选中的 2px、其余 1.25px 淡显；纵轴是百分数，跨过 0 时画零线。',
    '悬停或聚焦后按方向键：竖线 + LCD 读数（时刻、每只的值）；离开或失焦清掉。',
    '选中那只有效值少于两个：走势的位置写 labels.empty。',
    '区间：选中的按钮灰底（aria-pressed），不用蓝色。',
  ],
  donts: [
    '不要指望件按区间切数据：onRangeChange 回调后由调用方换 values 与 times。',
    '不要在 price 口径叠几只不同价位的品种：比涨跌用 percent。',
    '品种多于七只时第八只起都是「其他」色，看不清：拆成几张卡。',
  ],
  composition:
    'SymbolOverview（Tabs）\n  TabsList（TabsTrigger × n：色块 · 代码 · 名称 · 价 · ChangeText）\n  TabsContent\n    div[role=slider]（svg：网格 · 零线 · 面积 · 线 × n；纵轴刻度 · 末点 · 十字线 · LcdTooltip）\n    div（横轴刻度）\n  ToggleGroup（区间）',
  keys: [
    ['← / →（页签上）', '换到前一只 / 后一只品种（UI SDK Tabs）'],
    ['← / →（图上）', '走到前一个 / 后一个点，出读数'],
    ['Shift + ← / →', '一次走三个点'],
    ['Home / End', '走到第一个 / 最后一个点'],
    ['Esc', '清掉读数'],
    ['Tab / Enter', '到区间按钮、选中'],
  ],
} satisfies DocPage
