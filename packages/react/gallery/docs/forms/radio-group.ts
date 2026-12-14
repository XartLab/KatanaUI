// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1900,
  id: 'radio-group',
  group: 'forms',
  cardHeight: 150,
  title: 'RadioGroup 单选',
  summary:
    '一组互斥的单选钮：14px 凹陷圆框，选中后框换亮中性，中心一颗深色点从小弹到位。方向键在选项间移动并选中。改自 SmoothUI（MIT）。',
  exports: ['RadioGroup', 'RadioGroupItem'],
  propParts: [
    { part: 'RadioGroup', note: '其余属性透传给 UI SDK RadioGroup。' },
    { part: 'RadioGroupItem', note: '其余属性透传给 UI SDK Radio；文字用 Label 包在外面。' },
  ],
  states: [
    '未选、已选、禁用、禁用已选。',
    '错误（aria-invalid）：框变危险色。',
    '竖排（默认）与横排（orientation=horizontal）。',
  ],
  donts: ['选项不超过五个才用；更多换 Select。', '只在两三个选项里切换的工具条，用 ToggleGroup。'],
  composition: 'RadioGroup\n  RadioGroupItem\n  Label',
  keys: [
    ['Tab', '聚焦到选中项（没有选中项就到第一项）'],
    ['↑ ↓ ← →', '移到上一项或下一项并选中'],
    ['Space', '选中当前项'],
  ],
} satisfies DocPage
