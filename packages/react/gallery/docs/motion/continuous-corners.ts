// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3150,
  id: 'continuous-corners',
  group: 'motion',
  cardHeight: 240,
  title: 'ContinuousCorners 连续圆角',
  summary:
    '超椭圆角的面：每个角是 |x/R|^n + |y/R|^n = 1 的一段，n = 2 就是普通圆角，n = 4 是 squircle，默认 n = 2^1.25 ≈ 2.38（接近 iOS 的连续圆角，即 corner-shape: superellipse(1.25)）。Chrome / Edge 139+ 用原生 corner-shape: superellipse(log2 n)；其余浏览器量尺寸（ResizeObserver）后用 clip-path: path() 裁，每角 24 段折线。边框是沿同一条曲线的描边路径（往里缩半个线宽），不用 border。嵌套照 r = max(0, R − p)：内层不给 radius 时取外层圆角减外层内距，两层角心重合；R 大于短边一半时同 CSS 夹到一半。出处：vibedesign.tips 004 Continuous corners。',
  exports: ['ContinuousCorners'],
  propParts: [
    {
      part: 'ContinuousCorners',
      note: '其余属性透传给根 div。根上的 --k-in-cc-inner-radius 是内层圆角（R − padding），普通子元素也能直接用。',
    },
  ],
  states: [
    '原生（data-mode=native）：border-radius + corner-shape，不量尺寸；有边框时才量。',
    '裁剪（data-mode=path）：量到尺寸后挂 data-measured，clip-path 接管；量到之前用普通 border-radius 顶着。',
    '嵌套：没给 radius 的内层读外层的 R 与 padding；R ≤ p 时内层是直角（0），不为负。',
  ],
  donts: [
    '胶囊与圆形不要用它：全圆的东西保持 round。',
    '裁剪模式会裁掉外投影与焦点环：要外投影的件用原生模式的浏览器，或把投影放到外层。',
    '内距、间距、圆角守 4px 网格（tip 004），同一层的框用同一个圆角。',
  ],
  composition:
    'ContinuousCorners（div，原生 corner-shape 或 clip-path）\n  children\n  svg.k-cc-stroke（aria-hidden，描边，stroke > 0 时）',
  keys: [],
  guidance: {
    aliases: ['Squircle', 'Superellipse corners', 'Smooth corners', 'vibedesign.tips 004 Continuous corners'],
    use: [
      '从外往里定圆角：对话框或卡片 R → 里面的面板、输入、按钮 R − p → 再里面的标签；例：外层 32、内距 16 → 里层 16（tip 004）。',
      '嵌套时内层不写 radius，自动取 max(0, 外层 R − 外层 padding)；普通子元素用根上的 --k-in-cc-inner-radius。',
      'n 默认 2^1.25；想更方用 4（squircle），想回到普通圆角用 2。',
    ],
    avoid: [
      '胶囊、圆形、头像不用：保持 round。',
      '要外投影或外描焦点环的件，别强制 render="path"：clip-path 会把它们裁掉。',
    ],
    a11y: ['根是普通 div，不带语义；描边 svg 是 aria-hidden。', '强制颜色模式下描边改用 CanvasText，形状仍在。'],
  },
} satisfies DocPage
