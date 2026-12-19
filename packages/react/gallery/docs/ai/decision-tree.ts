// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2430,
  id: 'decision-tree',
  group: 'ai',
  cardHeight: 320,
  title: 'DecisionTree 决策树',
  summary:
    'Agent 走到岔口要人拍板（清洗规则、回补范围、调仓幅度）：左边问题、背景、Agent 名与风险标（高 / 中）；中间两到四个分支挂在一道轨上（编号 1–4，Agent 倾向的那支标出来、轨线强调色）；每个分支右边是它的后果，一行一条，有风险的打标，聚焦或悬停（或按 F 依次跳过去）看注释与出处。最后一支是「其他…」：写一句指示，Enter 发出、Shift+Enter 换行，onChoose 返回的回话写在下面。选了分支这个决定就离开清单，接着看下一个；←→（或 K / J）在待定的决定之间走。件只回调人的选择，Agent 不会因为倾向某支就自动执行。功能参照 affectUI 的 Decision Tree（affectui.com/components/decision-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有命令式句柄。演示数据是示例。',
  exports: ['DecisionTree'],
  propParts: [{ part: 'DecisionTree', note: 'onChoose 收到分支或指示；对指示可返回（Promise 的）回话字符串。' }],
  states: [
    'Agent 倾向：那支按钮是 primary，下面写 agentPick，轨线强调色。',
    '风险：高 danger、中 warn 的小标在 Agent 名后。',
    '有风险的后果：前面一个 warn 色「!」、虚下划线，聚焦或悬停出注释。',
    '其他…展开：标了名的输入框与发出钮；回话写在下面。',
    '没有待定的：写 empty。',
  ],
  donts: [
    '不要拿它问只有是 / 否的问题：用 DecisionQueue 或 AiApproval。',
    '不要拿它审做完的活：用 AgentRecap。',
    '不要超过四个分支：拆成两个决定。',
  ],
  composition:
    'DecisionTree\n  头（标题 · 上一个 · 位置 · 下一个）\n  问题（问题 · 背景 · Agent 名与模型 · 风险标）\n  ol 分支（Button 编号与名字 · 倾向小标 · 后果 ul：打标的带 tooltip）· 其他…（textarea · Button 发出 · 回话）\n  播报',
  keys: [
    ['1–4', '选这个分支；分支数加一打开「其他…」'],
    ['Enter', '在「其他…」里发出；Shift+Enter 换行'],
    ['← → / K J', '上一个 / 下一个决定'],
    ['F', '跳到下一条有风险的后果，看它的注释'],
    ['Esc', '关上「其他…」或注释'],
  ],
  guidance: {
    aliases: ['Decision Tree', 'Branching choice', 'Agent fork', '决策树', '岔口'],
    use: [
      'Agent 走到岔口，几个选项的后果是要人判断的主要内容（清洗、回补、调仓）。',
      '允许人写自己的指示时保留「其他…」。',
    ],
    avoid: ['是 / 否的问题用 DecisionQueue 或 AiApproval。', '审做完的活用 AgentRecap。'],
    a11y: [
      '每个分支是按钮，读屏名带「Agent 倾向」；aria-keyshortcuts 写数字键。',
      '有风险的后果可聚焦，经 aria-describedby 连到 role=tooltip 的注释。',
      '「其他…」是带 label 的 textarea；选择、指示与回话在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
