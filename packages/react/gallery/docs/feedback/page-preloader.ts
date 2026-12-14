// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2920,
  id: 'page-preloader',
  group: 'feedback',
  cardHeight: 340,
  title: 'PagePreloader 进场遮罩',
  summary:
    '面板或整页的进场遮罩：先盖住内容停一会儿，数据就绪后用幕布、阶梯、像素、文字四种方式之一揭开。用在切换工作区、冷启动首屏。默认只盖住父级，整页遮罩要显式 fullScreen。与 Loading 的分工：Loading 管等数据时的骨架与超时，PagePreloader 只管「揭开」这一下，两者可叠着用。',
  exports: ['PagePreloader', 'PAGE_PRELOADER_VARIANTS', 'preloaderExitMs'],
  propParts: [
    {
      part: 'PagePreloader',
      note: 'active 受控：设为 false 播揭开；不传就停 duration 毫秒后自己揭开。揭开完成后卸载并调 onComplete。',
    },
    { part: 'PAGE_PRELOADER_VARIANTS', note: '常量：四个款式的名字。' },
    { part: 'preloaderExitMs', note: '纯函数 (款式, 列数)：揭开这一下要多少毫秒。' },
  ],
  states: [
    'hold：遮罩盖住，文字款循环换词。',
    'exiting：按款式揭开（幕布向两侧、阶梯逐列下沉、像素乱序消失、文字上滑）。',
    'idle：卸载，什么也不画。',
  ],
  donts: [
    '不要用来掩盖慢：停留时间超过 1.5 秒就该显示真实的加载状态。',
    '不要每次切页都用：只在工作区或整页冷启动时用一次。',
  ],
  composition: 'PagePreloader\n  div（role=status）\n    （款式层：幕布 / 阶梯 / 像素 / 文字）',
  keys: [],
  guidance: {
    aliases: ['Splash', 'Page transition', 'Loading screen', 'Curtain'],
    use: ['切换工作区、冷启动首屏的一次性过场。', '数据就绪后想要一个有仪式感的揭开。'],
    avoid: ['每次切页都盖会让人烦，只用一次。', '要显示真实加载状态用 skeleton 与 Loading。'],
    a11y: ['遮罩是 role=status，读屏名取 label。', '整页遮罩时锁住 body 滚动，揭开后还原。'],
  },
} satisfies DocPage
