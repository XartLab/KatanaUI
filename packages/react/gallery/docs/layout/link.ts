// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3840,
  id: 'link',
  group: 'layout',
  cardHeight: 110,
  title: 'Link 文字链接',
  summary:
    '行内文字链接：下划线一直在（颜色 separable-primary、偏移 3px），悬停字提亮、下划线换成字色；external 时新窗口打开、末尾一个 12px 外链图标并让读屏另读 externalLabel。数值与 Button 的 link 变体一样。照 Salt Link（Apache-2.0，只取结构）。',
  exports: ['Link'],
  propParts: [
    {
      part: 'Link',
      note: '其余属性透传给 a；external 时 target 默认 _blank、rel 默认 noopener noreferrer。asChild 把样子交给唯一的子元素（路由库的 Link），不加外链图标。',
    },
  ],
  states: [
    'primary（默认）：primary 字色；secondary：secondary 字色（脚注、说明）。',
    '悬停：字 primary、下划线换成字色。',
    'external：末尾外链图标，读屏多读一句 externalLabel。',
    '焦点：2px 焦点环贴着字。',
  ],
  donts: [
    '不要拿它做动作（提交、删除）：动作用 Button，链接只做跳转。',
    '不要去掉下划线：正文里只靠颜色认不出链接（WCAG 1.4.1）。',
    '外链要给 externalLabel，告诉读屏会开新窗口。',
  ],
  composition: 'Link（a | 子元素）\n  文字\n  外链图标（external 时）',
  keys: [
    ['Tab', '聚焦'],
    ['Enter', '跳转'],
  ],
  guidance: {
    aliases: ['Anchor', 'Hyperlink', 'Text link', '超链接'],
    use: [
      '正文里跳到另一页或外部原文：新闻出处、公告原文、帮助说明。',
      '外部网址加 external：新窗口打开、带外链图标，并给 externalLabel 让读屏知道。',
      '接路由库时用 asChild 包住它的 Link。',
    ],
    avoid: [
      '提交、删除这类动作用 button。',
      '一整块可点的卡片用 card 的 asChild interactive。',
      '页面导航菜单用 side-nav 或 navigation-menu。',
    ],
    a11y: [
      '原生 a：Tab 聚焦、Enter 跳转；下划线一直在，正文里不只靠颜色认出链接（WCAG 1.4.1）。',
      'external 时读屏在文字后多读 externalLabel（如「在新窗口打开」）；图标本身 aria-hidden。',
      '链接文字要说清去哪（「原文」「行业资金流」），不要写「点这里」。',
    ],
  },
} satisfies DocPage
