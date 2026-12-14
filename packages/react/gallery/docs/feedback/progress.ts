// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 570,
  id: 'progress',
  group: 'feedback',
  cardHeight: 126,
  title: 'Progress 进度条',
  summary: '4 高的细条，填充走 snappy 弹簧滑到新位置；不知道进度（不给 value）是一块来回滑的不确定条。',
  exports: ['Progress'],
  propParts: [{ part: 'Progress', note: '其余属性透传给 UI SDK Progress。读屏要一个名字：传 aria-label。' }],
  states: [
    '确定：按 value 填充，aria-valuenow 跟值。',
    '不确定：value 缺省，来回滑动的条，不带 aria-valuenow。',
    'tone（Severity）：neutral（默认，亮中性）、ok、warn、danger 换填充颜色；旧名 default 等于 neutral。',
  ],
  donts: ['不要在不知道进度时传一个假的 value。', '不要用它表示库存或额度的满格，用 Meter。', '不要省掉可访问名。'],
  composition: 'Progress\n  （内部：Progress.Indicator）',
  keys: [],
  guidance: {
    aliases: ['Progress bar', 'Linear progress', 'Loading bar', 'Meter'],
    use: [
      '上传、回测等知道进度的任务。',
      '不知道进度时用不确定条。',
      '填充色 tone 是 Severity：neutral（默认，亮中性 ink-100）· ok · warn · danger，与 Alert 同一套；轨道读 --k-container-track-background；旧名 tone="default" 等于 neutral。',
    ],
    avoid: ['库存、额度的满格用 meter。', '等待内容区加载用 skeleton。'],
    a11y: [
      'UI SDK Progress，role=progressbar，确定态带 aria-valuenow。',
      '不确定态不带 aria-valuenow。',
      '名字由调用方传 aria-label。',
    ],
  },
} satisfies DocPage
