// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3250,
  id: 'cursor-image-trail',
  group: 'motion',
  cardHeight: 245,
  title: 'CursorImageTrail 光标图迹',
  summary:
    '指针在区域里移动，每隔一段距离在光标处放一张图，带随机倾斜，弹出、停留、淡出；移动越快，图越大停得越久。只在有精确指针的设备上启用。适用首页、作品集式的页面；不进盯盘界面。',
  exports: ['CursorImageTrail'],
  propParts: [{ part: 'CursorImageTrail' }],
  states: [
    '指针在区域里：按 distance 放图，循环用 poolSize 张图。',
    '指针离开且图都播完：停掉动画帧。',
    '触屏或无精确指针：不启用，只渲染 children。',
  ],
  donts: [
    '不要放进有操作的区域：图在内容上，会让人以为能点。',
    '每张图都要写 alt（读屏会跳过这层，但是不写会让 lint 报错）。',
  ],
  composition: 'CursorImageTrail\n  children\n  div（aria-hidden）\n    img × poolSize',
  keys: [],
  guidance: {
    aliases: ['cursor-image-trail', 'Image trail', 'Mouse trail'],
    use: ['首页、作品集式的页面：指针经过留一串图。'],
    avoid: ['不要放进有操作的区域。', '不进盯盘界面。'],
    a11y: ['图层 aria-hidden，不挡指针；只在有精细指针的设备上启用。', '每张图的 alt 仍必填（类型要求）。'],
  },
} satisfies DocPage
