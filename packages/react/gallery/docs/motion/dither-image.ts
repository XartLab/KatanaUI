// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3360,
  id: 'dither-image',
  group: 'motion',
  cardHeight: 460,
  title: 'DitherImage 抖动图',
  summary:
    '把图片按 Bayer、Atkinson、Floyd-Steinberg 或阈值算法量化成 2 到 8 档，画成像素块；档位色默认取主题的墨色与底色，也可传色阶。progressive 时滚进视口再自上而下擦出。适合首页、文档的像素风配图；图要允许跨域读取。',
  exports: ['DitherImage'],
  propParts: [{ part: 'DitherImage' }],
  states: [
    '加载：先显示原图。',
    '就绪：抖动层淡入盖住原图。',
    'progressive：进入视口前抖动层被裁掉，进入后擦出。',
    '读取失败：一直显示原图。',
  ],
  donts: ['不要拿它显示图表：量化后的数值读不出。', '不要给很大的尺寸：抖动在主线程里算，图越大越久。'],
  composition: 'DitherImage\n  img（原图，alt）\n  motion.canvas（aria-hidden，抖动层）',
  keys: [],
  guidance: {
    aliases: ['dither-image', 'Halftone', 'Dithering', 'Pixel image'],
    use: ['首页、文档的像素风配图：Bayer、Atkinson、Floyd-Steinberg、阈值四种。', 'progressive 让图滚进视口时擦出。'],
    avoid: ['不要拿它显示图表：量化后读不出数。'],
    a11y: ['原图的 alt 必填，抖动层 aria-hidden。'],
  },
} satisfies DocPage
