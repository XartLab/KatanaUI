// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1820,
  id: 'change-summary',
  group: 'quant',
  cardHeight: 220,
  title: 'ChangeSummary 变化摘要',
  summary:
    '周报、日报、看板顶上的「这段时间变了什么」：灰底托盘，头一行图标、标题、区间；每个指标一行写名字与变化的文字（调用方写好，如「1.12 → 1.38」）和方向箭头。好坏与涨跌分开：回撤变大是 bad，箭头照样朝上，颜色走状态色（ok / danger），不用涨跌色。用 dl，读屏把变化和指标名一起读，箭头是装饰。功能参照 affectUI 的 Change Summary（affectui.com/components/change-summary，2026-11-23 读；页上标 MIT，这里也只学功能，代码原创）。演示数据是示例。',
  exports: ['ChangeSummary'],
  propParts: [
    {
      part: 'ChangeSummary',
      note: '每行的 tone 定颜色（good / bad / neutral），direction 定箭头（up / down，不给是平的）。',
    },
  ],
  states: [
    'good：ok 色字与箭头。',
    'bad：danger 色。',
    'neutral：正文色。',
    '没有变化：给了 empty 就写它，不给不画列表。',
  ],
  donts: ['不要超过六行：长了用表。', '不要拿它比精确数值的走势：用 KpiChart 或表。'],
  composition: 'ChangeSummary\n  头（图标 · 标题 · 区间）\n  dl（每行：dt 指标名 · dd 变化文字与箭头）',
  keys: [],
  guidance: {
    aliases: ["What's changed", 'Change Summary', 'Recap', '周报摘要', '变化'],
    use: ['看板或周报顶上一块，列三到六个指标这段时间的变化。', '变化的文字由你写好：前后两个值、或百分点。'],
    avoid: ['要比精确数值的走势用 KpiChart 或表。', '超过六行用表。'],
    a11y: ['用 dl：每个变化跟它的指标名一起读。', '箭头是装饰，好坏写在颜色上之外还要写进文字（如「回撤变大」）。'],
  },
} satisfies DocPage
