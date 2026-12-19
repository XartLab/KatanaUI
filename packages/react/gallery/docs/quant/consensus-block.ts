// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 880,
  id: 'consensus-block',
  group: 'quant',
  cardHeight: 473,
  title: 'ConsensusBlock 必要条件块',
  summary:
    '写命令提交前的必要条件块：当前意图、各必要条件的满足或阻止、结论与参数 hash；不是投票，任一方未过、未返回、超时、失效都不可提交，裁决永远在执行网关与账户服务。',
  exports: ['ConsensusBlock', 'countConsensus'],
  props: [
    {
      part: 'ConsensusBlock',
      note: '各方的判定来自各自的权威，件只画不判，不合成第四种判断。一个表单只放一个。结构不皮肤化。',
      rows: [
        { name: 'label', type: 'string', desc: '整块的读屏名。' },
        {
          name: 'subject',
          type: 'ReactNode',
          desc: '要提交的是什么（下单 · 账户 A · 买 300750 × 2,000）；旧名 intent 留一个版本。',
        },
        {
          name: 'parties',
          type: 'readonly ConsensusParty[]',
          desc: '各方：key、label、state、message、detail?；detail 有就整格是按钮，点开才看。',
        },
        {
          name: 'verdict',
          type: "'ok' | 'warn' | 'blocked'",
          desc: '结论，由调用方给；warn 可提交但确认框要列出警告。',
        },
        { name: 'verdictText', type: 'string', desc: '结论的字（可提交 / 不可提交）。' },
        { name: 'summary', type: 'ReactNode', desc: '结论行左边的计数句，用 countConsensus 的结果拼。' },
        { name: 'hash', type: 'string | null', desc: '参数 hash；未就绪传 null，显示 —。' },
        { name: 'onHashClick', type: '() => void', desc: '给了 hash 就是按钮（复制）。' },
        { name: 'stateLabels', type: 'Partial<Record<ConsensusState, string>>', desc: '各状态的字，缺省是英文。' },
      ],
    },
    {
      part: 'countConsensus(parties)',
      note: '数各状态的个数，给计数句用：unknown、timeout、stale、pending 都归 open，不算通过。',
      rows: [{ name: 'parties', type: 'readonly ConsensusParty[]', desc: '返回 { pass, warn, blocked, open }。' }],
    },
  ],
  states: [
    'pass 满足；warn 接近（不阻止）；blocked 未过（红菱形，抖一次）。',
    'unknown 未返回（暗灯）；timeout 超时（琥珀灯闪一次）；stale 已失效（琥珀空心环，需重检）。',
    'pending 评估中（橙环，句子写评估中）。',
    '每一格都有状态字与一句话：状态不只靠灯的颜色。',
  ],
  donts: [
    '不要把它当投票：多方同意不等于授权。',
    '不要在前端合成第四种判断，verdict 由权威给。',
    '研究类命令不要用它。',
    '一个表单不要放两个。',
  ],
  composition:
    'ConsensusBlock\n  各方的格（点阵名、灯 + 状态字、一句话）\n  详情（点开）\n  结论行（计数、结论、hash）',
  keys: [
    ['Tab', '在有详情的格与 hash 之间移动'],
    ['Enter / Space', '展开或收起该方的详情；点 hash'],
  ],
  guidance: {
    aliases: ['Pre-trade checks', 'Approval gate', 'Risk checklist', 'Compliance check'],
    use: ['下单、改单、撤单提交前列出风控与合规的必要条件。', '实盘命令确认时显示意图与参数 hash。'],
    avoid: ['研究类命令不需要它，直接执行。', '它不做裁决，授权永远在执行网关，不要拿它当最终判定。'],
    a11y: [
      '每一格都有状态字与一句话，不只靠灯色与形状。',
      '有详情的格用 aria-expanded 报展开状态。',
      '结论用 role="status" 播报。',
    ],
  },
} satisfies DocPage
