// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2420,
  id: 'smart-recommendation',
  group: 'ai',
  cardHeight: 220,
  title: 'SmartRecommendation 建议卡',
  summary:
    'Agent 给一个建议（options 的第一项是推荐）：写理由、来源与置信度（0–3 格，旁边写成字，不只靠格子）；「其他选项」是一个单选菜单，换了就显示那一项；「采用」把人选的回调出去，之后换成「已采用」与「撤销」。标题本身是开合钮（aria-expanded），默认展开。模型输出只是带来源的建议，人接受才生效，件不替人采用。菜单是我们的 DropdownMenu。功能参照 affectUI 的 Smart Recommendation（affectui.com/components/smart-recommendation，2026-11-23 读；页上标 MIT，这里也只学功能，代码原创）。演示数据是示例。',
  exports: ['SmartRecommendation', 'clampSignal'],
  propParts: [
    { part: 'SmartRecommendation', note: '采用与撤销都只回调，状态由件记着；理由与来源由调用方给。' },
    { part: 'clampSignal', note: '纯函数：置信度夹到 0–3 的整数。' },
  ],
  states: [
    '默认：推荐项带「推荐」小标，置信度按级点亮。',
    '换了一项：显示那一项的理由与置信度，没有「推荐」小标。',
    '已采用：ok 色「已采用」加撤销，菜单与采用钮收起。',
    '收起：只剩标题。',
  ],
  donts: [
    '不要在没有明显更好的一项时用：把几项并排给人比（ExperimentCard）。',
    '不要拿它批下单这种高风险动作：用 AiApproval（按住确认）。',
  ],
  composition:
    'SmartRecommendation\n  h4 > button（开合）\n  内容（选中项 · 推荐小标 · 理由 · 来源 · 置信度格与字）\n  动作（DropdownMenu 单选 · Button 采用 / 已采用 · Button 撤销）',
  keys: [
    ['Enter / Space', '在标题上开合；在「其他选项」上打开菜单；在「采用」上采用'],
    ['↑ ↓', '菜单里换一项'],
    ['Esc', '关上菜单'],
  ],
  guidance: {
    aliases: ['Smart Recommendation', 'Suggestion card', 'Nudge', '建议卡', '推荐'],
    use: ['Agent 有一个明显更好的下一步（调止损、换数据源），要人一键采用、可撤销。'],
    avoid: ['几项差不多时并排给人比（ExperimentCard）。', '高风险动作用 AiApproval。'],
    a11y: [
      '标题是带 aria-expanded 的按钮。',
      '其他选项是菜单里的单选项。',
      '置信度写成字，格子只是辅助；采用后的结果在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
