// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 660,
  id: 'tree-view',
  group: 'layout',
  cardHeight: 304,
  title: 'TreeView 树',
  summary:
    '可展开收起的层级列表：数据集目录、品种分类树用它。方向键走、→ 展开、← 收起，单选或多选，展开与选中都可受控。功能参照 Arc，实现原创。',
  exports: ['TreeView'],
  props: [
    {
      part: 'TreeView',
      note: '底座是 UI SDK 的 Tree（角色 tree，行是嵌套的 treeitem）：焦点、键盘、选中、展开都是它的。树数据用 items 传，一层层 children。',
      rows: [
        {
          name: 'items',
          type: '{ id: string; label: string; icon?: ReactNode; count?: number; disabled?: boolean; children?: TreeNode[] }[]',
          desc: '树。id 在整棵树里唯一；有 children 才能展开；count 写在字后。',
        },
        { name: 'label', type: 'string', desc: '整棵树的读屏名。' },
        {
          name: 'selectionMode',
          type: "'none' | 'single' | 'multiple'",
          default: "'single'",
          desc: 'none 只展开收起，点行不选。',
        },
        {
          name: 'value / defaultValue',
          type: 'string[]',
          desc: '选中的 id，受控 / 非受控（旧名 selectedKeys / defaultSelectedKeys 留一个版本）。',
        },
        { name: 'onValueChange', type: '(value: string[]) => void', desc: '选中变了（旧名 onSelectionChange）。' },
        { name: 'expandedKeys / defaultExpandedKeys', type: 'string[]', desc: '展开的 id，受控 / 非受控。' },
        { name: 'onExpandedChange', type: '(keys: string[]) => void', desc: '展开变了。' },
        {
          name: 'onAction',
          type: '(id: string) => void',
          desc: '激活一行（Enter 或双击）：打开这个数据集之类。给了它，点行是「选中这一行」（多选按 Ctrl / Shift 加减），方向键走到哪选到哪；不给，点行是切换选中，方向键只移焦点。',
        },
      ],
    },
  ],
  states: [
    '默认、悬停、选中（8% 白底）、键盘焦点（焦点环画在行内）、禁用（40% 不透明度）。',
    '展开的行箭头转 90 度。',
    '缩进按层级 16px 一档。',
  ],
  donts: [
    '不要拿它画很深很大的树（几千个节点）：它不做虚拟滚动。大目录先在数据层折叠。',
    '不要在包里放图标集：图标由调用方传 icon。',
    '不要拿它当导航菜单：菜单用 DropdownMenu 或工具条。',
  ],
  composition:
    'TreeView\n  Tree（UI SDK）\n    TreeItem × n（递归，子项放进 TreeGroup）\n      行（TreeItemLabel）：箭头、图标、字、数量',
  keys: [
    ['↑ ↓', '上下走一行'],
    ['→', '收起的行展开；已展开则进第一个子项'],
    ['← ', '展开的行收起；否则回父级'],
    ['Home / End', '第一行 / 最后一行'],
    ['空格', '选中（单选换掉，多选切换）'],
    ['Enter', '激活（onAction）'],
    ['打字', '跳到以它开头的行'],
  ],
  guidance: {
    aliases: ['Tree', 'Tree list', 'Nested list', 'Hierarchy'],
    use: [
      '数据集目录、品种分类这类有层级的列表。',
      '要在层级里选一个节点，并能展开收起。',
      '分支高度读 UI SDK 的 --tree-group-height 做过渡（--dur-snappy，收 --dur-exit），可中途掉头；方向键与 Enter 触发的直接到位，箭头转 90 度走 --dur-snappy。',
    ],
    avoid: ['不分层的列表，用 command 或 data-grid。', '站内导航，用 side-nav。', '几千个节点，先在数据层折叠。'],
    a11y: [
      '基于 UI SDK 的 Tree：tree 角色，展开的项带 aria-expanded，层级在 aria-level。',
      '树整体的读屏名取自 label，行名取自文字。',
      '箭头图标对读屏隐藏。',
    ],
  },
} satisfies DocPage
