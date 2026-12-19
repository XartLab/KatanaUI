// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3860,
  id: 'panel',
  group: 'layout',
  cardHeight: 150,
  title: 'Panel 纯容器',
  summary:
    '不带标题栏、不画边的纯容器：一块 container 的底色占满格子的高度，内容超出自己滚，内距 12。用在分栏的一栏、对话框里的一块滚动区。三档底：primary（默认）、secondary、tertiary。照 Salt Panel（Apache-2.0，只取结构）。',
  exports: ['Panel'],
  propParts: [{ part: 'Panel', note: '其余属性透传给 div；高度跟着父元素，父元素要有确定的高度。' }],
  states: [
    'primary（默认）、secondary、tertiary 三档底色，同 Card 的三档。',
    '内容超出：自己出滚动条（overflow: auto）。',
  ],
  donts: [
    '要标题栏、折叠、工具条的用 PanelFrame；要边框和圆角的用 Card。',
    '内容会超出时让里面有可聚焦的东西，或给 Panel 加 tabIndex={0} 与读屏名，键盘才滚得动。',
  ],
  composition: 'Panel（div）',
  keys: [],
  guidance: {
    aliases: ['Container', 'Pane', 'Surface', '容器'],
    use: [
      '分栏布局里的一栏、对话框里的一块滚动区：要一块底色把内容托住、占满高度、内容超出自己滚。',
      '三档底色用来分层：最外层 primary，里面一层 secondary 或 tertiary。',
    ],
    avoid: ['要标题栏、折叠的用 panel-frame。', '要边框和圆角的用 card。'],
    a11y: [
      '默认是 div，没有角色。',
      '内容会超出、里面又没有可聚焦的东西时，给它 tabIndex={0} 与 aria-label，键盘用户才能滚（axe scrollable-region-focusable）。',
    ],
  },
} satisfies DocPage
