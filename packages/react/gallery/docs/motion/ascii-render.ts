// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3350,
  id: 'ascii-render',
  group: 'motion',
  cardHeight: 254,
  title: 'AsciiRender 字符画',
  summary:
    '把图片或视频按亮度采样成一屏字符，单色（读主题的墨色）或带原图着色；视频按 fps 重画，屏外与暂停时停。读屏读 alt。适合首页的氛围图、加载页的占位；图要允许跨域读取，读不了就退回原图。',
  exports: ['AsciiRender'],
  propParts: [{ part: 'AsciiRender' }],
  states: [
    '图片：画一次。',
    '视频：按 fps 重画，屏外或 paused 时暂停播放。',
    '读取失败（跨域或解码出错）：隐藏字符，显示原图。',
  ],
  donts: ['不要拿它显示要读的图表：字符化后看不出数。', 'columns 不要超过 240：字符越多，每帧越慢。'],
  composition: 'AsciiRender\n  img 或 video（aria-hidden，取样源）\n  pre（aria-hidden，字符）\n  span.sr-only（alt）',
  keys: [],
  guidance: {
    aliases: ['ascii-render', 'ASCII art', 'Text image'],
    use: ['首页的氛围图、加载页的占位：把图或视频化成字符。', 'color=source 时字符带原图的色。'],
    avoid: ['不要拿它显示要读的图表。', 'columns 不超过 240。'],
    a11y: ['字符层 aria-hidden，alt 另放在 sr-only 里；读屏读 alt。', '屏外与 paused 时视频暂停。'],
  },
} satisfies DocPage
