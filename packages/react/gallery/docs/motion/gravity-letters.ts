// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2190,
  id: 'gravity-letters',
  group: 'motion',
  cardHeight: 360,
  title: 'GravityLetters 重力掉字',
  summary:
    '文字的每个字被放开后受重力掉到容器底、弹几下、静下来；再触发就被弹簧拉回原位。物理（掉落与回位）是纯函数。用于空状态、熔断提示这类带一点玩笑的场合。',
  exports: ['GravityLetters'],
  propParts: [
    {
      part: 'GravityLetters',
      note: 'trigger 为 click 时根是 role=button，aria-pressed 表示是否已掉下；整句放在 sr-only。可以用 collapsed 受控。',
    },
  ],
  states: [
    '静止：字排在原位。',
    '掉落：按 stagger 一个个放开，落地后反弹、摩擦，静止。',
    '回位：弹簧把每个字拉回原位。',
  ],
  donts: ['不要用在需要读的警告上：字掉下去后就读不了了，警告用 Alert。'],
  composition:
    'GravityLetters\n  div（容器）\n    span.sr-only\n    div（隐藏的测量层）\n    div（可见层，每个字绝对定位）',
  keys: [
    ['Enter / Space', 'trigger 为 click 时掉下或收回'],
    ['Tab', 'hover 与 click 时可聚焦；hover 时聚焦即掉下，失焦收回'],
  ],
  guidance: {
    aliases: ['gravity-letters', 'Falling letters', 'Text physics', 'Drop text'],
    use: ['空状态、熔断提示这类带一点玩笑的场合。', '需要程序控制时用 collapsed 受控。'],
    avoid: ['需要读的警告不要用：字掉下去就读不了，用 Alert。'],
    a11y: [
      'click 触发时是 role=button 加 aria-pressed，Enter 与空格可切换。',
      '整句在 sr-only，读屏不受字掉下去的影响。',
    ],
  },
} satisfies DocPage
