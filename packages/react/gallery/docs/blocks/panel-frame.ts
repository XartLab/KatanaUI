// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1060,
  id: 'panel-frame',
  group: 'blocks',
  cardHeight: 400,
  title: 'PanelFrame 面板壳',
  summary:
    '所有工作台面板共用的外框：标题栏（联动色点、标题、当前对象、工具条、右侧动作）、内容区、可折叠、焦点四角括号。面板自己不画边框与阴影。',
  exports: ['PanelFrame', 'PanelFrameHeader', 'PanelFrameBody'],
  props: [
    {
      part: 'PanelFrame',
      note: '其余属性透传给 section。拖动重排、关闭、右键菜单、改名由宿主接。',
      rows: [
        { name: 'focused', type: 'boolean', default: 'false', desc: '焦点面板：标题提亮，其余面板标题退后。' },
        {
          name: 'brackets',
          type: 'boolean',
          default: 'false',
          desc: '画四角括号（大屏模式的焦点面板；什么时候算大屏由宿主定）。',
        },
        { name: 'collapsed / defaultCollapsed', type: 'boolean', desc: '折叠：只剩标题栏。受控或自管。' },
        { name: 'onCollapsedChange', type: '(collapsed: boolean) => void', desc: '折叠状态变了。' },
        {
          name: 'classNames',
          type: 'Partial<Record<PanelFrameSlot, string>>',
          desc: '各部分额外挂的类名（宿主的旧类名钩子）。',
        },
      ],
    },
    {
      part: 'PanelFrameHeader',
      note: '其余属性（含 title 悬停提示、onDoubleClick、ref）展开到 header，宿主可以拿 ContextMenuTrigger asChild 包它。',
      rows: [
        { name: 'heading', type: 'ReactNode', desc: '标题（h2）。不传就没有标题行（空格子）。' },
        {
          name: 'headingHidden',
          type: 'boolean',
          default: 'false',
          desc: '标题只给读屏、不画出来（工具条占着标题栏时）。',
        },
        { name: 'object', type: 'ReactNode', desc: '标题后的当前对象（品种、过滤条件），等宽小字。' },
        {
          name: 'linkGroup',
          type: "'A' | 'B' | 'C' | 'D' | null",
          desc: '联动色点：给组名画那组的颜色；null 画熄灭的环；不传不画。',
        },
        {
          name: 'labels',
          type: '{ link?, collapse?, expand? }',
          desc: '色点的名字（有 linkGroup 时必填）、折叠按钮两态的名字（collapsible 时必填）；旧名 linkLabel / collapseLabel / expandLabel 留一个版本。',
        },
        { name: 'pinned', type: 'boolean', default: 'false', desc: '固定（不跟随联动）：色点变空心圆。' },
        { name: 'toolbar', type: 'ReactNode', desc: '标题后的局部工具条（Toolbar）。' },
        { name: 'actions', type: 'ReactNode', desc: '右侧动作槽（设置、最大化、关闭）；不超过三个，更多进设置。' },
        {
          name: 'collapsible',
          type: 'boolean',
          default: 'false',
          desc: '画折叠按钮（名字经 labels.collapse、labels.expand 传）。',
        },
      ],
    },
    {
      part: 'PanelFrameBody',
      note: '其余属性透传给 div（tabpanel 的 role、id 也走这里）。',
      rows: [
        {
          name: 'status',
          type: "'ready' | 'loading' | 'empty' | 'disconnected'",
          default: "'ready'",
          desc: 'ready 画 children；loading 画骨架；empty、disconnected 画空态（旧名 state 留一个版本）。',
        },
        { name: 'labels', type: '{ loading? }', desc: 'loading 时骨架的名字（读屏念；旧名 loadingLabel）。' },
        {
          name: 'view',
          type: '{ tag?, title, description?, actions? }',
          desc: 'empty、disconnected 时空态的文字与动作。',
        },
      ],
    },
  ],
  states: [
    '焦点：标题 ink-100，且在大屏下画四角括号；其余面板标题 ink-300。',
    '折叠：只剩 32 高的标题栏，内容区隐藏（不拆掉）。',
    '固定：联动色点变空心圆；无联动：熄灭的环。',
    '加载：内容区是骨架；未连接 / 空：空态，不画假数据。',
  ],
  donts: [
    '面板不要自己画边框、阴影，只用这个壳。',
    '标题栏不要放超过三个图标按钮。',
    '不要把拖动、关闭、工作区的逻辑写进壳里，经 props 与展开的属性接。',
  ],
  composition:
    'PanelFrame\n  PanelFrameHeader（折叠钮 · 联动色点 · 标题 · 对象 · 工具条 · 动作）\n  PanelFrameBody（children / 骨架 / EmptyState）',
  keys: [['Enter / Space', '折叠按钮：折叠或展开（Tab 进到按钮上）']],
  guidance: {
    aliases: ['Panel', 'Card', 'Widget frame', 'Window chrome'],
    use: ['工作区里每个面板的外壳：标题栏、折叠、联动色点。', '要统一面板的边框、焦点和折叠样子。'],
    avoid: ['页面内的普通分块，直接用间距与 separator。', '弹出的浮层，用 dialog 或 popover。'],
    a11y: [
      '外壳是 section，标题栏是 header。',
      '折叠按钮带 aria-expanded 与 aria-controls，读屏名随状态在 expandLabel / collapseLabel 间换。',
      '焦点四角括号是装饰，对读屏隐藏。',
    ],
  },
} satisfies DocPage
