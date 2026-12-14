// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 60,
  id: 'switch',
  group: 'forms',
  cardHeight: 60,
  title: 'Switch 开关',
  summary: '34 × 18 的轨道画在 40 × 28 的布局盒里；开时轨道换强调色，圆钮挪过去。',
  exports: ['Switch'],
  propParts: [{ part: 'Switch', note: '其余属性透传给 UI SDK Switch。' }],
  states: [
    '关：10% 白轨道 + 9% 白内描边，圆钮 ink-300（--k-selectable-track-* / -thumb-background）。',
    '开：轨道换实心亮中性（--k-selectable-bold-background-selected），圆钮换深色并滑 16px（snappy）。',
    '悬停：关时轨道提到 18% 白，开时实心降到 ink-200。',
    '禁用关、禁用开：45% 不透明度，不响应指针。',
  ],
  donts: [
    '不要用开关做「提交」这类一次性动作。',
    '不要把开关放进要点「保存」才生效的表单里，那用 Checkbox。',
    '标签写开着时的意思（「显示成交量」），不要写成问句或「开 / 关」。',
  ],
  composition: 'Switch',
  keys: [
    ['Tab', '聚焦'],
    ['Space / Enter', '翻转'],
  ],
  guidance: {
    aliases: ['Toggle', 'Switch (Salt / MUI / Radix)', '开关'],
    use: [
      '设置项立即生效，如「实时推送」「深色模式」。',
      '策略的启停。',
      '即时生效的单项开关用 Switch，不要做成「开 / 关」两段的分段切换：读的人要读两边才知道状态（kubai Vibe Design Tips 020）。RenderingSettings 的像素对齐、斜线零、中英对齐已换成 Switch。',
    ],
    avoid: ['要点提交才生效的选项用 Checkbox。', '一次性动作用 Button 或 HoldToConfirm。'],
    a11y: [
      'UI SDK Switch：role=switch，状态在 aria-checked，读屏读「开 / 关」；空格与回车都能拨动（迁移前的 Radix 开关是原生按钮，回车就是点击，保持不变）。',
      '读屏名来自关联的 Label 或 aria-label。',
      '开关状态靠圆钮位置与轨道颜色两个通道一起传达。',
    ],
  },
} satisfies DocPage
