// SPDX-License-Identifier: MIT
// #391 第三批 fx（A）的两页页数据：连续圆角、液态玻璃（出处 vibedesign.tips 004 / 010）。
import type { DocPage } from './registry.ts'

export const FX3A_PAGES: readonly DocPage[] = [
  {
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
  },
  {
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
  },
]
