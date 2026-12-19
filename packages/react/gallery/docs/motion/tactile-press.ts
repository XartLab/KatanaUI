// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3090,
  id: 'tactile-press',
  group: 'motion',
  cardHeight: 200,
  title: 'TactilePress 拟物按压',
  summary:
    '给任意可点元素（Button、图标按钮、卡片）套一块有高度的壳。光从固定方位来（light，顺时针从正上量，默认 330° 左上），影子朝反方向投，偏移 = 高度 × 影子方向；按下时高度降下来，壳子朝影子方向挪「静止高度 − 按下高度」，影子在桌面上的落点不动。raised 软投影（5 → 1px）、keycap 硬边侧壁（5 → 1px）、soft 拟物软 UI（4 → 0，按下变 2px 内凹）。指针与 Enter / 空格都算按下；过渡走 --press-* 令牌。',
  exports: ['TactilePress'],
  propParts: [{ part: 'TactilePress', note: '外壳是 span，不抢焦点；按键事件从里面的可点元素冒上来。' }],
  states: [
    '静止：影子在 light 的反方向，偏移等于静止高度。',
    '按下（data-pressed）：位移 = 高度差，影子换成按下的那组，按下 --press-dur、松开 --press-release-*（snappy 回弹）。',
    '禁用（里面的元素 disabled 或 aria-disabled）：不沉。',
    '减少动态效果：位移乘 --k-motion 归零，只换影子。',
  ],
  donts: [
    '不要套在下单确认这类结果按钮上：按下没有重量反馈是故意的（press.css）。',
    '一屏里光照方向保持一致：不要每个按钮一个 light。',
  ],
  composition: 'TactilePress\n  span.k-tactile（box-shadow、translate）\n    children',
  keys: [
    ['Enter', '按下壳子（松开时弹回）'],
    ['Space', '按下壳子（松开时弹回）'],
  ],
  guidance: {
    aliases: ['Skeuomorphic button', 'Neumorphic button', 'Keycap', 'vibedesign.tips 拟物按钮'],
    use: [
      '想要实体按键手感的少数主角按钮：空状态的主动作、引导页、键盘示意。',
      '一屏用同一个 light；raised 给普通按钮，keycap 给像键盘的格子，soft 放在 surface-base 的底上。',
    ],
    avoid: ['工具条、表格里的小按钮不用：已有 k-press 的 2px 下沉就够。'],
    a11y: [
      '外壳不进焦点顺序，焦点与读屏名都在里面的元素上。',
      'Enter、空格按下时壳子同样下沉，键盘与指针手感一致；减少动态效果时只换影子不位移。',
    ],
  },
} satisfies DocPage
