// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1120,
  id: 'workspace-tabs',
  group: 'blocks',
  cardHeight: 260,
  title: 'WorkspaceTabs 工作区标签',
  summary:
    '顶层工作区标签条：当前标签凹陷、底部橙线用弹簧滑过去，右侧快捷键提示，最右「+」新建；放不下的标签收进末尾的「…」下拉（当前标签始终可见），拖动或 Alt+方向键排序，双击或 F2 改名。宿主给数据与回调。',
  exports: ['WorkspaceTabs'],
  props: [
    {
      part: 'WorkspaceTabs',
      rows: [
        { name: 'workspaces', type: '{ id, name, hotkey? }[]', desc: '标签；hotkey 只显示，不绑定。' },
        { name: 'activeId', type: 'string', desc: '当前标签。' },
        { name: 'onSelect', type: '(id) => void', desc: '切换。' },
        { name: 'onReorder', type: '(id, targetId) => void', desc: '把 id 挪到 targetId 的位置；不给就不能排序。' },
        { name: 'onRename', type: '(id) => void', desc: '进改名；输入框是宿主的事；不给就不能改名。' },
        {
          name: 'onCreate / labels',
          type: '() => void / { create?, more? }',
          desc: '「+」与它的名字、「更多」下拉的名字；不给 onCreate 就不画「+」（旧名 createLabel / moreLabel 留一个版本）。',
        },
        { name: 'label', type: 'string', desc: '标签条的名字（读屏念）。' },
      ],
    },
  ],
  states: [
    '当前标签：bg-000 凹陷、ink-100，橙线停在它下面。',
    '切换：橙线用 snappy 弹簧从旧标签滑到新标签。',
    '拖动中：落点标签左边亮一条线。',
    '标签多：放不下的收进末尾「…」下拉，选中即切换；当前标签始终在条上（被收起时与最后一个可见的换位）；名字过长截断，悬停看全名。',
  ],
  donts: [
    '不要在包里绑 ⌘1–9、Ctrl+Tab，宿主的快捷键表管。',
    '不要在标签里放按钮（tab 里再放可交互元素违反 ARIA）。',
    '不要做横向滚动：放不下就收进「…」下拉。',
    '标签名不超过 8 个汉字 / 12 个字母。',
  ],
  composition:
    'WorkspaceTabs\n  tablist\n    tab（名字 · 快捷键提示）\n    橙色指示线\n  DropdownMenu（「…」，收起的标签）\n  「+」按钮',
  keys: [
    ['← →', '在可见标签间移动焦点（整条只占一个 Tab 站）'],
    ['Tab', '到「…」按钮，Enter 打开，↑ ↓ 选，Enter 切换'],
    ['Home / End', '到第一个 / 最后一个标签'],
    ['Enter / Space', '切换到聚焦的标签'],
    ['Alt+← / Alt+→', '把聚焦的标签往前 / 往后挪一位'],
    ['F2', '进改名'],
  ],
  guidance: {
    aliases: ['Document tabs', 'Editor tabs', 'Browser tabs', 'Workspace switcher'],
    use: [
      '多个工作区或布局之间切换，用户会新建、关闭、排序。',
      '标签多到放不下时，自动收进「…」；标签宽按字体预先算，单个最宽 200px。',
    ],
    avoid: ['固定的几个视图，用 tabs。', '站内导航，用 side-nav。'],
    a11y: [
      'role=tablist，每个标签是 role=tab，选中项带 aria-selected。',
      '读屏名取自标签文字；新建与「…」按钮的名字取自 createLabel、moreLabel。',
    ],
  },
} satisfies DocPage
