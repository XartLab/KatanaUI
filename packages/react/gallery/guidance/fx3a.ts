// SPDX-License-Identifier: MIT
// #391 第三批 fx（A）的「怎么用 / 无障碍」；出处 vibedesign.tips 004 / 010。
import type { GuidanceMap } from './types'

const fx3a: GuidanceMap = {
  'continuous-corners': {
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
  'liquid-glass': {
    aliases: ['Glassmorphism', 'Frosted glass', 'Refraction', 'vibedesign.tips 010 Liquid glass'],
    use: [
      '压在图片、渐变、等高线场这类有内容的背景上的卡片、浮条、播放器：背后越有纹理，折射越看得出。',
      '边宽默认 min(44, 短边 / 3.5)；refraction 是最外沿的位移（默认 0.75 × 边宽），想要更薄的玻璃就调小。',
      '同一屏的玻璃用同一个 radius 与 n，位移图跟 CSS 的角是同一条超椭圆。',
    ],
    avoid: [
      '纯色底上不用（只是一块灰，tip 010）。',
      '行情、表格这类高频刷新的面上不用；位移图按尺寸算，尺寸频繁变的容器也不用。',
      '不拿状态色（涨跌、告警）当玻璃的着色或装饰。',
    ],
    a11y: [
      '着色层保证 legibility（默认 4.5:1）：背后是纯黑或纯白时正文对比度都达标；对比度不够时调高的是着色，不是字的透明度。',
      '系统开「减少透明度」时去掉背景滤镜、着色层不透明；强制颜色模式加 1px 边。',
      '折射、着色、高光都是 aria-hidden 的装饰层，读屏只读 children。',
    ],
  },
}

export default fx3a
