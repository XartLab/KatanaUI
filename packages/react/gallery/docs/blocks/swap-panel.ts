// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1980,
  id: 'swap-panel',
  group: 'blocks',
  cardHeight: 460,
  title: 'SwapPanel 兑换面板',
  summary:
    '付出一栏（输入、余额、Max）、收到一栏（报价算出的数额，换了会往上滚；报价中扫光）、中间翻转钮、报价明细（汇率、费用、影响、滑点，有效期画成倒计时圆环）与提交钮。文案全走 labels。改自 SmoothUI（MIT）。',
  exports: ['SwapPanel'],
  propParts: [{ part: 'SwapPanel' }],
  states: [
    'idle / ready：显示报价明细，提交钮可点。',
    'quoting：收到栏扫光，提交钮禁用。',
    'submitting：提交钮写 submitting 的文字并禁用。',
    'error：error 文字显示在报价下面（role=alert），提交钮写 retry 的文字。',
  ],
  donts: [
    '报价要有时效：给 expiresAt，过期由调用方重新取价，面板不自己续。',
    '数额不超过精度时再提交，校验与下单在调用方。',
    '要两个以上币对的列表用 QuoteTable，这个件只做一对。',
  ],
  composition:
    'SwapPanel\n  label · input · AssetChip（Button）\n  Button（翻转）\n  RollingFigure · AssetChip\n  CountdownRing · 报价明细\n  Button（提交）',
  keys: [
    ['Tab', '输入、币种钮、Max、翻转、提交，依次走'],
    ['Enter', '在币种钮、翻转、提交上触发'],
  ],
} satisfies DocPage
