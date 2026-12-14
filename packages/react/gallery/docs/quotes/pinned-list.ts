// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2770,
  id: 'pinned-list',
  group: 'quotes',
  cardHeight: 520,
  title: 'PinnedList 置顶列表',
  summary:
    '可置顶的列表（自选股、常用面板）：点一行把它钉到最上面，钉住的行落下时轻压一下，下面的行依次补位；左侧长出强调条，图钉转 45 度。置顶数有上限，满了其余行变灰不可点。键盘：方向键走、Home / End 到头尾、Enter / 空格 / P 切换。',
  exports: ['PinnedList'],
  propParts: [
    {
      part: 'PinnedList',
      note: 'pinnedIds 受控；不传就用 items 里的 pinned 起头自己记。labels 四项必填（读屏名与空态）。renderItem 自画行内容，图钉与强调条仍是件画的。',
    },
  ],
  states: [
    '未钉住：透明底、线框，右侧灰图钉。',
    '钉住：抬起（bg-300）、左侧强调条、图钉转 45 度填满；落下时压一下。',
    '满额：其余行半透明、不可点，读屏为 aria-disabled。',
    '没有钉住的：钉区显示 emptyPinned 虚线框。',
  ],
  donts: [
    '不要用来做多选：置顶是排序，不是选择；多选用 MultiSelect 或 ChipGroup。',
    '不要放几百行：每行是 layout 动画；长列表用 DataGrid。',
  ],
  composition:
    'PinnedList\n  div\n    ul\n      motion.li（空态）\n      motion.li\n        motion.div（role=button）\n      li（分隔线）',
  keys: [
    ['↑ ↓ ← →', '在行间走（漫游 tabindex）'],
    ['Home / End', '到第一行 / 最后一行'],
    ['Enter / Space / P', '置顶或取消'],
  ],
  guidance: {
    aliases: ['Favorites', 'Pin list', 'Starred list', 'Watchlist order'],
    use: ['自选股、常用面板按「钉在最上面」排序。', '置顶数有上限的列表。'],
    avoid: ['多选用 multi-select 或 chip-group。', '几百行的自选用 data-grid。'],
    a11y: [
      '每行是 role=button、aria-pressed 表示是否置顶，读屏名由 labels 给。',
      '漫游 tabindex：只有一行可 Tab 进入，方向键走。',
      '满额后其余行 aria-disabled。',
    ],
  },
} satisfies DocPage
