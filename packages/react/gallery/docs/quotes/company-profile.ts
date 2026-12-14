// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1540,
  id: 'company-profile',
  group: 'quotes',
  cardHeight: 300,
  title: 'CompanyProfile 公司简介卡',
  summary:
    '对 TradingView 的 Company Profile 小组件（KatanaUI #147；它的页面写「公司简介加 sector 与 industry」）：公司名，下面几项事实（行业、细分行业、员工数、总部、网站…，标签与值由调用方写），再下面是简介正文，超过 collapsedLines 行时截断并出「展开」按钮。没有事实也没有正文时画空态（未连接 / 未实装），不画假数据。',
  exports: ['CompanyProfile'],
  propParts: [
    {
      part: 'CompanyProfile',
      note: 'facts 是 { id, label, value? }，value 可以是任何节点（链接也行）；没给 value 画「—」。按钮与空态的字在 labels。',
    },
  ],
  states: [
    '折叠：正文只留 collapsedLines 行（line-clamp），真被截断时才出「展开」按钮（量 scrollHeight，宽度变了重量）。',
    '展开：正文全显，按钮换成「收起」，aria-expanded 跟着变。',
    '没有数据：只有公司名与 labels.empty。',
    '事实的值过长：省略号截断。',
  ],
  donts: ['不要拿它放长篇报告：正文是纯文字，长文用 Markdown 件。', '不要在没接数据源时塞样本文字：给空态。'],
  composition:
    'CompanyProfile section[aria-label]\n  h3（公司名）\n  dl（div × n：dt 标签 · dd 值）\n  div（p 正文 · button 展开 / 收起）\n  p（来源）',
  keys: [['Tab / Enter / Space', '到「展开 / 收起」按钮、切换']],
} satisfies DocPage
