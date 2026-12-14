// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3160,
  id: 'liquid-glass',
  group: 'motion',
  cardHeight: 300,
  title: 'LiquidGlass 液态玻璃',
  summary:
    '背后取色的玻璃面板：backdrop-filter 先 blur(2px) saturate(1.8)，最后接折射滤镜 url(#…)。折射只在一圈边上：边宽默认 min(44, 短边 / 3.5)，不小于 4；高度场 h(x) = (1 − (1 − x)^4)^(1/4)（x = 离边距离 / 边宽），法线角 α = atan(h′)，光从正上射入按斯涅尔定律 sin α = 1.5 · sin β 偏折 α − β；位移 = 最大位移 · tan(α − β) / tan(α₀ − β₀)，最外沿正好是最大位移（默认 0.75 × 边宽），往里单调减到平面处为 0，方向沿轮廓法线朝里。位移图按像素中心算成 PNG（红 = 横、绿 = 纵、128 不动），feImage + feDisplacementMap（scale = 255 × 最大位移 / 127）；角用同一个超椭圆，跟 corner-shape 对齐。文字下有一层 surface-overlay 着色，不透明度取「背后纯黑或纯白都达到 4.5:1」的最小值（WCAG 2 相对亮度，sRGB 按通道合成），在运行时从 token 算。高光边是 1px 渐变环，光从左上。只有 Chromium 画 backdrop-filter 里的 url()，其余浏览器、短边 < 32px 退成 blur(14px) saturate(1.6) 的普通模糊玻璃。出处：vibedesign.tips 010 Liquid glass。',
  exports: ['LiquidGlass'],
  propParts: [
    {
      part: 'LiquidGlass',
      note: '其余属性透传给根 div。位移图按实际尺寸量（ResizeObserver），尺寸变了重算；解码完才接上滤镜。',
    },
  ],
  states: [
    '折射（data-lens=on）：Chromium，位移图解码完成。',
    '退化（data-lens=fallback）：不支持 url() 背景滤镜、短边 < 32px、图还没解码好，普通模糊玻璃。',
    '关（data-lens=off）：lens="off"，始终普通模糊玻璃。',
    '减少透明度（prefers-reduced-transparency）：去掉背景滤镜，着色层不透明；强制颜色模式加 1px CanvasText 边。',
  ],
  donts: [
    '不要放在纯色底上：背后没有东西可取色，只是一块灰。',
    '不要放在会动或带 will-change 的层里（菜单、动画面板）：Chrome 可能把位移图本身画出来（tip 010）。',
    '不要把 legibility 关掉再放正文：0 只给纯装饰的玻璃用。',
  ],
  composition:
    'LiquidGlass（div，backdrop-filter）\n  svg.k-lglass-defs（aria-hidden，filter：feImage + feDisplacementMap，折射时）\n  span.k-lglass-tint（aria-hidden，可读性着色）\n  span.k-lglass-rim（aria-hidden，高光边）\n  div.k-lglass-body（children）',
  keys: [],
  guidance: {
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
} satisfies DocPage
