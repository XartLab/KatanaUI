// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2910,
  id: 'motion-loader',
  group: 'feedback',
  cardHeight: 360,
  title: 'MotionLoader 圆形加载',
  summary:
    '一组连续运动的小加载指示：轨道、彗星、雷达、波形条、点环、呼吸光、方块蛇、变形环；都从 size 一个数缩放，颜色跟文字色。波形条与行情的条形很搭，点环适合行内。与 GridLoader 的分工：GridLoader 是像素点阵，MotionLoader 是连续运动的圆形。',
  exports: ['MotionLoader', 'MOTION_LOADER_VARIANTS'],
  propParts: [
    { part: 'MotionLoader', note: 'role=status，label 必填；speed 是倍率。' },
    { part: 'MOTION_LOADER_VARIANTS', note: '常量：八个款式的名字。' },
  ],
  states: ['八个款式各自循环；size 缩放到 16px 也能读出。', 'speed 2 为两倍速。'],
  donts: ['不要拿它当进度条：它不表示进度。', '不要给它加文字说明靠颜色：说明写在 label 里。'],
  composition: 'MotionLoader\n  span（role=status）\n    （款式的运动层）',
  keys: [],
  guidance: {
    aliases: ['Spinner', 'Loading indicator', 'Throbber', 'Activity indicator'],
    use: ['行内与按钮里的小加载指示。', '连续运动的圆形款，与点阵款 grid-loader 二选一。'],
    avoid: ['等一整块数据时用 skeleton 与 Loading。', '有进度时用 progress。'],
    a11y: ['role=status，读屏名取 label（必填）。', '颜色取当前文字色，不单独传意。'],
  },
} satisfies DocPage
