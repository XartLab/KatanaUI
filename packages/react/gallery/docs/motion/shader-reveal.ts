// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 动效：过场、背景、特效、媒体（改自 SmoothUI，MIT）——
export default {
  order: 2940,
  id: 'shader-reveal',
  group: 'motion',
  cardHeight: 256,
  title: 'ShaderReveal 着色器过场',
  summary:
    '视图切换时，一层 WebGL 着色器的光带扫过，遮住的那一刻换内容，播完淡去；八种变体（noise、zoom、circle、wipe、luma、planetary、stripes、push）共用一个件。适用持仓、订单、成交这类整块视图的切换；表格里的行刷新不要用。颜色取主题 token，WebGL 不可用或标签页隐藏时退回普通淡入淡出。',
  exports: ['ShaderReveal'],
  propParts: [{ part: 'ShaderReveal' }],
  states: [
    '静止：画布全透明，不画、不占动画帧。',
    '播放：transitionKey 一变就播，过半换内容，约 1 秒；播放中 data-transitioning=true。',
    '被打断：新的 transitionKey 来了就取消上一次，从头再播。',
    'WebGL 不可用：旧内容淡出、换内容、新内容淡入，总时长不变。',
  ],
  donts: [
    '不要用在表格行或价格的刷新上：那是 LiveFlash 与 ReadoutFlash 的事。',
    '不要在内容要读时反复触发：一次过场约 1 秒，用户切得比它快就取消上一次。',
    '不要在动画期间依赖旧内容：换内容发生在过半时刻，之前读到的还是旧的。',
  ],
  composition: 'ShaderReveal\n  div（内容层，换内容时淡出淡入的是它）\n  canvas（aria-hidden，WebGL 光带）',
  keys: [],
  guidance: {
    aliases: [
      'shader-reveal-transition',
      'shader-reveal-noise-transition',
      'shader-reveal-zoom-transition',
      'shader-reveal-circle-transition',
      'shader-reveal-wipe-transition',
      'shader-reveal-luma-transition',
      'shader-reveal-planetary-transition',
      'shader-reveal-stripes-transition',
      'shader-reveal-push-transition',
      'Page transition',
      'View transition',
    ],
    use: [
      '整块视图换内容（持仓、订单、成交）时盖一下，让人看出「换了」。',
      '要某个原件的样子，给 variant 填它的名字；八种共用一个引擎。',
      '颜色默认取强调橙、蓝、琥珀、绿，换主题自动跟；要自己的色，传 colors。',
    ],
    avoid: [
      '表格行与价格的刷新不用它（用 LiveFlash 与 ReadoutFlash）。',
      '一屏不要放多个过场件：每个占一个 WebGL 上下文。',
    ],
    a11y: [
      '画布是 aria-hidden，不抢焦点，不挡指针。',
      '过半时才换内容：读屏用户拿到的是换好后的内容，不会读到旧的。',
      '没有跟随系统的「减少动态效果」（产品底线）；WebGL 不可用时退回淡入淡出。',
    ],
  },
} satisfies DocPage
