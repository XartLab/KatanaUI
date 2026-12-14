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
} satisfies DocPage
