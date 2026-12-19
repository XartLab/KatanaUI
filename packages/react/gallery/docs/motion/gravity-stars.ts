// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3200,
  id: 'gravity-stars',
  group: 'motion',
  cardHeight: 300,
  title: 'GravityStars 引力星空',
  summary:
    'canvas 上的一片星点，缓缓漂移、明暗闪烁，指针像一口引力井，星点被吸过去再带着动量甩出，近处的星更大更快；可连线成星座。适用文档站首页、未连接的占位页；只当底。屏外与标签页隐藏时停。',
  exports: ['GravityStars'],
  propParts: [{ part: 'GravityStars' }],
  states: [
    '运行：每帧步进并重画；窄屏自动减星。',
    '指针在画面里：星点被吸引；离开：回到漂移。',
    '暂停或屏外：停在当前帧。',
    'canvas 不可用：CSS 点阵。',
  ],
  donts: ['不要放进行情区：连线会被读成关联关系。', '不要把 count 开到几百再放多个：每帧都要重算星点与连线。'],
  composition: 'GravityStars\n  div（aria-hidden）\n    canvas\n  div（children）',
  keys: [],
  guidance: {
    aliases: ['gravity-stars', 'Starfield', 'Particle background'],
    use: ['文档站首页、未连接的占位页的底。', '指针即引力井：不需要额外控件。'],
    avoid: ['不要放进行情区：连线会被读成关联。', 'count 别开太高再放多个。'],
    a11y: ['整层 aria-hidden。', '屏外与标签页隐藏时停；paused 定格。', '没有精细指针（触屏）时只有漂移，没有引力。'],
  },
} satisfies DocPage
