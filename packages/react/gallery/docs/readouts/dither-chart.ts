// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2800,
  id: 'dither-chart',
  group: 'readouts',
  cardHeight: 520,
  title: 'DitherChart 抖动点阵图',
  summary:
    '整张图都由方点拼出来的小图：先在低分辨率画布上画线、柱、堆叠、环、仪表、漏斗或热力，再按 Bayer 矩阵把透明度量化成有点没点，放大成像素风。与 DotMatrix 的分工：DotMatrix 是 SVG 里的固定点阵纹理，DitherChart 是整图。装饰性的概览，不可取值，读准数用 Sparkline 与 EquityCurve。',
  exports: ['DitherChart', 'DITHER_CHART_VARIANTS'],
  propParts: [
    {
      part: 'DitherChart',
      note: '画布图：读屏靠 description（必填）；颜色是 CSS 颜色，画前解析成实色，所以 token 也能用。',
    },
    { part: 'DITHER_CHART_VARIANTS', note: '常量：七种款式的名字。' },
  ],
  states: [
    '进入视口：900ms 缓出画入（animate 为 false 直接画满）。',
    '每个序列按 TONE_RAMP 取不同点阵密度，靠密度而不是只靠色相区分。',
    'matrix 2、4、8：越大渐变越细。',
  ],
  donts: ['不要拿它读精确数值：没有悬停与坐标。', '不要放进要截图比对的页：画入动画与点阵都依赖设备像素比。'],
  composition: 'DitherChart\n  figure\n    canvas（aria-hidden）\n    span.sr-only（description）',
  keys: [],
  guidance: {
    aliases: ['Pixel chart', 'Halftone chart', 'Bayer dither', 'Retro chart'],
    use: ['总览卡里装饰性的小图，要像素风。', '线、柱、堆叠、环、仪表、漏斗、热力一套调子。'],
    avoid: ['要读精确数的图用 sparkline、equity-curve。', '需要悬停取值的图不要用它。'],
    a11y: ['画布 aria-hidden，读屏读 description（必填）。', '序列靠点阵密度区分，不只靠颜色。'],
  },
} satisfies DocPage
