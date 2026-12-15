// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3002,
  id: 'crosshair-field',
  group: 'motion',
  cardHeight: 300,
  title: 'CrosshairField 十字场',
  summary:
    '两条刻度尺之间一片十字。double 是交错的双线十字，每个十字右上角带编号（α-01、β±00、γ+01）；grid 是原片的规整小十字，隔列一条贯穿的高线、高线上是双短竖的记号，底下一条带数字的尺。十字位置、行距、臂长、交错都由 crossField 按量到的尺寸算，拉多大都对。',
  exports: ['CrosshairField'],
  propParts: [
    {
      part: 'CrosshairField',
    },
  ],
  states: [
    '入场（默认 loop）：double 的十字按行、行内从左到右，每隔 3 帧（249ms）出一个，编号晚一帧；grid 的高线 8 帧画到底，之后十字一帧弹一个。放完停 24 帧再来；两条尺跟着一起画。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    '尺寸变化：列距 = 宽 / cols；double 的行距 = 高 / (rows + 0.85)，行收在中间；grid 铺满。',
    '场边露出半个的十字照画，由容器裁掉。',
  ],
  donts: ['不要拿十字的位置表示数据：它是定位网格。', 'double 的列不要少于 2：只剩一个十字就不是场了。'],
  composition:
    'CrosshairField\n  TickRuler（上，可选）\n  div（量尺寸，overflow 裁边）\n    svg（aria-hidden）：path × 十字、text × 编号\n  TickRuler（下，可选）',
  keys: [],
  guidance: {
    aliases: ['crosshair-field', 'Cross grid', 'Reticle field', 'Registration marks', '十字场'],
    use: [
      'double：横臂半长 0.24 列距、竖臂半长 0.6 行距、两条线隔 5px、线宽 1.5px（Ibelick 画板 028 帧：列距 170、行距 59）；奇数行右移半个列距；编号 Barlow 600 12px，在十字右上（竖臂 0.68 处）。',
      'double 的配色：十字 --k-monitor-cross-foreground，尺是磷光绿；grid：十字与高线磷光绿带 2px 光晕，尺琥珀带数字（原片 s/001）。',
      '编号默认是行的希腊字母 + 相对中线的列号（中线上是 ±00）；label 函数可换，返回 undefined 不写。',
      '高度读可继承的 --k-monitor-height（默认 240px），在外层设一次或给 className。',
    ],
    avoid: ['一屏只放一个：它是画面的骨架，不是装饰底纹。'],
    a11y: ['十字与编号都在 aria-hidden 的 svg 里；它是装饰。'],
  },
} satisfies DocPage
