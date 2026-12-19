// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3060,
  id: 'book-card',
  group: 'motion',
  cardHeight: 240,
  title: 'BookCard 书页卡',
  summary:
    '像书一样翻开的卡：封面绕书脊（左 / 右 / 上）转 θ，露出内页内容槽。θ 走 gentle 令牌曲线；书脊折痕 ∝ (1 − cos θ)/2（最深 0.55）单调变深，封面投在内页的影 ∝ (1 + cos θ)/2（最深 0.5）单调变浅，封面明暗按 1 − |cos θ|；过 90° 看到封面背面。悬停（精细指针）翻开，点按或回车切换；翻过 90° 后整本平移 −cos θ/2 个宽度，摊开的书仍居中（center 关掉）。灵感：vibedesign.tips 书一样翻开的卡片。',
  exports: ['BookCard'],
  propParts: [{ part: 'BookCard', note: '封面是 button（aria-expanded）；合上时内页 inert。' }],
  states: [
    '合上：θ = 0，内页被盖住且不可聚焦。',
    '翻开：θ = openAngle（默认 160°），内页可交互。',
    'still：定格在给定角度。',
    '减少动态效果：开合直接到位。',
  ],
  donts: ['内页不要放提交类操作：悬停翻开时指针一离开就合上。', '封面不要放可点的东西：整块封面是一个按钮。'],
  composition:
    'BookCard\n  div（内页，children）\n    div（投影）\n  div（书脊折痕）\n  button（封面）\n    span（正面，cover）\n    span（背面，back）',
  keys: [['Enter / Space', '在封面上切换开合']],
} satisfies DocPage
