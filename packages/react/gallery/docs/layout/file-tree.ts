// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2570,
  id: 'file-tree',
  group: 'layout',
  cardHeight: 200,
  title: 'FileTree 文件树',
  summary:
    '策略目录、回测产物这类有文件夹也有文件的层级：行首是文件夹 / 文件图标、行尾可挂徽标；文件夹展开时子级高度弹出来、箭头转 90 度，可画纵向引导线。纯分类的树用 TreeView。',
  exports: ['FileTree'],
  propParts: [{ part: 'FileTree' }],
  states: [
    '文件夹收起：关闭的文件夹图标，箭头朝右。',
    '文件夹展开：打开的图标、箭头朝下，子级高度弹出。',
    '选中的行有底色；键盘焦点的行画焦点环。',
    '有 badge 的行：行尾写改动标记或大小。',
  ],
  donts: ['不要拿它放几千个节点：它不做虚拟化。', '不要放没有文件语义的分类（品种分类用 TreeView）。'],
  composition: 'FileTree\n  div role=tree\n    div role=treeitem（一行）\n    div role=group（展开的子级）',
  keys: [
    ['↑ ↓', '上下走'],
    ['→', '展开，已展开则进入第一个子级'],
    ['←', '收起，已收起则回父级'],
    ['Home / End', '到首、末行'],
    ['Enter / Space', '选中，文件夹同时开合'],
  ],
  guidance: {
    aliases: ['Explorer', 'Folder tree', 'Directory tree'],
    use: [
      '策略目录、回测产物、数据集：有文件夹也有文件，需要图标与行尾徽标。',
      '文件夹展开收起是 Collapsible 的测量高度（--dur-snappy，收 --dur-exit），可中途掉头；方向键、Enter、空格触发的整棵树直接到位。',
    ],
    avoid: ['纯分类的层级（品种分类、数据集目录），用 tree-view。', '几千个节点：它没有虚拟化。'],
    a11y: [
      'role=tree，读屏名 label 必填；每行 role=treeitem，带 aria-level、aria-expanded（文件夹）、aria-selected。',
      '同一时刻只有一行在 Tab 顺序里（roving tabindex），方向键走。',
    ],
  },
} satisfies DocPage
