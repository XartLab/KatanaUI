// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3400,
  id: 'limit-status',
  group: 'cn',
  cardHeight: 300,
  title: 'LimitStatus 涨跌停状态',
  summary:
    '封板、炸板、回封、一字、竞价涨停、跌停、翘板和止跌状态胶囊。连续跌停天数由调用方传。DataGrid 的 limitStatus 列按状态排序，复制时带上连跌天数。',
  exports: ['LimitStatus', 'LIMIT_STATUS_ORDER', 'limitStatusText', 'limitStatusTone', 'normalizeLimitStatus'],
  propParts: [
    { part: 'LimitStatus', note: '渲染一个 span，不透传别的属性。' },
    {
      part: 'LimitStatusValue',
      note: '状态名或 { status, days?, sealAmount?, reason? }。limitDown 的 days 大于 1 时用 labels.consecutiveDown 写连跌天数。priedOpen 为翘板，stopped 为止跌，null 表示取不到。',
    },
    { part: 'limitStatusText(status, labels)', note: '屏幕上的字：「封板」「封板 3.20亿」；取不到「—」。' },
    { part: 'limitStatusTone(status)', symbol: 'limitStatusTone', note: 'up / warn / down。' },
    {
      part: 'normalizeLimitStatus(status)',
      symbol: 'normalizeLimitStatus',
      note: '规整成 { status, sealAmount, reason }。炸板、翘板和止跌忽略封单额。',
    },
    {
      part: 'LIMIT_STATUS_ORDER',
      symbol: 'LIMIT_STATUS_ORDER',
      note: '排序次序为竞价涨停、一字、封板、回封、炸板、跌停、翘板、止跌。',
    },
  ],
  states: [
    '涨停一族与止跌用涨色，炸板与翘板用警示色，跌停用跌色。',
    '带封单额：字后接「3.20亿」，悬停写「封单 3.20亿」；炸板不带封单额。',
    '取不到：写「—」，悬停写 reason。',
  ],
  donts: ['不要只靠颜色区分状态：胶囊里的字就是状态名。', '不要给炸板传封单额：件会忽略。'],
  composition: 'LimitStatus\n  状态名\n  封单额（可选）',
  keys: [],
} satisfies DocPage
