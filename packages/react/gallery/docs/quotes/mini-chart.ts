// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1420,
  id: 'mini-chart',
  group: 'quotes',
  cardHeight: 260,
  title: 'MiniChart 迷你行情卡',
  summary:
    '照 TradingView 的 Mini Chart 小组件（2026-11-18 在浏览器里看的）：卡片上一行「品种图标 + 代码 + 角标」，一行「最新价 单位 + 涨跌幅」，下面是走势（Sparkline 的 area：线 2px 圆角、线下很淡的同色渐变、末端实心点加空心环）。给了毫秒时间戳与 domain，线只画到现在、右边留空；live 时价格滚动、涨跌幅闪色。没有基准线与坐标轴，默认不开悬停。',
  exports: ['MiniChart'],
  propParts: [{ part: 'MiniChart' }],
  states: [
    '默认：图标、代码、价格、涨跌幅与走势；涨跌色按 change（涨、跌、平）。',
    '给了 times 与 domain（可加 sessions）：横轴是整个交易时段，线只画到最后一个点，右边留空；午休被压缩、线在那里断开。',
    'live：价格变了用 RollingText 滚动，涨跌幅闪一次涨跌色，走势新点追加时线平滑延伸、末端环放大淡出一次。',
    '给了 onSelect：整张卡是按钮，悬停提亮、键盘焦点有环；不要同时开 interactive。',
    'look：原样交给走势的 Sparkline（instrument、ascii），卡片本身与默认外观不变。',
    '没有走势数据（有效值少于两个）：走势的位置只留「—」。',
  ],
  donts: [
    '不要在包里写文字：角标、单位、读屏名都由调用方传。',
    '不要给它加基准线与坐标轴：要它们用 Sparkline 的 baseline 与 axis。',
    '不要在可点的卡上开 interactive：按钮里不该再有可聚焦的子元素。',
    '不要拿它放进表格行：行内用 Sparkline，卡片用 MiniChart。',
  ],
  composition:
    'MiniChart\n  div[role=group] | button\n    span（SymbolMark · 代码 · 角标）\n    span（价 RollingText · 单位 · ChangeText）\n    span > Sparkline',
  keys: [['Tab / Enter', '有 onSelect 时到卡上、触发']],
} satisfies DocPage
