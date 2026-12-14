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
} satisfies DocPage
