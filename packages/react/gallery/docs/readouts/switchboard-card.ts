// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2820,
  id: 'switchboard-card',
  group: 'readouts',
  cardHeight: 620,
  title: 'SwitchboardCard 灯板卡片',
  summary:
    '一块小灯阵加标题与说明：灯按 lit 矩阵常亮，或按种子随机明灭（灭、中、亮三档，像交换机面板）。拿来做「市场活跃度」「在线品种」这类带装饰意味的总览卡。随机用带种子的线性同余，同一个种子同一串，可暂停。',
  exports: ['SwitchboardCard', 'litIndexes'],
  propParts: [
    { part: 'SwitchboardCard', note: '给 onClick 整卡就是按钮（读屏名是 title）；不给就是静态卡。' },
    { part: 'litIndexes', note: '纯函数 (lit, columns, rows)：把一维或二维的 0/1 图案转成亮灯的序号。' },
  ],
  states: [
    'lit 给定：图案常亮。',
    'random：每 200ms 让约 20% 的灯推进一档（灭、中、亮）。',
    'paused：随机的灯停在当下。',
  ],
  donts: ['不要拿灯阵读数：灯没有刻度，数要写在标题或说明里。', '同一页别放超过两块随机的：同时闪会分散注意。'],
  composition:
    'SwitchboardCard\n  button（有 onClick 时）\n    div\n      div（灯阵）\n        span（一盏灯）\n      h3\n      p',
  keys: [['Enter / Space', '有 onClick 时点中整卡']],
  guidance: {
    aliases: ['LED board', 'Light grid', 'Activity card', 'Dot display'],
    use: ['「市场活跃度」「在线品种」这类带装饰意味的总览卡。', '用 lit 矩阵点亮一个字或形状。'],
    avoid: ['要读数的用 lcd 或 metric-card。', '一页放多块随机闪的卡。'],
    a11y: ['灯阵是装饰性的，信息写在标题与说明里。', '有 onClick 时整卡是按钮，读屏名取 title。'],
  },
} satisfies DocPage
