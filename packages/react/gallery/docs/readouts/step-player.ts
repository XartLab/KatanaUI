// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 940,
  id: 'step-player',
  group: 'readouts',
  cardHeight: 155,
  title: 'StepPlayer 分步进度条',
  summary:
    '左边一个播放 / 暂停 / 重放钮，右边一排圆点：当前一步撑成长条、里面的填充随时间走，走完去下一步。可循环，可点圆点跳步。学自 rare-ui。',
  exports: ['StepPlayer'],
  propParts: [{ part: 'StepPlayer', note: '值与播放状态都可受控，也可不受控。文字全由 labels 给，包里没有文案。' }],
  states: ['播放中：当前一步撑成长条，里面的填充随时间走。', '暂停、重放；可循环。', 'seekable 时可点圆点跳步。'],
  donts: [
    '它是按时间走的演示进度，不要拿它表示真实任务进度（用 Progress）。',
    '尺寸只用 sm（24）与 md（32）：直接写像素数的旧写法留一个版本。',
    '可跳时每个圆点都要有读屏名：步上写 label，或给 labels.step。',
  ],
  composition:
    'StepPlayer\n  button（播放 / 暂停 / 重放，图标弹簧缩放着换）\n  div role=group（圆点条）\n    div（一步：长条 / 亮点 / 暗点）\n      button（可跳时的点击区）',
  keys: [
    ['Tab', '到播放钮，可跳时再到每个圆点'],
    ['Enter / Space', '播放、暂停、重放；在圆点上是跳到那一步'],
  ],
  guidance: {
    aliases: ['Stepper', 'Story progress', 'Slideshow indicator', 'Pagination dots'],
    use: ['按时间自动走的演示或引导，可暂停重放。', '要让人跳到某一步时打开 seekable。'],
    avoid: ['真实任务进度用 progress。', '多步表单的步骤导航用 tabs 或普通按钮。'],
    a11y: [
      '播放钮的读屏名随状态换（播放、暂停、重放），文案由调用方传。',
      '圆点条是 role=group，当前步带 aria-current=step。',
    ],
  },
} satisfies DocPage
