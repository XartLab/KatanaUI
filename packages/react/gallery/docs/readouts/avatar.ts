// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2500,
  id: 'avatar',
  group: 'readouts',
  cardHeight: 120,
  title: 'Avatar 头像',
  summary:
    '圆形头像：图片没到或失败时显示缩写，右下角可挂在线状态点，AvatarGroup 叠放并把多出的折成 +N；三档尺寸 24 / 32 / 40。',
  exports: ['Avatar', 'AvatarGroup', 'useAvatarSize'],
  propParts: [
    { part: 'Avatar', note: '其余属性透传给 UI SDK Avatar。' },
    { part: 'AvatarGroup' },
    { part: 'useAvatarSize', note: '返回最近一个头像的尺寸，给放在头像里的自定义部件用。' },
  ],
  states: [
    '图片加载中或失败：显示 fallback（缩写），7% 白底、ink-200 字（ink-300 在 Console 下只有 4.42:1）。',
    '有 status：右下角一个状态点（在线、离开、忙碌、离线），读屏名由 statusLabel 给。',
    '在 AvatarGroup 里：叠放、环形描边，超过 max 的折成 +N。',
  ],
  donts: [
    '不要单靠状态点的颜色传达在线与否：statusLabel 要给，旁边有文字更好。',
    '不要在头像里放超过两个字符的缩写。',
    '要显示一个人的完整信息用 RichPopover 或 HoverCard，不要塞进头像。',
  ],
  composition:
    'AvatarGroup\n  Avatar\n    AvatarImage（有 src）\n    AvatarFallback\n    span（status 点）\n  span（+N）',
  keys: [],
  guidance: {
    aliases: ['Profile picture', 'User icon', 'Presence'],
    use: [
      '标出「谁」：评审人、协作者、策略作者。',
      '要显示在线、离开、忙碌：给 status 与 statusLabel。',
      '一群人：用 AvatarGroup 叠放，设 max 折成 +N。',
    ],
    avoid: ['要显示一个人的详情，用 RichPopover 或 HoverCard 接在头像后面。'],
    a11y: [
      '头像的读屏名取自 alt；状态点是 role=img，名字取自 statusLabel。',
      'AvatarGroup 是 role=group，读屏名 label 必填；+N 的名字由 overflowLabel 给。',
    ],
  },
} satisfies DocPage
