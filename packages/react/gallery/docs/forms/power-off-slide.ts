// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2870,
  id: 'power-off-slide',
  group: 'forms',
  cardHeight: 220,
  title: 'PowerOffSlide 滑动确认',
  summary:
    '把圆钮从左拖到头才算数，拖不到头松手就弹回。拿来做「全部平仓」「清仓」「关闭策略」这类不可轻易误触的操作。轨上的字有一道光扫过，圆钮拖远了字渐渐淡掉；确认后轨换成「执行中」文字，到点圆钮回位。键盘与读屏另有路：圆钮聚焦后按 Enter 或空格直接确认。',
  exports: ['PowerOffSlide'],
  propParts: [
    { part: 'PowerOffSlide', note: 'label、busyLabel 与 icon 必填；onConfirm 只在拖到头或键盘确认时调一次。' },
  ],
  states: [
    '待机：圆钮在左端，轨上字闪光。',
    '拖动：圆钮跟手，超过 160px 松手算确认。',
    '执行中：轨换成 busyLabel（role=status），duration 后回位。',
    '禁用：圆钮半透明不可拖。',
  ],
  donts: [
    '不要用来确认可撤销的小事：普通确认用 Dialog 或 Button。',
    '不要把它当唯一的确认入口：键盘与读屏靠 Enter，要在文档里写出来。',
  ],
  composition:
    'PowerOffSlide\n  div\n    div（轨）\n      motion.div（字）\n      motion.div（role=button，圆钮）\n    p（执行中）',
  keys: [['Enter / Space', '圆钮聚焦时直接确认']],
  guidance: {
    aliases: ['Slide to confirm', 'Swipe to confirm', 'Slide to unlock', 'Slider button'],
    use: [
      '全部平仓、清仓、关闭策略这类不可轻易误触的操作。',
      '鼠标与触屏上想要有手感的确认。',
      '确认后滑轨不换掉：圆钮停在右头，忙碌字叠在它左边的空当里（淡入 --dur-hover），整件保持 224 × 56，下面的内容不动；回弹走 snappy 弹簧。',
    ],
    avoid: ['长按确认的用 hold-to-confirm。', '可撤销的小事用 button。'],
    a11y: [
      '圆钮是 role=button，读屏名取 label；Enter 或空格直接确认（键盘与读屏走这条路）。',
      '执行中是 role=status。',
    ],
  },
} satisfies DocPage
