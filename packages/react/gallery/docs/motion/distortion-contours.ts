// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3005,
  id: 'distortion-contours',
  group: 'motion',
  cardHeight: 340,
  title: 'DistortionContours 畸变等高线',
  summary:
    '零线上下各九条水平线（上磷光绿、下橙），被两道缺口断成三段；一族竖线绕着会走的坑拐弯，坑深时收成 U 形；左边带数字的纵轴，四角是八位计数。竖线是畸变场 h = x − Σ depth·(x−px)·e^(−r²) 的等值线，用 ContourField 同一套行进方块切出来；坑沿椭圆走、计数跳，每 83ms 一步。',
  exports: ['DistortionContours'],
  propParts: [
    {
      part: 'DistortionContours',
    },
  ],
  states: [
    '运行：每 83ms 一步，坑走一格、计数乘 0.93–1.03。',
    '坑 360 步（30 秒）走完一圈回到原处。',
    '入场：线 10 帧从左往右一格格露出来；loop 时之后坑与计数每 83ms 走一步（enter 露完就停）。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    'pits 为 0：竖线是等距的直线。',
  ],
  donts: ['不要拿线的弯曲表示数据。', '线数太多（> 40）在窄的件里会糊成一片。'],
  composition: 'DistortionContours\n  canvas（aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['distortion-contours', 'Field distortion', 'Warped grid', 'Isolines', '畸变等高线'],
    use: [
      '竖线 1.4px（--k-monitor-contour-foreground），水平线 1.5px，轴与计数白（--k-monitor-counter-foreground）。',
      '计数 Barlow 600，字号 = 高 × 0.07（14–30px），前面带 + / −，八位补零；后面垫一块底色，不被线穿过。',
      '采样 5px；坑深 1.5–2.1（> 1 时坑里的等值线收成 U 形，原片 s/011–022）。',
      '高度读可继承的 --k-monitor-height（默认 320px），在外层设一次或给 className。',
    ],
    avoid: ['跟 ContourField 的分工：ContourField 是地形底纹，它是有坐标轴与读数的仪器画面。'],
    a11y: ['画布 aria-hidden；计数是装饰，不播报。'],
  },
} satisfies DocPage
