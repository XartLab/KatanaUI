// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3830,
  id: 'list-box',
  group: 'forms',
  cardHeight: 330,
  title: 'ListBox 选项列表',
  summary:
    '常驻页面的选项列表（listbox 角色）：单选或多选、可分组、每项可带图标、第二行说明与右端数值，选中的项右端出对勾。项高 28、圆角 --radius-inner，bordered 时外面一圈 container 的边与底；maxHeight 之后自己滚。行为底座是 UI SDK 的 Listbox。',
  exports: ['ListBox'],
  propParts: [
    {
      part: 'ListBox',
      note: '数据驱动：items 里有 options 的是分组。选中照统一约定 value / defaultValue / onValueChange，给出整份 id。',
    },
  ],
  states: [
    '悬停：selectable 的 hover 底、字提到 primary。',
    '选中：selectable 的 selected 底、字 primary、右端对勾（不只靠底色）。',
    '单选不许选空：点已选的项不取消；多选点一项切换。',
    '给了 onAction：点一下只选这一项（多选按 Ctrl / Shift 扩），Enter 或双击触发 onAction（打开布局、切账户）。',
    '分组：组名是 caption 600、secondary 色，组与组之间一道 secondary 的分隔线。',
    '空：items 为空且给了 emptyLabel 时居中显示这句话。',
    '禁用的项：40% 不透明度、跳过不选。',
  ],
  donts: [
    '五个以内的单选用 RadioGroup；不需要一直摆着的用 Select；选项多又要搜的用 Combobox。',
    '不要拿它做导航：侧栏导航用 SideNav。',
    '项里不要再放可聚焦的东西（按钮、链接）：listbox 的项里不许有可交互的子项。',
  ],
  composition:
    'ListBox（listbox）\n  分组（section，可选）\n    组名（header）\n  项（option）× n\n    图标 | 文字 + 说明 | 右端数值 | 对勾',
  keys: [
    ['↑ ↓', '在项之间移动'],
    ['Home / End', '到第一项 / 最后一项'],
    ['字母', '跳到以它开头的项'],
    ['Space / Enter', '选中（给了 onAction 时 Enter 是激活）'],
    ['Shift + ↑ ↓', '多选时连选'],
    ['Ctrl + A', '多选时全选'],
  ],
  guidance: {
    aliases: ['Option list', 'Selection list', 'Listbox', '选项列表'],
    use: [
      '一组选项要一直摆在页上、挑了马上驱动下一步：选账户、选布局、选数据源、给分组挑品种。',
      '账户余额、条数这类数放 trailing（等宽数字），第二行说明放 description。',
      '选项多时给 maxHeight 让它自己滚，不要把整页撑长。',
    ],
    avoid: [
      '五个以内的单选用 radio-group。',
      '五到十个、不需要一直看着的用 select。',
      '选项很多又要搜的用 combobox。',
      '页面导航用 side-nav。',
    ],
    a11y: [
      'UI SDK 的 Listbox：listbox 角色，项是 option，Tab 只停整个列表一次，里面用方向键走。',
      '选中读作「已选」，画法上换底色并出对勾，不只靠底色。',
      '没有项时画空态文字，外层退成 group（listbox 里只许有 option 与分组，空态不能放进去）。',
      '分组读出组名；禁用的项读作「不可用」并被跳过。',
      '项里不放可聚焦的子项（按钮、链接），否则违反 listbox 的结构。',
    ],
  },
} satisfies DocPage
