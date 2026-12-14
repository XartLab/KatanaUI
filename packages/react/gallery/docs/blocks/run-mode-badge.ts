// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1290,
  id: 'run-mode-badge',
  group: 'blocks',
  cardHeight: 200,
  title: 'RunModeBadge 运行模式徽标',
  summary:
    '一块小牌写清现在是哪种模式：模拟、回放、前向测试、实盘。四种样子分明、不混：模拟是虚线灰框，回放是蓝色细框加倒带图形，前向测试是绿色框加淡底与前进箭头，实盘是强调色实心底、粗字与外圈（最醒目，点缓缓呼吸，减弱动效偏好下不动）。每种带自己的图形，灰度或色盲下也分得出。可在词后带一小段补充文字（回放日期、账户名）。文字由调用方传。',
  exports: ['RunModeBadge'],
  propParts: [{ part: 'RunModeBadge', note: 'labels 给四种模式各一个词；同一个徽标只有一种模式。' }],
  states: [
    '模拟（paper）：灰、虚线框。',
    '回放（replay）：蓝、倒带图形。',
    '前向测试（forward）：绿、前进箭头、淡底。',
    '实盘（live）：强调色实心底、粗字、外圈与呼吸的点。',
  ],
  donts: [
    '不要让 fixture、模拟、回放、实盘共用一块牌或一种样子：用户必须一眼分出现在动的是真钱还是假的。',
    '不要用它表达连接是否正常：那是状态灯的事。',
  ],
  composition: 'RunModeBadge\n  svg（图形，对读屏隐藏）\n  span（词）\n  span（补充文字，可省）',
  keys: [],
} satisfies DocPage
