// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3003,
  id: 'monitor-label',
  group: 'motion',
  cardHeight: 200,
  title: 'MonitorLabel 显示器标签',
  summary:
    '2.5px 方框加光晕、压窄的大写字：title 是标题加副行，counter 是小标题、细线与大号表格数字，status 是小标题加状态词。三种语气：signal 橙、ok 薄荷、alert 深红实底配黑字。blink 时一帧亮一帧灭（42ms），30 帧一轮：前 18 帧闪、后 12 帧常亮。',
  exports: ['MonitorLabel'],
  propParts: [
    {
      part: 'MonitorLabel',
    },
  ],
  states: [
    '入场（默认 enter）：83ms 一帧，第 1 帧只有上边与左边，第 2 帧框合上，第 3 帧小标题，第 4 帧正文；counter 的数字每帧跳一次，从左往右一位一位停下。loop 放完停 36 帧再来。',
    'blink：data-blink 在 on / off 之间切，off 时透明度 0（占位不变，不挤开旁边）。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
  ],
  donts: ['不要一屏多个 blink：只给真正要人看的那一个。', 'alert 不当装饰用：红只在出事时出现。'],
  composition: 'MonitorLabel\n  span.caption（counter / status 在上，title 在下）\n  span.main',
  keys: [],
  guidance: {
    aliases: ['monitor-label', 'HUD label', 'Status box', 'Readout label', '标签框'],
    use: [
      '标签 Antonio 700 32/32、字距 −0.01em、全大写；数字 Barlow Condensed 700 32/34 表格数字；小标题 Barlow 600 10/12、+0.04em。',
      '框 2.5px、内距 3px 10px 1px、字光晕 0.12em，框光晕 6px（canvas-reference：光晕不超过 0.15em）。',
      'signal 用 --k-monitor-signal-foreground，ok 用 --k-monitor-ok-foreground（一屏只一处薄荷），alert 深红实底（--k-monitor-alert-fill）黑字、不加字光晕（canvas-reference 的 label 画板）。',
      '闪烁节拍 42ms（24fps 的一帧），硬切不渐变。',
    ],
    avoid: ['不要圆角、不要渐变底。'],
    a11y: [
      '文字是真实文字，读屏照读；闪烁只改透明度，读屏不受影响。',
      '闪烁每秒约 12 次但只在小面积上、每轮 0.75 秒；减少动态效果时常亮。要给对光敏感的人用时不开 blink。',
    ],
  },
} satisfies DocPage
