// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2990,
  id: 'chart-ground',
  group: 'motion',
  cardHeight: 240,
  title: 'ChartGround 图表地面',
  summary:
    '一块带刻度的网格地面：主格（短边的 0.29）分 4 个次格，主格线上每个次格一根刻度，主格交点有十字标；可选针孔相机透视（倾角 tilt、视角 fov，焦距 f = 短边/2 ÷ tan(fov/2)），远处的平行线汇到灭点，地平线下渐隐。地面沿纵深缓慢平移、按主格距回绕。适用封面、空状态、加载页的底。',
  exports: ['ChartGround'],
  propParts: [{ part: 'ChartGround' }],
  states: [
    '正视（tilt 0、fov 0）：平面方格。',
    '透视：灭点在中心上方 f·cot(tilt) 处；fov 0 而 tilt 大于 0 是正交斜视，线保持平行。',
    '运行：每秒平移 1/20 个主格距（speed 1）；暂停、屏外、减少动态效果时停（减少动态效果停在平移 0）。',
  ],
  donts: ['不要把格子当坐标轴读数：它没有刻度值。', '不要倾角拉到 80° 又配大视角：地平线贴近中心，远处全是密线。'],
  composition: 'ChartGround\n  canvas（aria-hidden）\n  div（children）',
  keys: [],
  guidance: {
    aliases: ['chart-ground', 'Perspective grid', 'Synthwave grid', 'Graph paper'],
    use: [
      '主格 0.29 短边（原片量出）、4 个次格；每个次格一根 2.5px 刻度，主格交点 4px 半长十字（原片 9px@1080）。',
      '透视：tilt 是倾角，fov 是短边上的视角，焦距 f = 短边/2 ÷ tan(fov/2)，灭点在中心上方 f·cot(tilt)；fov 0 是正交，线保持平行。',
      '地平线下 0.35 高度内由透明渐到不透明，远处的密线不出摩尔纹。',
      '漂移默认每秒 1/20 个主格距（GROUND_DRIFT_PER_SECOND），按主格距回绕，循环无缝。',
    ],
    avoid: ['它没有刻度值，不当坐标轴用。', 'tilt 80 配大 fov 时地平线贴近中心，画面大半是密线。'],
    a11y: ['画布 aria-hidden；减少动态效果停在平移 0；paused 定格；屏外停。'],
  },
} satisfies DocPage
