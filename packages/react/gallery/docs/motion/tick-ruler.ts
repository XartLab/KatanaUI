// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3001,
  id: 'tick-ruler',
  group: 'motion',
  cardHeight: 120,
  title: 'TickRuler 刻度尺',
  summary:
    '一条基线、小刻度与大刻度、每 N 格一个 +10 式的数字，横竖两种。刻度位置由 tickMarks 按 from / to / step 算成 0–1；长刻度与数字按值对齐（step × marks.major、step × marks.label 的整数倍），from 不在整十上数字也落在 +10、+20 上，再按量到的长度画成像素：尺子拉多长都等距，线宽与字号不跟着缩放。颜色是 currentColor，默认刻度琥珀。',
  exports: ['TickRuler'],
  propParts: [
    {
      part: 'TickRuler',
    },
  ],
  states: [
    '静止：没有动效。',
    '尺寸变化：按新长度重排刻度，刻度距 = 长度 × step / (to − from)。',
    'marks.label 为 0：只有刻度不写数字。',
  ],
  donts: [
    '不要拿它当可拖的滑块：要拖的用 RulerSlider。',
    '数字太密时（每格都写）会叠在一起：数字间距至少留 3 个字宽。',
  ],
  composition: 'TickRuler\n  div（量长度）\n    svg（aria-hidden）\n      rect 基线、rect × 刻度、text × 数字',
  keys: [],
  guidance: {
    aliases: ['tick-ruler', 'Ruler', 'Scale', 'Graduation', '刻度尺'],
    use: [
      'regular：基线 2px、小刻度 5px、大刻度 9px、刻度宽 1.4px、数字 Barlow Condensed 600 14px（Ibelick 画板的细尺；canvas-reference 字表的 14/16、琥珀 #f8a215）。large：4px 粗条、数字 22px、3px 同色光晕（原片 s/001 的底尺）。',
      '数字写成 +10 / -10 / ±0，小数按 step 的位数。',
      'side 决定刻度与数字挂在基线哪一边：上边的尺用 end（往下挂进场里），下边的尺用 start。',
      '放在 CrosshairField、ChannelTraces、DistortionContours 的边上；单独用时放在黑底（--k-monitor-background）上。',
    ],
    avoid: ['不表示数据精度：刻度是装饰性的仪器语言。'],
    a11y: ['svg 是 aria-hidden：刻度不读。要读数时在旁边放真实文字。'],
  },
} satisfies DocPage
