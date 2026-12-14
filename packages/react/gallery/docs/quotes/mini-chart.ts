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
  guidance: {
    aliases: ['Mini chart widget', 'Symbol card', 'Ticker card', 'Single ticker with chart'],
    use: [
      '看板、自选里一只品种一张小卡：图标、代码、价、涨跌幅与走势。',
      '要显示「今天走了多久」时给 times 与 domain：线只画到现在，右边留空。',
      '数据实时变时传 live：价格滚动、涨跌幅闪色、走势平滑延伸。',
      '要仪器档案或终端字形的走势时传 look（instrument、ascii），默认外观不变。',
      '加载、空、出错只盖走势那一块（loading / emptyText / error 原样交给 Sparkline）；代码、价格、涨跌幅照常。',
    ],
    avoid: [
      '表格行里用 sparkline，不要放整张卡。',
      '要完整的价格刻度、时间刻度与价签用 sparkline 的 axis 与 lastTag。',
      '只要价与涨跌幅、不要走势用 quote-card 或 price-tag。',
    ],
    a11y: [
      '整张卡 role=group（给了 onSelect 是按钮），读屏名取 labels.card；走势 svg 是 role=img，名取 labels.chart。',
      '涨跌不只靠颜色：涨跌幅前有三角，旁边有数字。',
      '价格实时滚动时读屏拿到的是当前完整数字，转轮里的字不进文本。',
      '给了 onSelect 时出错不带重试钮：按钮里不放按钮，重试交给点卡片。',
    ],
  },
} satisfies DocPage
