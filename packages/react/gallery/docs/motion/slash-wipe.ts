// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3020,
  id: 'slash-wipe',
  group: 'motion',
  cardHeight: 220,
  title: 'SlashWipe 斜切转场',
  summary:
    'transitionKey 一变，6 条 45°（// 的角度）斜带从左上到右下错峰盖满，盖满那一刻换内容，再朝同一方向让开；条数与方向可调。每段时长读 --dur-gentle（约 0.5 秒），曲线是 hover 的先快后缓；覆盖面积随进度单调。不用 WebGL，SVG 多边形画。',
  exports: ['SlashWipe'],
  propParts: [{ part: 'SlashWipe' }],
  states: [
    '静止：不画斜带。',
    '盖入（data-transitioning=in）：相邻两条带起步错开单条时长的 0.35。',
    '让开（data-transitioning=out）：新内容已换上。',
    '减少动态效果或标签页隐藏：直接换内容。',
  ],
  donts: [
    '不要用在频繁切换的小块内容上：一次要两段 --dur-gentle。',
    '斜带颜色不要用正文色：盖满时整块变成一种色，用强调色或面板色。',
  ],
  composition: 'SlashWipe\n  div（内容层）\n  svg（aria-hidden，斜带，播放时才有）',
  keys: [],
  guidance: {
    aliases: ['slash-wipe', 'Diagonal wipe', 'Stripe transition', 'Slash transition'],
    use: [
      '整块内容换页：6 条 45° 斜带（x + y = c，正好是 // 的角度）错峰盖满，换内容，再朝同一方向让开。',
      '每段时长 --dur-gentle（约 0.5 秒），曲线是 hover 的先快后缓（单调、不过冲）；相邻带起步错开单条时长的 0.35（SLASH_LAG）。',
      '颜色默认 --accent；bands 1–24，direction right 从左上到右下，left 反过来。',
    ],
    avoid: ['小块、频繁切换的内容不用：一次要两段 --dur-gentle。'],
    a11y: ['斜带 aria-hidden、不挡指针；减少动态效果或标签页隐藏时直接换内容。', '换内容后焦点不动，调用方按需移焦。'],
  },
} satisfies DocPage
