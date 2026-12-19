// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3120,
  id: 'dot-reveal',
  group: 'motion',
  cardHeight: 240,
  title: 'DotReveal 点阵出图',
  summary:
    'AI 生图式的等待与出图：status 为 waiting 时，一片方点阵按从中心向外的余弦相位波明灭（每秒 0.8 圈、波长 9 格，不透明度 0.06–0.4）；变成 done 且图载好后，每格读出图的感知亮度（luma），阈值从 1.12 单调降到 −0.12，显影键越过阈值的点用图的颜色显影（软边 0.12）。默认 dark-first 从暗到亮（键 = 1 − 亮度，暗部先显、高光最后），bright-first 反过来；终点全部显影，再把原图 --dur-gentle 淡上来。显影时长 = --dur-enter × 1.5。格子用点阵场的 buildLattice。',
  exports: ['DotReveal'],
  propParts: [{ part: 'DotReveal', note: 'src 要同源或 data: 地址，才能读像素；读不了就跳过逐点、直接出图。' }],
  states: [
    '等待（aria-busy）：相位波循环；屏外与标签页隐藏时停。',
    '显影：阈值单调下降，显影的点数单调不减；order 定先暗后亮还是先亮后暗。',
    '完成（data-revealed）：原图盖上，调 onRevealed。',
    '减少动态效果：等待画 t = 0 的一帧，完成直接出图。',
  ],
  donts: ['不要拿它当进度条：波动不代表进度。', '点距别小于 4：点太密，等待时像噪声。'],
  composition: 'DotReveal（div[role=img]，aria-label=alt）\n  canvas（aria-hidden）\n  img（alt 空，原图）',
  keys: [],
  guidance: {
    aliases: ['AI image generation loading', 'Progressive image reveal', 'vibedesign.tips 点阵出图'],
    use: [
      '生成式结果（图、封面、头像）的等待与出图：请求中 status=waiting，拿到图换成 done。',
      '点距跟画框大小走：小缩略图 5–6，大图 8–14。',
    ],
    avoid: ['普通图片懒加载不用（用骨架或直接出图）；等待时长已知要显示进度时用进度条。'],
    a11y: [
      '根是 role=img，aria-label 是 alt；等待时 aria-busy=true。',
      '画布 aria-hidden；减少动态效果时等待不波动，完成直接出图。',
    ],
  },
} satisfies DocPage
