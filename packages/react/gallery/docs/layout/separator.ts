// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 640,
  id: 'separator',
  group: 'layout',
  cardHeight: 117,
  title: 'Separator 分隔线',
  summary: '1px 的线，取 line 色（跟菜单里的分隔线一条白线）；默认只是装饰，读屏不报。',
  exports: ['Separator'],
  propParts: [{ part: 'Separator', note: '其余属性透传给 UI SDK Separator。' }],
  states: ['横：1px 高；竖：1px 宽，取 line 色。', 'decorative 默认真，读屏不报；decorative=false 才是 separator。'],
  donts: ['不要用它占位留白，用间距。', '不要在读屏需要知道分组的地方用装饰分隔，改 decorative=false 或用分组标题。'],
  composition: 'Separator',
  keys: [],
  guidance: {
    aliases: ['Divider', 'Rule', 'hr', 'Horizontal rule'],
    use: ['菜单、工具条里把相邻的几组分开。', '同一块面板里把两段内容画一道细线隔开。'],
    avoid: ['只想留白，用间距。', '要给一组内容起名，用分组标题。'],
    a11y: [
      '默认 decorative，读屏不报，不进无障碍树。',
      '传 decorative={false} 才有 role=separator 和 aria-orientation。',
    ],
  },
} satisfies DocPage
