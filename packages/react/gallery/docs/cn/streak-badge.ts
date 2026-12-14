// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3390,
  id: 'streak-badge',
  group: 'cn',
  cardHeight: 330,
  title: 'StreakBadge 连板徽标',
  summary:
    '首板 / 2板 / 「5天3板」，或晋级口径「一进二」；高度越高越醒目（只靠语义色调升四档，不传色值），涨色跟 data-updown。也是 DataGrid 的列类型 streak，可按板数排序。文字由 labels 给（默认简体中文，可整份换），取不到写「—」并可带原因（悬停）。',
  exports: ['StreakBadge', 'normalizeStreak', 'streakLevel', 'streakSortKey', 'streakText'],
  propParts: [
    { part: 'StreakBadge', note: '渲染一个 span，不透传别的属性。' },
    { part: 'StreakValue', note: '连板：{ boards, days?, promotedFrom?, reason? }；也可以直接传数字当板数。' },
    { part: 'streakText(streak, labels, form)', note: '屏幕上的字：首板、2板、5天3板、一进二；取不到「—」。' },
    { part: 'streakLevel(boards)', symbol: 'streakLevel', note: '醒目程度 0–4（0 取不到，4 是四板及以上）。' },
    {
      part: 'streakSortKey(streak)',
      symbol: 'streakSortKey',
      note: '排序值：板数为主、天数为次；取不到 undefined。',
    },
    {
      part: 'normalizeStreak(streak)',
      symbol: 'normalizeStreak',
      note: '数字或对象规整成 StreakValue；小于 1 或非有限数当取不到。',
    },
  ],
  states: [
    '首板：弱灰底；2 板：涨色淡底；3 板：加描边；4 板及以上：更深的底加涨色描边、字加粗。',
    '晋级口径：form="promotion" 且给了 promotedFrom 才写「一进二」，否则退回板数写法。',
    '几天几板：days 大于 boards 才写「5天3板」。',
    '取不到：写「—」，悬停写 reason（没给就写默认文案里的说明）。',
  ],
  donts: ['不要传色值：醒目程度由件按板数定。', '不要在调用处拼「x板」：走 labels，换语言时整份换。'],
  composition: 'StreakBadge',
  keys: [],
} satisfies DocPage
