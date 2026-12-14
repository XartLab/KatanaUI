// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 560,
  id: 'alert',
  group: 'feedback',
  cardHeight: 288,
  title: 'Alert 行内提示',
  summary: '嵌在页面里的一条说明（弹出的提示是 Toast）：左边一道 2px 色条标语气，第一个子元素是 svg 时当图标。',
  exports: ['Alert', 'AlertDescription', 'AlertTitle', 'alertVariants'],
  propParts: [
    { part: 'Alert', note: '其余属性透传给 div。语气不能只靠颜色：标题或说明里要写字。' },
    { part: 'AlertTitle / AlertDescription', symbol: 'AlertTitle', note: '都是 div。' },
  ],
  states: [
    'tone 是 Severity：neutral（默认）、ok 是 role=status；warn、danger 是 role=alert。旧名 default 等于 neutral。',
    '左边 2px 色条与图标取 --k-status-<tone>-foreground；neutral 的色条是 --k-status-neutral-bold-borderColor（22% 白）。',
  ],
  donts: [
    '不要用它代替弹出提示：Alert 是页面里一直在的说明。',
    '不要给一直在页面里的 Alert 保留 role=alert，传 role=note。',
    '不要只靠颜色区分语气，标题要写明。',
  ],
  composition: 'Alert\n  svg（图标，可选）\n  AlertTitle\n  AlertDescription',
  keys: [],
  guidance: {
    aliases: ['Banner', 'Callout', 'Inline message', 'Notice'],
    use: [
      '页面里常驻的提示、警告或错误说明。',
      '表单或区块顶部说明为什么不可用。',
      '语气 tone 是 Severity：neutral（默认，22% 白色条）· ok · warn · danger，色条与图标读 --k-status-*；旧名 tone="default" 等于 neutral（G1，2026-11-18）。',
    ],
    avoid: ['会自己消失的反馈用 toast。', '必须裁决的用 dialog。', '字段旁的错误用 field。'],
    a11y: [
      'role 按语气定：warn、danger 是 alert，neutral、ok 是 status。',
      '页面一直在的提示改传 role=note，不要反复播报。',
      '语气靠标题写明，不只靠色条。',
    ],
  },
} satisfies DocPage
