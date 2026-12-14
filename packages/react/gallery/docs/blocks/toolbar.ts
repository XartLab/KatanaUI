// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1160,
  id: 'toolbar',
  group: 'blocks',
  cardHeight: 150,
  title: 'Toolbar 工具条',
  summary:
    '面板头的工具条零件：role=toolbar 的容器、左右两组、每个工具一个槽、图标或文字按钮。哪些放得下、收进「»」是宿主的事（要量宽度）。',
  exports: ['Toolbar', 'ToolbarGroup', 'ToolSlot', 'ToolButton', 'useRovingToolbar'],
  propParts: [
    { part: 'Toolbar', note: '其余属性透传给 div；ref 给宿主量宽度、找子元素。' },
    { part: 'ToolbarGroup' },
    { part: 'ToolSlot' },
    { part: 'ToolButton' },
    {
      part: 'useRovingToolbar(ref)',
      symbol: 'useRovingToolbar',
      note: 'Toolbar 内部用；自己拼工具条的也可以拿去。整条只占一个 Tab 站。',
    },
  ],
  states: ['按下：pressed 为真时底色常亮。', '禁用：不可点。', '折叠：folded 的按钮收进溢出菜单。'],
  donts: ['不要在工具条里放表单输入。', '图标按钮必须带 label。'],
  composition: 'Toolbar\n  ToolbarGroup\n    ToolSlot\n      ToolButton',
  keys: [
    ['Tab', '整条工具条只占一个 Tab 站'],
    ['← / →', '在项间移动（到头不环绕）'],
    ['Home / End', '到第一项 / 最后一项'],
  ],
  guidance: {
    aliases: ['Action bar', 'Command bar', 'Button group', 'Icon toolbar'],
    use: ['面板头里放一排图标按钮，整条只占一个 Tab 停靠点。', '空间不够时把次要按钮折叠进溢出菜单。'],
    avoid: ['放输入框或表单，用 filter-bar。', '一个孤立的按钮，直接用 button。'],
    a11y: [
      '容器是 role=toolbar，读屏名取自 label。',
      '图标按钮的读屏名取自 label，按下状态用 aria-pressed。',
      '悬停提示也带名字，键盘聚焦同样会出。',
    ],
  },
} satisfies DocPage
