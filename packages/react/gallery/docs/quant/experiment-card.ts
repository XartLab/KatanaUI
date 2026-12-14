// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1800,
  id: 'experiment-card',
  group: 'quant',
  cardHeight: 300,
  title: 'ExperimentCard 实验卡',
  summary:
    '两到五组参数或两个策略的回测对比：头一行标题、状态、小注；指标切换（只有一个指标不画）；每组一行写徽标字母、名字（基准、领先各一个小标）、当前指标的值、值条、相对基准的变化（好坏色加箭头，越小越好的指标变小才是好）、样本数与置信度。点一行或 Space 选为胜者，再点撤回；选了胜者底栏出动作按钮。卡一直展开，不做悬停才展开。指标方向与数值写法由调用方给。功能参照 affectUI 的 Experiment Card（affectui.com/components/experiment-card，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['ExperimentCard', 'baselineOf', 'changeVerdict', 'leaderOf', 'relativeChange'],
  propParts: [
    {
      part: 'ExperimentCard',
      note: '指标切换受控或不受控（metric / defaultMetric），胜者同（winner / defaultWinner，null 是没选）。',
    },
    { part: 'baselineOf', note: '纯函数：基准是标了 control 的第一个，都没标取第一个。' },
    { part: 'changeVerdict', note: '纯函数：变化是好是坏，越小越好的指标反过来。' },
    { part: 'leaderOf', note: '纯函数：在一个指标上领先的变体，跳过没测出的。' },
    { part: 'relativeChange', note: '纯函数：(值 − 基准) ÷ |基准|，基准为 0 或没测出时 null。' },
  ],
  states: [
    '默认：领先的一行标「领先」，基准行标「基准」，基准行不写变化。',
    '悬停或聚焦一行：底栏预览这一行的值。',
    '选了胜者：这一行左边一道强调线、徽标变强调色，底栏写「已选」并出动作按钮（给了 onAction 才有）。',
    '没测出的指标写 missing，值条为空，不参与领先。',
    '没有变体：写 empty。',
  ],
  donts: [
    '不要拿它比五组以上：用 ParallelAttempts 或参数散点图。',
    '不要看一段时间的走势：用 KpiChart 或权益曲线。',
    '不要在件里定「好坏」：指标方向由调用方给 lowerIsBetter。',
  ],
  composition:
    'ExperimentCard\n  头（标题 · 状态 · 小注）\n  ToggleGroup（指标切换）\n  radiogroup（每组一行：徽标 · 名字与小标 · 值 · 值条 · 变化 · 样本与置信）\n  底栏（提示或已选 · Button）',
  keys: [
    ['Tab', '指标切换、每一组、动作按钮依次聚焦'],
    ['← →', '在指标切换里换指标'],
    ['Space / Enter', '在一组上：选为胜者；再按撤回'],
  ],
  guidance: {
    aliases: ['Experiment Card', 'A/B test', 'Variant comparison', '参数对比', '策略对比'],
    use: [
      '两到五组参数或两个策略按同一组指标比，要选一个采用。',
      '回撤、滑点这种越小越好的指标给 lowerIsBetter。',
      '有显著性检验结果时传 confidence；没算就不传，不写假的置信度。',
    ],
    avoid: ['五组以上用 ParallelAttempts 或参数散点图。', '要看走势用 KpiChart。'],
    a11y: [
      '每组是一个 role=radio 的按钮，aria-checked 是否选为胜者；Space 选中，再按撤回。',
      '变化的好坏有箭头加颜色，基准与领先写成字。',
      '底栏的提示是 aria-live=polite，悬停与选中会播报。',
    ],
  },
} satisfies DocPage
