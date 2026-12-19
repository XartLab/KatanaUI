// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3510,
  id: 'formula-panel',
  group: 'cn',
  cardHeight: 380,
  title: 'FormulaPanel 选股公式',
  summary:
    '按名称或分组搜索公式。每行显示命中数、较前日增减与走势。选择后核对条件的实际值、比较符、阈值与结果。示例数据由调用方提供。',
  exports: ['FormulaPanel', 'FormulaConditions'],
  propParts: [
    { part: 'FormulaPanel', note: 'items 按组排列，value 与 onValueChange 控制当前公式。' },
    { part: 'FormulaItem', note: 'id 跨组唯一。count、delta、trend 为命中数、增减和由旧到新的走势。' },
    { part: 'FormulaConditions', note: '可单放在表格展开行或卡片下方。' },
    { part: 'FormulaCondition', note: 'name、actual、operator、threshold 和 status，数值可带单位。' },
  ],
  states: [
    '搜索忽略大小写和首尾空格，保留当前选择。',
    'pass 通过、fail 失败、missing 缺数。零按原值显示。',
    '窄容器下明细移到列表下方。',
  ],
  donts: ['不要用涨跌颜色表示通过和失败。', '不要把缺数当成失败。'],
  composition: 'FormulaPanel\n  Input\n  ListBox · Sparkline\n  FormulaConditions',
  keys: [
    ['↑ / ↓', '移动列表焦点'],
    ['Space', '选择公式'],
  ],
  guidance: {
    aliases: ['公式搜索', '为什么命中', 'FormulaConditions'],
    use: [
      '按名称或组名筛选。命中数、增减与走势来自同一条公式。',
      '在选股结果的展开行单用 FormulaConditions，实际值和阈值的单位由调用方写入。',
    ],
    avoid: ['判定用调用方给的 status。不要用四舍五入后的展示值重新判断。'],
    a11y: ['搜索框有读屏名，列表用方向键移动、空格选择。', '条件名是行标题，通过、失败、缺数均有文字。'],
  },
} satisfies DocPage
