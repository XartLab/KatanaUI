// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3110,
  id: 'scroll-cards',
  group: 'motion',
  cardHeight: 300,
  title: 'ScrollCards 滚动卡片',
  summary:
    '滚动驱动的五种卡片交互：stack 堆叠（下面的每压一张缩 0.05、上提 10px）、fan 扇形展开（相邻 9°）、depth 景深推进（z 间距 260px，越远越糊，每段 4px）、carousel 竖滚横走、parallax 视差错层（第 i 层速度 1 + 0.4i）。滚动进度 P → transform 是纯函数；支持滚动时间线时采样成关键帧交给 ScrollTimeline（合成线程跑），不支持时用 IntersectionObserver 只在可见时听滚动。每张卡占 0.6 个框高的滚动距离。',
  exports: ['ScrollCards'],
  propParts: [{ part: 'ScrollCards', note: '容器是可聚焦的 region（label 必填），方向键与翻页键滚动。' }],
  states: [
    '滚动：卡随 P 走，P = 0 时第一张在位，P = 1 时最后一张在位（fan 是全部张开）。',
    'still：钉在给定进度，不跟滚动。',
    '减少动态效果：不做映射，卡按普通竖排列出来。',
  ],
  donts: ['不要把要读的长文放进卡里：卡在动，读不住。', '一页别放好几个同时滚：滚动区域套滚动区域，手势会被抢。'],
  composition:
    'ScrollCards（div[role=region]，自己滚）\n  div.k-scroll-cards-track（滚动长度）\n    div.k-scroll-cards-stage（吸顶舞台）\n      div.k-scroll-card × children',
  keys: [
    ['↑ / ↓', '滚动'],
    ['PageUp / PageDown', '翻一屏'],
  ],
  guidance: {
    aliases: ['Scroll-driven animation', 'Sticky stack cards', 'Scrollytelling', 'vibedesign.tips 滚动卡片'],
    use: [
      '落地页、作品集、相册这类展示：一组 3–6 张卡随滚动依次登场。',
      'stack 讲先后，fan 展示一手牌，depth 做纵深浏览，carousel 用竖滚看一排横向的卡，parallax 做层次感。',
    ],
    avoid: ['要比较或细读的数据卡不用：卡在动，读不住。'],
    a11y: [
      '容器是 role=region、可聚焦，label 必填；方向键、翻页键能滚。',
      '减少动态效果时不做映射，卡按普通竖排，信息不丢。',
    ],
  },
} satisfies DocPage
