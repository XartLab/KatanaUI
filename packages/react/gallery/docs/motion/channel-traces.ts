// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3004,
  id: 'channel-traces',
  group: 'motion',
  cardHeight: 340,
  title: 'ChannelTraces 通道迹线',
  summary:
    'N 条磷光迹线沿黑色的列往下走，列之间是暗红竖条；左边一条刻度尺，横贯一条红游标线，每条迹线旁竖写通道名、游标下写 01、底部写 -01。迹线形状是 traceOffset 的纯函数（抖动、突发、正弦三种，按种子分配），每 83ms 下移 8px，不插值。',
  exports: ['ChannelTraces'],
  propParts: [
    {
      part: 'ChannelTraces',
    },
  ],
  states: [
    '运行：每 83ms（2s）下移一步。',
    '入场：红游标线 10 帧从顶上一格格扫到 cursor 的位置；loop 时之后迹线每 83ms 下移一步（enter 扫完就停）。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    '尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素。',
  ],
  donts: ['不要拿它画真实数据：迹线是种子生成的。', '通道多于 8 条时列太窄，迹线会挤进暗红条。'],
  composition: 'ChannelTraces\n  canvas（aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['channel-traces', 'Oscilloscope', 'EEG traces', 'Signal columns', '通道迹线'],
    use: [
      '迹线 1.6px、5px 同色光晕；暗红条宽 0.22 列宽（原片 6–8% 屏宽）；左尺线 3px，刻度距 9px、每 5 格长刻度 13px。',
      '游标线 2.5px、8px 光晕，位置 cursor（0–1，默认 0.28）。',
      '通道名 Antonio 700 15px 竖写，编号 Barlow 600 15px。',
      '高度读可继承的 --k-monitor-height（默认 320px），在外层设一次或给 className。',
    ],
    avoid: ['一屏只放一个在跑的。'],
    a11y: ['画布 aria-hidden，是装饰。减少动态效果与 still 时静止。'],
  },
} satisfies DocPage
