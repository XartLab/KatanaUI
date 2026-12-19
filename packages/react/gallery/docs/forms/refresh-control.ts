// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 990,
  id: 'refresh-control',
  group: 'forms',
  cardHeight: 80,
  title: 'RefreshControl 自动刷新',
  summary:
    '自动刷新的间隔分段（TradingView 筛选器是 10 秒 / 1 分钟 / 不刷新）+ 立即刷新钮 + 上次刷新时刻 + 下次倒计时。受控：间隔、上次时刻、在不在刷都由调用方给，到点调 onRefresh；标签页隐藏时停，回来过了点马上刷。',
  exports: ['RefreshControl', 'useAutoRefresh', 'formatRemaining', 'formatRefreshClock'],
  propParts: [
    {
      part: 'RefreshControl',
      note: 'options 每项 { value 毫秒（0 是不刷新）, label }；文字都在 labels。refreshing 时图标转圈、倒计时停、钮 aria-disabled（不丢焦点）。',
    },
    {
      part: 'useAutoRefresh({ interval, lastRefreshed, onRefresh, refreshing?, pauseWhenHidden? })',
      note: '只要计时不要界面时用：返回离下次刷新的毫秒数（关着、在刷、标签页隐藏时是 null）；同一个到点时刻只调一次 onRefresh。',
    },
    {
      part: 'formatRemaining / formatRefreshClock',
      note: '倒计时写 12s / 1:05；时刻写本地 HH:MM:SS。',
    },
  ],
  states: [
    '开着：「下次 12s」每秒走一格，到 0 调 onRefresh。',
    '在刷：图标转圈，倒计时不显示。',
    '不刷新：没有倒计时，只有上次时刻与立即刷新。',
    '还没刷过：上次那段写 labels.never（默认 —）。',
  ],
  donts: [
    '不要把倒计时放进 aria-live：每秒读一遍太吵。',
    '不要在包里拉数据：onRefresh 里调用方自己拉，拉完更新 lastRefreshed。',
  ],
  composition: 'RefreshControl\n  ToggleGroup（间隔）\n  立即刷新钮\n  上次 <time> · 下次 倒计时',
  keys: [
    ['Tab', '走到间隔分段（按钮组，aria-pressed 标当前档）与刷新钮'],
    ['Enter / Space', '选间隔；在刷新钮上立即刷新'],
  ],
  guidance: {
    aliases: ['Auto refresh', 'Refresh interval', 'Polling control', '自动刷新'],
    use: [
      '筛选器、行情表、新闻流这类轮询的数据：TradingView 筛选器是「10 秒 / 1 分钟 / 不刷新」三档（#22 G12），演示照这三档；档位由调用方给。',
      '次序：间隔分段（ToggleGroup sm，26 高）· 立即刷新钮（24 × 24，图标 14px）· 「上次 HH:MM:SS」· 「下次 12s」；时刻主文字色，前缀次要文字色，等宽数字。',
      '倒计时从 lastRefreshed + interval 算，每秒一格；60 秒以内写 12s，以上写 1:05。',
      '在刷（refreshing）：图标转圈（1.2s 一圈），倒计时不显示，到点不重复调。',
      '标签页隐藏时停（不白拉数据），回到前台已过点就马上刷一次。',
      '在刷时是 Button 的 spinIcon：按下立刻转刷新图标、至少一整圈、停在整圈，不另出转圈；倒计时常驻占位，在刷或关着时 visibility: hidden，「上次」那段不左右挪。',
    ],
    avoid: ['推送来的实时数据（WebSocket）不需要它：用 live 的连接状态。', '一次性的手动刷新只要一个钮，用 Button。'],
    a11y: [
      '间隔是 ToggleGroup（读屏名 labels.interval，当前档 aria-pressed）；刷新钮读屏名 labels.refresh。',
      '在刷时刷新钮是 aria-disabled，不是 disabled：焦点不丢。',
      '倒计时不放 aria-live（每秒读太吵）；上次时刻用 <time datetime>。',
    ],
  },
} satisfies DocPage
