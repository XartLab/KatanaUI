// SPDX-License-Identifier: MIT
// 组件文档站的目录与每页的文字（#1860）：只有数据，不引组件，单测（registry.test.ts）拿它跟 src/index.ts 的出口对账。
// 版式照 kobra.systems/components/<件名> 的结构（2026-11-14 读）：左侧目录按类分组，右侧一个组件一页，页上依次是预览、属性、组成、键盘。
// 属性表不手写（#1902）：页上只记「哪几个部件、各一句说明」（propParts），每个部件的自有属性由 pnpm docs:props 从 TS 类型与 JSDoc 生成到 props.generated.json；
// 继承来的 DOM / Radix 属性不逐条列，note 里写透传给谁。每页的「用法」是 usage/<页 id>.tsx：真实可运行的最小例子，页上渲染它也展示它的源码（Vite ?raw）。

import { FX2A_PAGES } from './fx2a-pages.ts'
import { FX2B_PAGES } from './fx2b-pages.ts'
import { FX3A_PAGES } from './fx3a-pages.ts'
import { FX3B_PAGES } from './fx3b-pages.ts'
import { ARC_TOOLS_PAGES } from './arc-tools-pages.ts'
import { SOURCED_NUMBER_PAGES } from './sourced-number-pages.ts'
import { CONTRIBUTION_PAGES } from './contribution-pages.ts'
import { MARGINAL_PLOT_PAGES } from './marginal-plot-page.ts'
import { SHEET_PAGES } from './sheet-pages.ts'

export type GroupId =
  | 'forms'
  | 'overlays'
  | 'layout'
  | 'layout-primitives'
  | 'readouts'
  | 'feedback'
  | 'motion'
  | 'ai'
  | 'quotes'
  | 'quant'
  | 'cn'
  | 'blocks'
  | 'decisions'

export const GROUPS: readonly { id: GroupId; title: string }[] = [
  { id: 'forms', title: '表单控件' },
  { id: 'overlays', title: '浮层' },
  { id: 'layout', title: '布局与导航' },
  { id: 'layout-primitives', title: '排版原语' },
  { id: 'readouts', title: '读数与状态' },
  { id: 'feedback', title: '反馈' },
  // 动效：文字进场、切换过场、背景与特效（多数照 SmoothUI 改，MIT）；信息流不只靠闪烁。
  { id: 'motion', title: '动效' },
  // AI：对话、推理、工具调用、审批、来源（交易里 AI 建议要人审，审批件是关键）。
  { id: 'ai', title: 'AI' },
  { id: 'quotes', title: '报价与行情' },
  { id: 'quant', title: '量化' },
  { id: 'cn', title: 'A 股' },
  { id: 'blocks', title: '积木' },
  { id: 'decisions', title: '设计决策' },
]

/** 旧的手写属性表（#1902 过渡：页上有 propParts 就不读它；三个并行 PR 合完后删，见 PR 说明）。 */
export type PropRow = { name: string; type: string; default?: string; desc: string }
export type PropTable = { part: string; note?: string; rows: readonly PropRow[] }
/** 一个部件的属性表：属性行读 props.generated.json 里 symbol（缺省为 part）那条；symbol 不是导出名（几个部件并写的标题）就只显示 note。 */
export type PropPart = { part: string; symbol?: string; note?: string }

export type DocPage = {
  /** 地址 `#/<id>`，也是预览容器的 data-gallery。 */
  id: string
  group: GroupId
  /** 设计系统包里预览卡的高度（px）：按预览摆出来的实际高度留，不留空白（ds-build 读；用 pnpm ds:build 后在卡里量）。 */
  cardHeight: number
  title: string
  summary: string
  /** 这一页覆盖的 `@katana-ui/react` 出口名（量化组的页是 `@katana-ui/react/quant` 的出口）（部件、变体函数、类名常量、钩子）。registry.test.ts 要求：出口与页一一对应。 */
  exports: readonly string[]
  /** 新：生成的属性表（优先）。 */
  propParts?: readonly PropPart[]
  /** 旧：手写属性表，只在没有 propParts 时读。 */
  props?: readonly PropTable[]
  /** 状态：每个状态一句，何时出现、长什么样（设计系统包的 README 与文档站都读它）。 */
  states: readonly string[]
  /** 不要怎么用：每条一句。 */
  donts: readonly string[]
  /** 组成：由哪几个导出的部件拼出来，缩进表示嵌套。 */
  composition: string
  /** 键盘：[键, 做什么]；没有键盘交互的件留空。 */
  keys: readonly (readonly [string, string])[]
}

/** 不是组件的出口：样式合并与焦点环的类名工具，不单独成页。 */
export const NON_COMPONENT_EXPORTS: readonly string[] = [
  'cn',
  'focusRing',
  'focusRingInset',
  'InlineOverlays',
  'LOADING_TIMEOUT_MS',
  // 全局的小工具，不是件：说明在「基础 → 中英排版开关」页（#250）。
  'installTruncationTitles',
  // 换主题不闪（#460）：说明在「基础 → 主题」页。
  'installThemeRestyle',
  'RESTYLE_ATTRIBUTES',
  'RESTYLING',
]

export const PAGES: readonly DocPage[] = [
  {
    id: 'button',
    group: 'forms',
    cardHeight: 350,
    title: 'Button 按钮',
    summary:
      '30 高的默认按钮，六种变体与三种尺寸；悬停提亮、按下下沉 2px 且顶边高光消失（松开 snappy 回弹，共用 theme/press.css），禁用降到 45% 不透明度。颜色只读 actionable（bold = primary、subtle = icon、negative = danger）、content、separable、focused 这几类 characteristic，高度与内距读密度（data-density 的 size-base、size-row、spacing-*）；「主题 × 密度」那三行在 high、medium、low 下各摆一遍。',
    exports: ['Button', 'buttonVariants'],
    propParts: [
      {
        part: 'Button',
        note: '其余属性透传给原生 button；type 默认 button，放进表单不会误提交。pending：动作进行中，满 300ms 才在原地出转圈（出了至少留 500ms），字与宽度不变，期间再按无效但仍可聚焦，aria-busy=true；spinIcon 配 pending，按钮自己的图标就是动作（刷新、同步）时转它自己，至少一整圈、停在整圈上。',
      },
      { part: 'buttonVariants', note: '返回类名的函数，给不是 button 的元素画成按钮（包着文件输入的 label 之类）。' },
    ],
    states: [
      '默认：4% 白底 8% 白边，悬停提亮，按下下沉 2px、顶边 1px 高光消失（--press-sink、--shadow-press-highlight），松开走 snappy 回弹；ghost 只沉不画高光，icon 与 link 不沉。',
      '尺寸：md（默认，30 高）、sm（26 高、圆角 8、字 11 粗 600）、icon（28 见方，只放图标）；旧名 size="default" 等于 md。',
      '禁用：45% 不透明度，不响应指针。',
      '进行中（pending）：满 300ms 才出一个小环（有字的按钮画在左内边距里，图标按钮里换掉原图标），出了至少留 500ms；字与宽度不变，不灰，aria-busy，再按无效但键盘与读屏仍能到；300ms 内结束的不出转圈。',
      '焦点：键盘 Tab 到时画 focus-ring 的外框。',
      'effect（改自 SmoothUI，MIT）：magnetic 指针靠近时按钮朝它偏、离开弹回；dot-morph 前面一颗点悬停时拉成竖条；clip-corners 四个角切掉、悬停时切口变大。三种只在有精确指针的设备上动。',
    ],
    donts: [
      '不要在一个区域放两个主要按钮。',
      '图标按钮必须带 aria-label。',
      '不要用颜色以外没有字的危险按钮。',
      'effect 一个界面里最多给一两个主操作用，不要成排；dot-morph 不能与 asChild 同用。',
      '不要在按钮转圈的同时再盖整页遮罩或顶部进度条：一次等待只留一个指示。',
    ],
    composition: 'Button',
    keys: [
      ['Tab', '聚焦，焦点环 2px'],
      ['Enter / Space', '触发点击'],
    ],
  },
  {
    id: 'input',
    group: 'forms',
    cardHeight: 62,
    title: 'Input 输入框',
    summary:
      '单行文本框：30 高（sm 26 高），4% 白底 8% 白边；聚焦边变亮，禁用降到 45%。可选 floatingLabel：标签从框里升到框上。',
    exports: ['Input', 'inputVariants'],
    propParts: [
      {
        part: 'Input',
        note: '其余属性透传给原生 input；type 默认 text。caption / unit / align / wrapperClassName 见属性表与状态。',
      },
      { part: 'inputVariants', note: '返回类名的函数，给 textarea 等非 input 元素用。' },
    ],
    states: [
      '默认、有值、禁用。',
      '尺寸：md（默认，30 高）、sm（26 高，字 12）；旧名 size="default" 等于 md。',
      'aria-invalid 时边框变危险色。',
      '焦点：边框提亮（focus-ring）。',
      'caption / unit / align：框内左边的标签、右边的单位、值靠右（下单面板的数字框，#104）。外面一个有边有底的框，里面的 input 去掉自己的边与底；焦点、无效、禁用都画在外框上。caption 传字串就是这个输入框的 label，传节点（如填法下拉）原样画、读屏名自己给；wrapperClassName 调外框（如高度）。',
      'floatingLabel：标签静止时盖在框里，聚焦或有内容时缩小升到框上面一条 14px 的留白里（改自 SmoothUI float-input，MIT）。',
    ],
    donts: [
      '不要不带 label 就放出去。',
      '不要在占位符里放必须读的信息。',
      '用 floatingLabel 时 placeholder 不显示，提示写进标签或说明。',
    ],
    composition: 'Input',
    keys: [['Tab', '聚焦；聚焦时边框提亮']],
  },
  {
    id: 'select',
    group: 'forms',
    cardHeight: 234,
    title: 'Select 下拉',
    summary: '单选下拉：触发器 30 高，列表贴在触发器下面（不盖住当前项），当前项加粗。',
    exports: [
      'Select',
      'SelectArrow',
      'SelectContent',
      'SelectItem',
      'SelectTrigger',
      'SelectValue',
      'selectItemClass',
      'selectTriggerVariants',
    ],
    propParts: [
      { part: 'Select', note: '其余属性透传给 Radix Select.Root。' },
      { part: 'SelectTrigger', note: '其余属性透传给 Radix Select.Trigger。没有可见文字时要给 aria-label。' },
      { part: 'SelectValue', note: '其余属性透传给 Radix Select.Value。' },
      { part: 'SelectItem', note: '其余属性透传给 Radix Select.Item。' },
      { part: 'SelectContent', note: '其余属性透传给 Radix Select.Content。位置固定在触发器下方，偏移 2px。' },
      { part: 'SelectArrow', note: '触发器右边的小箭头，自己拼触发器时用。' },
      {
        part: 'selectTriggerVariants / selectItemClass',
        symbol: 'selectTriggerVariants',
        note: '触发器与列表项的类名，MultiSelect 与应用里别的下拉用它们跟单选下拉长一个样。',
      },
    ],
    states: ['默认、已选、未选（占位）、禁用。', '展开：列表项左侧留一列放勾；当前项加粗。'],
    donts: [
      '不要把可以直接点的两三个选项藏进下拉。',
      '选项多到要找（十几项以上）用 Combobox，能搜。',
      '要选多个用 MultiSelect，不要拿单选下拉连选几次。',
    ],
    composition: 'Select\n  SelectTrigger\n    SelectValue\n    SelectArrow\n  SelectContent\n    SelectItem',
    keys: [
      ['Enter / Space / ↓', '在触发器上打开列表'],
      ['↑ ↓', '在项之间走'],
      ['Enter', '选中并收起'],
      ['Esc', '收起，焦点回触发器'],
      ['打字', '跳到以它开头的项'],
    ],
  },
  {
    id: 'multi-select',
    group: 'forms',
    cardHeight: 62,
    title: 'MultiSelect 多选下拉',
    summary: '触发器写已选项的名字，列表项前面一列勾；点一项只切这一项，列表不收。由 Popover 加勾选组出来。',
    exports: ['MultiSelect'],
    propParts: [
      {
        part: 'MultiSelect',
        note: '选项、已选值、文案全由调用方传；列表是 Radix Popover，点一项只切这一项、不收起。',
      },
    ],
    states: [
      '一个都没选：写 empty。',
      '已选若干：按选项的顺序写名字，separator 隔开。',
      '点一项只切这一项，列表不收。',
    ],
    donts: [
      '不要在包里写死分隔符与空态文案，由调用方传。',
      '只能选一个时用 Select。',
      '已选很多时触发器会截断，选项多于十几项用可搜索的 Combobox（多选）。',
    ],
    composition: 'MultiSelect（内部：Popover + PopoverTrigger + PopoverContent，列表项为 role=option）',
    keys: [
      ['Enter / Space / ↓', '在触发器上打开；焦点落在第一个已选项'],
      ['↑ ↓', '在项之间走，首尾相接'],
      ['Home / End', '跳到首项、末项'],
      ['Space / Enter', '切换当前项'],
      ['打字', '跳到以它开头的项'],
      ['Esc', '收起，焦点回触发器'],
    ],
  },
  {
    id: 'checkbox',
    group: 'forms',
    cardHeight: 48,
    title: 'Checkbox 勾选',
    summary:
      '14px 凹陷方框；选中后中心一块 6px 方块，框换亮中性底，符号弹进来。半选画 2px 横杠。可选 indicator="check"：一笔写出来的勾（改自 SmoothUI，MIT）。',
    exports: ['Checkbox'],
    propParts: [{ part: 'Checkbox', note: '其余属性透传给 UI SDK Checkbox。' }],
    states: [
      '未勾、已勾、半选（indeterminate）、禁用、禁用已勾、错误（aria-invalid）。',
      'indicator="check"：勾的路径从头画到尾，半选画横杠。',
    ],
    donts: [
      '不要让勾选框单独承载状态而不带文字。',
      '不要用勾选框做立刻生效的开关（那是 Switch），勾选框配「保存 / 应用」。',
      '半选只给「部分子项已勾」的父项用，不要拿它表示「未知」。',
    ],
    composition: 'Checkbox',
    keys: [
      ['Tab', '聚焦'],
      ['Space', '翻转选中'],
    ],
  },
  {
    id: 'switch',
    group: 'forms',
    cardHeight: 60,
    title: 'Switch 开关',
    summary: '34 × 18 的轨道画在 40 × 28 的布局盒里；开时轨道换强调色，圆钮挪过去。',
    exports: ['Switch'],
    propParts: [{ part: 'Switch', note: '其余属性透传给 UI SDK Switch。' }],
    states: [
      '关：10% 白轨道 + 9% 白内描边，圆钮 ink-300（--k-selectable-track-* / -thumb-background）。',
      '开：轨道换实心亮中性（--k-selectable-bold-background-selected），圆钮换深色并滑 16px（snappy）。',
      '悬停：关时轨道提到 18% 白，开时实心降到 ink-200。',
      '禁用关、禁用开：45% 不透明度，不响应指针。',
    ],
    donts: [
      '不要用开关做「提交」这类一次性动作。',
      '不要把开关放进要点「保存」才生效的表单里，那用 Checkbox。',
      '标签写开着时的意思（「显示成交量」），不要写成问句或「开 / 关」。',
    ],
    composition: 'Switch',
    keys: [
      ['Tab', '聚焦'],
      ['Space / Enter', '翻转'],
    ],
  },
  {
    id: 'toggle-group',
    group: 'forms',
    cardHeight: 66,
    title: 'ToggleGroup 分段',
    summary: '一组互斥的按钮，选中块是一块跟着滑的底（弹簧）。default 是设置页样式，sm 是工具条样式。',
    exports: ['ToggleGroup', 'ToggleGroupItem', 'toggleGroupVariants', 'toggleItemVariants'],
    propParts: [
      {
        part: 'ToggleGroup',
        note: '其余属性透传给 Radix ToggleGroup.Root。单选语义：点已选中的项不会取消。fullWidth、split 见状态。',
      },
      { part: 'ToggleGroupItem', note: '其余属性透传给 Radix ToggleGroup.Item。split 组里用 tone 给选中项涨跌色。' },
      {
        part: 'toggleGroupVariants / toggleItemVariants',
        symbol: 'toggleGroupVariants',
        note: '外壳与按钮的类名函数。',
      },
    ],
    states: [
      '选中、未选、禁用项。',
      'size：md（默认，有边框、按钮 24 高、选中 700）与 sm（工具条：无边框、选中块随选中项滑动）；旧名 variant 留一个版本。',
      'fullWidth：撑满整行，各项等分宽度（开仓 / 平仓这类两三项的整宽分段，#104）。',
      'split：各项分开成钮、自带边、项间 4px；选中整格填色，没有滑块。配合 ToggleGroupItem 的 tone（up 取 --pnl-up、down 取 --pnl-down，随主题红涨绿跌）做买卖开关。',
      '键盘 Tab 到每个按钮，Space 或 Enter 选中。',
    ],
    donts: [
      '超过五项换 Select。',
      '不要拿它切换页面内容，那是 Tabs。',
      '不要一组里混着文字项与纯图标项；纯图标项各自要 aria-label。',
    ],
    composition: 'ToggleGroup\n  ToggleGroupItem',
    keys: [
      ['Tab', '每个按钮都是停靠点（不是方向键走的一组）'],
      ['Space / Enter', '选中这一项'],
    ],
  },
  {
    id: 'chip-group',
    group: 'forms',
    cardHeight: 135,
    title: 'ChipGroup 芯片组',
    summary:
      '分面筛选用的一排可开关小标签：多选或单选，可带命中数与清除钮。筛选器、自选分组的快速过滤用它。功能参照 Arc，实现原创。',
    exports: ['ChipGroup'],
    props: [
      {
        part: 'ChipGroup',
        note: '每个芯片是 aria-pressed 的开关，整组 role=group；底座是 UI SDK ToggleGroup。受控：value 与 onValueChange。',
        rows: [
          {
            name: 'items',
            type: '{ value: string; label: string; count?: number; disabled?: boolean }[]',
            desc: '芯片：count 是命中数，写在字右边（等宽数字），由调用方算好。',
          },
          { name: 'value', type: 'string[]', desc: '选中的 value。' },
          { name: 'onValueChange', type: '(value: string[]) => void', desc: '选中项变了。' },
          { name: 'label', type: 'string', desc: '整组的读屏名。' },
          {
            name: 'selection',
            type: "'multiple' | 'single'",
            default: "'multiple'",
            desc: 'single 最多选一个，点已选的就取消（取消 = 不筛）。',
          },
          {
            name: 'labels',
            type: 'ChipGroupLabels',
            desc: '{ clear? }：给了 clear，有选中项时末尾出现清除钮，读屏名与提示用它。旧名 clearLabel 留一个版本（@deprecated）。',
          },
        ],
      },
    ],
    states: [
      '芯片前的小记号（ChipItem.lead，#434）：强度格、色点这类装饰，读屏不读；标签照旧截断。',
      '未选：3% 白底 7% 白边（同按钮的 actionable）。',
      '选中：实心浅底深字（同分段切换）。',
      '禁用：降到 35% 不透明度。',
      '有选中项且给了 labels.clear：末尾出现 ×。',
      '超长标签：芯片最宽 16em（12px 字约 16 个汉字，--k-chip-max-width 可改），也不超过一排的宽；字省略号截断，数量不缩，悬停 title 与读屏名都是全名。',
    ],
    donts: [
      '不要拿它当导航：它筛数据，不换页面。',
      '选项很多（几十个）时用 MultiSelect 或 Combobox，别摆成一面芯片墙。',
      '命中数由调用方算：件不碰数据。',
    ],
    composition: 'ChipGroup\n  ToggleGroup（UI SDK，multiple）\n    Item × n（字 + 命中数）\n  button.k-chip-clear',
    keys: [
      ['← →', '在芯片间移动焦点'],
      ['Space / Enter', '切换焦点所在的芯片'],
      ['Tab', '进出整组（组内只停一个）'],
    ],
  },
  {
    id: 'slider',
    group: 'forms',
    cardHeight: 60,
    title: 'Slider 滑块',
    summary:
      '凹槽轨 + 点阵填充 + 圆把手；拖动跟手，松手 settle 弹簧吸附到步进，按住时把手放大到 1.12（改自 SmoothUI，MIT）；一个值或一段范围。',
    exports: ['Slider'],
    propParts: [{ part: 'Slider', note: '其余属性透传给 Radix Slider.Root。只做横向，受控。' }],
    states: ['单值、区间、禁用。', '键盘 ← → 走一格。', '按住或拖动：把手放大 1.12，松手弹回。'],
    donts: [
      '滑钮必须有 thumbLabels。',
      '要输入精确值（价格、数量）时旁边配 NumberInput，别只给滑杆。',
      '区间的两个把手不要叠在一起还用同一个名字，读屏分不清。',
    ],
    composition: 'Slider',
    keys: [
      ['← →', '走一个步进'],
      ['Home / End', '跳到最小、最大'],
      ['PageUp / PageDown', '走十个步进'],
    ],
  },
  {
    id: 'tooltip',
    group: 'overlays',
    cardHeight: 152,
    title: 'Tooltip 提示',
    summary: '悬停或聚焦时出现的短说明，从触发处轻升；悬停停 500ms 才出，出了以后 400ms 内移到邻居立即出。',
    exports: ['Tooltip', 'TooltipContent', 'TooltipProvider', 'TooltipTrigger', 'tooltipContentClass'],
    propParts: [
      {
        part: 'TooltipProvider',
        note: '悬停时间在这里统一：delayDuration 默认 500，skipDelayDuration 默认 400（导出为 TOOLTIP_DELAY_MS、TOOLTIP_SKIP_MS）；其余属性透传给 Radix Tooltip.Provider。',
      },
      { part: 'Tooltip', note: '其余属性透传给 Radix Tooltip.Root。' },
      { part: 'TooltipTrigger', note: '其余属性透传给 Radix Tooltip.Trigger。用 asChild 套在按钮上。' },
      { part: 'TooltipContent', note: '其余属性透传给 Radix Tooltip.Content。' },
      { part: 'tooltipContentClass', note: '提示的皮肤类名，应用里自己定位的提示（图表悬停）借它长一个样。' },
    ],
    states: [
      '触发器静止；悬停停满 500ms 浮出提示；聚焦立即浮出。',
      '出过提示以后 400ms 内移到邻居：立即出、原地换字；离开超过 400ms 再进，重新等 500ms。按下触发器就收，指针离开前不再出。',
      '浮出：最深底 + 1px 分隔线色边 + --k-overlay-tooltip-shadow，没有小箭头。',
      '内容里有键帽（.k-kbd）：压成实心浅色块，字用最深底色。',
      '移开或 Esc：直接消失，不播退场动画（#1849）。',
    ],
    donts: ['提示里不放可点的东西，要放用 Popover。', '重要的信息不要只放在提示里。'],
    composition: 'TooltipProvider\n  Tooltip\n    TooltipTrigger\n    TooltipContent',
    keys: [
      ['Tab', '聚焦触发器时出现'],
      ['Esc', '收起'],
    ],
  },
  {
    id: 'popover',
    group: 'overlays',
    cardHeight: 234,
    title: 'Popover 弹层',
    summary:
      '点触发器打开的一块浮层，跟菜单同一块材质；三种皮肤：panel（带内边的面板）、menu（菜单容器）、bare（只给定位）。',
    exports: [
      'Popover',
      'PopoverAnchor',
      'PopoverClose',
      'PopoverContent',
      'PopoverDescription',
      'PopoverHeader',
      'PopoverTitle',
      'PopoverTrigger',
      'useHoverOpen',
    ],
    propParts: [
      { part: 'Popover', note: '其余属性透传给 Radix Popover.Root。' },
      { part: 'PopoverContent', note: '其余属性透传给 Radix Popover.Content。' },
      {
        part: 'PopoverTrigger / PopoverAnchor / PopoverClose',
        symbol: 'PopoverTrigger',
        note: '透传 Radix 同名部件；Anchor 用来把弹层定位在触发器以外的元素上。',
      },
      {
        part: 'PopoverHeader / PopoverTitle / PopoverDescription',
        symbol: 'PopoverHeader',
        note: '面板里的标题区，纯排版。',
      },
      {
        part: 'useHoverOpen',
        note: 'Radix 没有悬停打开，这个钩子补上：返回 open、setOpen 与挂在触发器和内容上的 hover 事件。',
      },
    ],
    states: ['收起；打开后焦点落进去，Esc 收起并还回焦点。', '三种皮肤：panel、menu、bare。'],
    donts: [
      '不要在弹层里再开弹层。',
      '只读的说明用 Tooltip 或 HoverCard，不要用 Popover。',
      '要打断用户、必须裁决的事用 Dialog。',
    ],
    composition:
      'Popover\n  PopoverTrigger\n  PopoverContent\n    PopoverHeader\n      PopoverTitle\n      PopoverDescription\n    PopoverClose',
    keys: [
      ['Enter / Space', '在触发器上打开'],
      ['Tab', '焦点在弹层里循环'],
      ['Esc', '收起，焦点回触发器'],
    ],
  },
  {
    id: 'dialog',
    group: 'overlays',
    cardHeight: 334,
    title: 'Dialog 对话框',
    summary: '模态对话框，560 宽，从下方升起。由代码打开（没有触发器）的对话框，关闭后焦点回到打开前的元素。',
    exports: [
      'Dialog',
      'DialogBody',
      'DialogClose',
      'DialogContent',
      'DialogDescription',
      'DialogFooter',
      'DialogHeader',
      'DialogOverlay',
      'DialogPortal',
      'DialogTitle',
      'DialogTrigger',
    ],
    propParts: [
      { part: 'Dialog', note: '其余属性透传给 Radix Dialog.Root。' },
      { part: 'DialogContent', note: '其余属性透传给 Radix Dialog.Content。' },
      { part: 'DialogTitle', note: '其余属性透传给 Radix Dialog.Title。' },
      {
        part: 'DialogHeader / DialogBody / DialogFooter',
        symbol: 'DialogHeader',
        note: '标题栏（50 高）、正文、按钮栏，纯排版。',
      },
      {
        part: 'DialogTrigger / DialogClose / DialogDescription / DialogPortal / DialogOverlay',
        symbol: 'DialogTrigger',
        note: '透传 Radix 同名部件。',
      },
    ],
    states: [
      '收起；打开后焦点圈在对话框里，Esc 关闭并还回焦点。',
      '打开：surface-raised 底、9% 白边（--k-overlay-dialog-borderColor）、--k-overlay-dialog-shadow，背后压一层遮罩。',
      '头脚：标题栏 50 高、按钮栏上下各一道 5% 白分隔（--k-separable-subtle-borderColor）；正文太长时只滚正文。',
      '确认类（.k-dlg.confirm）：边换成 line-200。',
    ],
    donts: ['不要用对话框放不重要的通知。', '对话框必须有标题。'],
    composition:
      'Dialog\n  DialogTrigger\n  DialogContent\n    DialogHeader\n      DialogTitle\n    DialogBody\n      DialogDescription\n    DialogFooter\n      DialogClose',
    keys: [
      ['Esc', '关闭，焦点回到打开前的元素'],
      ['Tab / Shift+Tab', '焦点在对话框里循环，不出去'],
    ],
  },
  {
    id: 'alert-dialog',
    group: 'overlays',
    cardHeight: 334,
    title: 'AlertDialog 确认对话框',
    summary:
      '要用户明确选一个才关的对话框：平仓、撤单、删除这类不能撤回的事。点背板不关，打开时焦点落在「取消」，Esc 关掉（不点任何钮）；样子同 Dialog，Console 下边粗一档。',
    exports: [
      'AlertDialog',
      'AlertDialogAction',
      'AlertDialogBody',
      'AlertDialogCancel',
      'AlertDialogContent',
      'AlertDialogDescription',
      'AlertDialogFooter',
      'AlertDialogHeader',
      'AlertDialogOverlay',
      'AlertDialogPortal',
      'AlertDialogTitle',
      'AlertDialogTrigger',
    ],
    propParts: [
      { part: 'AlertDialog', note: '其余属性透传给 Radix AlertDialog.Root。' },
      {
        part: 'AlertDialogContent',
        note: 'size：default 560 宽（同 Dialog）、sm 320 宽（一句话说得清的确认）。其余属性透传给 Radix AlertDialog.Content。',
      },
      {
        part: 'AlertDialogAction',
        note: 'variant：primary（默认）、danger（不能撤回的）、default。画成 Button，点了关闭。',
      },
      {
        part: 'AlertDialogCancel',
        note: '画成 Button；打开时焦点在它上面。Esc 关掉但不点它，取消要做的事写在 AlertDialog 的 onOpenChange 里。',
      },
      {
        part: 'AlertDialogHeader / AlertDialogBody / AlertDialogFooter',
        symbol: 'AlertDialogHeader',
        note: '标题栏（50 高）、正文、按钮栏，纯排版，同 Dialog。',
      },
      {
        part: 'AlertDialogTrigger / AlertDialogTitle / AlertDialogDescription / AlertDialogPortal / AlertDialogOverlay',
        symbol: 'AlertDialogTrigger',
        note: '透传 Radix 同名部件。',
      },
    ],
    states: [
      '收起；打开后焦点落在「取消」，圈在对话框里；关闭后焦点回触发器，没有触发器时回到打开前的元素。',
      '打开：同 Dialog 的底、阴影与升起动效；Console 下边换成粗一档的分隔色（--k-separable-bold-borderColor），Graphite 下同其它浮层是玻璃边。',
      '点背板不关：只有「取消」「确认」与 Esc 能关。',
    ],
    donts: [
      '能撤回的操作不要用确认对话框，直接做并给撤销。',
      '按钮写动作本身（「平仓」「删除」），不要写「确定」「是」。',
      '要填表、要多步的用 Dialog。',
    ],
    composition:
      'AlertDialog\n  AlertDialogTrigger\n  AlertDialogContent\n    AlertDialogHeader\n      AlertDialogTitle\n    AlertDialogBody\n      AlertDialogDescription\n    AlertDialogFooter\n      AlertDialogCancel\n      AlertDialogAction',
    keys: [
      ['Esc', '关闭（不点任何钮，只触发 onOpenChange(false)），焦点回到打开前的元素'],
      ['Tab / Shift+Tab', '焦点在「取消」与「确认」之间循环，不出去'],
      ['Enter / Space', '按下拿着焦点的钮'],
    ],
  },
  {
    id: 'dropdown-menu',
    group: 'overlays',
    cardHeight: 314,
    title: 'DropdownMenu 下拉菜单',
    summary: '点触发器打开的菜单：普通项、勾选项、单选项、分组标题、分隔线、快捷键提示，二级菜单最多一层。',
    exports: [
      'DropdownMenu',
      'DropdownMenuCheckboxItem',
      'DropdownMenuContent',
      'DropdownMenuGroup',
      'DropdownMenuItem',
      'DropdownMenuLabel',
      'DropdownMenuPortal',
      'DropdownMenuRadioGroup',
      'DropdownMenuRadioItem',
      'DropdownMenuSeparator',
      'DropdownMenuShortcut',
      'DropdownMenuSub',
      'DropdownMenuSubContent',
      'DropdownMenuSubTrigger',
      'DropdownMenuTrigger',
      'MenuCheckColumn',
      'MenuItemHint',
      'MenuItemIcon',
      'MenuItemLabel',
      'menuContainerClass',
      'menuRowClass',
      'menuSeparatorClass',
      'useMenuParts',
    ],
    propParts: [
      {
        part: 'DropdownMenu / DropdownMenuTrigger / DropdownMenuContent',
        symbol: 'DropdownMenu',
        note: '其余属性透传给 Radix DropdownMenu 的同名部件。',
      },
      { part: 'DropdownMenuItem', note: '其余属性透传给 Radix DropdownMenu.Item。' },
      {
        part: 'DropdownMenuCheckboxItem / DropdownMenuRadioGroup / DropdownMenuRadioItem',
        symbol: 'DropdownMenuCheckboxItem',
        note: '勾选项与单选组，透传 Radix 同名部件（checked / onCheckedChange、value / onValueChange）。',
      },
      {
        part: 'DropdownMenuSub / DropdownMenuSubTrigger / DropdownMenuSubContent',
        symbol: 'DropdownMenuSub',
        note: '二级菜单。悬停 220ms 开；安全三角：斜着朝二级走时路过下一行不换不闪，停在三角里最多护 1.2s；滑出 360ms 才收。',
      },
      {
        part: 'DropdownMenuLabel / DropdownMenuSeparator / DropdownMenuShortcut / DropdownMenuGroup / DropdownMenuPortal',
        symbol: 'DropdownMenuLabel',
        note: '分组标题、分隔线、快捷键提示（右对齐）、分组、传送门。',
      },
      {
        part: 'menuContainerClass / menuRowClass / menuSeparatorClass',
        symbol: 'menuContainerClass',
        note: '菜单容器、行、分隔线的类名，别的浮层（Popover 的 menu 皮肤、应用里的菜单）借它们长一个样。',
      },
      {
        part: 'useMenuParts / MenuCheckColumn / MenuItemIcon / MenuItemLabel / MenuItemHint',
        symbol: 'useMenuParts',
        note: '行内的对齐列：勾选列、图标、文字、右侧提示；useMenuParts 让同一份菜单内容既能画在下拉菜单里也能画在右键菜单里。',
      },
    ],
    states: ['行：默认、悬停、禁用、危险。', '勾选行左侧占一列放勾。'],
    donts: [
      '菜单项不超过一屏，更长的换命令面板。',
      '不要拿它选表单里的一个值，那是 Select。',
      '二级菜单不要超过一层。',
    ],
    composition:
      'DropdownMenu\n  DropdownMenuTrigger\n  DropdownMenuContent\n    DropdownMenuLabel\n    DropdownMenuItem（含 DropdownMenuShortcut）\n    DropdownMenuSeparator\n    DropdownMenuCheckboxItem\n    DropdownMenuRadioGroup\n      DropdownMenuRadioItem\n    DropdownMenuSub\n      DropdownMenuSubTrigger\n      DropdownMenuSubContent',
    keys: [
      ['Enter / Space / ↓', '在触发器上打开'],
      ['↑ ↓', '在项之间走'],
      ['Enter / Space', '选中'],
      ['→', '在二级菜单的触发行上打开二级'],
      ['←', '收起二级，回到触发行'],
      ['Esc', '收起当前一层'],
    ],
  },
  {
    id: 'context-menu',
    group: 'overlays',
    cardHeight: 322,
    title: 'ContextMenu 右键菜单',
    summary: '在区域上右键打开，行与皮肤同下拉菜单；Esc 只关最里面一层。',
    exports: [
      'ContextMenu',
      'ContextMenuCheckboxItem',
      'ContextMenuContent',
      'ContextMenuGroup',
      'ContextMenuItem',
      'ContextMenuLabel',
      'ContextMenuPortal',
      'ContextMenuRadioGroup',
      'ContextMenuRadioItem',
      'ContextMenuSeparator',
      'ContextMenuShortcut',
      'ContextMenuSub',
      'ContextMenuSubContent',
      'ContextMenuSubTrigger',
      'ContextMenuTrigger',
    ],
    propParts: [
      {
        part: 'ContextMenu / ContextMenuTrigger / ContextMenuContent',
        symbol: 'ContextMenu',
        note: '其余属性透传给 Radix ContextMenu 的同名部件。触发器常用 asChild 套在要响应右键的元素上。',
      },
      { part: 'ContextMenuItem', note: '其余属性透传给 Radix ContextMenu.Item。' },
      { part: '其余部件', note: '与 DropdownMenu 的同名部件一一对应，属性也相同。' },
    ],
    states: ['行：默认、悬停、禁用、危险。', '勾选行左侧占一列放勾。'],
    donts: ['菜单项不超过一屏，更长的换命令面板。', '常用动作也要有按钮入口，不只放在右键里。'],
    composition:
      'ContextMenu\n  ContextMenuTrigger\n  ContextMenuContent\n    ContextMenuLabel\n    ContextMenuItem（含 ContextMenuShortcut）\n    ContextMenuSeparator\n    ContextMenuCheckboxItem\n    ContextMenuSub\n      ContextMenuSubTrigger\n      ContextMenuSubContent',
    keys: [
      ['右键', '在触发区域上打开'],
      ['↑ ↓', '在项之间走'],
      ['→ / ←', '开、关二级菜单'],
      ['Esc', '只关最里面一层；再按关整个菜单'],
    ],
  },
  {
    id: 'tabs',
    group: 'layout',
    cardHeight: 90,
    title: 'Tabs 页签',
    summary: '页签的选中块是一块跟着滑的底（弹簧）；default 是药丸底，line 是下划线。',
    exports: ['Tabs', 'TabsContent', 'TabsList', 'TabsTrigger', 'tabsListVariants'],
    propParts: [
      { part: 'Tabs', note: '其余属性透传给 UI SDK Tabs。' },
      { part: 'TabsList', note: '其余属性透传给 UI SDK TabsList。tabsListVariants 是它的类名函数。' },
      { part: 'TabsTrigger', note: '其余属性透传给 UI SDK TabsTab。' },
      { part: 'TabsContent', note: '其余属性透传给 UI SDK TabsPanel。' },
    ],
    states: [
      '选中、未选、禁用页签。',
      '默认（药丸底）与 line（文字页签、当前项下划线，下单面板的委托类型就用它；只有文字，不带底块）两种样式。',
    ],
    donts: [
      '页签名保持短，一行放得下。',
      '只切换一个值、不换内容时用 ToggleGroup。',
      '页签多到放不下时不要折两行，收进下拉或改导航。',
    ],
    composition: 'Tabs\n  TabsList\n    TabsTrigger\n  TabsContent',
    keys: [
      ['← →', '在页签间走并选中'],
      ['Home / End', '跳到首、末页签'],
      ['Tab', '从页签列表跳进当前内容'],
    ],
  },
  {
    id: 'accordion',
    group: 'layout',
    cardHeight: 135,
    title: 'Accordion 折叠',
    summary: '一组可展开收起的标题与内容；展开时高度从 0 长出来。',
    exports: ['Accordion', 'AccordionContent', 'AccordionItem', 'AccordionTrigger'],
    propParts: [
      { part: 'Accordion', note: '其余属性透传给 UI SDK Accordion。' },
      { part: 'AccordionItem', note: '其余属性透传给 UI SDK AccordionItem。' },
      {
        part: 'AccordionTrigger / AccordionContent',
        symbol: 'AccordionTrigger',
        note: '标题行（带箭头）与展开的内容，透传 UI SDK 同名部件。',
      },
    ],
    states: ['展开、收起。', '键盘 ↑ ↓ 在标题间走，Enter 或 Space 展开。'],
    donts: [
      '不要把用户必须读的内容收起来。',
      '只有一段可收起时用 Collapsible。',
      '标题里不放按钮或链接，整行就是展开的触发。',
    ],
    composition: 'Accordion\n  AccordionItem\n    AccordionTrigger\n    AccordionContent',
    keys: [
      ['Enter / Space', '展开或收起'],
      ['↑ ↓', '在标题之间走'],
      ['Home / End', '跳到首、末标题'],
    ],
  },
  {
    id: 'led',
    group: 'readouts',
    cardHeight: 142,
    title: 'Led 状态灯',
    summary: '8px 的 StatusLED：默认熄灭，只表达真实状态；必须配文字或读屏名，不单靠颜色说话。',
    exports: ['Led', 'LINK_GROUPS'],
    propParts: [
      { part: 'Led', note: '一个 role=img 的 span，名字是 label。' },
      { part: 'LINK_GROUPS', note: '联动组名的列表 A、B、C、D；组的颜色是 token link-a 到 link-d。' },
    ],
    states: [
      'tone（SeverityExt）：off / neutral 熄灭（默认），accent 亮强调色，ok、warn、danger 亮状态色；联动组按组色。旧的 state（on 等于 accent）留一个版本。',
      '空心、小号两种形态；无文字的灯必须带读屏名。',
      '状态变了在灯外闪一圈：变坏（warn、danger）用警示闪，变好用涨色闪。',
    ],
    donts: [
      '不要拿它当装饰：只表达真实状态。',
      '不要单靠颜色说话，旁边要有文字或读屏名。',
      '联动组 A-D 的颜色取自 Graphite 信号色（赭、粉红、绿、琥珀），四组互相区分、都不用强调蓝 accent。',
    ],
    composition: 'Led',
    keys: [],
  },
  {
    id: 'freshness-badge',
    group: 'readouts',
    cardHeight: 150,
    title: 'FreshnessBadge 新鲜度徽标',
    summary:
      '格头、面板工具条上的一枚小灯加一段读数（「3 秒前」）：这一路数据还新不新鲜。五种状态，悬停或聚焦出详情（来源、刷新周期、最近成功、最近错误），点一下或 Enter / Space 请调用方重新取数。20 高、micro 字号等宽数字。搬自 KATANAview #2722。',
    exports: ['FreshnessBadge', 'FRESHNESS_STATES', 'freshnessTone', 'useNow', 'NOW_TICK_MS'],
    propParts: [
      {
        part: 'FreshnessBadge',
        note: '只管画：状态、读数、详情都由调用方算好传进来，阈值（多久算延迟、停更）也是调用方定，件不内置秒数。不给 onReload 是只读的：仍可聚焦（能读详情），aria-disabled。',
      },
      { part: 'FRESHNESS_STATES', note: '五种状态的列表：live、delayed、stalled、closed、waiting。' },
      {
        part: 'freshnessTone',
        note: '状态对灯的语气（SeverityExt）：live ok、delayed warn、stalled danger、closed 与 waiting off。',
      },
      {
        part: 'useNow(intervalMs?, clock?)',
        symbol: 'useNow',
        note: '「现在」每 intervalMs（默认 1000）走一格，跳点对齐到整秒；只让调用它的件重画。标签页隐藏时停，回来马上走一格。clock 默认 Date.now，可以是每次渲染新建的函数。',
      },
      { part: 'NOW_TICK_MS', note: 'useNow 的默认间隔，1000 毫秒。' },
    ],
    states: [
      '实时（live）：灯亮铬绿（--k-status-ok-foreground），字是次级墨色，不染色。',
      '延迟（delayed）：灯与字都是土黄（--k-status-warn-foreground）。',
      '停更（stalled）：灯与字都是玫瑰茜红（--k-status-danger-foreground）。',
      '收盘数据（closed）：灯不亮状态色，画实心的三级墨色点（数据对、只是不再变），字是次级墨色；一般不写几秒前，写状态字。',
      '等待数据（waiting）：空心灯（还什么都没收到），字是次级墨色，写状态字。',
      '悬停或聚焦 500ms 出详情卡（提示框底座），第一行是状态字（实时、延迟、停更染状态色）加读数，下面几行「名 值」，有 onReload 时末行写 reloadHint。',
      '可点时悬停换 subtle 的底，按下下沉 2px（共用的 k-press-flat）；只读时没有悬停底、指针是默认箭头。',
      '读数放不下时不截半截词：给了 compactText 就换成短文案（「59s」），短文案也放不下或没给就只留灯；全称仍在读屏名与详情卡里。数字等宽，每秒走动时不跳宽。',
    ],
    donts: [
      '不要在件里写阈值：哪一路多久算延迟由调用方按数据源的刷新周期定，件只收状态。',
      '不要给读数加动效（闪色、滚动数字）：每秒都在变，动起来只会晃眼。',
      '不要把整格的状态放进 useNow 的那一层：把读数拆成一个小件，每秒只重画它。',
      '不要只放灯：收盘与等待都不亮，靠字分。',
    ],
    composition:
      'FreshnessBadge（button）\n  Led（小号）\n  读数或状态字（span）\n  详情卡（Tooltip）\n    状态 + 读数（b）\n    几行名值（dl）\n    提示（span，有 onReload 时）',
    keys: [
      ['Tab', '聚焦徽标，出详情卡'],
      ['Enter / Space', '重新取数（有 onReload 时）'],
      ['Esc', '收起详情卡'],
    ],
  },
  {
    id: 'tier-mark',
    group: 'readouts',
    cardHeight: 150,
    title: 'TierMark 分档信号条',
    summary:
      '几格由低到高的竖条，亮几格就是第几档；不分档（数据不足）一格不亮、每格画虚线框。10 高，格宽 2px、格间 2px，4 格的高是 4 / 6 / 8 / 10。只是装饰，档名由调用方写在旁边。搬自 KATANAview #2995（竞价评分）。',
    exports: ['TierMark'],
    propParts: [
      {
        part: 'TierMark',
        note: '只管画：档位到格数的映射（强 4、较强 3……）与档位色都留在调用方。level 超出 0–steps 按边界取、小数四舍五入，null 与 NaN 算不分档。',
      },
    ],
    states: [
      '亮格读 color（调用方给，默认 currentColor）；不亮的格是粗分隔线色（--k-separable-bold-borderColor）。',
      '不分档（level 为 null）：每格透明底、1px 虚线框（三级墨色），跟「0 格」的最低一档分得开。',
      '格高从 4px 线性升到 10px、取整到整像素：4 格是 4 / 6 / 8 / 10，12 格时相邻几格同高，最高一格总是 10。',
      '没有动效：档位是读数，变了直接换。',
    ],
    donts: [
      '不要单靠它说档位：旁边写档名，或单独出现时给 label。',
      '档位色不用涨跌色：档位是强弱，不是涨跌；用一个色相的几档明度。',
      '不要拿它画进度或连续数值：它是离散的几档，连续量用 GaugeBar 或 Meter。',
    ],
    composition: 'TierMark（span，aria-hidden；给 label 时 role=img）\n  格 × steps（span，亮的带 data-on）',
    keys: [],
  },
  {
    id: 'lcd',
    group: 'readouts',
    cardHeight: 270,
    title: 'Lcd 读数窗',
    summary: '点阵小标签在上、LCD 数字在中、一行灰色小字在下的读数窗；没有数据显示「—」。',
    exports: ['Lcd'],
    propParts: [
      {
        part: 'Lcd',
        note: '数字由调用方格式化好传字符串，件不算；变了闪一下涨跌色（ReadoutFlash）。fill 撑满格子（KPI 行），inline 标签与数字同一行。',
      },
    ],
    states: [
      '有值：标签在上、数字在中、小字在下。',
      '没有数据：数字位置写「—」，不写 0。',
      'tone：neutral 不着色；ok、warn、danger 取 --k-status-*；up、down、flat 取 --k-tone-*（跟 data-updown 换红绿）；accent 是当前关注。',
    ],
    donts: ['不要在没有数据时写 0。', '不要在件里写死币种与位数，由调用方传。'],
    composition: 'Lcd',
    keys: [],
  },
  {
    id: 'dot-matrix',
    group: 'readouts',
    cardHeight: 104,
    title: 'DotMatrix 点阵纹理',
    summary: '4px 实、2px 空的方点，铺满一个面：本系统图表的签名，回撤面用它而不用实色。',
    exports: ['DotMatrix', 'DOT_PITCH', 'DOT_SIZE'],
    propParts: [
      { part: 'DotMatrix', note: '返回一个 SVG pattern，放进 <svg><defs>，用 fill="url(#id)" 引用。' },
      {
        part: 'DOT_SIZE / DOT_PITCH',
        symbol: 'DOT_SIZE',
        note: '点的边长 4 与点距 6（像素），给要自己算对齐的图表用。',
      },
    ],
    states: [
      '静态纹理：4px 实、2px 空；颜色默认 --k-heat-3（数据浓度的中间档），可传 token。',
      '每张图一个 id：同页两张图共用一个 id 时后一张会读到前一张的颜色。',
    ],
    donts: [
      '不要用它代替需要读数的实色块；它只给面（回撤面等）。',
      '不要传写死的颜色值：传 var(--token)，换主题才跟着换。',
      '不要改点的大小与点距：4 / 6 是点阵签名，跟 MatrixOrb、Loading 骨架是同一套。',
    ],
    composition: 'svg\n  defs\n    DotMatrix\n  rect (fill="url(#id)")',
    keys: [],
  },
  {
    id: 'rolling-text',
    group: 'readouts',
    cardHeight: 116,
    title: 'RollingText 滚动数字',
    summary:
      '里程表式的数字滚动：变了的那几位像里程表一样把中间的数字依次转过去（7 到 9 会看到 8 掠过），涨往上、跌往下，整串闪一下涨色或跌色。转得越远用得越久，最远 300ms。',
    exports: ['RollingText', 'rollSlots', 'rollStrip'],
    propParts: [
      {
        part: 'RollingText',
        note: '旧字只在样式里画，不进文本：复制、读屏拿到的只有当前的完整数字。ramp（并入 SmoothUI rolling-text 的做法）让品种代码这类字母位转过几个中间字再落下，默认 0 不转。stagger（SmoothUI price-flow）让变了的位从个位起一位一位错开；boxed（number-flow）给每一位一格带边的小窗；resize（digit-roll）让位数变了时变了的位淡入，三者默认都关。',
      },
      { part: 'rollSlots', note: '纯函数 (text, from, rolling)：每一位的当前字，和滚出去的旧字。' },
      {
        part: 'rollStrip',
        note: '纯函数 (char, out, direction, ramp)：一位从旧字转到新字时转轮上经过的字（一行一个）与格数；9 到 0 走一格；不是数字的位默认只走一格，给了 ramp 的字母位会再转过 ramp 个中间字。',
      },
    ],
    states: [
      '值没变：静止。',
      '值变了：变了的那几位滚动，涨往上、跌往下，整串闪一下涨色或跌色。',
      'stagger：个位先转，十位、百位依次晚一拍。',
      'resize：位数变了（999 到 1,000），变了的位淡入并从涨跌方向滑一小段。',
    ],
    donts: [
      '值没变时不要滚；价格、盈亏的变化只用它给的一次闪，不再加别的动效。',
      '十字线在看历史时传 animate=false：回看的数不是新到的，不滚不闪。',
      '不要把千分位、小数位交给它算：text 由调用方格式化好，value 只用来判涨跌方向。',
    ],
    composition: 'RollingText',
    keys: [],
  },
  {
    id: 'badge',
    group: 'readouts',
    cardHeight: 110,
    title: 'BadgeGroup 上标徽标',
    summary: '品种名后的上标小字（板块、风险标记）：次要文字色，不抢品种名；悬停写全称。',
    exports: ['BadgeGroup'],
    propParts: [
      {
        part: 'BadgeGroup',
        note: '没有徽标时什么都不画。每个徽标是一个 Tag（sm 档）、role=img，名字是全称，读屏读「科创板：涨跌幅 20%」。风险标记给 tone（warn、danger）。',
      },
    ],
    states: [
      'Tag 的 sm 档：micro 小字、行高 1、一块 neutral 的浅底，贴在品种名右上；悬停写全称，指针是 help。',
      '风险标记：item.tone 给 warn 或 danger，字与底换成状态色。',
      '没有徽标：什么都不画（不留空位）。',
    ],
    donts: [
      '不要用它放必须读的信息：它在品种名旁边，是次要的。',
      '上标只放一个字：全称写在 text 里（读屏名与悬停）。',
      '不要自己再画一种徽标：行内标记用 Tag，品种名后的上标用 BadgeGroup。',
    ],
    composition: 'BadgeGroup\n  Tag（sm）× n',
    keys: [],
  },
  {
    id: 'tag',
    group: 'readouts',
    cardHeight: 150,
    title: 'Tag 小标签',
    summary:
      '小标签的底座：语气 × 尺寸（sm、md）× 填充或描边。语气分两类：状态（Severity 的 neutral、ok、warn、danger，加 info）读 --k-status-*；涨跌（up、down，#468）读 --pnl-up-text / --pnl-down-text，跟最近的 data-updown 换红涨绿跌或绿涨红跌。可选 maxWidth：超出截断加省略号，全名进 title。BadgeGroup 的上标徽标、EstimateBadge 的估算标记、MoveFeed 的类型徽记都是它。',
    exports: ['Tag'],
    propParts: [
      {
        part: 'Tag',
        note: "其余属性透传给 span。填充：字取 foreground、底取 background（涨跌是字色 10%）；outlined：底透明、1px 边取字色。sm 是 micro 字号、行高 1，md 是 caption 500。maxWidth 收 px 数或任意 CSS 长度（'7em'）。",
      },
    ],
    states: [
      'neutral（默认）、ok、warn、danger、info 五种状态语气。',
      'up、down 两种涨跌语气：字是 --pnl-up-text / --pnl-down-text（涨跌色的小字版，就是各主题的 status-ok / status-danger，Paper、Dim 上比画图的涨跌色深 / 浅一档，小字过 4.5:1），底是字色 10%；外面某层写了 data-updown="cn" 就是红涨绿跌，没写或 intl 是绿涨红跌。',
      'maxWidth：字超出就截断加省略号（overflow: clip，基线不动，跟旁边的字对齐）；children 是纯文本时全名进 title，自己给了 title 用自己的。',
      '填充（默认）或描边（outlined）。',
      'sm：品种名后的上标；md：行内标记。',
    ],
    donts: [
      '不要只靠颜色说语气：字本身要说清（「估算」「停牌」）。',
      '不要拿它做按钮或可删的筛选项：它不可交互，可点的用 Button、可删的用 ChipGroup。',
      '不要写死颜色：只有这七种语气，要别的颜色说明语气不对。',
      '不要拿 up / down 标不是方向的东西：价格告警、提示这类用 info 或 warn（KATANAview #2849 设计评审：告警混在涨停、炸板里染了涨色就读不出是告警）。',
    ],
    composition: 'Tag（span）',
    keys: [],
  },
  {
    id: 'code',
    group: 'readouts',
    cardHeight: 128,
    title: 'Code 行内代码',
    summary: '在句子中标出一条命令，在列表中显示分支名或提交编号。宽度不足时单行省略，复制得到全文。',
    exports: ['Code'],
    propParts: [{ part: 'Code' }],
    states: ['默认 muted 使用浅底和左右间距，plain 只留等宽文字。', '保留连续空格，长标识符截尾后仍可选取全文。'],
    donts: ['多行脚本用 CodeBlock。', '股票代码用 CodeChip，按键组合用 Kbd。'],
    composition: 'Code\n  code',
    keys: [],
  },
  {
    id: 'kbd',
    group: 'readouts',
    cardHeight: 88,
    title: 'Kbd 快捷键方块',
    summary: '把一个快捷键组合画成一串小方块：20 高、圆角 4、6% 白底 12% 白边。',
    exports: ['Kbd'],
    propParts: [{ part: 'Kbd', note: '怎么把「Mod+Shift+H」拆成块、Mod 在这个平台叫什么，是调用方的事。' }],
    states: ['一个组合画成一串小方块；单键与多键。', '读屏读 label（整串，如「Ctrl+Shift+H」），不逐块读。'],
    donts: [
      '不要把快捷键写成普通文字加方括号。',
      '不要在件里拆「Mod」：平台上叫 Ctrl 还是 ⌘ 由调用方定好再传 parts。',
      '不要拿它画可点的按钮：它只是标注，按键录入用 ShortcutRecorder。',
    ],
    composition: 'Kbd',
    keys: [],
  },
  {
    id: 'flag-mark',
    group: 'readouts',
    cardHeight: 200,
    title: 'FlagMark 行旗标',
    summary:
      '自选表行最左端的彩色小旗（照 TradingView 自选表，主会话 2026-11-18 实看）：点一下插上最近用过的那面、再点拔掉；右键菜单里选色；表上方一排旗标按钮按旗过滤。颜色只用状态色（danger / warn / ok / neutral），几面旗、各叫什么由调用方给；不用品牌橙。',
    exports: ['FlagMark', 'FlagGlyph', 'FlagFilter', 'useFlags', 'setFlagIn', 'countFlags'],
    propParts: [
      {
        part: 'FlagMark',
        note: '插着是实心状态色旗，没插是空心灰旗、平时藏着（行悬停或键盘落在这一行才出）。没给 onToggle 是只读标记。',
      },
      { part: 'FlagFilter', note: '只出插了至少一行的旗与正在过滤的那面；按下的那面是当前过滤，再点取消。' },
      {
        part: 'useFlags({ flags, value?, defaultValue?, onValueChange?, filter?, defaultFilter?, onFilterChange? })',
        note: '受控或不受控：value 是「行 id → 旗 id」。返回 flagOf、setFlag、toggle（插最近用过的那面，头一次是第一面）、clearAll、counts、filter / setFilter、filterRows(rows, rowId)、menu(id, unflagLabel)（接 DataGrid 的 rowActions 或 menu）。',
      },
      { part: 'setFlagIn / countFlags', note: '插旗、数旗的纯函数，存盘与服务端同步用。' },
    ],
    states: [
      '插着：实心旗，颜色是这面旗的状态色。',
      '没插：空心三级灰，平时透明；行悬停或键盘落在这一行时出现。',
      '过滤中：过滤按钮浅底加描边，表里只剩插了这面旗的行。',
    ],
    donts: [
      '不要自己造旗的颜色：只在 danger / warn / ok / neutral 里挑，名字由调用方起。',
      '不要用品牌橙当旗色：橙只给焦点角括号。',
      '不要只靠颜色区分旗：菜单与过滤按钮都带旗名，读屏念名字。',
    ],
    composition: 'FlagMark（button | span）\n  FlagGlyph（svg 燕尾旗）\nFlagFilter（group）\n  按钮 × n（旗 + 个数）',
    keys: [
      ['Enter / Space', '在旗上：插上 / 拔掉（DataGrid 里旗不进 Tab 顺序，键盘走行菜单）'],
      [
        'Alt+Enter',
        '（DataGrid 演示）给键盘所在的行插旗 / 拔旗：照 TradingView 自选表，调用方用 useHotkeys 登记、作用在 onCursorChange 给的行上',
      ],
      ['Tab', '在过滤按钮间移动；Enter 切换过滤'],
    ],
  },
  {
    id: 'symbol-mark',
    group: 'quotes',
    cardHeight: 370,
    title: 'SymbolMark 品种徽标',
    summary:
      '品种名前的小圆标（学 TradingView 列表里企业 / 币种标志）：有图显示圆形裁切的图片，加载失败退回字母；没有图就是字母圆标，底 bg-400、字 ink-200，不按代码随机上色。尺寸两档：sm 18（行高 28 的一行，默认）、md 28（卡片）；热力图格子这类要别的直径的仍可传数。字号跟直径走（28 以上 16，其余 12），在 css 里按 data-size 取字号 token，不内联。',
    exports: ['SymbolMark', 'symbolMarkLetters'],
    props: [
      {
        part: 'SymbolMark',
        note: '图片从哪来由调用方给：直接给 src，或在外面包 LogoProvider（@katana-ui/logos，#94）配来源；件里不带任何企业或币种的标志（商标）。读屏名用 name，没有就用 symbol。旧名 code 照认一个版本（@deprecated）。',
        rows: [
          { name: 'symbol', type: 'string', desc: '品种代码；字母圆标取其中的拉丁字母前 2 个（旧名 code）。' },
          { name: 'name', type: 'string', desc: '名称：读屏名；代码里没有字母（600519、00700）时取名称首字。' },
          {
            name: 'src',
            type: 'string',
            desc: '图片地址；加载失败画字母。不给时问外层的 LogoProvider（@katana-ui/logos/react），没有 Provider 或都失败画字母。',
          },
          { name: 'venue', type: 'string', desc: '场所（XSHG、XNAS、BINANCE）：代码里没带场所时交给 LogoProvider。' },
          {
            name: 'assetClass',
            type: "'crypto' | 'stock' | 'fund' | 'index' | 'forex' | 'future' | 'unknown'",
            desc: '类别：交给 LogoProvider；币标只配 crypto（BTCUSDT、BTC-PERP 这类写法会自动认出）。',
          },
          {
            name: 'size',
            type: "'sm' | 'md' | number",
            default: "'sm'",
            desc: 'sm 18px（列表行）、md 28px（卡片）；数是自定直径（像素）。',
          },
        ],
      },
      {
        part: 'symbolMarkLetters',
        note: '字母圆标上写什么的纯函数。',
        rows: [
          {
            name: '(code, name?)',
            type: 'string',
            desc: '代码里的拉丁字母前 2 个（大写）；没有就取名称首字，再没有取代码首字符。',
          },
        ],
      },
    ],
    states: [
      '字母圆标：底 surface-overlay（bg-400）、字 content-body（ink-200），中性，不按代码上色。',
      '有图：圆形裁切、铺满；图加载失败退回字母，换了 src 会重新尝试。',
      '代码里没有拉丁字母（600519、00700）：取名称首字，再没有取代码首字符。',
      'sm（18）字号 12，md（28）及以上字号 16；data-size 标出档位。',
      '包在 LogoProvider 里、没给 src：按来源顺序逐个试候选（加载失败记进失败缓存、换下一个），全失败退回字母；载入中先画字母。',
    ],
    donts: [
      '不要按代码随机上色：颜色留给数据。',
      '不要在件里内置真实公司或币种的标志。',
      '不要拿它当按钮：它是 role=img 的徽标，可点的是它所在的行或卡。',
    ],
    composition:
      'LogoProvider（可选，@katana-ui/logos/react）\n  SymbolMark\n    span[role=img][aria-label][data-size]\n      img（src 或 Provider 的候选，没失败）| span 字母',
    keys: [],
  },
  {
    id: 'hotkeys',
    group: 'forms',
    cardHeight: 220,
    title: 'useHotkeys 快捷键注册表',
    summary:
      '组件里声明快捷键：useHotkeys 挂上登记、卸下注销，注册表一个 window 监听分发。作用域、冲突检测、平台 Mod 映射（Mac ⌘、别处 Ctrl）、输入框与输入法组字里不误触发。ShortcutSheet 列出来，CommandPalette 用它开。没有 HotkeysProvider 时用默认注册表。',
    exports: [
      'useHotkeys',
      'HotkeysProvider',
      'createHotkeyRegistry',
      'useHotkeyRegistry',
      'useHotkeyEntries',
      'normalizeCombo',
      'comboOfEvent',
      'comboKeys',
      'partLabelFor',
      'detectPlatform',
      'isEditableTarget',
      'findConflicts',
      'GLOBAL_SCOPE',
    ],
    propParts: [
      {
        part: 'useHotkeys(bindings)',
        note: '每条 HotkeyBinding：id、combo（可写 Mod，数组是几种按法）、label、scope（省略 global）、handler、enabled、allowInInput、preventDefault（默认 true）。handler 总读最新的，不用 useCallback。',
      },
      {
        part: 'createHotkeyRegistry({ platform?, target? }) / HotkeysProvider',
        note: '注册表：register、entries、conflicts、setActiveScopes（null 全开，global 总在）、dispatch（测试与宿主自己的监听用）、subscribe。有登记才挂 keydown 监听。',
      },
      { part: 'useHotkeyEntries(registry?)', note: '读现在的登记与冲突（变了会重画），ShortcutSheet 用它。' },
      {
        part: 'normalizeCombo / comboOfEvent / comboKeys / partLabelFor / detectPlatform / isEditableTarget / findConflicts',
        note: '纯函数：声明串规范化（Mod、cmd、option、esc 这类别名）、按键的规范串（组字中返回 null）、按平台写成键帽字、可打字的目标、冲突（同作用域或碰上 global）。',
      },
    ],
    states: ['作用域关掉：它的快捷键不触发，总览里灰着。', '冲突：同组合两条以上都开着，总览两行都标出。'],
    donts: [
      '不要在 global 里登记单个无修饰键：会跟读屏和表单的键撞。',
      '不要只给快捷键不给可点的入口。',
      '不要在包里写死键位：默认键位与改过的键位都是调用方的。',
    ],
    composition: 'HotkeysProvider（可省）\n  组件 × n（useHotkeys 登记）\n注册表（window keydown → 匹配 → handler）',
    keys: [
      ['Mod+/', '（演示）打开快捷键总览'],
      [
        'Mod+K',
        '（演示）打开命令面板（照 TradingView）；演示的注册表挂在 document 上，先于文档站目录搜索（window 上的默认注册表）接到这一下',
      ],
      ['Alt+R', '（演示）图表作用域：重置图表；在输入框里不触发'],
    ],
  },
  {
    id: 'shortcut-sheet',
    group: 'forms',
    cardHeight: 420,
    title: 'ShortcutSheet 快捷键总览',
    summary:
      '按作用域分组列出注册表里现在的快捷键，可搜索，冲突标出来，可接 ShortcutRecorder 改键。照 TradingView 的 Keyboard shortcuts 面板（Ctrl/Cmd+/）：分节默认收起，点节名展开；搜索时命中的节自动展开。件只是内容，放进 Dialog 或侧栏由调用方定。',
    exports: ['ShortcutSheet'],
    propParts: [
      {
        part: 'ShortcutSheet',
        note: '读 useHotkeyEntries；文案（搜索、空态、或、冲突、作用域名、改键用的录键文案）全由调用方传。defaultOpenScopes 给一开始就展开的节，其余收起。',
      },
    ],
    states: [
      '收起（默认）：只有节名，三角朝右；点了展开，三角转下。',
      '搜索：按名字、作用域、按键过滤，命中的节都展开（节名钮这时不可点），没命中的节不出；清空回到用户展开过的样子；没有匹配显示空态。',
      '冲突：名字下一行 warn 色小字。',
      '改键：每行是 ShortcutRecorder。',
    ],
    donts: ['不要自己另写一份快捷键清单：总览读注册表，跟实际生效的一致。'],
    composition:
      'ShortcutSheet\n  搜索框\n  section × 作用域\n    h3 > button（aria-expanded，展开 / 收起）\n    ul（展开时）\n      li（名字 | Kbd 或 ShortcutRecorder）',
    keys: [
      ['打字', '在搜索框里过滤（命中的节自动展开）'],
      ['Enter / Space', '在节名上：展开 / 收起这一节'],
      ['Tab', '（改键时）在各行的录键框之间移动'],
    ],
  },
  {
    id: 'shortcut-recorder',
    group: 'forms',
    cardHeight: 193,
    title: 'ShortcutRecorder 快捷键录入',
    summary:
      '热键设置用的录键框：点一下进入录键态，按下组合键就记下来；冲突由调用方传的占用表判断，冲突时不写入并说占着的是谁。功能参照 Arc，实现原创。',
    exports: ['ShortcutRecorder'],
    props: [
      {
        part: 'ShortcutRecorder',
        note: '值是规范串：修饰键按 Ctrl、Alt、Shift、Meta 的次序再加主键，如 Ctrl+Shift+K；主键取物理键（event.code），Mac 的 Option 变形不影响。',
        rows: [
          { name: 'value', type: 'string | null', desc: '当前快捷键（规范串）；null 是没设。' },
          {
            name: 'onValueChange',
            type: '(next: string | null) => void',
            desc: '录到新的或清除。冲突与不合规的不回调。旧名 onValue 留一个版本（@deprecated）。',
          },
          { name: 'label', type: 'string', desc: '读屏名：哪个动作的快捷键。' },
          {
            name: 'labels',
            type: 'ShortcutRecorderLabels',
            desc: '文字：empty、recording、clear、conflict(action)、needModifier；包里不带语言。',
          },
          {
            name: 'conflicts',
            type: 'Record<string, string>',
            desc: '已被占用的组合：组合串 → 占着它的动作名。自己当前的值不算冲突。',
          },
          {
            name: 'partLabel',
            type: '(part: string) => string',
            desc: '规范串里一块怎么写（Meta → ⌘ 之类）；不给原样写。',
          },
          {
            name: 'requireModifier',
            type: 'boolean',
            default: 'false',
            desc: '要求至少带一个修饰键（单个字母键会和打字撞）。',
          },
          { name: 'disabled', type: 'boolean', desc: '灰掉，点不动。' },
        ],
      },
    ],
    states: [
      '空闲：显示当前快捷键的方块，没有就写「未设置」；右边有清除钮。',
      '录键：边框强调色，框里实时显示按着的修饰键；按下主键即记下并退出。',
      '冲突：边框红，框下说「已被 xx 使用」，不写入，留在录键态等下一次按键。',
    ],
    donts: [
      '不要在包里判断冲突：占用表由应用（热键表）给，件只比对。',
      '不要用它录文字：它只认一次按键组合。',
      '浏览器自己拦的组合（Ctrl+W、Ctrl+T 之类）网页收不到，录不到是预期。',
    ],
    composition:
      'ShortcutRecorder\n  button.k-rec-field\n    Kbd（当前值或按着的修饰键）\n  button.k-rec-clear\n  span[role=status]（冲突与提示）',
    keys: [
      ['Enter / 空格', '聚焦时进入录键态'],
      ['任意组合键', '录键态下记下；带冲突则提示不写入'],
      ['Esc', '退出录键态，不改值'],
      ['Backspace / Delete', '录键态下清除快捷键'],
      ['Tab', '移走焦点并退出录键态（不会把键盘用户困住）'],
    ],
  },
  {
    id: 'number-input',
    group: 'forms',
    cardHeight: 301,
    title: 'NumberInput 数字框',
    summary: '一个框：值加可选的单位后缀，没有 −/+ 按钮；打字、方向键、按住左右拖三种改法，可选框内标签与算式输入。',
    exports: ['NumberInput'],
    propParts: [
      {
        part: 'NumberInput',
        note: '角色是 spinbutton，带当前值与范围；只在值合法时回调，回调的值一定在 min / max 之内。',
      },
    ],
    states: [
      '默认、聚焦、悬停、禁用、错误。',
      '可带单位后缀；打字、方向键、按住左右拖都能改值。',
      'expression 打开时，写 +10%、*2 这类算式；写到一半（如 +1）不会先被当成 1 写进去，回车才算。',
    ],
    donts: ['不要加 −/+ 按钮：这个框没有。', '单位、小数位由调用方传，件里不猜。'],
    composition: 'NumberInput\n  input[role=spinbutton]\n  span.k-unit（有 unit 时）',
    keys: [
      ['↑ ↓', '按步长加减；Shift 十档，Alt 精调'],
      ['PageUp / PageDown', '十档'],
      ['Ctrl + Home / End', '跳到 min / max'],
      ['Enter', 'expression 打开时按当前值算算式；否则收起正在打的字'],
      ['Esc', '放弃正在打的字'],
      ['拖动', '按住左右拖：向右变大；Shift 粗调、Alt 精调'],
    ],
  },
  {
    id: 'date-time-input',
    group: 'forms',
    cardHeight: 148,
    title: 'DateTimeInput 日期时间框',
    summary: '可以逐段打字的「年-月-日」与「时:分」，日期框右边的日历按钮打开日历；不随浏览器语言变格式。',
    exports: ['DateTimeInput'],
    propParts: [
      {
        part: 'DateTimeInput',
        note: '值一律是字符串（日期 YYYY-MM-DD，时刻 HH:mm 或 HH:mm:ss，空串是没填完）；按哪个时区解读由调用方定。',
      },
    ],
    states: [
      '默认、聚焦、错误（日期或时间不合法）。',
      '日期框右边的日历按钮打开日历。',
      '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
    ],
    donts: [
      '不要依赖浏览器语言的日期格式：这个件不随它变。',
      '不要传 Date 对象或时间戳：值是字符串，时区由调用方换算好再传。',
      '选区间用 DateRangePicker，别并排放两个 DateTimeInput。',
    ],
    composition: 'DateTimeInput\n  DateField（年 月 日各一段）\n  Popover\n    Calendar\n  TimeField（时 分 [秒]）',
    keys: [
      ['0–9', '在当前段打字，满了跳到下一段'],
      ['← →', '在段之间走'],
      ['↑ ↓', '当前段加减'],
      ['Backspace', '清空当前段'],
      ['Enter（日历按钮上）', '打开日历；日历里方向键选日'],
    ],
  },
  {
    id: 'period-picker',
    group: 'forms',
    cardHeight: 320,
    title: 'PeriodPicker 财报期间选择',
    summary: '在报表工具条选择年度、单季或滚动十二个月及起止财期。切换频率时取该组完整区间，起止交叉时收为刚选的一期。',
    exports: ['PeriodPicker'],
    propParts: [{ part: 'PeriodPicker', note: '每组财期按从早到晚传入，值是频率与首尾财期 ID。' }],
    states: ['没有财期的频率不可选。', '当前频率没有财期时显示空态。'],
    donts: ['不从自然年推算财年，不把单季和 TTM 数值混用。'],
    composition: 'PeriodPicker\n  ToggleGroup + Select × 2',
    keys: [
      ['方向键', '在频率或财期选项间移动'],
      ['Enter', '确认财期'],
    ],
  },
  {
    id: 'date-range-picker',
    group: 'forms',
    cardHeight: 151,
    title: 'DateRangePicker 日期区间',
    summary:
      '起点—终点两个可逐段打字的日期框，右边的日历按钮打开双月日历，左边一列预设：今天、本周、本月、年初至今，不在预设里的显示「自定义」。回放、台账、报告的区间用它。有两种提交方式：immediate 点完终点就生效，apply 先挑再应用（脚上有状态字与「清除 / 应用」）。功能参照 Arc，实现原创；先挑再应用的交互借自 Jamie Merrill 的 Date range picker。',
    exports: ['DateRangePicker'],
    props: [
      {
        part: 'DateRangePicker',
        note: '值是 { start, end } 一对 YYYY-MM-DD（含两头），按哪个时区解读由调用方定。底座是 UI SDK 的 DateInput 与 Calendar（range 模式，双月）；浮层用我们的 Popover。',
        rows: [
          { name: 'value', type: '{ start: string; end: string } | null', desc: '当前区间；null 是没选。' },
          {
            name: 'onValueChange',
            type: '(range: DateRange) => void',
            desc: '凑成合法区间（起点不晚于终点）才回调；只填了一头不回调。commit=apply 时日历与预设的改动只改草稿，点「应用」才回调一次。旧名 onValue 留一个版本（@deprecated）。',
          },
          {
            name: 'commit',
            type: "'immediate' | 'apply'",
            default: "'immediate'",
            desc: 'immediate：点完终点、点预设就上报并收起（原来的行为）。apply：改动先放草稿，弹层脚上写状态字、有「清除」「应用」，点「应用」才上报并收起，Esc 或点外面丢草稿。选 apply 就必须传 labels 里多出来的四条文案。',
          },
          {
            name: 'today',
            type: 'string',
            desc: '今天（YYYY-MM-DD），预设从它算。由调用方按显示时区算好传进来，件里不读时钟。',
          },
          {
            name: 'weekStart',
            type: "'mon' | 'sun'",
            default: "'mon'",
            desc: '一周从哪天起；「本周」是它到今天。A 股与国际交易所都是周一。',
          },
          { name: 'min / max', type: 'string', desc: '能选的最早、最晚日期。' },
          {
            name: 'events',
            type: 'Record<string, CalendarDayEvent[]> | (day: string) => CalendarDayEvent[]',
            desc: '可选（#226）：每天的事件（{ label, tone? }）；有事件的格子画小点，悬停与聚焦读出。不传就没有。',
          },
          {
            name: 'insight',
            type: '{ text: string; icon?: ReactNode; tone?: Severity }',
            desc: '可选（#226）：日历脚上一行「图标加一句话」。',
          },
          {
            name: 'labels',
            type: 'DateRangeLabels',
            desc: '文字：start、end、pickRange、calendar、previousMonth、nextMonth、presets、preset（今天 / 本周 / 本月 / 年初至今）、custom；包里不带语言。commit=apply 再要四条（DateRangeApplyLabels）：pickFirst（还没点）、selected（已选 N 天：只收函数 (days) => string，英文在里面处理单复数，与别的带数字文案一致）、apply、clear。',
          },
          { name: 'locale', type: 'string', desc: '给日期各段与日历的语言：中文界面 zh-CN，英文界面 en-CA。' },
        ],
      },
    ],
    states: [
      '框内：起点、终点各一个分段输入；终点早于起点标红，不上报。',
      '预设：口径是截至今天（本周 = 周起始日到今天，本月 = 1 号到今天，年初至今 = 1 月 1 日到今天）；当前区间正好是某个预设时它高亮。',
      '预设受 min / max 约束：整段不在范围里的预设禁用（不裁剪，裁了以后「本月」就不是本月，高亮与状态字会对不上）。',
      '区间不在预设里：预设列末尾显示「自定义」。',
      '日历：双月；点两下选起止，起止之间的日子是淡底，今天的格子数字下有小点；immediate 选完自动收起。',
      'apply 的脚（状态字三档）：还没点是「选第一天」；点了起点是「已选 1 天」；悬停或点了终点是「已选 N 天」（含首尾，N 就是日历上高亮的格数，按日历日算）。悬停时区间在日历上预览；键盘选完起点焦点挪到下一天，所以键盘上是「已选 2 天」，是预期。读屏的播报另算：只在点选后更新（点起点、点终点、预设、清除），悬停不播报。',
      'apply 的框：点了起点后起点段落填好、终点仍是占位；框跟着草稿走，不是跟着已生效的值。',
      'apply 弹层开着时外部改了 value：草稿还没动过就跟着变（框、日历、状态字一起换），用户已经动过就保留用户的草稿；点「应用」上报的是草稿。想要「外部一改就重置草稿」的调用方，给组件换一个 key。',
      '点外面收起：点一次就收（日历里点过格子、翻过月也一样；以前 immediate 翻月后要点两次）。点弹层里面、触发钮、弹层里再弹出的子浮层不收。',
      'apply 的钮：「应用」在区间不完整时禁用，点了上报、收起、焦点回触发钮；「清除」清空草稿、不收起。Esc、点外面收起都丢草稿，下次打开从当前值重新开始。',
      'apply 里预设也只改草稿（日历翻到它的月份），要点「应用」才生效。挑到一半离开日历（Tab 走、点脚上的钮）放弃这次挑选，不替用户补终点。',
      '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
    ],
    donts: [
      '不要在件里取「今天」：时区是应用的事，由 today 传进来。',
      '预设是截至今天，不含未来的日子；要未来区间（日历、事件预告）另做，别改这组预设的口径。',
      '单日选择用 DateTimeInput，别拿起止同一天凑。',
      '不要在包里给 apply 的四条文案写后备语言：没传就是类型错误，不是悄悄显示英文。',
    ],
    composition:
      'DateRangePicker\n  DateField（起点）\n  DateField（终点）\n  Popover\n    预设按钮 × 4 + 自定义\n    RangeCalendar（两个 CalendarGrid）\n    脚（仅 commit=apply）：状态字 + 清除 + 应用',
    keys: [
      ['← → / Tab', '在日期框的年、月、日各段间走；数字直接打，↑↓ 加减'],
      ['日历按钮 Enter / 空格', '打开日历，焦点进日历'],
      ['方向键 / PageUp / PageDown', '日历里移动日期、翻月'],
      [
        'Enter / 空格',
        '日历里选起点，再选终点；immediate 选完收起，apply 选完等「应用」。键盘选完起点焦点会挪到下一天（迁移前 react-aria 的手感，见 date-parts.tsx），状态字随焦点那天变',
      ],
      ['Tab（apply）', '从日历到脚上的「清除」「应用」；挑到一半 Tab 走会放弃这次挑选'],
      ['Esc', '收起日历，焦点回到按钮；apply 丢掉草稿'],
    ],
  },
  {
    id: 'skeleton',
    group: 'feedback',
    cardHeight: 554,
    title: 'Skeleton 加载骨架',
    summary:
      '骨架条本身：12 高的点阵圆角条（bg-200 底、line-200 边），第一行 40%、最后一行 70%、中间满宽；不脉冲、不转圈。什么时候出、出多久由 Loading 管。',
    exports: ['Skeleton'],
    propParts: [
      {
        part: 'Skeleton',
        note: 'role=status、aria-busy；读屏读 label（必填）。rows 为真时每行占一个表格行高（--row-base），撑满面板主体用；一般经 Loading 用，不单摆。',
      },
    ],
    states: [
      'lines 行：第一行 40%、最后一行 70%、中间满宽；只有一行时 70%。',
      'rows：每行占一个表格行高，行数由 Loading 量。',
    ],
    donts: ['不要脉冲、不要转圈。', '不要自己判断什么时候摆它：500ms 延迟与 2s / 10s 两段在 Loading 里。'],
    composition: 'Skeleton（role=status）\n  span.sr-only（label）\n  span.k-loading-line × lines',
    keys: [],
  },
  {
    id: 'loading',
    group: 'feedback',
    cardHeight: 554,
    title: 'Loading 加载态',
    summary:
      '加载态的唯一入口：给 pending 等数据，不给 pending 当 Suspense 边界，给 phase 钉在某一段直接画。500ms 内到了什么也不画；超过了出点阵骨架，出了至少留 500ms，2s 说「仍在加载」，10s 转琥珀条加重试。',
    exports: ['Loading', 'LoadingBoundary', 'LoadingView'],
    propParts: [
      {
        part: 'Loading',
        note: 'pending 为真时 children 不挂载；骨架出过的内容用 2px 模糊揭示，没出过的直接出现。只管显示，不管取数。文字全在 labels（LoadingLabels，原 texts）。',
      },
      { part: 'LoadingBoundary', note: '@deprecated：等于不给 pending 的 Loading（Suspense 边界），留一个版本。' },
      { part: 'LoadingView', note: '@deprecated：等于给 phase 的 Loading（只画、不计时），留一个版本。' },
    ],
    states: [
      '500ms 内：什么也不画。',
      '超过 500ms：caption（亮强调色灯 +「加载 <内容> · <来源>」）加点阵骨架；2s：说「仍在加载」。',
      '10s：琥珀条（warn 灯 + 文案 + 重试），骨架留着、降到半透明；没给 onRetry 就没有重试钮。',
      '数据到了：骨架出过的内容用 2px 模糊揭示，没出过的直接出现。',
      '最短停留：骨架出了至少留 500ms 再交出内容（510ms 到的数据，骨架留到 1000ms）；只管 pending 模式，Suspense 模式没有。',
    ],
    donts: [
      '不要脉冲、不要转圈。',
      '表头与外框已知时保留（header），骨架只占内容区。',
      '不要再拼 LoadingView / LoadingBoundary：一个 Loading 全包了，按 pending 与 phase 选用法。',
      '错误文案每句不超过 12 字，先说怎么办（「点重试」），再说原因。',
    ],
    composition:
      'Loading\n  LoadingWait（计时，内部）\n    caption：Led + 文案 / 琥珀条：Led + 文案 + Button（重试）\n    Skeleton',
    keys: [['Tab', '10 秒后的重试按钮可聚焦；Enter / Space 触发']],
  },
  {
    id: 'measured-skeleton',
    group: 'feedback',
    cardHeight: 340,
    title: 'MeasuredSkeleton 量出来的骨架',
    summary:
      '卡片、文章这类形状复杂的加载占位：用真组件加示例数据在不可见层排一次版，量出每行文字、每张图、每个控件的位置再画骨架，内容到了位置不动。外观与 Skeleton 同色、不闪不脉冲。',
    exports: ['MeasuredSkeleton'],
    propParts: [
      {
        part: 'MeasuredSkeleton',
        note: '包 skullet（MIT，锁精确版本）的 Skeleton，件里不直接引第三方；label 必填，读屏读 role=status。',
      },
    ],
    states: [
      '加载中：不到 500ms 不露骨架条（不可见层照样占位），超过了才出，快的请求不闪；出了至少留 minShown（默认 500ms），数据早到也等满再揭示。',
      '骨架：每行文字一条 line-200 的圆角条，图片、按钮、标签各一块，圆角跟随内容；不闪、不脉冲。',
      '数据到了：真内容淡入到骨架的位置，onReveal 调一次；给了 id 的下次进来第一帧就是上次的形状。',
    ],
    donts: [
      '示例数据的文字行数、有没有图要和真的一样，否则内容到了会跳。',
      '表格与图表不用它：表格用按行高的 Skeleton，图表自己画占位。',
      '图片要给宽高或 aspect-ratio，否则加载完才有大小，会跳一次。',
    ],
    composition: 'MeasuredSkeleton\n  span role=status（读屏名）\n  skullet Skeleton（不可见层 + 骨架条）',
    keys: [],
  },
  {
    id: 'change-text',
    group: 'quotes',
    cardHeight: 122,
    title: 'ChangeText 涨跌幅',
    summary:
      '百分数的涨跌幅文字，写成「+1.23%」；颜色只读 --pnl-up / --pnl-down，根上设 data-updown="cn" 就互换成红涨绿跌；零不着色。',
    exports: ['ChangeText'],
    propParts: [{ part: 'ChangeText', note: '其余属性透传给 span。四舍五入成 0 的小负数也按「平」处理，不带正负号。' }],
    states: [
      '涨：带 + 号，颜色取 pnl-up；跌：带 - 号，颜色取 pnl-down。',
      '平：舍入到 digits 位后是 0 就不带号、不着色，继承周围的字色。',
      '根元素设 data-updown="cn" 时 pnl-up 与 pnl-down 互换（红涨绿跌），件不用改。',
    ],
    donts: ['不要自己写 is-up、is-down 类去着色。', '不要把已经乘过 100 的值再乘一次。', '没有行情时不要传 0，写 — 。'],
    composition: 'ChangeText（内部：ToneText）',
    keys: [],
  },
  {
    id: 'event-calendar',
    group: 'quant',
    cardHeight: 670,
    title: 'EventCalendar 日历（经济 / 财报 / 分红 / IPO）',
    summary:
      '照 TradingView 日历的布局（主会话 2026-11-15 登录态实测）：导航行（今天、选日期、按周翻页、范围文字、时区读数），周条（周一到周日七张日卡，列出当天各类别条数，点卡选日），类别药丸（经济 / 财报 / 分红 / IPO，给了哪类数据才有哪个），重要性单开关（只看高重要）、经济类别下拉（12 类，单选）、国家选择框（模态：搜索、全球与前 20 预设、按地区分组两列复选、取消 / 应用）。经济表：日期分隔行粘顶、数字列名写在它右侧；同一时间同一国家的事件合并；实际值加粗不上涨跌色；点开一行看说明、来源、历史值小图、下次发布（比 TradingView 多的部分）。财报表：时段图标 + 时间、徽标、代码、公司名，预期 / 实际 EPS 与营收，EPS 意外与营收意外（只有这两列上涨跌色），市值，币种小字，行下可选「财报材料 / 电话会」。分红、IPO 各有自己的列。数据、现在、时区、文字都由调用方传。',
    exports: ['EventCalendar'],
    props: [
      {
        part: 'EventCalendar',
        rows: [
          {
            name: 'events',
            type: 'EconomicEvent[]',
            desc: '经济事件：{ id, at（毫秒）, region, regionName, flag?, name, importance（1–3）, actual?, forecast?, previous?（格式化好的文字）, category?（12 类之一）, regionGroup?（国家框的地区分组）, description?, source?, history?（数字，从旧到新）, nextAt? }。给了说明 / 来源 / 历史值 / 下次发布任一项，这一行才能点开。',
          },
          {
            name: 'earnings / dividends / ipos',
            type: 'EarningsEvent[] / DividendEvent[] / IpoEvent[]',
            desc: '可选；给了哪类就多一个页签。数字都是原值（EPS、营收、市值、每股金额、股息率百分数），件按 formatVolume 等写；财报的实际对预期自己比，高于预期用涨色。分红的 at 是除权日，派息日用 payAt。',
          },
          {
            name: 'labels',
            type: 'EventCalendarLabels',
            desc: '类别、区间、重要程度、国家多选、各类列名、盘前盘后、倒计时、「现在」、详情小标题、日期标题、空态等文字，由调用方传。',
          },
          {
            name: 'now',
            type: 'number',
            desc: '现在（毫秒）：今天 / 本周 / 下周、倒计时与「现在」线从它算；件里不读时钟。',
          },
          {
            name: 'timeZone / locale',
            type: 'string',
            desc: '显示时区（IANA）与语言：分天、时间格式（时间列头带时区缩写）、周起点（周一）都按它。',
          },
          {
            name: 'defaultRange',
            type: "'yesterday' | 'today' | 'tomorrow' | 'week' | 'next'",
            desc: '起始区间，默认今天。',
          },
          { name: 'defaultCategory', type: 'CalendarCategory', desc: '起始类别，默认经济。' },
          {
            name: 'rowActions',
            type: '(event, category) => RowAction[]',
            desc: '悬停或键盘聚焦一行时浮在行尾的图标按钮（RowActions），不占列宽；右键出同一份菜单。',
          },
        ],
      },
    ],
    states: [
      '涨色 / 跌色：只给财报的 EPS 意外与营收意外（正涨色、负跌色，带正负号百分比）；实际值一律只加粗，不上色。',
      '已发布：时间与事件名用亮字；未发布：实际写「—」，还没到点的在下面写倒计时（「45 分后」）。',
      '同一时间同一国家的经济事件合并：时间与国家只在组首行写。',
      '现在线：只在今天那天的经济 / 财报页出现，插在已过与未到的行之间。',
      '行展开：点一行或在行上按 Enter / 空格，详情行在它下面；再点收起。',
    ],
    donts: [
      '不要把橙色用在数据上。',
      '不要在件里写死中文或国家表；文字与国家由调用方传。',
      '没有数据时不要放样本行，传空数组。',
    ],
    composition:
      'EventCalendar\n  导航行：今天 | 选日期 | ‹ › | 范围 | 时区\n  周条：七张日卡\n  类别药丸 | 重要性开关 | 经济类别下拉 | 国家 | 条数\n  table\n    天（rowgroup）：粘顶的日期标题 + 数字列名\n      行：按类别不同的列（行尾悬停浮出 RowActions）\n      现在线（今天）\n      详情行（经济，点开后）/ 动作行（财报）',
    keys: [
      ['Tab', '在行间移动焦点'],
      ['Enter / 空格', '展开或收起有详情的行'],
    ],
  },
  {
    id: 'limit-ladder',
    group: 'quant',
    cardHeight: 690,
    title: 'LimitLadder 连板天梯（A 股专有）',
    summary:
      'A 股涨跌停梯队，按板位从高到低分层。涨停方向展示晋级率和五项历史分位，跌停方向按连续跌停天数分组，分别统计仍在跌停、撬开过、翘板与止跌。数据、状态与文案由调用方传。',
    exports: ['LimitLadder', 'ladderBreadth', 'ladderDownSummary'],
    props: [
      {
        part: 'LimitLadder',
        rows: [
          {
            name: 'direction',
            type: "'up' | 'down'",
            default: "'up'",
            desc: 'down 用 DownLadderLabels，board 为连跌天数，firstDown 可把第 1 层写成首跌。隐藏晋级条和涨停分位。',
          },
          {
            name: 'history',
            type: 'LadderHistory',
            desc: '不含今天。highest、firstBoard、twoPlus 传板数或家数，promoteRate 传百分数（75），completeness 传比例（0.75）。',
          },
          {
            name: 'levels',
            type: 'LadderLevel[]',
            desc: '{ board, promoted?: [已晋级, 候选], items }；件自己按 board 从高到低排。空数组画空态。',
          },
          {
            name: 'levels[].items',
            type: 'LadderItem[]',
            desc: '{ code, name, change（百分数）, firstSeal?, sealAmount?（元，按 locale 缩写：zh-CN 写成 5.20 亿，en-US 写成 520.00 M，单位 labels.sealUnit 写成小字）, opens?, industry?, logo?, status }；没有的值写「—」。',
          },
          {
            name: 'labels',
            type: 'LimitLadderLabels | DownLadderLabels',
            desc: '板位单位、晋级率与只数文字、状态名、汇总读数名、列名、封单额单位（sealUnit，可选，写成 10px 次要色小字）、读屏名、空态文字，由调用方传。',
          },
          {
            name: 'locale',
            type: 'string',
            default: "'en-US'",
            desc: '封单额缩写的语言（#92）：zh-CN 是 万 / 亿（formatCnAmount 的写法，#158），en-US 是 K / M / B；跟 DataGrid compact 列同一个 formatCompactNumber。',
          },
          { name: 'selected', type: 'string | null', desc: '选中个股的代码；选中行左侧画 2px 强调条。' },
          {
            name: 'onSelect',
            type: '(item: LadderItem) => void',
            desc: '点击或 Enter / Space 选一行；给出整条（G6 起不再只给代码）。',
          },
          {
            name: 'rowActions',
            type: '(item: LadderItem) => RowAction[]',
            desc: '行快捷操作（#23，一般传 symbolMenu(...)）：悬停或键盘落到这一行时右端浮出前三颗带图标的按钮，右键、菜单键、Shift+F10 出整份菜单。不传就没有。按钮条与菜单的读屏名取 labels.rowActions、labels.rowMenu（可选，省略用英文）。',
          },
        ],
      },
    ],
    states: [
      'labels.summary 给了 firstBoard / twoPlus / completeness（#433，TSP E08）才多画这三项：首板 = 1 板封住的只数，2 板以上 = 2 板及以上封住的只数，完整度 = 2 到最高板之间有封住的票的档数 ÷（高度 − 1）、高度不到 3 写「—」；炸板、跌停、没涨停的不算宽度（ladderBreadth）。汇总读数多了自动折行。',
      '五项各取至少 20 个有限历史值，分位为小于等于今天的占比，四舍五入到整数。与 KATANAview #2644 的 percent_rank 不同，并列全计入。完整度比较原比例，晋级率沿用取整后的百分数。≥ P80 涨色、≤ P20 跌色，悬停写 labels.percentileTitle(p, n)。',
      '跌停汇总 ladderDownSummary 只从 down 算跌停家数、最高连跌和撬开过的家数（opens > 0）。priedOpen（翘板）和 stopped（止跌）按传入状态各自计数，无跌停时最高连跌写「—」。',
      '封住：状态标签取涨色（pnl-up，data-updown 互换时跟着换）。',
      '炸板：文字 55% 不透明，胶囊琥珀、全亮。跌停：文字淡显，胶囊跌色。没涨停：文字淡显，胶囊灰。',
      '选中：行底 6.5% 白，左侧 2px 强调条。',
    ],
    donts: [
      '不要把橙色用在数据上，它只给选中条。',
      '不要在件里写死中文或数据集字段；文字与数据由调用方传。',
      '没有数据时不要放样本行，传空数组。',
    ],
    composition:
      'LimitLadder\n  汇总读数（涨停 | 最高板 | 晋级率）\n  列头\n  listbox\n    层（group）：板位（粗体）| 单位 | 只数 | 晋级率 + 细条\n      行（option）：徽标 + 代码 + 名称 | 涨跌幅 | 首封 | 封单额 | 开板 | 行业 | 状态标签',
    keys: [
      ['↑ / ↓', '在行间移动焦点'],
      ['Enter / Space', '选中当前行'],
    ],
  },
  {
    id: 'sentiment-cycle',
    group: 'quant',
    cardHeight: 380,
    title: 'SentimentCycle 情绪周期读数（A 股）',
    summary:
      '开盘啦「市场情绪」对照（#11）：左上大号情绪分（28px 600 无衬线、tabular-nums）与昨日差（涨跌 tone）、当前阶段（语气色方块 + 名字）；右上 0–100 刻度仪表（Meter gauge，语气取当前阶段的 tone）；中间近 N 日走势线（ink 主色 1.5px，50 分处一根虚中线），线下叠阶段带与图例（RegimeStrip，阶段色取状态语气 --k-status-*：Graphite 的油画颜料信号色，不用偏艳的类别色；今天的阶段标「当前」）；底下一排小线图（SmallMultiples，同步十字线，每项自己的写法，线与值都是中性前景色，不用品牌橙）。A 股面板在根上设 data-updown="cn"，文档站这一组的演示与组件截图都按 cn（红涨绿跌）。情绪分、阶段的划分与阈值都由调用方算好传，件里不带口径。',
    exports: ['SentimentCycle', 'stageStats'],
    propParts: [
      {
        part: 'SentimentCycle',
        note: '数据形状 SentimentDay、SentimentStage、SentimentMetric 见类型；文字全在 labels。',
      },
    ],
    states: [
      'stats（#433，TSP E06 / E07）：阶段名下一行 caption 写 labels.streak（本段第几天）、labels.average（窗口里这阶段几段、平均与最长段长）、本段比平均长时警示色的 labels.overAverage、labels.next 后列往常之后转去的前三个阶段与比例；阶段带图例每项写这阶段占的天数比例（整数，相加 100）。六个阶段与每天落在哪个由调用方判，件不带规则（stageStats）。',
      '图表契约（#291）：走势线可扫读（悬停或 ←→，提示框写日期、情绪分、阶段）；走势线、阶段带与下面那排小线图共用一个十字线（件内自带一个联动组），给了 linkGroup 与 times 就入那个组跟别的图联动，组外的图带来的时刻在走势区左上角写读数。',
      'thresholds 叠在走势线上（如冰点 0–20、过热 80–100 的区间带），中线 50 照旧；情绪分为 NaN 的那天线断开、孤点补圆点。三种状态盖在整块上；不给 emptyText 时没有天照旧写 labels.empty。走势区默认固定高 64px，变矮三档不适用。',
      'fill：放进定高的格子（看板、工作台面板）时传 fill，整块撑满父容器的高，走势区吃掉读数与小线图以外的高（不低于 64px，viewBox 跟着量出来的高走，线宽与阈值文字不拉伸），小线图从 32px 长到 48px；不传照旧是 64px 的小组件。',
      '默认：读数、仪表、走势、阶段带、分项五块都在；分项不传就不画那一排。',
      '昨日差：涨取 --k-tone-up、跌取 --k-tone-down（根上 data-updown="cn" 时红涨绿跌），取整后为 0 不着色；不够两天写「—」。',
      '分项小线图的线与值统一主文字色：涨停数、亏钱数这类不是涨跌，不按序列方向着色，线也不用 SmallMultiples 默认的 series-1 橙（#50：橙只给焦点角括号）。',
      '选阶段：给了 onStageSelect，图例每项是开关，选中后带上别的阶段降到 25% 不透明。',
      '空：days 为空数组时只画一行空态文字。',
    ],
    donts: [
      '不要在件里算情绪分或判阶段；口径由调用方定并写明依据（[T] 的 75/25 是第三方示例，不能当口径）。',
      '阶段色只用状态语气（neutral / ok / warn / danger），不用类别色，也不用涨跌色表示「好坏」（cn 下涨跌色会对调，状态色不会）。',
      '情绪分按 0 到 100 传：仪表刻度固定 0 / 25 / 50 / 75 / 100。',
    ],
    composition:
      'SentimentCycle\n  读数（role=status）：名字 | 情绪分 + 昨日差 | 阶段\n  Meter（gauge）\n  走势：标题与起止日 | 折线 + 末点 | RegimeStrip（带 + 图例）\n  SmallMultiples（分项）',
    keys: [['← / →', '在分项小线图上逐日扫读（SmallMultiples）']],
  },
  {
    id: 'theme-heat-matrix',
    group: 'quant',
    cardHeight: 300,
    title: 'ThemeHeatMatrix 题材热度矩阵（A 股）',
    summary:
      '开盘啦「题材库 / 板块强度」对照（#11）：行是题材、列是近 5 到 10 个交易日（最新一列的日期主文字色），格内大字写涨停只数、右上角 9px 写当日名次；底色是五档（分档与 CalendarHeatmap 换手视图同一条规则：档位 = ⌊只数 / 全表最大 × 5⌋，封顶 4），颜色是主文字色 10% / 20% / 34% / 52% / 74% 混透明的中性浓度，不用品牌橙（#50：橙只给焦点角括号；tokens 里的 seq-* 是橙系，没有不含橙的顺序档），0 只与没有数据不着色。表格手感照 TradingView 列表：28px 格高、2px 格距、tabular-nums。题材次序、只数、名次都由调用方给，件不排序、不算热度。',
    exports: ['ThemeHeatMatrix'],
    propParts: [
      {
        part: 'ThemeHeatMatrix',
        note: '一行是 ThemeHeatRow { id, name, cells }，cells 跟 dates 一一对应，没有数据给 null。',
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在矩阵的位置上；色例换成共用色标图例（五档顺序，最少 · 一半 · 最多的只数，两端仍是「少 / 多」）；题材名放不下出省略号、悬停出全名；件宽不到 480px 时不画角上的名次（读屏名里仍有）。',
      '字色按档换：0–2 档主文字色，3–4 档（浅灰底）换深色字（selectable-bold-foreground-selected），Graphite 与 Console 都过 4.5:1。',
      '悬停：格子内描 1px 分隔粗线；选中：内描 1px 主文字色；键盘焦点：外描 1px，偏移 1px。',
      '没有数据的格不写字，读屏读调用方写的「没有数据」句子。',
      '空：rows 或 dates 为空时画空态文字。',
    ],
    donts: [
      '不要用涨跌色或品牌橙给只数上底色：大小用中性浓度，涨跌色只给方向，橙只给焦点。',
      '不要把名次当只数排序依据塞进件里，次序由调用方定。',
    ],
    composition:
      'ThemeHeatMatrix\n  grid\n    列头行：题材 | 日期 × N\n    行：题材名（rowheader）| 格 × N（只数 + 名次）\n  图例：少 | 五档 | 多',
    keys: [
      ['← → ↑ ↓', '在格子间移动'],
      ['Home / End', '到这一行的第一天 / 最新一天'],
      ['Enter / Space', '选中当前格（onSelect）'],
    ],
  },
  {
    id: 'reason-group-list',
    group: 'quant',
    cardHeight: 360,
    title: 'ReasonGroupList 涨停原因分组（A 股）',
    summary:
      '复盘啦「涨停原因」对照（#11）：顶上一排原因芯片（ChipGroup，多选，不选是全部，芯片写家数）；下面是 DataGrid（treegrid）：组头行（展开箭头、粗体原因、次要灰的家数与「最高 N 板」，底色 selectable 组底色），展开后是组内个股（徽标 + 代码 + 名称、连板、涨跌幅、首封、封单、成交额、其他原因 Tag）。分组与次序照调用方给的，件不归类、不排序。',
    exports: ['ReasonGroupList'],
    propParts: [
      {
        part: 'ReasonGroupList',
        note: '分组 ReasonGroup { id, reason, items }，个股 ReasonStock 见类型；金额写法 formatAmount 由调用方传（亿 / 万）。',
      },
    ],
    states: [
      '展开 / 收起：点组头或在组头上按 Enter；箭头朝右是收起，展开转 90°（snappy 弹簧）；组头带 aria-expanded。',
      '筛选：选了芯片只留这些原因的组；清除钮在有选中时出现。',
      '涨跌幅走 ChangeText（跟 data-updown 换红绿）；没有封单、成交额写「—」。',
      '空：筛完没有组时画空态文字。',
    ],
    donts: [
      '不要在件里按原因归类个股；一只票属于几个原因由调用方定，别的原因放 tags。',
      '金额不要写死「亿」，由 formatAmount 传。',
    ],
    composition:
      'ReasonGroupList\n  ChipGroup（原因筛选）\n  DataGrid（treegrid，presorted）\n    组头行（level 1）：箭头 | 原因 | 家数 | 最高板\n      个股行（level 2）：徽标 + 代码 + 名称 | 连板 | 涨跌幅 | 首封 | 封单 | 成交额 | 其他原因',
    keys: [
      ['↑ / ↓', '在行间移动（DataGrid）'],
      ['Enter', '组头：收起 / 展开；个股：打开（onSelect）'],
      ['← / →', '在芯片间移动（ChipGroup）'],
    ],
  },
  {
    id: 'board-strength-rank',
    group: 'quant',
    cardHeight: 300,
    title: 'BoardStrengthRank 板块强度排名（A 股）',
    summary:
      '开盘啦「板块强度」对照（#11）：DataGrid 一行一个板块，按调用方给的强度从高到低（同分保持传入次序）：名次（粗体）与名次变化（▲n 升、▼n 降、新上榜，跟上一期名次比）、板块名、强度数值、行内强度线（Sparkline line 画法、96 × 20、不交互）、涨停只数、涨跌幅。强度口径不在件里。',
    exports: ['BoardStrengthRank'],
    propParts: [
      {
        part: 'BoardStrengthRank',
        note: '板块 BoardStrength { id, name, strength, series?, prevRank?, limitUps?, change? }；名次与变化由件按 strength 排出。',
      },
    ],
    states: [
      '名次变化：升 --k-tone-up、降 --k-tone-down（跟 data-updown），持平与新上榜次要灰；文字带 ▲ / ▼，不只靠颜色。',
      '强度线颜色按头尾涨跌（Sparkline 默认），少于两个点写「—」。',
      '选中：selected 那一行左侧强调条（DataGrid 的 rowState.isOpened）。',
      'limit：只显示前 n 名。',
      'trend="heat"：走势列换成行内热力条（HeatStrip，格宽 5px、12px 高），所有行共用一个刻度上限（heatMax，不给取所有行的最大），行与行可比；悬停一格写 labels.heatCell。',
      'renderDetail：行首 ▸，点行或 → 展开当日成员这类明细，再点或 ← 收起；高度 0 ↔ 内容高走 snappy 弹簧，收起播完才拆子行，▸ 同一条弹簧转 90°；明细底色退一档。',
      '窄时先收强度列，涨跌幅与走势最后收（列优先级）。',
    ],
    donts: [
      '不要在件里合成强度（权重表现 + 涨停数怎么加权由调用方定并写成可检验的规则）。',
      '行内强度线不要开交互，一行一根时扫读归表格。',
    ],
    composition:
      'BoardStrengthRank\n  DataGrid（presorted；有 renderDetail 时是 treegrid）\n    行：▸ | 名次 + 变化 | 板块 | 强度 | Sparkline 或 HeatStrip | 涨停 | 涨跌幅\n    子行：明细（renderDetail）',
    keys: [
      ['↑ / ↓', '在行间移动（DataGrid）'],
      ['Enter', '打开当前行（onSelect；有明细时同时展开或收起）'],
      ['→ / ←', '展开 / 收起明细（有 renderDetail 时）'],
    ],
  },
  {
    id: 'two-way-rank',
    group: 'quant',
    cardHeight: 220,
    title: 'TwoWayRank 两边对排的名次表',
    summary:
      '两份名次面对面排（流出 / 流入、卖 / 买）：条从中间往两边长，两边同一个刻度，长短直接能比；一行是名字、第二个短读数（如涨跌幅）与数值，行高 22px。',
    exports: ['TwoWayRank', 'twoWayMax', 'twoWayShare'],
    propParts: [
      {
        part: 'TwoWayRank',
        note: '一边是 TwoWayRankSide（标题、色调、排好次序的行、空的时候写什么），行是 TwoWayRankItem。',
      },
    ],
    states: [
      '颜色：tone 是 up 或 down，取 --k-tone-up / --k-tone-down 的字色混 22% 当条底，字用主文字色。',
      '选中：选中底色加左侧 2px 竖条，aria-pressed 报状态；不给 onSelect 时是普通文字。',
      '合并行（rest）：次要字色，不能点、不画条、不进刻度。',
      '窄于 400px 收起第二个读数；名字超出省略，悬停看全名。',
      '一边空：写这一边的 empty。',
    ],
    donts: [
      '不要一边传正一边传负来表示方向：方向由在哪一边说。',
      '不要把几百行全传进来：取前几名，剩下的合成一行 rest。',
    ],
    composition: 'TwoWayRank\n  左 section：标题 · 列表（条 | 名字 | 第二个读数 | 数值）\n  右 section（同上）',
    keys: [
      ['Tab', '在行间移动'],
      ['Enter / Space', '选中这一行'],
    ],
  },
  {
    id: 'net-buy-bar',
    group: 'quant',
    cardHeight: 400,
    title: 'NetBuyBar 龙虎榜净买居中条（A 股）',
    summary:
      '开盘啦「实时 / 深度龙虎榜」对照（#11）：一行一只上榜票：徽标与代码、涨跌幅、零轴居中的净买条（净买往右、净卖往左，6px 高）、净买额（带正负号）、买入与卖出合计，行下一行小字写上榜原因；点开一行摊开席位对照：左买入前几、右卖出前几，每席一根 4px 条（按这只票的席位最大额）与金额，机构席位带「机构」描边 Tag。零轴条与对称刻度照 AttributionBars 的模型（刻度 = 最大 |净买| 向上取到一位有效数字）。',
    exports: ['NetBuyBar'],
    propParts: [
      {
        part: 'NetBuyBar',
        note: '上榜个股 DragonTigerItem、席位 DragonSeat 见类型；净买额由调用方给（买入 − 卖出），件不重算。',
      },
    ],
    states: [
      '颜色：净买与买入席位 --k-tone-up，净卖与卖出席位 --k-tone-down；根上 data-updown="cn" 时就是买红卖绿。条用 60% 混透明，数字实色。',
      '展开：行底换选中色、左侧 2px 主文字色竖条，aria-expanded 报状态；没有席位数据的行点了不展开。',
      '刻度说明写在列头中间（labels.scale），只写一处。',
      '空：items 为空时画空态文字。',
    ],
    donts: ['买卖颜色不要写死红绿，走 tone（data-updown 切）。', '不要把席位排序塞进件里，席位次序照调用方给的。'],
    composition:
      'NetBuyBar\n  列头：名称 | 涨跌幅 | 刻度说明 | 净买 | 买入 | 卖出\n  list\n    行（button，aria-expanded）：徽标 + 代码 + 名称 | 涨跌幅 | 零轴条 | 净买 | 买入 | 卖出\n    上榜原因\n    席位对照：买入前五 | 卖出前五（席位名 + 机构 Tag | 条 | 金额）',
    keys: [
      ['Tab', '在行间移动'],
      ['Enter / Space', '展开或收起这一行的席位'],
    ],
  },
  {
    id: 'market-heatmap',
    group: 'quant',
    cardHeight: 700,
    title: 'MarketHeatmap 市场热力图（跨市场共用）',
    summary:
      '照 TradingView 的股票热力图：格子面积是所选的大小指标（市值、成交额或等大），颜色是所选指标落在七档色阶的哪一档，按行业分组或平铺。顶上一行汇总读数（只数、上涨、下跌），工具条用分段控件切大小、颜色、视图；点组名放大到只看这一组（面包屑返回，Esc 也行）；悬停出这只票的价格与各项读数；底部图例写出每一档的值边界，点一档就隐藏这一档的格子。A 股、港股、美股、加密共用，只换数据与分组；不认数据集，品种、指标、文字都由调用方传。排布与着色档用包里矩形树图的 layoutTreemap、colorStep。',
    exports: ['MarketHeatmap'],
    props: [
      {
        part: 'MarketHeatmap',
        note: '放在 PanelFrame 里用，件自己撑满容器的高度（排布按真实像素算，随容器改变重排）。',
        rows: [
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'items',
            type: 'HeatmapItem[]',
            desc: '{ symbol, name, group?, logo?, price?, size: Record<键, number>, value: Record<键, number | null> }（旧名 code 留一个版本，@deprecated）。size 里不是正数的格子不画；value 是 null 画成灰（没有数）；没有 group 的品种归到 labels.other，所有品种都没有 group 就不分组、也不出视图切换。',
          },
          {
            name: 'sizeBy',
            type: 'HeatmapSizeBy[]',
            desc: '大小指标：{ key, label, equal?, format? }。key 对 item.size 的键；equal 为真是等大，不读 size；format 不给用 formatVolume。',
          },
          {
            name: 'colorBy',
            type: 'HeatmapColorBy[]',
            desc: '着色指标：{ key, label, unit?, digits?, format?, step? }。key 对 item.value 的键。step 是一档的宽（指标的单位），不给就按这批值的最大绝对值除以 3 再向上取到好数，载入与切指标时重算；写 1 就是 ±3%。',
          },
          {
            name: 'labels',
            type: 'MarketHeatmapLabels',
            desc: '工具条、面包屑、汇总读数、悬停卡片、图例读屏名、空态的文字，由调用方传。',
          },
          {
            name: 'defaultSizeBy / defaultColorBy',
            type: 'string',
            desc: '一开始用哪个大小、着色指标；默认各自的第一个。',
          },
          { name: 'defaultGrouped', type: 'boolean', default: 'true', desc: '一开始分不分组（有分组数据时）。' },
          {
            name: 'scheme',
            type: "'classic' | 'mono'",
            default: "'classic'",
            desc: '配色。classic 涨跌色（跟 data-updown 互换）加中性灰；mono 同一灰阶从暗到亮。色盲友好第二步做。',
          },
          { name: 'formatPrice', type: '(value: number) => string', desc: '悬停卡片上的价格写法；不给写 2 位小数。' },
          { name: 'selected', type: 'string | null', desc: '选中的代码；选中的格子画 2px 白色内圈。' },
          { name: 'onSelect', type: '(symbol: string) => void', desc: '点格子，或焦点在格子上按 Enter / Space。' },
          {
            name: 'cellActions',
            type: '(item: HeatmapItem) => RowAction[]',
            desc: '格子的右键菜单（#23，一般传 symbolMenu(...)）：右键、菜单键、Shift+F10 出同一份品种菜单。格子小，不画悬停按钮。读屏名取 labels.cellMenu（可选）。不传就没有。',
          },
          {
            name: 'labels.display',
            type: 'HeatmapDisplayLabels',
            desc: '给了，工具条多三个显示开关（照 TradingView 热图，主会话 2026-11-15 实测）：Logo 开关、标题（无 / 代码 / 全名）、格内数值（无 / 价格 / 当前大小指标的值 / 着色指标的读数）。不给格子照旧。',
          },
          {
            name: 'labels.fullscreen',
            type: 'string',
            desc: '给了，工具条最右出全屏钮（容器 requestFullscreen），字是读屏名与提示。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在格子区上；底部色标是共用的色标图例（七档逐档写数，宽不到 360px 只留两端与中点，点一档隐去、悬停预览照旧）；外框 < 160 不画汇总、工具条与色标，< 50 再不画组头。悬停卡片不换成 LcdTooltip（逐格读数卡，带徽标与价格）。',
      '色阶七档（−3…+3）：档 0 是以零为中心的中性灰，边界在 (k ± 0.5) × 档宽；最外两档一头开口。',
      '格子够大才写字：宽 ≥ 40、高 ≥ 24 写代码，高 ≥ 40 再写一行读数；更小的靠悬停。字色按底色亮度现算黑白。',
      '图例点一档：这一档的格子隐藏（位置保留，不重排），色块变淡、边界值划线；再点恢复。切着色指标时全部恢复。',
      '放大：只剩这一组，大小与颜色设置保留；面包屑的「全部」或 Esc 返回。',
    ],
    donts: [
      '不要在件里写死中文、币种或数据集字段；指标、单位、文字都由调用方传。',
      '没有数据时传空数组，件画空态，不要放样本格子。',
      '不要用橙色表示数据；这件里没有橙色。',
    ],
    composition:
      'MarketHeatmap（figure）\n  汇总读数（只数 | 上涨 | 下跌）+ 面包屑\n  工具条（大小 | 颜色 | 视图，分段控件）\n  图（group）\n    组块（组名按钮）\n      格子（button：代码 + 读数）\n    悬停卡片（徽标 + 代码 + 名称；价格、各着色指标、大小指标、分组）\n  图例（七个按钮：色块 + 档中心值）',
    keys: [
      ['Tab', '在组之间走（每组一个停靠点，组名按钮也是）'],
      ['← → ↑ ↓', '在组内的格子间走，焦点所在格子出悬停卡片'],
      ['Enter / Space', '选中当前格子'],
      ['Esc', '放大状态下返回全部'],
    ],
  },
  {
    id: 'metric-card',
    group: 'quotes',
    cardHeight: 780,
    title: 'MetricCard 指标卡与卡片墙（跨市场共用）',
    summary:
      '报价类读数卡的共用壳（2026-11-18）：variant="card" 照 uiarc 的 Metric explorer 的结构，variant="tile" 是 KPI 瓦片（原 SparkTile）。卡：标题、大号当前值、较前日 / 周 / 月 / 年的变化（涨跌色）、迷你走势线（1 月 / 3 月 / 6 月 / 1 年分段）、可选阶段带（五档边界与文案由调用方给）、来源与更新时间一行；MetricCardGrid 把卡排成墙。组件只画不算，数据与文字都由调用方传，没有数据就是空态。',
    exports: ['MetricCard', 'MetricCardGrid', 'metricTrendTone', 'metricStageIndex'],
    props: [
      {
        part: 'MetricCard',
        rows: [
          {
            name: 'variant',
            type: "'card' | 'tile'",
            default: "'card'",
            desc: 'card 是完整指标卡；tile 是 KPI 瓦片（原 SparkTile，字段见 SparkTile 页）。',
          },
          {
            name: 'label / value / unit',
            type: 'string / string | null / string',
            desc: '标题（旧名 title）、已格式化的当前值（没有数据传 null，写 —）、数值后的小字。',
          },
          {
            name: 'changePct / changes',
            type: 'number / MetricChange[]',
            desc: 'changePct 一个变化（百分数）；changes 多个：{ id, label, value（百分数，null 写 —） }，涨跌色带箭头。',
          },
          {
            name: 'series / ranges',
            type: 'number[] / MetricRange[]',
            desc: 'series 一段走势；ranges 多段：{ id, label, values }（从旧到新），多于一段时出分段控件。',
          },
          {
            name: 'range / defaultRange / onRangeChange',
            type: 'string / string / (key) => void',
            desc: '当前段；不给就内部管。',
          },
          {
            name: 'trendTone',
            type: "'direction' | 'neutral' | 'inverse' | 'signed'",
            desc: '走势线着色：direction 头尾涨跌（默认）；neutral 中性灰白（恐惧贪婪、情绪分这类没有好坏方向的）；inverse 涨是坏（如 VIX），涨取跌色；signed 线同 direction，另当前数值按自身正负上色（卡片专用）。',
          },
          {
            name: 'labels',
            type: '{ range?, spark, labelTitle?, missingReason? }',
            desc: '分段控件与走势线的读屏名（整句；旧名 rangeLabel / sparkLabel）；labelTitle 是标题悬停的口径，missingReason 是缺值时「— 原因」的字兼数值格 title。',
          },
          {
            name: 'note',
            type: 'ReactNode',
            desc: '标签旁的小标（卡片画在标题后，可自带 title 说明口径；瓦片画在变化旁）。',
          },
          {
            name: 'stages / current',
            type: 'MetricStage[] / number',
            desc: '阶段带：{ label, from, to } 从低到高，current 是当前值；所在档全亮、其余 35%，带上一根竖线标当前，下面写档名。',
          },
          { name: 'source / updatedAt', type: 'ReactNode', desc: '来源与更新时间，底部一行。' },
        ],
      },
      {
        part: 'MetricCardGrid',
        rows: [
          { name: 'label', type: 'string', desc: '整墙的读屏名。' },
          {
            name: 'ranges / range / defaultRange / onRangeChange / rangeLabel',
            type: '{ id, label }[] / string / string / (id) => void / string',
            desc: '共用区间分段，放在墙顶一次；传了它卡片不再各画分段控件，都按这个 id 取自己 ranges 里同 id 的一段。',
          },
          { name: 'minWidth', type: 'number', desc: '每张卡最小宽（px），默认 260；一行几张由容器宽决定。' },
        ],
      },
      {
        part: 'metricTrendTone(trend, values) / metricStageIndex(stages, value)',
        note: '纯函数，跟件里用的同一份。metricTrendTone：按 trendTone 与走势线头尾给 up / down / flat（neutral 恒为 flat，inverse 涨跌色互换）。metricStageIndex：当前值落在第几档（最后一档含上界），没有值或落在所有档外返回 -1。',
        rows: [],
      },
    ],
    states: [
      '变化与走势线用涨跌色（跟 data-updown）；走势线颜色按所选区间的头尾涨跌。',
      '阶段带从跌色经灰到涨色，当前档全亮；档名写在带下面，不只靠颜色。',
      '没有数据：数值写 —，变化写 —，线的位置写 —，不画样本。',
      'variant="tile"：DOM 与样子同原 SparkTile（k-spark-tile*），数值一格与卡共用 ReadoutValue（— / 闪色 / 滚轮 / 单位）。',
    ],
    donts: [
      '不要在件里算指标、写死中文或写死阶段边界；都由调用方传。',
      '不要再新写 SparkTile：用 MetricCard variant="tile"，SparkTile 只是兼容的旧名。',
      '不要把阶段带当买卖信号；它只是读数落在哪一档。',
      '不要用橙色或蓝色画数据。',
    ],
    composition:
      'MetricCardGrid\n  MetricCard\n    标题 | 分段控件（ToggleGroup）\n    当前值\n    变化（ChangeText）\n    走势线（Sparkline）\n    阶段带\n    来源 · 更新时间',
    keys: [['Tab', '到分段控件（← → 移动，Space / Enter 选）']],
  },
  {
    id: 'distribution-bars',
    group: 'quant',
    cardHeight: 220,
    title: 'DistributionBars 分档分布柱',
    summary:
      '把一批品种按涨跌幅分成 9 或 11 档（跌停…涨停），每档一根柱，柱顶标家数，底部一行汇总（涨 x / 平 y / 跌 z）。档的边界、档名与汇总的名字都由调用方传，件只按家数画柱、按色调汇总；没有数据显示空态，不画样本。',
    exports: ['DistributionBars', 'distributionTotals', 'distributionBarHeight', 'useDistributionBrush'],
    propParts: [
      { part: 'DistributionBars', note: '示例数据写死在页里，不是行情。柱高按最大档归一，有家数的至少 1px。' },
      {
        part: 'useDistributionBrush(bins, range, onChange)',
        note: '以左闭右开的下标区间联动画面，空选区传 null。拖选、Shift 加方向键扩选，Esc 清除。',
      },
      { part: 'distributionTotals', note: '纯函数：各色调（up / muted / down）的家数之和，汇总行用它。' },
      { part: 'distributionBarHeight', note: '纯函数：柱高（px），按最大档归一并扣掉柱顶那一行。' },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（empty 是字符串时）盖在柱区上，档名照写、柱不画；状态层按柱区高度少写几样，96px 里出错也不压到轴；height="fill" 时分三档（< 160 不画汇总行，< 50 只画柱）。档名放不下截断，悬停出全名。',
      '有数据：每档一列，柱色跟档的色调（up / down / muted / accent），柱顶是家数。',
      '某档没有数（count 为 null）：不画柱，柱顶写「—」。',
      '窄柱（#260）：档名最多两行，不再单行省略成「-...」；字符串区间（「-5~-3」）在区间符后断开，一行放得下就一行；给 lines 总是上下叠；完整名在悬停（title）里。',
      '窄柱下的家数（#512）：按实测列宽分三档——放得下一行；隔一列放得下就奇偶档错开上下两行（家数行 32px；定高时件高出 16px、柱满高不减，fill 时从柱区里扣、柱满高不足 36px 就不写家数）；取不到与 0 的档贴基线；再窄柱顶不写，每列悬停与读屏写「档名 家数」。往宽档回有 8px 滞回，不来回跳。',
      '汇总：给了 totals 才有，按 up / muted / down 的次序，没写名字的项不出现。',
      '没有数据（空数组或全是 null）：只写 empty 的字，不画样本。',
    ],
    donts: [
      '不要给柱传色值：只选色调名。',
      '不要在包里写档名或汇总的字：都由调用方传。',
      '不要用它画连续分布（直方图拖区间用 RangeHistogramSlider）：它画的是已经分好档的家数。',
    ],
    composition: 'DistributionBars\n  柱区（每档：家数 + 柱）\n  档名行\n  汇总行',
    keys: [],
  },
  {
    id: 'rating-text',
    group: 'quotes',
    cardHeight: 140,
    title: 'RatingText 五档评级',
    summary:
      '分析师评级、技术评级结论的单元格写法：图标加文字，强力买入双上箭头、买入单上箭头、中性等号、卖出单下箭头、强力卖出双下箭头；买入档取涨色、卖出档取跌色（跟 data-updown），中性不着色。照 TradingView 选股器「分析师评级」列（主会话 2026-11-15 登录态实测），实现原创。放进 DataGrid 的 custom 列里用（见 FilterBar 页的选股器）。',
    exports: ['RatingText'],
    props: [
      {
        part: 'RatingText',
        note: '其余属性透传给 span。',
        rows: [
          { name: 'level', type: "'strong-sell' | 'sell' | 'neutral' | 'buy' | 'strong-buy'", desc: '五档。' },
          { name: 'children', type: 'string', desc: '档名，由调用方传（包里不带语言）。' },
        ],
      },
    ],
    states: [
      '买入、强力买入：涨色；卖出、强力卖出：跌色；中性：继承周围字色。',
      '方向不只靠颜色：图标一至两层箭头表示强弱。',
    ],
    donts: [
      '不要自己拼箭头字符着色；用这个件，涨跌色才会跟 data-updown。',
      '不要只写档名不给图标：方向与强弱靠箭头层数，不只靠颜色。',
      '不要拿它写涨跌幅：那是 ChangeText。',
    ],
    composition: 'RatingText（内部：lucide 图标）；放在 DataGrid 的 custom 列 cell 里',
    keys: [],
  },
  {
    id: 'technical-rating',
    group: 'quotes',
    cardHeight: 780,
    title: 'TechnicalRating 技术评级仪表（跨市场共用）',
    summary:
      '照 TradingView 技术页（2026-11-15 实测）：顶上十个时间周期（选中是灰底胶囊），三个半圆仪表（振荡指标、总评、均线，总评居中放大；弧两端取涨跌色、中段灰；刻度字只写中间三档），指针按 −1…1 的分数转到所在档（分界 −0.5、−0.1、0.1、0.5），下面是档名大字、圆角三列「卖 / 中性 / 买」计数框与指标总数；再下面每组一张并排明细表（名称、读数、结论文字上色，标题带「›」），最底下是整宽的 Pivots 表（R3…S3 × Classic、Fibonacci、Camarilla、Woodie、DM，缺值「—」）。组件只画不算：分数、个数、读数与结论都由调用方传；档名、列名、免责一句也由调用方传，件只留位置。颜色走涨跌语义色与中性灰，不用橙色。放在 PanelFrame 里用。',
    exports: ['TechnicalRating'],
    props: [
      {
        part: 'TechnicalRating',
        rows: [
          {
            name: 'groups',
            type: 'RatingGroup[]',
            desc: '{ key, label, value（−1…1）, counts: { sell, neutral, buy } }；通常三组。空数组画空态。',
          },
          {
            name: 'rows',
            type: 'RatingRow[]',
            desc: '指标明细：{ key, name, group?（对 groups 的 key，按组分节）, reading?（写好的文字，没有写「—」）, verdict }；不给就只画仪表。',
          },
          {
            name: 'labels',
            type: 'TechnicalRatingLabels',
            desc: '五档名（从卖到买）、卖 / 中性 / 买、指标总数文字、列名、周期控件与整件的读屏名、空态文字。',
          },
          {
            name: 'primary',
            type: 'string',
            desc: '放大居中的那一组的 key；不给取中间那一组。窄于 440px 时它独占一行。',
          },
          {
            name: 'timeframes / value / onValueChange',
            type: 'TechnicalRatingTimeframe[] / string / (value) => void',
            desc: '时间周期分段控件的选项、当前值与回调（旧名 timeframe / onTimeframeChange）；不给 timeframes 就没有这一条。切周期后传新的 groups 与 rows。',
          },
          { name: 'disclaimer', type: 'ReactNode', desc: '免责一句，画在仪表与明细之间；不给就不画。' },
          {
            name: 'pivots',
            type: 'PivotTable',
            desc: '{ title, columns: string[], rows: { key, label, values: (string | null)[] }[] }；整宽的枢轴点表，放在明细表下面；值由调用方算好，缺的传 null 画「—」。不给就不画。',
          },
        ],
      },
    ],
    states: [
      '档：分数小于 −0.5 强卖，−0.5 到 −0.1 卖，−0.1 到 0.1 中性，0.1 到 0.5 买，大于 0.5 强买；正好落在 ±0.1 算中性，落在 ±0.5 算卖 / 买。分数 −1 指针在最左，1 在最右，0 竖直。',
      '所在档的弧全亮，其余弧 30% 不透明；指针与亮档用 gentle 弹簧过渡。总评只写中间三档的刻度字（两端靠弧色与大字），小仪表不画刻度字。弧：两端涨跌色，中段灰。',
      '明细行悬停整行提亮；结论是纯文字上色，不带底色（买取涨色、卖取跌色、中性灰），涨跌色跟 data-updown。',
    ],
    donts: [
      '不要把评级当买卖建议；免责一句由调用方写，别删这个位置。',
      '不要在件里算评级或写死中文；分数、个数、文字都由调用方传。',
      '没有数据时传空数组，件画空态，不要放样本读数。',
    ],
    composition:
      'TechnicalRating（group）\n  时间周期（分段控件）\n  仪表（figure ×3）：组名 | 半圆五档弧 + 刻度字 + 指针 | 档名 | 三列计数框（卖 / 中性 / 买）| 共 n 项指标\n  免责一句\n  明细表（每组一张 section）：标题 › | 列头 | 行（指标 | 读数 | 结论）\n  Pivots 表（section）：列头 | 行（R3…S3）',
    keys: [['Tab', '依次到周期控件的按钮（← → 在其中移动，Space / Enter 选）']],
  },
  {
    id: 'pnl-text',
    group: 'quotes',
    cardHeight: 70,
    title: 'PnlText 盈亏',
    summary: '盈亏文字：字由调用方格式化好（币种、位数、符号都由调用方定），本件只按方向着色，颜色规则同 ChangeText。',
    exports: ['PnlText'],
    propParts: [{ part: 'PnlText', note: '其余属性透传给 span。' }],
    states: ['盈：pnl-up；亏：pnl-down；零或没有值：不着色。', '亏损额写成正数时传 tone="down"。'],
    donts: ['不要在件里拼币种与位数，由调用方传。', '不要用颜色以外没有符号或箭头的写法表达盈亏。'],
    composition: 'PnlText（内部：ToneText）',
    keys: [],
  },
  {
    id: 'decimal-field',
    group: 'forms',
    cardHeight: 300,
    title: 'DecimalField 十进制框',
    summary:
      '价格、数量的输入框：值是十进制字符串（不经浮点），按品种的最小变动价位或最小下单量走一格；右边可选 − / + 两个图标按钮，↑ / ↓ 走一格、Shift 十格。',
    exports: ['DecimalField'],
    props: [
      {
        part: 'DecimalField',
        note: '其余属性透传给里面的 input（不含 type、step、size）；className 落在最外层。',
        rows: [
          { name: 'value', type: 'string', desc: '框里的字，十进制写法；打字自由，合不合法由调用方与 Gateway 判。' },
          {
            name: 'onValueChange',
            type: '(value: string) => void',
            desc: '打字与走格都回调；走格给的是 toFixed() 的规范字符串。旧名 onValue 留一个版本（@deprecated）。',
          },
          {
            name: 'step',
            type: 'string',
            desc: '一格有多大（最小变动价位或最小下单量）；"0" 按 1 走。不给用户设步长。',
          },
          {
            name: 'base',
            type: 'string | null',
            default: 'null',
            desc: '空框走格从哪起（例：最新价）；没有就空框不动。',
          },
          { name: 'label', type: 'string', desc: '读屏名（必填：包里没有文字）。' },
          { name: 'unit', type: 'string', desc: '框里右侧的单位后缀，不可点。' },
          { name: 'placeholder', type: 'string', desc: '空框时的占位字。' },
          { name: 'disabled', type: 'boolean', default: 'false', desc: '灰掉：不能打字，方向键与按钮都不动它。' },
          { name: 'readOnly', type: 'boolean', default: 'false', desc: '能选能复制，方向键与按钮都不改值。' },
          {
            name: 'status',
            type: "'error' | 'warning'",
            desc: 'error：aria-invalid 并换危险色边；warning：只换琥珀色边，不设 aria-invalid。',
          },
          {
            name: 'labels',
            type: 'DecimalFieldLabels',
            desc: '{ decrease, increase }：给了才显示 − / + 按钮；两个字符串是读屏名，也是悬停提示。包里不带语言。旧名 buttons 留一个版本（@deprecated）。',
          },
        ],
      },
    ],
    states: [
      '默认：打字自由；↑ / ↓ 走一格，Shift 十格；空框从 base 起，不在格子上的第一格先往走的方向对齐。',
      '走到 0 或以下、框里不是十进制写法：不动。',
      '只读、禁用：方向键与 − / + 都不改值；禁用还不能打字。',
      'error：aria-invalid=true；warning：只换边色，读屏不报无效。',
    ],
    donts: [
      '不要把值转成 number 再传：价格与数量不经浮点。',
      '不要在包里写按钮文字，labels 由调用方传。',
      '不要在这里校验价位：在不在格子上由调用方与 Gateway 判。',
    ],
    composition: 'DecimalField\n  Input\n  Button（icon，− / +，带悬停提示）\n  stepDecimal（format 子出口）',
    keys: [
      ['↑ / ↓', '加或减一格'],
      ['Shift + ↑ / ↓', '十格'],
      ['Tab', '从输入框到 − 再到 +；Enter / Space 触发按钮'],
    ],
  },
  {
    id: 'quant-format',
    group: 'quant',
    cardHeight: 120,
    title: 'format 格式化函数',
    summary:
      '价格、涨跌幅、数量的写法（纯函数，不带 React；另有 @katana-ui/react/quant/format 出口给画布与 Worker）。小数位由调用方传，不在这里猜。',
    exports: [
      'AUTO_SIZE',
      'compactParts',
      'decimalsOfTick',
      'formatCompact',
      'formatCount',
      'formatPercentChange',
      'formatPrice',
      'formatQuantity',
      'formatVolume',
      'compactNumber',
      'formatCompactNumber',
      'stepDecimal',
      'toneOf',
    ],
    propParts: [
      {
        part: 'formatPrice(value, { precision, tick, fallback })',
        symbol: 'formatPrice',
        note: '千分位固定 en-US；不是有限数写 —。',
      },
      {
        part: 'decimalsOfTick(tick)',
        symbol: 'decimalsOfTick',
        note: '1e-8 在 String() 里是科学计数，拆开尾数与指数数位。',
      },
      {
        part: 'formatPercentChange(value, digits) / toneOf(value, digits)',
        symbol: 'formatPercentChange',
        note: '都先四舍五入再定符号与方向。',
      },
      {
        part: 'formatQuantity / formatCount / formatCompact / compactParts / AUTO_SIZE',
        symbol: 'formatQuantity',
        note: '数量的缩写（K / M / B）与千分位；单位 base 是币量、usd 带 $。',
      },
      {
        part: 'formatVolume(value)',
        note: '列表里的量与金额（照 TradingView 涨幅榜页，2026-11-15 读）：835.49 K、2.95 M、7.29 B，两位小数、数字与单位之间空一格；不到 1,000 取整；不带币种符号。',
      },
      {
        part: 'compactNumber(value, { locale, digits }) / formatCompactNumber',
        symbol: 'compactNumber',
        note: '跟 locale 走的缩写（#90，DataGrid 的 compact 列用它）：en-US 是 Intl.NumberFormat 的 compact 记数法 K / M / B / T，两位小数，数字与缩写字之间空一格，不到第一档照写、不补零；zh-CN 就是 formatCnAmount 的写法（「1.23亿」「4.6万」，#158），中文金额直接用 cnAmount 列。',
      },
    ],
    states: [
      'formatPrice：定了小数位就恒写这么多位；不是有限数写 —。',
      'formatPercentChange 与 toneOf 先舍入再定符号与方向：舍入成 0 的小负数是「平」。',
    ],
    donts: ['不要在格式化函数里猜品种的精度，由调用方传 precision 或 tick。', '不要自己拼千分位。'],
    composition:
      'formatPrice\n  decimalsOfTick\nformatPercentChange\ntoneOf\nformatQuantity\n  formatCount\nformatCompact\n  compactParts\nformatVolume',
    keys: [],
  },
  {
    id: 'toast',
    group: 'feedback',
    cardHeight: 135,
    title: 'Toast 弹出提示',
    summary:
      '固定在窗口一角的弹出提示：只管样子与读屏语义（live region），条目表、定时、暂停由调用方管（应用里 AlertToasts 配 toast-queue.ts）。进出走 translate 与不透明度的过渡。视口 polite 礼貌播报，warn / danger 单条 role=alert；能撤销的操作配 ToastAction 与可选的 ToastCountdown。',
    exports: [
      'TOAST_EXIT_MS',
      'Toast',
      'ToastAction',
      'ToastClear',
      'ToastClose',
      'ToastContent',
      'ToastCountdown',
      'ToastDescription',
      'ToastIcon',
      'ToastText',
      'ToastTitle',
      'ToastViewport',
    ],
    propParts: [
      {
        part: 'ToastViewport',
        note: '其余属性透传给 div。role=region、aria-live=polite：新插进来的条目读屏等空了再读，不打断；aria-label 由调用方给。',
      },
      {
        part: 'Toast',
        note: '其余属性透传给 div。过渡的起点与终点由 data-starting-style、data-ending-style 给（phase 换的）。tone（Severity）定色条与图标的颜色，neutral 是主文字色色条加强调色图标。tone 为 warn、danger 时这一条自带 role=alert（插入即打断播报），neutral、ok 不带，靠视口礼貌播报；调用方给的 role 排在后面能盖掉。',
      },
      { part: 'ToastClose', note: '其余属性透传给 Button（icon 变体）。' },
      {
        part: 'ToastAction',
        note: '其余属性透传给 Button（ghost、sm）。一个文字钮，如「撤销」，文字由调用方给；强调色字，悬停才有底。',
      },
      {
        part: 'ToastCountdown',
        note: 'remaining（0 到 1）是剩余时间的比例，1 刚出现、0 要收了，超出范围收进 0 到 1。计时在调用方（toast-queue），包里不计时；建议每 100ms 更新一次，环随比例变短，中间不写秒数。纯装饰，aria-hidden。其余属性透传给 svg。',
      },
      {
        part: 'ToastClear / ToastIcon / ToastText / ToastTitle / ToastDescription / ToastContent',
        symbol: 'ToastClear',
      },
    ],
    states: [
      '进入：从边上平移加淡入（phase=entering 画一帧再切 open）。',
      '收起：反向平移淡出，播完（TOAST_EXIT_MS）调用方再摘节点。',
      '多条：按位置叠，两条以上出「全部关掉」。',
      '语气：neutral（默认）、ok、warn、danger，色条与图标取 --k-status-*-foreground；说明文字是 ink-2（console 主题下 ink-3 不到 4.5:1）。',
      '动作 toast：标题、倒计时环（16px 空心环，随剩余比例变短，中间不写秒数）、一个「撤销」钮、关闭钮并排；撤销以后调用方把同一条改成「已恢复」，约 1.5 秒后收。',
    ],
    donts: [
      '不要把需要用户处理的事只放在弹出提示里，它会自己消失。',
      '不要事后 toast 一件不能撤销的事：先确认（AlertDialog），或者做成能撤销的再给「撤销」。',
      '不要把价格告警这类系统消息当 toast 用：它是通知，应进铃下的列表（NotificationBell），toast 只是到达提示。',
      '不要只靠色条说语气：标题里写明（「下单被拒」而不是「出错了」）。',
      '不要在包里写死文案，关闭名与「全部关掉」都由调用方传。',
      '不要自己再做一套计时与队列放进 Toast，那是调用方的事。',
    ],
    composition:
      'ToastViewport\n  Toast\n    ToastContent\n      ToastIcon\n      ToastText\n        ToastTitle\n        ToastDescription\n      ToastCountdown（可选）\n      ToastAction（可选）\n      ToastClose\n  ToastClear',
    keys: [
      ['Tab', '走到「撤销」、关闭钮、「全部关掉」'],
      ['Enter / Space', '撤销，或关掉这一条或全部'],
    ],
  },
  {
    id: 'toast-stack',
    group: 'feedback',
    cardHeight: 380,
    title: 'ToastStack 叠放提示',
    summary:
      '可选的叠放层，套在 Toast 零件外面：多条时只露最新一条、后面的缩小上移变淡（最多 3 层），指针移进或 Tab 进去展开成列表，横向拖过约 40% 或甩出去就关，带动作钮的条点了原地变成结果态（如「已恢复」）。定时、暂停、最多条数由它管；条目表受控或不受控都行。旧的 Toast 零件不变。',
    exports: ['ToastStack'],
    propParts: [
      {
        part: 'ToastStack',
        note: 'items / onItemsChange 受控，defaultItems 加 ref 的 push、dismiss、clear 不受控（受控时 ref 也能用，结果经 onItemsChange 交回）。条目表从旧到新，最后一条在最前面。labels（region、close）必填，包里不带文案。duration、resultDuration、max 管计时与条数；expanded、paused 供外部强制；inline 不固定在窗口一角（文档与截图）。',
      },
    ],
    states: [
      '收拢：只露最新一条，后面每层缩小 5%、上移 8px、变淡（不透明度 0.8、0.55），第四层起淡掉；后面的条压成最前面那条的高度，露的只是边。',
      '展开：指针移进（触屏的 pointerenter 不算）或键盘 Tab 进来；触屏点一下叠层（不是点在钮上），点叠层外收回；条间距 8px，都是原大小；移出或焦点离开收回。条目清空时悬停与触屏展开状态一并复位。',
      '计时：每条自己的停留时间（默认 5 秒），展开、指针在上面、键盘焦点在条里、页面不可见（切走标签页）时暂停，走开后接着剩下的，不从头。',
      '焦点：关掉有焦点的一条，焦点去相邻一条的关闭钮；最后一条（或被 max 裁掉）就还给进叠层前的元素。看不见的层与退场中的条是 inert。',
      '滑动关：横向拖，拖过条宽 40%，或松手速度 ≥ 500px/s 且已拖开 24px，往那边滑出并关；不够弹回。拖的时候越远越透明。',
      '撤销就地变状态：action.result 给了，点钮后这一条原地换成结果（默认 ok 语气，停留 2.4 秒），不新增条目；没给 result，点了就关。',
      '补位：关掉一条，其余走 snappy 弹簧（位置、高度、缩放）补上。',
      '减少动态效果（MotionPreference 开到 reduce 或 system；默认 full，不跟系统）：不缩放、不滑、不接手势；收拢只留最前面一条，别的淡出；展开瞬间摆好，只淡入淡出。',
    ],
    donts: [
      '不要把要用户处理的事只放进带动作钮的提示里，它会自己消失；动作也要在界面别处有入口。',
      '不要在包里写死文案：region、close、动作钮的字、结果态的字都由调用方传。',
      '不要拿 ToastViewport 再包一层 ToastStack，它自己就渲染 ToastViewport。',
      '不要把条目表一半交给调用方、一半放 ref：给了 items 就都由调用方管。',
    ],
    composition:
      'ToastStack（渲染 ToastViewport）\n  li ×N\n    Toast\n      ToastContent\n        ToastIcon\n        ToastText\n          ToastTitle\n          ToastDescription\n        动作钮（有 action 时）\n        ToastClose',
    keys: [
      ['Tab', '进入叠层即展开；依次走到每条的动作钮与关闭钮'],
      ['Enter / Space', '点动作钮（原地变结果态）或关闭钮'],
      ['Esc', '关掉焦点所在的那一条，焦点移到相邻一条'],
    ],
  },
  {
    id: 'copy-toast',
    group: 'feedback',
    cardHeight: 300,
    title: 'CopyToast 复制图与结果提示',
    summary:
      '图右上的相机钮把整张图拍成 PNG 写进剪贴板（ClipboardItem），剪贴板不支持或被拒就退回下载文件；结果（已复制 / 已改为下载 / 失败与原因）用一条 Toast 说。copyImage、copyText 不抛错，返回 CopyResult；提示的计时由 useCopyFeedback 管。',
    exports: ['CopyToast', 'useCopyFeedback', 'copyImage', 'copyText', 'canCopyImage', 'elementToPng'],
    propParts: [
      {
        part: 'CopyToast',
        note: 'toast 来自 useCopyFeedback；viewport=false 只画这一条（文档与截图）。文案全在 labels（CopyToastLabels）。',
      },
      {
        part: 'useCopyFeedback({ duration? })',
        note: '返回 { toast, report, dismiss, pause, resume }：report(结果或 Promise) 插一条新的（新 key，读屏会再读），默认 2400ms 后收；pause / resume 接到 CopyToast 的 onPause / onResume，指针或焦点在上面时不收。',
      },
      {
        part: 'copyImage(node, { filename?, background?, scale?, noDownload?, embedFonts? })',
        note: '拍 node（ChartActions 交来的是图的 figure）：逐元素抄计算样式、canvas 换成图片，放进 SVG foreignObject 画到 canvas 上，转 PNG；data-copy-image="skip" 的元素（工具条）不进图。默认倍数 devicePixelRatio（1–3），底色取最近一个不透明的祖先背景。图里用到的同源网页字体内嵌成 data URL（#87，embedFonts 默认 true），拍出来字形跟页面一致。',
      },
      {
        part: 'copyText(text) / canCopyImage() / elementToPng(node)',
        note: 'copyText 写文字（复制代码、直链）；canCopyImage 判剪贴板能不能写图（ClipboardItem、安全上下文、supports("image/png")）；elementToPng 只拍不写。',
      },
    ],
    states: [
      '已复制（copied）：ok 语气、勾，标题「已复制图片」或「已复制」。',
      '已改为下载（downloaded）：warn 语气、下载图标，说明写原因（不支持 / 被拒）。',
      '失败（failed）：danger 语气、警示图标；拍图失败（render）不会下载。',
    ],
    donts: [
      '不要在点击处理里先 await 别的再调 copyImage：浏览器会认为不是用户手势，剪贴板被拒。',
      '不要因为复制在进行就禁用相机钮：复制可以重来，禁用会丢焦点（modern-web-guidance copy-button）。',
      '不要在包里造直链：复制链接只给回调，地址由宿主给。',
    ],
    composition:
      'ChartActions\n  表格视图 · 导出 CSV · 复制图（相机） · 全屏\nCopyToast（ToastViewport）\n  Toast（tone 按结果）\n    ToastIcon · ToastTitle · ToastDescription · ToastClose',
    keys: [
      ['Tab', '走到相机钮'],
      ['Enter / Space', '复制图'],
    ],
  },
  {
    id: 'alert',
    group: 'feedback',
    cardHeight: 288,
    title: 'Alert 行内提示',
    summary: '嵌在页面里的一条说明（弹出的提示是 Toast）：左边一道 2px 色条标语气，第一个子元素是 svg 时当图标。',
    exports: ['Alert', 'AlertDescription', 'AlertTitle', 'alertVariants'],
    propParts: [
      { part: 'Alert', note: '其余属性透传给 div。语气不能只靠颜色：标题或说明里要写字。' },
      { part: 'AlertTitle / AlertDescription', symbol: 'AlertTitle', note: '都是 div。' },
    ],
    states: [
      'tone 是 Severity：neutral（默认）、ok 是 role=status；warn、danger 是 role=alert。旧名 default 等于 neutral。',
      '左边 2px 色条与图标取 --k-status-<tone>-foreground；neutral 的色条是 --k-status-neutral-bold-borderColor（22% 白）。',
    ],
    donts: [
      '不要用它代替弹出提示：Alert 是页面里一直在的说明。',
      '不要给一直在页面里的 Alert 保留 role=alert，传 role=note。',
      '不要只靠颜色区分语气，标题要写明。',
    ],
    composition: 'Alert\n  svg（图标，可选）\n  AlertTitle\n  AlertDescription',
    keys: [],
  },
  {
    id: 'progress',
    group: 'feedback',
    cardHeight: 126,
    title: 'Progress 进度条',
    summary: '4 高的细条，填充走 snappy 弹簧滑到新位置；不知道进度（不给 value）是一块来回滑的不确定条。',
    exports: ['Progress'],
    propParts: [{ part: 'Progress', note: '其余属性透传给 UI SDK Progress。读屏要一个名字：传 aria-label。' }],
    states: [
      '确定：按 value 填充，aria-valuenow 跟值。',
      '不确定：value 缺省，来回滑动的条，不带 aria-valuenow。',
      'tone（Severity）：neutral（默认，亮中性）、ok、warn、danger 换填充颜色；旧名 default 等于 neutral。',
    ],
    donts: ['不要在不知道进度时传一个假的 value。', '不要用它表示库存或额度的满格，用 Meter。', '不要省掉可访问名。'],
    composition: 'Progress\n  （内部：Progress.Indicator）',
    keys: [],
  },
  {
    id: 'sheet',
    group: 'overlays',
    cardHeight: 62,
    title: 'Sheet 抽屉',
    summary:
      '贴着窗口一边滑出来的面板，行为同对话框（Radix Dialog）：Esc 关、焦点锁在里面、点背板关、关了焦点回打开前拿着它的元素。左右宽 360，上下最高半屏。',
    exports: [
      'Sheet',
      'SheetBody',
      'SheetClose',
      'SheetContent',
      'SheetDescription',
      'SheetFooter',
      'SheetHeader',
      'SheetOverlay',
      'SheetPortal',
      'SheetTitle',
      'SheetTrigger',
      'sheetVariants',
    ],
    propParts: [
      { part: 'Sheet', note: '其余属性透传给 Radix Dialog.Root。' },
      {
        part: 'SheetContent',
        note: '其余属性透传给 Radix Dialog.Content。要有 SheetTitle（读屏靠它报名字），不想显示就加 sr-only。',
      },
      { part: 'SheetHeader / SheetBody / SheetFooter / SheetTitle / SheetDescription', symbol: 'SheetHeader' },
    ],
    states: [
      '关闭、打开：从所在边滑入滑出，遮罩淡入淡出。',
      'side：right、left 宽 360，top、bottom 最高半屏。',
      '焦点锁在里面，关了回到打开前拿着焦点的元素。',
    ],
    donts: ['不要拿它当确认框，要用户裁决的事用 Dialog。', '不要不带标题与说明，读屏要用。', '不要在抽屉里再开抽屉。'],
    composition:
      'Sheet\n  SheetTrigger\n  SheetContent\n    SheetHeader\n      SheetTitle\n      SheetDescription\n    SheetBody\n    SheetFooter\n      SheetClose',
    keys: [
      ['Tab', '焦点在抽屉里走一圈，不会出去'],
      ['Esc', '关闭，焦点回触发器'],
    ],
  },
  {
    id: 'hover-card',
    group: 'overlays',
    cardHeight: 50,
    title: 'HoverCard 悬停卡',
    summary:
      '指针停在触发器上（或键盘焦点到了它）弹出的一小块补充信息，跟弹层同一块材质；延迟用 Radix 默认（700ms 开、300ms 关）。卡里不放必须操作的东西。',
    exports: ['HoverCard', 'HoverCardContent', 'HoverCardTrigger'],
    propParts: [
      { part: 'HoverCard', note: '其余属性透传给 Radix HoverCard.Root。openDelay、closeDelay 在这里改。' },
      { part: 'HoverCardContent', note: '其余属性透传给 Radix HoverCard.Content。' },
    ],
    states: ['悬停约 700ms 后出，移开约 300ms 后收；键盘焦点到触发器也出。', 'Esc 收起。'],
    donts: [
      '不要把必须读到的信息只放在悬停卡里，触屏没有悬停。',
      '不要放可点的主要操作，用 Popover。',
      '不要放太长的内容，它是补充。',
    ],
    composition: 'HoverCard\n  HoverCardTrigger\n  HoverCardContent',
    keys: [
      ['Tab', '焦点到触发器时卡也出来'],
      ['Esc', '收起'],
    ],
  },
  {
    id: 'command-palette',
    group: 'overlays',
    cardHeight: 375,
    title: 'CommandPalette 命令面板（带最近）',
    summary:
      'CommandDialog 加「最近」分组：选过的命令放最前（去重、最多 5 条），没输入时显示；记录可受控、存 localStorage 或只在页内存。照 TradingView 的 Ctrl/Cmd+K 快速搜索。行可带灰色说明与「2 步」这类徽标；命令声明 steps 后，选中它面板不关、进步骤页（头部句子、多选清单、脚栏），交互借 Jamie Merrill 的 Command menu。',
    exports: ['CommandPalette', 'pushRecent', 'recentCommands'],
    propParts: [
      {
        part: 'CommandPalette',
        note: '命令 PaletteCommand：id、label、group、keywords、shortcut、icon、description（灰色说明）、meta（徽标，带 steps 时默认 labels.steps(n)）、steps、runLabel、disabled、onSelect。onRun(commandId, selections) 在最后一步主操作后调用（selections 是 { 步 id: id 串 }），随后面板关闭。labels.steps 放徽标、已选数、换步时读屏念的「第几步，共几步」（stepOf）、返回 / 下一步 / 执行、全选的字，没传的退回英文。',
      },
      {
        part: 'PaletteStep',
        note: '一步：kind: "checklist"（options: id、label、description、keywords、disabled；selectAllLabel）或 kind: "custom"（render 与 tags 由调用方给）；共有 id、joiner（头部句子里接在标签前的字）、heading、placeholder、actionLabel、required（默认 true，没选主操作禁用）。',
      },
      { part: 'pushRecent / recentCommands', note: '最近列表的纯函数：放最前去重截断；id 换成还在的命令。' },
    ],
    states: [
      '没输入：最近（有记录时）+ 各分组。',
      '有输入：按全部命令过滤，不显示最近。',
      '没有匹配：空态文字。',
      '步骤页：头部句子「命令名 + 每步的 joiner 与已选标签」，每步最多 3 个标签、其余折成 +N；脚栏左「已选 N 项」，右「返回」「主操作」。',
      '全选行三态：可见的可选项全勾 aria-checked=true、部分 mixed、全无 false；筛选时只动可见的行。',
    ],
    donts: [
      '不要把最近的命令再塞进别的分组：最近只在没输入时出。',
      '不要在包里写占位与标题文字。',
      '不要拿 cmdk 的行（aria-selected 是高亮）当勾选行：步骤页的清单是多选 listbox，option 的 aria-selected 才是「已选」。',
      '步骤别超过三步；超过就该是一个页面或表单。',
    ],
    composition:
      'CommandPalette\n  CommandDialog\n    CommandInput\n    CommandList\n      CommandEmpty\n      CommandGroup（最近）\n      CommandGroup × 分组\n        CommandItem（图标、名字、灰色说明、Tag 徽标、CommandShortcut）\n    CommandSteps（选了带 steps 的命令后换上）\n      头部句子（命令名、joiner、Tag）\n      筛选框\n      清单（多选 listbox：全选行、选项行 role=option）或调用方的内容\n      脚栏（已选 N 项、返回、主操作）',
    keys: [
      ['Mod+K', '（调用方用 useHotkeys 登记）打开'],
      ['↑ ↓ / Enter', '移动高亮 / 执行并记进最近'],
      ['Esc', '关闭，焦点回原处（步骤页里也是直接关）'],
      ['步骤页 ↑ ↓ / Home / End', '移动高亮（全选行在最前，首尾相接）'],
      ['步骤页 Enter', '勾选或取消高亮的行'],
      ['步骤页 Mod+Enter', '主操作（下一步或执行；没有选择时无效）'],
      [
        '步骤页 Tab / Enter',
        'Tab 到「返回」「下一步」按 Enter 即点击；custom 步里的控件（输入框、多行框）自己管 Home / End / Enter',
      ],
      ['步骤页 Backspace（输入为空）', '退回上一步；第一步退回命令列表，选择清空'],
    ],
  },
  {
    id: 'command',
    group: 'overlays',
    cardHeight: 375,
    title: 'Command 命令面板',
    summary:
      '一个输入框加一串过滤出来的行：焦点一直在输入框里，↑↓ 移动高亮，回车选中。底座是 cmdk（过滤、键盘、分组）；自己排名的传 shouldFilter={false}。',
    exports: [
      'Command',
      'CommandDialog',
      'CommandEmpty',
      'CommandGroup',
      'CommandInput',
      'CommandItem',
      'CommandList',
      'CommandSeparator',
      'CommandShortcut',
    ],
    propParts: [
      { part: 'Command', note: '其余属性透传给 cmdk 的 Command（shouldFilter、filter、loop、value、onValueChange）。' },
      { part: 'CommandItem', note: '其余属性透传给 cmdk 的 Item。aria-selected 说的是当前高亮，不是已选。' },
      { part: 'CommandDialog', note: '其余属性透传给 Dialog。' },
      {
        part: 'CommandInput / CommandList / CommandEmpty / CommandGroup / CommandSeparator / CommandShortcut',
        symbol: 'CommandInput',
      },
    ],
    states: [
      '有输入：按行的 value 与 keywords 过滤；没有匹配显示 CommandEmpty。',
      '高亮行 data-selected，aria-selected 说的是高亮不是已选。',
      'shouldFilter=false：由调用方自己排名，行序照传入的。',
    ],
    donts: [
      '不要不传 label 或标题，输入框需要可访问名。',
      '不要拿它当长表单的下拉，用 Combobox 或 Select。',
      '不要在包里写占位与空态文字，由调用方传。',
    ],
    composition:
      'Command\n  CommandInput\n  CommandList\n    CommandEmpty\n    CommandGroup\n      CommandItem\n        CommandShortcut\n    CommandSeparator',
    keys: [
      ['↑ ↓', '移动高亮（首尾相接）'],
      ['Home / End', '跳到首项、末项'],
      ['Enter', '执行高亮的那一行'],
      ['打字', '过滤；没有匹配显示 CommandEmpty'],
      ['Esc', '（在 CommandDialog 里）关闭，焦点回打开前拿着它的元素'],
    ],
  },
  {
    id: 'combobox',
    group: 'forms',
    cardHeight: 104,
    title: 'Combobox 可搜索下拉',
    summary:
      'Popover 加 Command 拼出来：触发器跟单选下拉一个样，打开后焦点在搜索框，打字过滤，回车选中。单选选了就收（受控 open），多选不收；每行用 selected 画勾。',
    exports: [
      'Combobox',
      'ComboboxContent',
      'ComboboxEmpty',
      'ComboboxGroup',
      'ComboboxInput',
      'ComboboxItem',
      'ComboboxList',
      'ComboboxTrigger',
    ],
    propParts: [
      { part: 'Combobox', note: '其余属性透传给 Radix Popover.Root。open、onOpenChange 受控。' },
      { part: 'ComboboxContent', note: '其余属性透传给 Radix Popover.Content。宽跟触发器一样（最窄 220）。' },
      {
        part: 'ComboboxItem',
        note: '同 CommandItem，另加三个可选属性：selected 画勾；prefix 是文字前的节点（头像、图标，纯装饰，读屏不读）；description 是文字下的第二行说明（带它时行自己长高，不带还是 30 高）。带 prefix 或 description 时 value 默认取主文字（children 是字符串时），说明不进搜索、onSelect 收到的也是主文字；要按说明搜就把它放进 keywords，children 不是字符串时一定要自己传 value。',
      },
      {
        part: 'ComboboxTrigger / ComboboxInput / ComboboxList / ComboboxEmpty / ComboboxGroup',
        symbol: 'ComboboxTrigger',
      },
    ],
    states: [
      '关闭：触发器 role=combobox，aria-expanded=false。',
      '打开：焦点在搜索框，列表可过滤。',
      '单选：选中后收起；多选：点一项不收，触发器写已选个数。',
      '已选的行 data-checked 且前面有勾。',
      '带 prefix / description：前缀在勾与文字之间，说明在文字下一行，行长高到放得下两行。',
    ],
    donts: [
      '要在输入框里带标签的多选，用 TagCombobox，不要拿触发器写已选个数硬凑。',
      '不要少于十来项就用它，少的用 Select。',
      '不要忘了给搜索框与列表传 label。',
      '行的 aria-selected 是高亮不是已选，已选用 selected。',
    ],
    composition:
      'Combobox\n  ComboboxTrigger\n  ComboboxContent\n    ComboboxInput\n    ComboboxList\n      ComboboxEmpty\n      ComboboxItem',
    keys: [
      ['Enter / Space / ↓', '在触发器上打开；焦点落在搜索框'],
      ['打字', '过滤'],
      ['↑ ↓', '移动高亮'],
      ['Enter', '选中'],
      ['Esc', '收起，焦点回触发器'],
    ],
  },
  {
    id: 'tag-combobox',
    group: 'forms',
    cardHeight: 120,
    title: 'TagCombobox 带标签的多选',
    summary:
      '字段本身是输入框：已选项以小标签排在框里（可换行、可带头像或图标、每个有 ×），光标跟在最后一个标签后面，打字就过滤，命中的字加强。列表每行主文字加可选第二行说明与前缀节点，已选行尾画勾；选或取消后列表不收、输入清空。输入框空着时退格第一次选中最后一个标签、第二次删掉；← → 在标签间移。弹层锚在整个字段上，标签多到换行字段长高时弹层跟着下移。交互参照 Jamie Merrill 的 Multi select combobox，只借交互，样子是我们的。',
    exports: ['TagCombobox'],
    propParts: [
      {
        part: 'TagCombobox',
        note: 'options 是 { id, label, description?, prefix?, keywords? }；value 受控（id 数组，标签按这个先后排）或 defaultValue 非受控；label 是输入框的读屏名。labels.remove、labels.empty 必填，toggle（右端箭头按钮的读屏名，不传就不画）、list、added、removed、picked 可选；播报走一个 aria-live=polite 的屏外区。defaultOpen、onOpenChange 管列表开关。',
      },
    ],
    states: [
      '空：显示占位，列表点字段才开。',
      '有标签：标签在框里换行排，输入框跟在最后；字段随之长高，弹层贴着字段下沿。',
      '过滤：只留含输入词（大小写与重音不分，空格分开的词都要命中）的行，命中的字加粗提亮；没有匹配写 labels.empty。',
      '高亮行：底色一档（--k-selectable-subtle-background-hover），键盘移动时滚进视野；已选行主文字加粗，行尾有勾。',
      '选中标签：退格或 ← → 选中的标签画一圈焦点色的环，再按退格或 Delete 删掉。',
      '禁用：整框半透明，标签的 × 与箭头也不能点。',
    ],
    donts: [
      '标签是用户自由打出来的文字（代码清单、关键词）时用 TagInput，不要用它。',
      '选一个值用 Combobox 或 Select。',
      '头像、图标放 prefix，不要把名字只放进图片里：prefix 对读屏是隐藏的，label 才是名字。',
    ],
    composition:
      'TagCombobox\n  PopoverAnchor → div.k-tagcb-box\n    span.k-tagcb-tag × n\n      span（prefix）\n      span（字）\n      button（×，不进 Tab 序列）\n    input（role=combobox）\n    button（箭头，不进 Tab 序列，可选）\n  PopoverContent\n    div.k-tagcb-list（role=listbox，aria-multiselectable）\n      div.k-tagcb-option × n（role=option）\n        span（prefix）· span（主文字）· span（说明）· span（勾）\n    div（没有匹配时，role=status）',
    keys: [
      ['点字段 / ↓ / 打字', '打开列表；光标在输入框里'],
      ['↑ ↓', '移动高亮（首尾相接）'],
      ['Enter', '切换高亮行：选中或取消，输入清空，列表不收'],
      ['Esc', '收起列表；列表已收时取消标签选中'],
      ['Backspace', '输入框空着：第一次选中最后一个标签，第二次删掉它'],
      ['← →', '在标签间移选中；→ 过了最后一个回到输入框'],
      ['Delete', '删除选中的标签'],
    ],
  },
  {
    id: 'search-field',
    group: 'forms',
    cardHeight: 120,
    title: 'SearchField 搜索框',
    summary:
      '统一的搜索框：支持独立框（outline）与列表首行（ghost）两种样子、sm/md/lg 三档高度（26/30/36px），带常驻占位清除钮、Esc 清空、Enter 提交与 ↑↓ 进入下方列表。改自 Arc search-field 与 ELY 0016 SearchField。',
    exports: ['SearchField'],
    propParts: [
      {
        part: 'SearchField',
        note: 'value 受控或继承 input 的 defaultValue 非受控；variant 选 outline（默认）或 ghost（列表首行）；size 选 sm 26 / md 30 / lg 36；onSubmit 接回车提交；labels.clear 不传或空白时不画清除钮；trailing 放条数。其余 input 属性（aria-controls、placeholder、disabled、onKeyDown、ref）透传给输入框，className 在外框上。',
      },
    ],
    states: [
      '空：占位写 label，清除钮透明但占着位。',
      '有字：清除钮淡入。',
      '列表首行（ghost）：无外框与圆角，只画底部分隔线，聚焦时底线提亮。',
      '禁用、只读：整框统一变淡，清除钮点不动。',
    ],
    donts: [
      '不要再手拼放大镜加 Input type=search：用这一件。',
      '不要把提交按钮塞进框内：需要提交时用 onSubmit 接回车。',
    ],
    composition:
      'SearchField\n  InputGroup（outline | ghost）\n    svg（放大镜）\n    input type=search\n    trailing · button（清除）',
    keys: [
      ['Esc', '有字时清空；空着时交给外层（关弹层）'],
      ['Enter', '传了 onSubmit 时提交当前词（输入法组字与禁用态跳过）'],
      ['↓ / ↑', '进入下方列表的第一项 / 最后一项（经 aria-controls 或 ghost 紧邻兄弟）'],
    ],
  },
  {
    id: 'time-picker',
    group: 'forms',
    cardHeight: 120,
    title: 'TimePicker 时刻选择',
    summary:
      '只选时分：逐段打字的框加一个时钟钮，点开是按步长列出的时刻，当前值居中。范围可跨零点（夜盘）。框与 DateTimeInput 的时间段是同一套，列表是 ListBox。行为改自 Arc 免费仓库的 time-picker。',
    exports: ['TimePicker'],
    propParts: [
      {
        part: 'TimePicker',
        note: '值是 HH:mm 字符串，空串是没填完；range 是 { min, max, step }，max 早于 min 就是跨零点；locale 传 zh-CN 或 en-CA。其余 span 属性透传到根上。',
      },
    ],
    states: ['没填：两段显示占位。', '范围外：框边变危险色，值照样回调。', '列表打开：当前值那一格选中并居中。'],
    donts: ['不要拿它选时长：那是 DurationPicker。', '不要省掉时区说明：件里不写时区。'],
    composition: 'TimePicker\n  TimeInput（时 分）\n  Popover\n    button（时钟）\n    ListBox（时刻）',
    keys: [
      ['0–9 / ↑ ↓', '在框里：当前段打字、加减'],
      ['Alt + ↓', '在框里：打开列表'],
      ['↑ ↓', '在列表里：上一格、下一格，首尾相接'],
      ['Home / End', '在列表里：第一格、最后一格'],
      ['Enter / Space', '选中并收起'],
      ['Esc', '收起，不改值'],
    ],
  },
  {
    id: 'color-picker',
    group: 'forms',
    cardHeight: 120,
    title: 'ColorPicker 取色',
    summary:
      '色块按钮点开一个面板：饱和度 × 明度面、色相与不透明度滑条、能认任何 CSS 颜色的输入框（Hex、RGB、HSL、OKLCH 轮换）、吸管、与图表底色的对比度、可存可拖的颜色。改自 Arc 免费仓库的 color-picker，行为底座是 UI SDK 的 ColorPicker。',
    exports: ['ColorPicker'],
    propParts: [
      {
        part: 'ColorPicker',
        note: 'value 认任何 CSS 颜色，onValueChange 一律给小写 hex；background 与 labels.contrast 都给了才画对比度；onSwatchesChange 给了才能存、删、挪颜色。其余 button 属性（disabled、className、children）透传给触发按钮。',
      },
    ],
    states: [
      '按钮：色块加 hex；children 换掉 hex。',
      '半透明：色块与滑条下面垫棋盘格，hex 写 8 位。',
      '输入读不懂：回车或离开时退回原值。',
      '当前颜色在存色里：那一格画选中圈。',
    ],
    donts: ['不要用它选涨跌色：那是主题的配色开关。', '不要拿回调里的 hex 拼透明度：8 位的后两位就是。'],
    composition:
      'ColorPicker\n  Popover\n    button（色块 + hex）\n    div（取色面 role=slider）\n    div（色相）· div（不透明度）\n    button（写法）· input · button（吸管）\n    p（对比度）\n    button（存色）· div role=listbox（颜色）',
    keys: [
      ['方向键', '把手走一步；Shift 十步'],
      ['PageUp / PageDown', '走一成'],
      ['Home / End', '到头'],
      ['Enter', '输入框里：收下打的颜色'],
      ['Esc', '输入框里有没收下的字：先退回；否则关面板'],
      ['← →', '存色里：换一格'],
      ['Alt + ← →', '存色里：把这一格往前、往后挪'],
      ['Delete / Backspace', '存色里：删掉这一格'],
    ],
  },
  {
    id: 'mention-input',
    group: 'forms',
    cardHeight: 140,
    title: 'MentionInput @ 提及',
    summary:
      '多行输入框，打 @ 在光标处开候选（品种、策略各成一组），选中后成为一整块带 id 的提及。AiPromptInput 传 mentions 就用它。行为照 Arc 免费仓库的 mention-input，底座是 UI SDK 的 TokenInput 与 TriggerMenu。',
    exports: ['MentionInput', 'mentionsToText', 'mentionsFromText'],
    propParts: [
      {
        part: 'MentionInput',
        note: 'sources 是 { type, label, trigger?, items }，type 只用英文字母、数字、_ 与 -，items 给数组或查询函数；值是文字与提及交替的数组。onSubmit 给了，Enter 就是提交。其余 div 属性透传到根上。',
      },
      { part: 'mentionsToText', note: '值写成一段字，提及写成 [@名字](类别:id)。' },
      { part: 'mentionsFromText', note: '上面那段字读回成值。' },
    ],
    states: [
      '空：显示 placeholder。',
      '候选打开：第一行高亮，命中的字加粗；没有匹配时写 labels.empty，不传就收起。',
      '超过 8 行：框不再长高，里面滚。',
      '禁用：整框半透明。',
    ],
    donts: ['不要把全市场几千个品种一次塞进数组：给查询函数。', '不要自己从文字里认名字：读值里的提及。'],
    composition:
      'MentionInput\n  div role=textbox（文字与提及）\n  div（候选弹层）\n    div role=listbox\n      div role=group（一类来源）\n        div role=option × n',
    keys: [
      ['@', '开候选；接着打字过滤（名字、代码、别名）'],
      ['↑ ↓', '移动高亮，首尾相接'],
      ['Enter / Tab', '插入高亮的那一个'],
      ['Esc', '收起候选；Ctrl + Space 再打开'],
      ['Backspace', '光标紧跟提及时：整块删掉'],
      ['← →', '一下跨过整块提及'],
      ['Enter', '候选关着：给了 onSubmit 就提交；Shift + Enter 换行'],
    ],
  },
  {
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
  },
  {
    id: 'scroll-area',
    group: 'layout',
    cardHeight: 181,
    title: 'ScrollArea 滚动区',
    summary:
      'UI SDK ScrollArea 的自绘滚动条，4px 宽，平时不出现，指针到了这一块才出一条淡线（18% 墨色，指到滚动条上 32%）。调用方要给它一个确定的高。',
    exports: ['ScrollArea', 'ScrollBar'],
    propParts: [
      {
        part: 'ScrollArea',
        note: '其余属性透传给 UI SDK ScrollArea。给 Root 一个确定的高（或 max-height），内容比它高才滚。',
      },
      { part: 'ScrollBar', note: '自己拼时用；orientation 默认 vertical。' },
    ],
    states: ['平时没有滚动条；指到或滚动时出 4px 的线。', '悬停滚动条提亮；视口可键盘聚焦，方向键能滚。'],
    donts: [
      '不要给应用里已经靠全局原生滚动条的容器再套一层，两套并存会重复。',
      '不要隐藏视口的键盘聚焦。',
      '不要在需要原生滚动行为（回弹、系统设置）的地方用。',
    ],
    composition: 'ScrollArea\n  （内部：Viewport、ScrollBar 竖与横、Corner）',
    keys: [
      ['Tab', '聚焦滚动区'],
      ['↑ ↓ PageUp PageDown Home End', '滚动'],
    ],
  },
  {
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
  },
  {
    id: 'field',
    group: 'forms',
    cardHeight: 326,
    title: 'Field 表单字段',
    summary:
      '标签加控件加说明加错误排成一组，并把它们的 ARIA 关联好：标签点一下聚焦控件，说明与错误进控件的 aria-describedby，出错时 aria-invalid、错误条 role=alert。可选 shakeOnInvalid：变成无效的那一刻整组抖一下（改自 SmoothUI form，MIT）。',
    exports: [
      'Field',
      'FieldContent',
      'FieldDescription',
      'FieldError',
      'FieldGroup',
      'FieldLabel',
      'FieldLegend',
      'FieldSeparator',
      'FieldSet',
      'Label',
      'useFieldControl',
    ],
    propParts: [
      {
        part: 'Field',
        note: '其余属性透传给 div。控件调 useFieldControl() 拿 { id, aria-describedby, aria-invalid, disabled } 展开到自己身上。',
      },
      {
        part: 'FieldError',
        note: '一直写着，Field 的 invalid 为真且 children 非空才算有错；reserve：expand（默认，0fr → 1fr 撑开）或 line（预留一行）。',
      },
      { part: 'Label', note: '其余属性透传给 UI SDK Label。不在 Field 里单独用也行。' },
      {
        part: 'FieldLabel / FieldDescription / FieldContent / FieldGroup / FieldSet / FieldLegend / FieldSeparator',
        symbol: 'FieldLabel',
      },
    ],
    states: [
      '默认：标签、控件、说明。',
      'invalid：标签变危险色、控件 aria-invalid、FieldError 撑开（或在预留的那行显示）并进 aria-describedby。',
      'disabled：控件禁用，标签降到禁用样式。',
    ],
    donts: [
      '不要在 Field 外面调用 useFieldControl 还指望有关联。',
      '不要只靠红色表示出错，要写错误文字。',
      '不要把标签藏起来，要隐藏用 sr-only。',
    ],
    composition:
      'FieldSet\n  FieldLegend\n  FieldGroup\n    Field\n      FieldLabel（或 FieldContent 里 FieldLabel + FieldDescription）\n      控件（useFieldControl）\n      FieldDescription\n      FieldError\n    FieldSeparator',
    keys: [['Tab', '控件按自己的方式走；点标签聚焦控件']],
  },
  {
    id: 'hold-to-confirm',
    group: 'forms',
    cardHeight: 195,
    title: 'HoldToConfirm 按住确认',
    summary:
      '不可撤的动作（全平、全撤、停策略）用的按钮：按住把底色从左填满才触发，松手往回退；键盘按住空格或回车同样。单击不触发。功能参照 Arc，实现原创。',
    exports: ['HoldToConfirm'],
    props: [
      {
        part: 'HoldToConfirm',
        note: '原生 button；进度逐帧直接写样式，不为每一帧重渲染。data-phase（idle / holding / done）与 data-progress（0 到 1）给样式与测试用。',
        rows: [
          { name: 'children', type: 'ReactNode', desc: '按钮上的字。' },
          { name: 'onConfirm', type: '() => void', desc: '填满时回调，一次按住只一次；松手再按才能再触发。' },
          {
            name: 'labels',
            type: 'HoldToConfirmLabels',
            desc: '{ hint, confirmed? }。hint 是读屏与悬停提示，如「按住 2 秒，全部平仓」，必填：没有它读屏用户不知道要按住；confirmed 是填满后的字，原地换掉 children，直到松手退完。旧名 hint、confirmedLabel 留一个版本（@deprecated）。',
          },
          {
            name: 'holdMs',
            type: 'number',
            default: '2000',
            desc: '按住多久填满。2000 取自 Emil Kowalski 的 hold-to-delete 写法（2026-11-14 读），对交易动作是否合适没有实测，默认值待定；越不可撤越长。',
          },
          { name: 'releaseMs', type: 'number', default: '200', desc: '松手后从满格退回空格要多久（同一出处）。' },
          {
            name: 'tone',
            type: 'Severity',
            default: "'danger'",
            desc: '填充色：danger 红、warn 琥珀、ok 绿（38% 语气色），neutral 中性（9% 白）。旧值 default 等于 neutral，留一个版本。',
          },
          { name: 'disabled', type: 'boolean', desc: '灰掉，按不动。' },
        ],
      },
    ],
    states: [
      '空闲：和普通按钮一样。',
      '按住：填充从左往右走；到 holdMs 填满并触发，字换成 labels.confirmed。',
      '松手：填充在 releaseMs 内退回；填满后手还按着，填充停在满格，松手才退。',
      '焦点移走或指针被抢走：按松手处理，退回。',
    ],
    donts: [
      '不要拿它做可撤销的动作：那些直接用 Button，确认框和按住都是摩擦。',
      '不要缩短 holdMs 到几百毫秒：那和单击没有区别。',
      'labels.hint 要写清按多久、做什么，读屏用户靠它。',
    ],
    composition:
      'HoldToConfirm\n  button\n    span.k-hold-fill（scaleX 填充）\n    span.k-hold-label\n    span.sr-only（hint）',
    keys: [
      ['空格 / Enter（按住）', '开始填充；松开退回；填满触发。长按产生的连发只算第一下'],
      ['Tab', '焦点移走即当作松手'],
    ],
  },
  {
    id: 'split-button',
    group: 'forms',
    cardHeight: 220,
    title: 'SplitButton 拆分按钮',
    summary:
      '一个按钮两个动作：左半执行主动作，右半的箭头开一份同类动作的菜单。下单「买入 · 限价」加菜单（市价、条件单），持仓「平仓」加菜单（平一半、反手），顶栏「保存」加菜单（另存为、重命名）。菜单里选了谁、主按钮就换成谁（TradingView 画图工具条的分组按钮那样）由调用方在 onSelect 里改 children 与 onClick。按主动作时整组一起缩，箭头开着时转 180°。改自 Arc split-button（MIT）。',
    exports: ['SplitButton'],
    propParts: [
      {
        part: 'SplitButton',
        note: '两半都是我们的 Button，variant 与 size 同一份；菜单是 DropdownMenu（align=end），项的 danger、disabled、shortcut 照它的行。labels.menu 必填：箭头那半没有字，读屏靠它。',
      },
    ],
    states: [
      '静止：两半拼成一个，中缝一条边（primary 是一条 18% 字色的细线）。',
      '按主动作：整组一起下沉 2px（k-press-host）；箭头那半按下只变色、不沉。',
      '菜单开着：箭头转 180°，那半停在按下底。',
      '没有菜单项：箭头那半灰掉，主按钮照常。',
      '禁用：两半都灰。',
    ],
    donts: [
      '菜单里不要放跟主动作无关的东西：那是 DropdownMenu 或工具条的事。',
      '不要拿它做不可撤的主动作（全平、全撤）：那些用 HoldToConfirm；拆分按钮按一下就执行。',
      '只有一个动作时用 Button。',
    ],
    composition:
      'SplitButton\n  DropdownMenu\n    div.k-split\n      Button（主动作）\n      DropdownMenuTrigger → Button（箭头）\n    DropdownMenuContent\n      DropdownMenuItem × n（图标、字、DropdownMenuShortcut）',
    keys: [
      ['Enter / Space', '主按钮上：执行主动作；箭头上：开菜单'],
      ['Alt + ↓', '主按钮上也开菜单（原生拆分按钮的键位）'],
      ['↑ ↓ / Enter / Esc', '菜单里走、选、关（关上后焦点回箭头）'],
    ],
  },
  {
    id: 'tag-input',
    group: 'forms',
    cardHeight: 240,
    title: 'TagInput 标签输入',
    summary:
      '在一个输入框里打字成标签：品种代码清单、策略标签、日志检索的关键词。Enter 或逗号收下，重复的（不分大小写）不收、已有的那个跳一下；光标在框头时退格先选中最后一个、再按才删；粘贴「600519, 000001」这类一串一次拆开。normalize 先整理（如转大写），validate 不过的不收、框下写原因，max 封顶。与 AnimatedTags 的分工：那个是在给定的一组里挑，这个是自由输入。改自 Arc tag-input（MIT）。',
    exports: ['TagInput'],
    propParts: [
      {
        part: 'TagInput',
        note: 'value 受控或 defaultValue 非受控；label 是输入框的读屏名（要可见标签就配 Field 与 id）。labels.remove、labels.duplicate 必填，其余播报可选；播报走一个 aria-live=polite 的屏外区。',
      },
    ],
    states: [
      '空：显示占位。',
      '有标签：标签在框里换行排，输入框跟在最后。',
      '选中：退格或方向键选中的标签画一圈焦点色的环，再按退格删掉。',
      '被拒：validate 或 max 拦下时框变红边、框下写原因，被拒的字留在框里好改。',
      '禁用：整框半透明，标签的 × 也不能点。',
    ],
    donts: [
      '选项是固定一组时不要用它：用 MultiSelect、ChipGroup 或 AnimatedTags。',
      '标签不是自由文字（要从品种库里选）时，用 Combobox 的多选，或者给 validate 查库。',
    ],
    composition:
      'TagInput\n  div.k-tagin-box\n    span.k-tagin-tag × n\n      span（字）\n      button（×，不进 Tab 序列）\n    input\n  p.k-tagin-error（被拒时）\n  span.sr-only（aria-live 播报）',
    keys: [
      ['Enter / ,', '收下草稿（逗号不进框；Enter 草稿空时交给表单）'],
      ['Backspace', '光标在框头：先选中最后一个标签，再按删除'],
      ['← →', '在标签间移选中；过了最后一个回到输入框'],
      ['Delete', '删除选中的标签'],
      ['Esc', '取消选中'],
    ],
  },
  {
    id: 'inline-edit',
    group: 'forms',
    cardHeight: 260,
    title: 'InlineEdit 原地改名',
    summary:
      '读得多、改得少的短字段（自选分组名、布局名、策略名、预警名）原地改：点一下字变成同样大小的输入框，光标落在点的那个字上（键盘激活是全选）；Enter 保存、Esc 放弃、点到外面也保存。保存是乐观的：字先换成新值，onSave 的 Promise 落定后打一个勾；reject 就退回上次存下的值，框下说为什么并给「重试」。字体字号都继承外面，as 让标题仍是标题。改自 Arc inline-edit（MIT），只做单行。',
    exports: ['InlineEdit'],
    propParts: [
      {
        part: 'InlineEdit',
        note: '静止时是一个 button（读屏名「label: 值」，描述是 labels.editHint），编辑时是 input（读屏名 label）。保存结果在 role=status 的屏外区播报。value 是存下的值：外面改了它，没在编辑或保存时直接换上。',
      },
    ],
    states: [
      '静止：透明边，悬停给按钮的悬停底，右边淡出一支铅笔。',
      '编辑：输入框的皮，宽度跟着字长；右边是保存与取消两个图标钮。',
      '校验不过：红边，框下写原因，留在编辑态。',
      '保存中：字已是新值，右边转圈（只有加载才转）。',
      '已保存：右边一个绿勾，1.8 秒后收起（Arc 的时长）。',
      '保存失败：退回上次的值，右边红色叹号，框下说明并给「重试」。',
      '禁用：只显示字，没有铅笔。',
    ],
    donts: [
      '几个字段要一起存时不要用它：用表单和一个提交按钮。',
      '不要拿它改价格、数量这类下单参数：那些用 NumberInput，改完要经下单确认。',
      '长段描述不要用它：现在只做单行。',
    ],
    composition:
      'InlineEdit\n  div.k-inedit\n    as（span / h1–h4）\n      button（静止）或 span.k-inedit-field（编辑：镜像字 + input）\n      span.k-inedit-slot（铅笔 / 保存与取消 / 转圈 / 勾 / 叹号）\n    p.k-inedit-message（校验或失败，失败带「重试」）\n    span.sr-only × 2（编辑提示、role=status 播报）',
    keys: [
      ['Enter / Space', '静止时：进编辑并全选'],
      ['Enter', '编辑时：保存（输入法组字时不算）'],
      ['Esc', '放弃，字回到原样，焦点回到字上'],
      ['Tab', '焦点离开件就保存'],
    ],
  },
  {
    id: 'password-input',
    group: 'forms',
    cardHeight: 171,
    title: 'PasswordInput 密钥输入',
    summary:
      '带眼睛按钮的输入框：默认遮住，点一下显示或遮住；上下眼睑用弹簧开合，输入框不丢焦点与选区。学自 rare-ui（不要强度条）。',
    exports: ['PasswordInput'],
    propParts: [
      {
        part: 'PasswordInput',
        note: '其余属性透传给 Input（不含 type）；ref 指向里面的 input。自动填充、拼写检查、自动大写默认关。',
      },
    ],
    states: [
      '默认：内容遮住，眼睛是闭着的。',
      '点眼睛：显示明文，输入框不丢焦点与选区，眼睑睁开；再点遮回去。',
      '禁用：按钮不可点。',
    ],
    donts: [
      '眼睛按钮的读屏名 labels.toggle 必须传，包里不写文案（旧名 toggleLabel 留一个版本）。',
      '不要用它放不需要遮住的普通文本。',
    ],
    composition: 'PasswordInput\n  Input\n  button（眼睛，aria-pressed）',
    keys: [
      ['Tab', '从输入框到眼睛按钮'],
      ['Enter / Space', '显示或遮住（按钮上）'],
    ],
  },
  {
    id: 'delete-button',
    group: 'forms',
    cardHeight: 133,
    title: 'DeleteButton 原地确认',
    summary:
      '危险操作不弹对话框：点一下按钮在原地展开出「确认」「取消」，垃圾桶的盖子掀开。Esc、点外面、Tab 走开都是取消。学自 rare-ui。',
    exports: ['DeleteButton'],
    propParts: [
      {
        part: 'DeleteButton',
        note: '外层是 div（data-phase：idle / armed / done / kept）；原按钮 aria-expanded 表达是否展开。文字都在 label 与 labels 里，包里不带语言。',
      },
    ],
    states: [
      '静止：垃圾桶图标按钮。',
      '展开：原地出现「确认」「取消」，垃圾桶的盖子掀开。',
      'Esc、点外面、Tab 走开都算取消。',
      '禁用：不响应。',
    ],
    donts: ['不要在它旁边再叠一个确认对话框。', '确认、取消与完成的文案由调用方传，包里不写。'],
    composition: 'DeleteButton\n  button（垃圾桶，aria-expanded）\n  button（确认）\n  button（取消，展开后默认焦点）',
    keys: [
      ['Enter / Space', '展开；在确认或取消上则执行它'],
      ['Esc', '取消并把焦点还给原按钮'],
      ['Tab', '确认与取消之间移动；走出去算取消'],
    ],
  },
  {
    id: 'notification-bell',
    group: 'readouts',
    cardHeight: 211,
    title: 'NotificationBell 提醒铃',
    summary: '带未读数的铃：数变多时铃从顶端摆一下，角标弹出，数字按增减方向滚；0 时角标收起。学自 rare-ui。',
    exports: ['NotificationBell'],
    propParts: [
      { part: 'NotificationBell', note: '其余属性透传给 button。角标对读屏隐藏，数变了由名字（label）播报。' },
    ],
    states: ['0：角标收起。', '有未读：角标弹出，数字按增减方向滚。', '数变多：铃从顶端摆一下。'],
    donts: [
      '铃是图标，label 必须传（读屏名字），而且要带未读数：数变了就换这个字符串。',
      '不要拿角标数表示别的量（价格、进度）：它只表示未读条数，超过 max 写「99+」。',
      '不需要数字的场合用 variant=dot，不要传 1 假装。',
    ],
    composition: 'NotificationBell\n  svg（铃，转轴在上）\n  span（角标）\n  span（role=status 播报）',
    keys: [['Enter / Space', '点击（按钮）']],
  },
  {
    id: 'status-icon',
    group: 'feedback',
    cardHeight: 139,
    title: 'StatusIcon 状态图标',
    summary:
      '提示条里的成功、失败、警告、说明、进行中：换状态时旧的缩小退出、新的弹入，对勾与叉一笔一笔画出来。学自 rare-ui 的 toast。',
    exports: ['StatusIcon'],
    propParts: [
      {
        part: 'StatusIcon',
        note: '16 见方，role=img。tone：Severity（ok 对勾、warn 叹号、danger 叉、neutral 说明）加 info（蓝的说明）与 pending（转圈）；旧的 status（success / error / warning）留一个版本。',
      },
    ],
    states: [
      'ok、danger、warn、info、neutral、pending 六种，颜色取 --k-status-*；pending 是一圈匀速转的弧。',
      '换状态时旧的缩小退出、新的弹入，对勾与叉一笔一笔画出来。',
    ],
    donts: ['不要单靠图标说话：旁边要有文字。', 'label 必须传（读屏名字）。'],
    composition: 'StatusIcon\n  svg（按 tone 换，笔画画出来）',
    keys: [],
  },
  {
    id: 'ai-status',
    group: 'feedback',
    cardHeight: 171,
    title: 'AiStatus 行内 AI 状态',
    summary:
      '一行：随状态变的小图标加状态文字（进行中带流光），可带细节与耗时。换状态时图标缩放着换、文字上下滑着换、整行宽度弹簧伸缩。学自 rare-ui。',
    exports: ['AiStatus'],
    propParts: [{ part: 'AiStatus', note: '整行是 role=status，状态变了读屏播报。' }],
    states: [
      '按 status（状态机：thinking、searching、writing、done、error）换图标与文字；进行中带流光。旧的 state 留一个版本。',
      '可带 detail 与耗时 elapsed。',
      '换状态时图标缩放、文字上下滑、整行宽度弹簧伸缩。',
    ],
    donts: [
      '没有真实进展时不要显示进行中。',
      '状态变了要换 label：图标换了文字没换，读屏听不到。',
      '不要给 done、error 传耗时：只在进行中显示，结束就收起。',
    ],
    composition: 'AiStatus\n  span（图标，按 status 换）\n  span（文字，按 label 换）\n  span（细节）\n  span（耗时）',
    keys: [],
  },
  {
    id: 'dot-field',
    group: 'readouts',
    cardHeight: 640,
    title: 'DotField 点阵场',
    summary:
      '一个引擎画所有点阵动效：29 个图案（加载、雷达、蛇形、均衡器、心电、柱状 / 走势 / 矩阵 / 状态墙这类直接喂数据的、进度、完成 / 出错、站牌文字、生命游戏……）× 7 种布局 × 8 种点形，常用搭配收成 14 个按工作台状态起名的预设（connecting、syncing、thinking、streaming、live、progress、done、error、departures……）。全页共用一个动画循环，不在视口里的不画；点按设备像素取整，方点边缘不糊。引擎拆在 @katana-ui/dots 包里，有自己的文档站与 Playground（pnpm dev:dots）；这里转出，用法不变。思路学自 Dots Engine（dotsengine.dev），实现原创。',
    exports: [
      'DotField',
      'DotAgent',
      'DotNumber',
      'DotIdenticon',
      'DotCountdown',
      'formatTimeLeft',
      'DOT_AGENT_STATES',
      'DOT_AGENT_STATUSES',
      'DOT_FIELD_PRESETS',
      'DOT_FIELD_PRESET_NAMES',
      'DOT_PATTERN_NAMES',
      'DOT_TONE_COLOR',
      'DOT_PATTERNS',
      'DOT_LAYOUTS',
      'DOT_SHAPES',
      'buildLattice',
      'sampleField',
      'createDotField',
      'definePattern',
      'toPresetJson',
      'fromPresetJson',
      'useDotSequence',
      'DOT_LOOKS',
      'DOT_MORPHS',
      'DOT_LOOK_NAMES',
      'imageToGrid',
      'ditherGrid',
      'pixelsToGray',
      'resampleSeries',
    ],
    propParts: [
      {
        part: 'DotField',
        note: '画在 canvas 上；给了 value 是 role=progressbar（读百分比），否则 role=status 读 label。颜色取 tone 或 color，跟主题走。',
      },
      {
        part: 'DotAgent',
        note: 'Agent 状态：14 种（待命、在听、在想、规划、搜索、读、跑工具、写、等确认、排队、重试、完成、出错、取消），图标 / 胶囊 / 卡片三种摆法；等确认与出错描边换状态色。DOT_AGENT_STATES / DOT_AGENT_STATUSES 是状态到图案与语义色的对照。',
      },
      {
        part: 'DotNumber / DotIdenticon / DotCountdown / formatTimeLeft',
        note: '读数与身份：点阵数字（只有变了的位先解码再按涨跌色亮 0.6 秒）、按 id 生成的对称身份图标、倒计时环（最后一成告警色、到点打勾）；日历热力是 DotField 的 calendar 图案。',
      },
      {
        part: 'DOT_FIELD_PRESETS',
        note: '常量：14 个预设（图案、布局、点形、列行、语义色）；显式属性盖掉预设里的同名项。',
      },
      {
        part: 'DOT_PATTERN_NAMES / DOT_FIELD_PRESET_NAMES / DOT_LAYOUTS / DOT_SHAPES / DOT_TONE_COLOR',
        note: '常量：图案、预设、布局、点形的名字表，语义色到 token 的对照；做选择器、文档时用。DOT_LOOKS / DOT_LOOK_NAMES 是 15 种外观（look 属性），DOT_MORPHS 是 6 种换场方式（morph 属性）。',
      },
      {
        part: 'buildLattice / sampleField',
        note: '纯函数：排格子、逐格取亮度；要在别的画布（白板、图表角标）上画同样的点阵时用。',
      },
      {
        part: 'createDotField / definePattern / toPresetJson / fromPresetJson / useDotSequence / imageToGrid / ditherGrid / pixelsToGray / resampleSeries',
        note: '引擎在 @katana-ui/dots（有自己的文档站与 Playground）：不依赖 React 的 canvas 控制器、自己写图案、预设存成 JSON 与读回、编排时间线、图片转点阵（含抖动）、序列重采样。',
      },
    ],
    states: [
      '默认 4px 方点、6px 点距（点阵签名）；不亮的点留 12% 不透明度，像熄灭的 LED（ghost=0 不画）。',
      '换图案时按 morph 换场 0.56 秒：wave（默认，从中间往外）、implode、sweep、dissolve、flow、none；enter 进场、active=false 退成全暗。',
      '减少动态效果（MotionPreference 开到 reduce 或 system）：每个图案停在最能读出意思的一帧；进度、电平、文字照常跟着变。',
      'paused：停在当前一帧。',
      '文字放得下就居中不动，放不下从右往左滚（每秒 8 格）。',
      'done 画勾后停住；error 画叉、左右抖约 0.4 秒后停住。',
    ],
    donts: [
      '数字、行情、表格里的读数不用它装饰：它只表达「在等、在连、在流、做完了、出错了」这类状态。',
      '工作台里不换 look（默认 signature，跟主题走、不带底板）；LED、VFD、辉光管、CRT 这些外观留给待机页、晨报、营销页与文档插图。',
      '有真实进度才给 value；没有就别假装（不给 value 的 fill 是循环）。',
      '一屏里同时在动的不超过五六个：多了抢注意。',
      '不要改点边与点距的默认值来「放大」：要大就加列行，4 / 6 是点阵签名。',
    ],
    composition: 'DotField\n  span（role=status 或 progressbar）\n    canvas（全页共用的 requestAnimationFrame 循环）',
    keys: [],
  },
  {
    id: 'matrix-orb',
    group: 'readouts',
    cardHeight: 261,
    title: 'MatrixOrb 点阵状态球',
    summary:
      '一盘方点排成圆：待命慢呼吸，聆听同心波跟输入电平（麦克风音量）走，思考几个热点绕着转；另有流式、完成、出错三态（并入自 SmoothUI siri-orb / ai-core 的六态约定，用点阵自己的方式表达）。点阵签名件的动态版，用来表达 Agent 在做什么。学自 rare-ui。',
    exports: ['MatrixOrb'],
    propParts: [
      { part: 'MatrixOrb', note: '画在 canvas 上，role=img；状态用文字另外读出。颜色取元素的 color，跟主题走。' },
    ],
    states: [
      '待命：慢呼吸。',
      '聆听：同心波跟 level（输入电平）走。',
      '思考：几个热点绕着转。',
      '流式：由内向外的脉冲环，节奏固定、不跟电平（并入自 SmoothUI 的六态约定）。',
      '完成：亮而平，点变绿。',
      '出错：亮斑在原地乱跳，点变红。',
    ],
    donts: [
      '只表达 Agent 真实在做的事，不当装饰。',
      'label 要传（读屏名字）；状态用 status 传（状态机，旧的 state 留一个版本）。',
    ],
    composition: 'MatrixOrb\n  canvas（requestAnimationFrame 循环）',
    keys: [],
  },
  {
    id: 'arcade-pixel',
    group: 'readouts',
    cardHeight: 520,
    title: 'ArcadePixel 像素屏',
    summary:
      '街机式像素屏：5x7 点阵字体或自带精灵画在 canvas 上，可选打字、擦除、闪烁、跑马灯四种进场，再叠扫描线、CRT 暗角与荧光。取自 SmoothUI（MIT）。',
    exports: ['ArcadePixel', 'ARCADE_SPRITES'],
    props: [
      {
        part: 'ArcadePixel',
        note: '画布 aria-hidden，文字另放 sr-only 给读屏；屏外与标签页隐藏时动画暂停。文字与精灵二选一，都给时精灵优先。',
        rows: [
          {
            name: 'text',
            type: 'string',
            desc: '用内置 5x7 字体画的文字；只认拉丁字母、数字与 - , : ! ? . * 空格，其余画成空格。',
          },
          {
            name: 'sprite',
            type: 'number[][]',
            desc: '二维数组，值是色板下标，0 为空。内置 ARCADE_SPRITES：alien、alienAlt、arrow、heart。',
          },
          {
            name: 'palette',
            type: 'string[]',
            default: "['transparent', 'var(--accent)']",
            desc: '下标对应的颜色，CSS 颜色或 var(--token)；下标 0 是底。',
          },
          { name: 'pixelSize', type: 'number', default: '8', desc: '一个像素格的边长（CSS 像素）。' },
          { name: 'gap', type: 'number', default: '1', desc: '像素格之间的间隔。' },
          { name: 'columns', type: 'number', desc: '显示窗口的宽（格数），默认等于内容宽；跑马灯用它定窗口。' },
          {
            name: 'animate',
            type: "'none' | 'type' | 'wipe' | 'blink' | 'marquee'",
            default: "'none'",
            desc: '进场动画；marquee 一直滚。',
          },
          { name: 'loop', type: 'boolean', default: 'false', desc: '进场动画是否反复；blink 在 loop 下一直闪。' },
          { name: 'speed', type: 'number', default: '1', desc: '动画速度倍数。' },
          {
            name: 'glow',
            type: 'boolean | number',
            default: 'false',
            desc: '荧光外溢；数字是强度 0 到 1，true 为 0.65。',
          },
          { name: 'scanlines', type: 'boolean', default: 'false', desc: '缓慢上漂的扫描线。' },
          { name: 'crt', type: 'boolean', default: 'false', desc: '暗角、红蓝边色散、滚动亮带与轻微闪烁。' },
          {
            name: 'label',
            type: 'string',
            desc: '读屏名，不给用 text；纯精灵又没给就当装饰，整块对读屏隐藏（包里不带兜底文案）。',
          },
        ],
      },
    ],
    states: [
      '静态（animate=none）：画好就停，不占动画帧。',
      'type / wipe / blink：播完停在整屏；loop 时反复。',
      'marquee：一直滚；屏外或标签页隐藏时暂停。',
    ],
    donts: [
      '没有中日韩字：5x7 字体只有拉丁字母、数字与几个标点，中文要用别的件。',
      '不要拿它画行情数字或价格；它是装饰与状态牌，读数用 Lcd。',
      '它不是可读的文本控件：文字在 sr-only 里，别指望复制画布上的字。',
      '不要写死颜色：色板传 var(--token)；CRT 叠层的暗、亮、色散三色读 --lcd-bg / --lcd-fg / 状态色，可用 --arcade-* 覆盖。',
    ],
    composition: 'ArcadePixel\n  canvas（aria-hidden）\n  CRT 叠层（扫描线、暗角、色散、闪烁）\n  span.sr-only',
    keys: [],
  },
  {
    id: 'use-scrubber',
    group: 'quant',
    cardHeight: 200,
    title: 'useScrubber 序列扫读',
    summary:
      '序列图共用的扫读钩子：指针在图上移动或键盘走，选中一格。←→ 一格，Shift+←→ 三格，Home / End 到头尾，Esc 清掉。可受控，几张图共用一个选中格。功能参照 Arc 的 Revenue explorer。',
    exports: ['useScrubber'],
    props: [
      {
        part: 'useScrubber(options)',
        note: '返回 { index, set, pointer, keys, props }：props 是 pointer 与 keys 的合并，整个摊在图的容器上；几张图共用时把 pointer 摊在每张上、keys 摊在外层。',
        rows: [
          { name: 'count', type: 'number', desc: '一共几格。格数变少时越界的选中格当作没选中。' },
          {
            name: 'mode',
            type: "'point' | 'band'",
            default: "'point'",
            desc: 'point：格是点（折线），指针落到最近的点；band：格是带（柱），落在哪条带里。',
          },
          { name: 'index', type: 'number | null', desc: '受控的选中格；不给就钩子自己管。' },
          { name: 'onIndexChange', type: '(index: number | null) => void', desc: '选中格变了（含清掉，null）。' },
        ],
      },
    ],
    states: [
      '没选中：index 为 null，图上不画十字线。',
      '没选中时按 ←→：先落到最新一格（最后一格）。',
      '指针离开或失焦：清掉。',
      'Esc：清掉；已经没选中时不拦截，Esc 照常往外冒（关对话框）。',
    ],
    donts: [
      '不要把 pointer 摊在比图大的元素上：横坐标按那个元素的宽换成格号。',
      '不要用它做一段区间的刷选：那是 BrushChart。',
      '组合键（Ctrl、Alt、Meta）不拦截，留给浏览器与应用快捷键。',
    ],
    composition: 'useScrubber\n  scrubKey（键位表，纯函数）\n  scrubIndexAt（横坐标到格号，纯函数）',
    keys: [
      ['← →', '选中格前后一格；没选中时先落到最新一格'],
      ['Shift + ← →', '一次三格（Arc Revenue explorer 页面写明 Shift+arrow 走三个月，2026-11-14 读）'],
      ['Home / End', '第一格 / 最后一格'],
      ['Esc', '清掉选中'],
    ],
  },
  {
    id: 'brush-chart',
    group: 'quant',
    cardHeight: 330,
    title: 'BrushChart 刷选条与主图联动',
    summary:
      '一条整段序列的概览条，上面套一个可拖的窗口，主图只画窗口里的那一段：拖中间平移、拖两端缩放、点窗口外的地方把窗口移过去。主图上指针或 ←→ 扫读。可作 EquityCurve 的底座。功能参照 Arc 的 Brush chart。',
    exports: ['BrushChart', 'BrushStrip'],
    props: [
      {
        part: 'BrushChart',
        note: '图画在 viewBox 里（竖向就是像素），文字与十字线是叠在上面的 HTML，不用量尺寸。窗口是 [start, end)：含起点、不含终点，单位是点的下标。',
        rows: [
          { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
          {
            name: 'gaps',
            type: "'break' | 'connect' | { maxGap }",
            default: "'break'",
            desc: 'values 里 null 的画法。',
          },
          { name: 'linkGroup / times', type: 'string | null / number[]', desc: '联动组与每点的毫秒时刻。' },
          { name: 'values', type: 'number[]', desc: '整段序列，从旧到新。主图画窗口里的，概览条画全部。' },
          { name: 'label', type: 'string', desc: '整张图的读屏名（必填，包里没有文案）。' },
          {
            name: 'formatX',
            type: '(index: number) => string',
            desc: '第几个点写成什么：时间轴刻度、读数、手柄的读屏值都用它。',
          },
          { name: 'formatValue', type: '(value: number) => string', desc: '数值写成什么：纵轴刻度与读数。' },
          { name: 'labels', type: '{ start, end, window }', desc: '三个手柄的读屏名（起点、终点、整个窗口）。' },
          {
            name: 'value / defaultValue',
            type: '[number, number]',
            desc: '受控 / 不受控的窗口，默认整段。旧名 window / defaultWindow 留一个版本（@deprecated）。',
          },
          {
            name: 'onValueChange',
            type: '(window: [number, number]) => void',
            desc: '窗口变了（拖、键盘、点概览条）。旧名 onWindowChange 留一个版本。',
          },
          { name: 'minSpan', type: 'number', default: '2', desc: '窗口最少几个点：折线至少两个点才画得出来。' },
          { name: 'height / brushHeight', type: 'number', default: '160 / 40', desc: '主图与概览条的高（px）。' },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图：三个图工具的名字、表格视图（窗口里的那一段，一行一个点：横轴、值）、来源一行、导出与全屏的回调。',
          },
        ],
      },
      {
        part: 'BrushStrip',
        note: '只有概览条（SeriesExplorer 这类自己画主图的件用它）。属性是 values、value、onValueChange、formatX、labels、minSpan、height（旧名 window / onWindowChange 留一个版本）。',
        rows: [{ name: 'value / onValueChange', type: '[number, number]', desc: '窗口由上层持有（受控）。' }],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空框。外框尺寸三种状态都不变。',
      '图表契约（#288）：values 可含 null（主图与概览条同一 gaps 画法）；height="fill" 时按外框三档（矮档不画右上按钮与概览条）；给 times 与 linkGroup 就联动，时刻落在窗口外的那张不画线也不写读数。只有一条序列，不设提示框模式与图例。',
      '默认：窗口整段（或 defaultValue），概览条上窗口外变暗。',
      '拖动中：窗口换成抓取手形，主图同步变。',
      '扫读：主图上出现竖线与点，下面一行写时间与值。',
      '窗口到了最小（minSpan）：继续缩小被夹住，不再变。',
      '表格视图：主图换成窗口里那一段的表，概览条照旧能拖。',
    ],
    donts: [
      '不要用它画多条序列：它是单条权益线这类的概览加细看，多条走 SeriesExplorer 或 SmallMultiples。',
      '不要在包里写时间格式：用 formatX 传，时区与语言是调用方的事。',
      'values 里不要夹 NaN 想表示断点：窗口与概览条按下标走，断开会让下标对不上；先补好再传。',
    ],
    composition:
      'BrushChart\n  右上三件（表格视图 · 导出 · 全屏）\n  div[role=group]（主图：svg 折线与面积 · 纵轴刻度 · 十字线与点；表格视图时换成表）\n  横轴刻度 · 读数行（aria-live）\n  BrushStrip\n    svg 概览线\n    窗口（slider）· 起点手柄（slider）· 终点手柄（slider）',
    keys: [
      ['← →', '主图上：扫读前后一格；手柄上：窗口或该端移一点'],
      ['Shift + ← →', '一次三点'],
      ['Home / End', '主图上：第一格 / 最后一格；手柄上：窗口或该端到头尾'],
      ['Esc', '主图上：清掉选中'],
    ],
  },
  {
    id: 'attribution-bars',
    group: 'blocks',
    cardHeight: 560,
    title: 'AttributionBars 盈亏归因',
    summary:
      '今天（或选中区间）的钱从哪来：工作台顶行（宽体标题、维度与区间分段、表格 / 导出），点阵元信息与列头，每行编号加零轴条形（正在右、负在左，条是点阵纹理不用红绿，只有数字用涨跌色），已平仓的行整行删除线并在名称后挂点阵小标签，元信息行下面一行汇总（合计大号左带 2px 强调竖条，正负贡献小一号）；按 |贡献| 正负分组降序，超过 7 项折「其他 ×n」，费用·税永远在最底。对设计稿的 PnLAttribution 卡（卡明写不用瀑布图），语言同 SeriesExplorer。',
    exports: ['AttributionBars'],
    props: [
      {
        part: 'AttributionBars',
        note: '数据只有 items；维度与区间切换由调用方做（换 items），组件只画分段并上报。文字全从 props 来。外观读 CSS 变量，见 theme/chart-kit.css 开头。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'items',
            type: '{ key, label, value, kind?, detail? }[]',
            desc: 'kind 为 fee 的是费用·税，永远单独一行放最底；closed 是名称后的点阵小标签（整行删除线）；detail 是 tooltip 里多写的几行。',
          },
          { name: 'formatValue / formatShare', type: '(n) => string', desc: '贡献与占比写成什么字。' },
          {
            name: 'labels',
            type: '{ other: (n) => string, share: string }',
            desc: '「其他 ×n」与占比那一行的字。旧名 otherLabel / shareLabel 留一个版本（@deprecated）。',
          },
          {
            name: 'title / meta',
            type: 'string / (scale) => string',
            desc: '标题（宽体大写英文）与下一行点阵元信息；刻度 ±max 只在元信息里写一次。',
          },
          {
            name: 'dimensions / ranges',
            type: '{ label, options, value, onValueChange }',
            desc: '顶行的两组分段；换了就换 items，同一位置的条长会过渡。旧名 onChange 留一个版本。',
          },
          {
            name: 'readouts',
            type: '{ key, label, text, value? }[]',
            desc: '汇总行：第一个是合计（大号，左 2px 强调竖条），其余小一号跟在右边；标签点阵小字，value 决定涨跌色。',
          },
          {
            name: 'focusKey / onSelect',
            type: 'string / (key) => void',
            desc: '联动的品种：它的条转强调色纹理；点击或 Enter 写联动上下文。',
          },
          {
            name: 'footer',
            type: '{ count, source?, note? }',
            desc: '页脚一行：左边点阵 SOURCE，右端「项数 · 声明」（研究账本不计入）。',
          },
          {
            name: 'actionLabels / heads',
            type: 'object',
            desc: '顶行按钮的读屏名与列头（编号、项、贡献、占比，可带 shareTitle 写明分母；点阵小字）；导出与全屏的回调不给就不画那个按钮，表格视图总有。',
          },
          { name: 'maxItems', type: 'number', default: '7', desc: '超过几项折进「其他」（含「其他」这一行）。' },
        ],
      },
    ],
    states: [
      '图表契约（#291）三种状态：盖在清单上（约五行高的框），加载与出错时汇总行不画、表格钮禁用；不给 emptyText 时没项照旧画空清单。行首名字被截断时悬停出全名。不接联动、标注轨道、缺数据、图例、提示框模式、变矮三档、阈值：按 |贡献| 排序的类别条，没有时间轴。',
      '默认：正组在上、负组在下，各按 |贡献| 降序；刻度 ±max 写在页脚。',
      '焦点：focusKey 对应的条转强调色纹理。',
      '悬停或聚焦一行：LCD tooltip 写数值、占比与明细。',
      '表格视图：右上角第一个按钮切到表格，键盘可达（无障碍兜底）。',
    ],
    donts: [
      '不要用瀑布图：阅读要跟踪累计基线，认知负荷高。',
      '不要用颜色区分账户或策略：标签说清楚就够。',
      '不要在条上用涨跌色：涨跌色不上面积，只有右侧数字用。',
      '不要在这里拆已实现 / 未实现：这里只回答「谁贡献了多少」。',
      '不要做庆祝性反馈（实时更新只让数字滚动、条跟随）。',
    ],
    composition:
      'AttributionBars\n  Toolbar 顶行（标题 · 维度 / 区间分段 · 表格 / 导出 / 全屏）\n  点阵元信息\n  汇总行（合计 · 正贡献 · 负贡献）\n  列头 + ul 每行（编号 · 标签 + 平仓小标签 · 零轴 + 条 · 数字 · 占比；悬停出 LCD tooltip）\n  页脚一行（SOURCE · 项数与声明）',
    keys: [
      ['Enter', '点击当前行（写联动）'],
      ['Esc', '收起 tooltip'],
    ],
  },
  {
    id: 'equity-curve',
    group: 'quant',
    cardHeight: 460,
    title: 'EquityCurve 权益曲线',
    summary:
      '权益线加镜像回撤：上区 2px 权益线（series-1）、可选 1px 灰虚线基准，下区回撤面用点阵 / 斜线纹理，末点橙色旁标最终值；线性 / 对数纵轴、底下概览刷选条、表格视图。横轴按点的时刻摆。对设计稿的 EquityCurve 卡。',
    exports: ['EquityCurve'],
    props: [
      {
        part: 'EquityCurve',
        note: '包里不带语言：标题、图例、数值与时间的写法都由调用方传。外观读 CSS 变量，见 theme/chart-kit.css 开头。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约）；不给 emptyText 时没点照旧不画。',
          },
          {
            name: 'legend / legendPosition',
            type: 'ChartLegendLabels / auto | right | bottom',
            desc: '给了就用共用图例（可隐去基准、回撤）。',
          },
          {
            name: 'tooltipMode',
            type: "'shared' | 'nearest'",
            default: "'shared'",
            desc: 'nearest 只写权益与基准里离指针近的那条。',
          },
          {
            name: 'height',
            type: "number | 'fill'",
            default: '128',
            desc: '上区高度；fill 填满定高的外框并按三档让位。',
          },
          {
            name: 'annotations',
            type: 'Omit<AnnotationTrackProps, "domain">',
            desc: '事件轨道，放在回撤区与横轴之间；domain 按窗口自动给。',
          },
          {
            name: 'points',
            type: '{ time, equity, drawdown, title, equityText, drawdownText }[]',
            desc: '一点一笔；time 是毫秒时刻，横轴按它摆；文字已按币种位数格式化。',
          },
          { name: 'benchmark', type: '{ name, values }', desc: '与 points 一一对应的基准数值；不给就不画。' },
          { name: 'axis / formatTime', type: '(n) => string', desc: '纵轴刻度与基准读数、横轴默认刻度的写法。' },
          {
            name: 'xTicks',
            type: '(start, end) => { time, label }[]',
            desc: '宿主自己给整点 / 整日刻度（按显示时区）；不给就在窗口里均分 5 个。',
          },
          { name: 'labels', type: 'object', desc: '回撤、时刻列头、线性 / 对数、概览条三个手柄、右上三件的文字。' },
          {
            name: 'onValueChange',
            type: '(window) => void',
            desc: '拖概览条改窗口后回调，宿主可把别的表跟着筛。旧名 onWindowChange 留一个版本。',
          },
          { name: 'onExport / onFullscreen', type: '() => void', desc: '不给就不画那个按钮；表格视图总有。' },
        ],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧什么都不画。外框尺寸三种状态都不变。',
      '图表契约（#288）：legend 给了文字就把头上的静态图例换成共用图例，可隐去基准与回撤（下区跟着收起），至少留一项；tooltipMode="nearest" 只在权益线与基准线里挑离指针近的那条，shared（默认）写权益、基准、回撤。',
      'height="fill" 时按外框高度三档：≥160 全画；50–160 不画图例、标注轨道、右上按钮、概览条与下区回撤；<50 只画权益线。纵轴刻度数随高度减少，横轴默认刻度按宽度每 130px 一个（2 到 5 个）。',
      '标注轨道（annotations）放在回撤区与横轴之间，轨名在左侧 56px 留白里；事件带 category 时按分类色 series-{i+1}（同「图上事件标记」），同一时刻不止一类时圆外一圈 series-other 细环。',
      '联动（linkGroup）：别的图在走时，这张在绘图区左上角写那一刻的权益、基准、回撤（一行，num-sm），不出浮窗。',
      '默认：全段，线性轴，末点标最终值。',
      '悬停或聚焦后 ←→：十字线与 LCD tooltip 写序号时刻、权益、基准、回撤。',
      '对数轴：权益与基准都大于 0 才能切；有 ≤ 0 的值时按钮禁用。',
      '没有回撤（一直创新高）：下区只留 0 线。',
    ],
    donts: ['不要把回撤画成实色面：用纹理。', '不要在线与面上用涨跌色：涨跌色只给文字。', '不要标除末点以外的数值。'],
    composition:
      'EquityCurve\n  头（标题 · 图例 · 线性/对数 · 表格视图/导出/全屏）\n  上区（网格 · 基准 · 权益线 · 末点 · 十字线与 LCD tooltip）\n  下区（镜像回撤纹理）\n  横轴 · 概览刷选条 · 来源行',
    keys: [
      ['← →', '在图上扫读一点（Shift 三点）'],
      ['Home / End', '扫读到头 / 尾'],
      ['Esc', '清除扫读点'],
    ],
  },
  {
    id: 'spark-tile',
    group: 'quotes',
    cardHeight: 358,
    title: 'SparkTile KPI 瓦片',
    summary:
      'KPI 瓦片：点阵小标签、LCD 数值、24px 迷你折线（可画阈值虚线）、一行变化说明；数据由调用方给，没有数据是空态，一行最多放 5 个。2026-11-18 起它就是 MetricCard variant="tile"，SparkTile 留作兼容的旧名。',
    exports: ['SparkTile'],
    props: [
      {
        part: 'SparkTile',
        note: '等于 <MetricCard variant="tile">：delta → changePct、sparkLabel → labels.spark、state → status、onClick → onSelect，新代码写 MetricCard。给了 onClick（onSelect）整块就是按钮，不给是普通块。文案都由调用方传。',
        rows: [
          { name: 'label', type: 'string', desc: '点阵小标签。' },
          { name: 'value', type: 'string | null', desc: '已格式化的数值；null 是没有数据，写 —。' },
          { name: 'unit', type: 'string', desc: '数值后面的小字（/月、/ 150%）。' },
          { name: 'rollValue', type: 'number', desc: '给了数值就像里程表一样滚着变；不给直接换字。' },
          { name: 'series', type: 'readonly number[]', desc: '迷你线的数，从旧到新；少于两个数画不出线，写 —。' },
          { name: 'sparkLabel', type: 'string', desc: '线的读屏名（整句，含「没有数据」的说法）。' },
          {
            name: 'trendTone',
            type: "'series' | 'neutral'",
            default: "'series'",
            desc: 'neutral 给越低越好的指标（线用 ink-300）。',
          },
          {
            name: 'threshold',
            type: 'number',
            desc: '阈值（跟 series 同一单位）：画 1px 琥珀虚线，纵向刻度把它算进去。',
          },
          {
            name: 'state',
            type: "'normal' | 'near' | 'over'",
            default: "'normal'",
            desc: 'near、over：边框转暗橙、说明转琥珀；over 另有一次 2px 脉冲。',
          },
          { name: 'delta', type: 'number', desc: '变化百分数，写成带符号带箭头的 ChangeText，涨跌色跟 data-updown。' },
          { name: 'note', type: 'ReactNode', desc: '变化行的小字说明；near、over 时要在这里写字。' },
          { name: 'onClick', type: '() => void', desc: '给了就是按钮。' },
        ],
      },
    ],
    states: [
      '平常：bg-200 单元格加发丝边，线 1.5px series-1，末点橙。',
      '接近 / 越过阈值：边框转暗橙，说明转琥珀；越过时脉冲一次。',
      '没有数据：数值写 —，线的位置写 —，不画样本。',
      '可点：悬停底色提亮，键盘聚焦画焦点环。',
    ],
    donts: [
      '一行不要超过 5 个；更多拆两行或进表格。',
      '迷你线不画轴、网格、数值。',
      '不要用颜色区分瓦片类型，只用标签；接近阈值要在说明里写字，不只靠边框颜色。',
      '没有数据时不要传一列 0 凑数。',
    ],
    composition:
      'SparkTile = MetricCard variant="tile"\n  ReadoutValue（数值 · RollingText 给了 rollValue 时）\n  迷你线（svg）\n  ChangeText · note',
    keys: [['Enter / Space', '给了 onClick 时触发']],
  },
  {
    id: 'meter',
    group: 'quant',
    cardHeight: 645,
    title: 'Meter 仪表',
    summary:
      '横向仪表，三种形态：条（进度、负载、敞口）、刻度（0 到 100 的读数带指针）、同步率条（带齿分段加琥珀评估刻度与右侧大百分比）；限额板传预警线与硬限，越线自己换色；颜色只传 tone。',
    exports: ['Meter'],
    props: [
      {
        part: 'Meter',
        note: '名字与数永远在，不做只有一根条。填充与指针走 gentle 弹簧；tone 一变成 warn，条体脉冲一次。',
        rows: [
          { name: 'label', type: 'ReactNode', desc: '名字（左上，ink-300）。' },
          { name: 'value', type: 'number', desc: '当前值；越界贴边。' },
          {
            name: 'max',
            type: 'number',
            default: '100',
            desc: '满量程；给了 warnAt / hardAt 而没给它时取已用与两条线里最大的，越限的部分看得见。',
          },
          { name: 'valueText', type: 'string', desc: '右边的数怎么写；不给就是四舍五入的百分数。' },
          {
            name: 'tone',
            type: 'SeverityExt',
            default: "'accent'",
            desc: '进行中 accent（橙）、健康 ok（绿）、受限或越界 warn（琥珀）、弱势 danger（红）、中性 neutral（有数、不表态，中性墨色填充）、停用 off。',
          },
          {
            name: 'display',
            type: "'bar' | 'gauge' | 'sync'",
            default: "'bar'",
            desc: 'sync 只给 paper 进度、容量使用、偏离门距离、回放进度。',
          },
          { name: 'mark', type: 'number', desc: '刻度（跟 value 同单位）：琥珀竖线，sync 里是评估点；gauge 不画。' },
          { name: 'markLabel', type: 'string', desc: '读屏用：刻度是什么（评估点、上限）；有 mark 时要给。' },
          {
            name: 'warnAt',
            type: 'number',
            desc: '预警线（软限，跟 value 同单位）：半透明琥珀 1px；达到它 tone 换成 warn。gauge 不画。',
          },
          { name: 'hardAt', type: 'number', desc: '硬限：红色 2px；达到它 tone 换成 danger。gauge 不画。' },
          {
            name: 'limitLabels',
            type: '{ warn?: string; hard?: string }',
            desc: '读屏用：两条线的说法，数与单位由调用方写（预警线 80%、硬限 100%），接在读数后面。',
          },
        ],
      },
    ],
    states: [
      'bar：10px 凹槽里点阵纹理填充（4px 实 2px 空），长度编码量。',
      'gauge：34px 凹槽、中线、底部 0/25/50/75/100 刻度，指针带光；弱势用 danger（红）。',
      'sync：14px 带齿条，右侧大百分比（display-dense 字），琥珀刻度是评估点。',
      'warn：条与数转琥珀，条体脉冲一次；off：全部转灰。',
      'tone 是 SeverityExt（G6）：neutral 是中性档（#178），填充与指针用中性墨色 --k-status-neutral-foreground，名字与数照常，不像 off 那样全部转灰。',
      '限额：线下照传入的 tone；达到预警线（等于也算）转琥珀并脉冲一次，达到硬限转红再脉冲一次；根上 data-state 是 normal / warn / breach。',
    ],
    donts: [
      '不要传颜色，只传 tone。',
      '限额板不要自己按线算 tone，传 warnAt / hardAt；状态词（接近、越限）写进 valueText。',
      '越界、受限要在名字或数里写字，不只靠琥珀色。',
      '不要用 sync 做普通进度条。',
      '高频（> 2Hz）更新的量不要用它，用读数。',
    ],
    composition: 'Meter\n  role="meter" 的槽（读屏读 aria-valuenow 与 valuetext）',
    keys: [],
  },
  {
    id: 'flow-gauges',
    group: 'quant',
    cardHeight: 390,
    title: 'FlowGauges 订单流仪表行',
    summary:
      '订单流四个仪表一行：Market Pressure、Price Change（零轴居中，−100…+100）、DOM Pressure（前 N 档买卖挂单柱）、Delta Divergence（多周期 LED 矩阵）；只收算好的数，窗口不足写 N/A。',
    exports: ['FlowGauges'],
    props: [
      {
        part: 'FlowGauges',
        note: '口径（窗口、逐笔方向、档位怎么算）不在包里，由调用方（应用的 Worker）算好传入。一屏最多放一行（仪器预算）。不做声音、不做闪烁。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'gauges',
            type: 'readonly FlowGaugeData[]',
            desc: '每格一个，kind 是 pressure | priceChange | dom | divergence。',
          },
          { name: 'label', type: 'string', desc: '整行的读屏名。' },
          {
            name: 'labels',
            type: '{ na?, estimate? }',
            desc: "没有数的位置写什么（默认 'N/A'）、估算标记的字（默认 'est.'）；旧名 naText / estimateText 留一个版本。",
          },
        ],
      },
      {
        part: 'pressure / priceChange 格',
        rows: [
          { name: 'value', type: 'number | null', desc: '−100 到 +100；窗口不足传 null，不填零。' },
          { name: 'valueText', type: 'string', desc: '已格式化的带符号数。' },
          { name: 'estimated', type: 'boolean', desc: '无逐笔方向、数是估的：灰显并标估算。' },
          { name: 'title / note', type: 'string / ReactNode', desc: '点阵小标题（含周期）与一行说明。' },
        ],
      },
      {
        part: 'dom 格',
        rows: [
          { name: 'bids / asks', type: 'readonly number[]', desc: '各档的量，从最优价往外；两边都空是 N/A。' },
          { name: 'summary', type: 'string', desc: '读屏用的整句，柱子本身对读屏是空的。' },
        ],
      },
      {
        part: 'divergence 格',
        rows: [
          {
            name: 'rows',
            type: '{ window, cells, summary }[]',
            desc: 'cells 是 off | on | ok | warn 的一行 LED；null 是 N/A（数据不足）；summary 是读屏整句。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#291）三种状态：盖在整行四格上，每格只留标题、不画数；没有仪表时给了 emptyText 才盖。缺数据早就有（null 写 N/A，不填零）。四个当下读数没有时间轴与数值轴：不接联动、标注轨道、阈值、图例、提示框，一行固定高，变矮三档不适用。',
      '正常：压力条从中线往右（series-1）或往左（series-2），数字带符号。',
      '窗口不足：写 N/A，条不画，不填零。',
      '估算：数与条灰显，旁边写估算字。',
      '压力不是盈亏：不用涨跌色，data-updown 对它不起作用。',
    ],
    donts: [
      '不要把算法放进组件，传算好的数。',
      '窗口不足不要传 0。',
      '不要加声音或闪烁；告警走告警中心。',
      '一屏不要放两行。',
    ],
    composition: 'FlowGauges\n  每格 section（点阵标题、读数、一行说明）',
    keys: [],
  },
  {
    id: 'regime-strip',
    group: 'quant',
    cardHeight: 219,
    title: 'RegimeStrip 市场状态带',
    summary:
      '市场状态带：状态模型把历史分成几种状态，画成无缝色带叠在任何时间轴下，配图例；颜色是类别（series-1…7）不是好坏；RegimeBand 只画带。',
    exports: ['RegimeBand', 'RegimeStrip'],
    props: [
      {
        part: 'RegimeStrip',
        note: '带加图例；RegimeBand 的属性全部适用。分状态收益表不在本件里，由调用方用表格摆在下面。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          { name: 'linkGroup', type: 'string | null', desc: '只跟随：同组的图在走时画竖线、图例里那一刻的状态加粗。' },
          { name: 'title', type: 'ReactNode', desc: '图例上方的标题行。' },
          { name: 'current', type: 'string', desc: '当前所处状态的 id。' },
          {
            name: 'labels',
            type: '{ current?, estimate? }',
            desc: "「当前」的字（给了 current 就要给）、有估算段时图例末尾的字（默认 'est.'）；旧名 currentText / estimateText 留一个版本。",
          },
          {
            name: 'onSelect',
            type: '(state: RegimeState | null) => void',
            desc: '给了图例每项就是按钮：点选高亮，再点同一项取消（传 null）；旧名 onPickState（给 id）留一个版本。',
          },
        ],
      },
      {
        part: 'RegimeBand',
        note: '只画带。宽度与时间的对应由调用方传 scale，把它放在跟上面时间轴同宽的容器里。',
        rows: [
          {
            name: 'segments',
            type: 'readonly { from, to, state, estimated? }[]',
            desc: '状态段；时间单位由调用方定，跟 scale 一致。',
          },
          {
            name: 'states',
            type: 'readonly { id, name, color, detail? }[]',
            desc: 'color 是 1 到 7（series-N）；≤ 6 态，挑色距大的（1、2、4、7）。',
          },
          {
            name: 'scale',
            type: '(time: number) => number',
            desc: '时间到 0–1 的位置；不给就在最早与最晚之间线性排。',
          },
          { name: 'activeState', type: 'string | null', desc: '高亮某状态，其余变淡到 25%。' },
          { name: 'describe', type: '(segment, state) => string', desc: '每段的悬停与读屏文字；不给只写状态名。' },
          { name: 'label', type: 'string', desc: '整条带的读屏名。' },
        ],
      },
    ],
    states: [
      'state.level（#433）：给了 0–4 就取情绪温度色带同一档的颜色，盖掉 color 与 tone；sentimentLevelStates 生成五档状态。',
      '图表契约（#291）：linkGroup 只跟随不发布（带上没有扫读）：同组的图在走时，带上画竖线，图例里那一刻所处的状态名加粗；时刻与段同单位（scale 一致）。三种状态盖在带上（14px，一行的矮档）。',
      '图例是状态的高亮开关（onSelect），不是隐去，不换成共用图例；带是类别色块，不设阈值、提示框模式与缺数据画法（没识别出的时段就是没有段，留底色）。',
      '平常：14px 无缝色带，图例里每个状态一个色块加名字。',
      '高亮：选中的状态保持，其余变淡。',
      '估算段（样本外最后一段常见）：带上叠斜纹，图例末尾写估算字。',
      '当前状态：图例里它后面写「当前」。',
    ],
    donts: [
      '不要用涨跌色或 signal 色：危机也是 series 色，颜色是类别不是好坏。',
      '不要超过 6 个状态。',
      '不要只靠颜色认状态，图例里一定有名字。',
    ],
    composition: 'RegimeStrip\n  RegimeBand\n  图例（色块 + 名字 + 小字）',
    keys: [['Enter / Space', '给了 onSelect 时，图例项点选或取消高亮']],
  },
  {
    id: 'consensus-block',
    group: 'quant',
    cardHeight: 473,
    title: 'ConsensusBlock 必要条件块',
    summary:
      '写命令提交前的必要条件块：当前意图、各必要条件的满足或阻止、结论与参数 hash；不是投票，任一方未过、未返回、超时、失效都不可提交，裁决永远在执行网关与账户服务。',
    exports: ['ConsensusBlock', 'countConsensus'],
    props: [
      {
        part: 'ConsensusBlock',
        note: '各方的判定来自各自的权威，件只画不判，不合成第四种判断。一个表单只放一个。结构不皮肤化。',
        rows: [
          { name: 'label', type: 'string', desc: '整块的读屏名。' },
          {
            name: 'subject',
            type: 'ReactNode',
            desc: '要提交的是什么（下单 · 账户 A · 买 300750 × 2,000）；旧名 intent 留一个版本。',
          },
          {
            name: 'parties',
            type: 'readonly ConsensusParty[]',
            desc: '各方：key、label、state、message、detail?；detail 有就整格是按钮，点开才看。',
          },
          {
            name: 'verdict',
            type: "'ok' | 'warn' | 'blocked'",
            desc: '结论，由调用方给；warn 可提交但确认框要列出警告。',
          },
          { name: 'verdictText', type: 'string', desc: '结论的字（可提交 / 不可提交）。' },
          { name: 'summary', type: 'ReactNode', desc: '结论行左边的计数句，用 countConsensus 的结果拼。' },
          { name: 'hash', type: 'string | null', desc: '参数 hash；未就绪传 null，显示 —。' },
          { name: 'onHashClick', type: '() => void', desc: '给了 hash 就是按钮（复制）。' },
          { name: 'stateLabels', type: 'Partial<Record<ConsensusState, string>>', desc: '各状态的字，缺省是英文。' },
        ],
      },
      {
        part: 'countConsensus(parties)',
        note: '数各状态的个数，给计数句用：unknown、timeout、stale、pending 都归 open，不算通过。',
        rows: [{ name: 'parties', type: 'readonly ConsensusParty[]', desc: '返回 { pass, warn, blocked, open }。' }],
      },
    ],
    states: [
      'pass 满足；warn 接近（不阻止）；blocked 未过（红菱形，抖一次）。',
      'unknown 未返回（暗灯）；timeout 超时（琥珀灯闪一次）；stale 已失效（琥珀空心环，需重检）。',
      'pending 评估中（橙环，句子写评估中）。',
      '每一格都有状态字与一句话：状态不只靠灯的颜色。',
    ],
    donts: [
      '不要把它当投票：多方同意不等于授权。',
      '不要在前端合成第四种判断，verdict 由权威给。',
      '研究类命令不要用它。',
      '一个表单不要放两个。',
    ],
    composition:
      'ConsensusBlock\n  各方的格（点阵名、灯 + 状态字、一句话）\n  详情（点开）\n  结论行（计数、结论、hash）',
    keys: [
      ['Tab', '在有详情的格与 hash 之间移动'],
      ['Enter / Space', '展开或收起该方的详情；点 hash'],
    ],
  },
  {
    id: 'calendar-heatmap',
    group: 'quant',
    cardHeight: 560,
    title: 'CalendarHeatmap 日历热力图',
    summary:
      '月历格：底色是收益（或换手）的低饱和发散热力，格内日期左上、数值右下，左下点阵事件点（最多 3 个，更多写 +n）；休市日灰底写「休」，今天强调色描边，周标 W40。切「事件」视图时格子不着色。mode 为 year 是整年的格子。对设计稿的 Calendar 卡；功能参照 Arc 的 Activity heatmap。',
    exports: ['CalendarHeatmap'],
    props: [
      {
        part: 'CalendarHeatmap',
        note: '日期是不带时区的日历日 YYYY-MM-DD，用 @internationalized/date 的 CalendarDate 算（不碰本地时区）。样式在 theme/calendar-heatmap.css。年视图用的是整年的格子（一周一列），不是 12 个缩小月历（待定：第一版先做整年格子）。',
        rows: [
          {
            name: 'view="level" / levelNames / levelShare',
            type: "'level' / [5 个档名] / { days, label }",
            desc: '#433：按 day.level（0–4，sentimentLevel 算）着情绪温度同一套五档色（混 40% 格底），休市与 level 为 null 的格不着色；levelNames 画档位图例；levelShare 在下面画近 N 个有档位的交易日（到 today 为止）各档占比条，每档写整数百分比、相加 100。',
          },
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'days',
            type: '{ date, value, open?, events? }[]',
            desc: 'value 没有数据传 null（与 0 持平分开）；open 为 false 是休市日；events 是事件点（tone 为 holding / high 的画琥珀点）。',
          },
          {
            name: 'mode / month',
            type: 'month | year / YYYY-MM',
            default: 'month',
            desc: '月历显示哪个月（不给取最晚那天所在的月）；year 用 from / to。',
          },
          {
            name: 'view',
            type: 'pnl | turnover | events',
            default: 'pnl',
            desc: '收益用发散色；换手用序数色 seq；事件视图格子不着色、列事件文字。',
          },
          { name: 'today', type: 'string', desc: '今天：强调色描边；晚于今天的日子不着色、只有事件点。' },
          { name: 'weekStart', type: '0 | 1', default: '1', desc: '一周从周日（0）还是周一（1）起。' },
          {
            name: 'weekdayLabels / monthLabels / weekLabel / closedLabel',
            type: 'strings',
            desc: '星期、月份、周标（W40）与「休」，文字由调用方按界面语言传。',
          },
          {
            name: 'formatValue / describe',
            type: 'functions',
            desc: '格里的数值怎么写；选中的一天读成一句（读数行与读屏）。',
          },
          {
            name: 'total / toolbar',
            type: '{ text, value } / ReactNode',
            desc: '顶行右侧的月合计（按正负用涨跌色）；左边放视图切换与月份说明。',
          },
          {
            name: 'actionLabels / tableHeads',
            type: 'object',
            desc: '右上角三件与表格视图的文字；导出与全屏回调不给就不画，表格视图总有。',
          },
          { name: 'onSelect', type: '(date: string) => void', desc: '点一天或选中后按 Enter（写联动 range）。' },
          {
            name: 'reveal',
            type: 'boolean',
            default: 'false',
            desc: '进场时格子依次淡入长大（年视图一列一列、月历一天一天）；月份或区间变了会重播。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（给了 emptyText 时）盖在格子区上，月历照画空格；色例换成共用色标图例：收益视图五档发散（最小 · 0 · 最大，两端是 legend 的字），换手视图五档顺序灰（0 · 一半 · 最大），事件视图不画。格里的数比格宽时不压隔壁格，调用方宜写缩写。',
      '默认：开市日按收益着色，休市日灰底写「休」，今天描边。',
      '格色：发散色浅档是大多数，深档只给超月内 80 分位的格；全饱和不出现。',
      '换手视图：序数色，格从暗到亮。',
      '事件视图：格子不着色，每格最多列两条事件文字。',
      '没有数据的日子：只有日期与「·」，与持平（中点灰）不同。',
      '悬停：tooltip 从 0.8 倍弹到 1，格子的描边与色平滑过渡；reveal 开着时进场格子依次淡入。',
    ],
    donts: [
      '不要用涨跌色填格：涨跌色不上面积，只有月合计的数字用。',
      '不要拿颜色深浅读精确值：数在格子右下，颜色只给方向与大概多大。',
      '不要做 streak、「连胜」计数。',
      '不要传带时区的时间戳：传日历日字符串，休市与否由调用方（交易日历）定。',
    ],
    composition:
      'CalendarHeatmap\n  顶行（toolbar · 月合计 · 表格视图 / 导出 / 全屏）\n  月历 div[role=grid]（周标 · 每天一个 button：日期 · 数值 · 事件点）或 年视图 svg\n  LCD tooltip · 读数行（aria-live）· 色例',
    keys: [
      ['← →', '前后一天；没选中时先落到最后一天'],
      ['↑ ↓', '前后一周'],
      ['Home / End', '区间第一天 / 最后一天'],
      ['Enter', '触发 onSelect'],
      ['Esc', '清掉选中'],
    ],
  },
  {
    id: 'horizon-chart',
    group: 'quant',
    cardHeight: 360,
    title: 'HorizonChart 地平线图',
    summary:
      '十几个品种的日内收益叠成窄带，一屏看完：每行把正负值折成几条叠起来的带，颜色越深值越大，正负用发散色（涨跌色只给右边的数）。所有行共用一个扫读位置，行序变了行滑到新位置，指针所在的那一行出 LCD 窗；右上有表格视图。功能参照 Arc 的 Horizon chart。',
    exports: ['HorizonChart', 'HorizonLegend'],
    props: [
      {
        part: 'HorizonChart',
        note: '每行一个 svg（viewBox，竖向是像素），右边一列写值：没选中写最新值，选中后写那一格。各行点数应当相同，短的行末尾当没有值。',
        rows: [
          {
            name: 'loading / error / emptyText',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约），没有行时留 120px 的框。',
          },
          {
            name: 'tooltipMode',
            type: "'nearest' | 'shared' | 'none'",
            default: "'nearest'",
            desc: 'shared 一个窗列全部行；none 不出窗（右边一列已经是全部行的读数）。',
          },
          {
            name: 'gaps / linkGroup / times',
            type: 'GapMode / string | null / number[]',
            desc: '缺数据画法、联动组与每格时刻。',
          },
          {
            name: 'rows',
            type: '{ key, label, values, selected?, onSelect? }[]',
            desc: '每行一个品种：名字与从旧到新的值（带正负）。给了 onSelect 行名是按钮、点带也算，selected 给那一行描边。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名（必填）。' },
          {
            name: 'formatValue',
            type: '(value: number) => string',
            desc: '右边一列的值写成什么字，正负号由调用方定。',
          },
          {
            name: 'formatX',
            type: '(index: number) => string | HorizonAxis',
            desc: '读数行写第几个点是什么时间；不给没有读数行。给 HorizonAxis 时另有刻度 ticks、时段断点 breaks、最新一格 now（盘中后面还没到）、受控扫读 index 与 onIndexChange、读数行放哪 readout。',
          },
          {
            name: 'bands',
            type: 'number',
            default: '3',
            desc: '几条带（待核对：Heer 等《Sizing the Horizon》比较过 2 到 4 带，没读到原文结论）。',
          },
          {
            name: 'scale',
            type: "'shared' | 'row'",
            default: "'shared'",
            desc: 'shared：所有行同一把满刻度，行与行可比；row：每行各用自己的最大值，只看形状。',
          },
          { name: 'max', type: 'number', desc: '固定满刻度；不给按数据算。' },
          { name: 'rowHeight', type: 'number', default: '24', desc: '一行高（px）。' },
          {
            name: 'actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen',
            type: 'SeriesTableViewProps',
            desc: '三个图工具的名字、表格视图的读屏名与第一列（横轴位置）的列头（其余列头是各行的名字）、来源一行、导出与全屏的回调。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空图。外框尺寸三种状态都不变。',
      '图表契约（#288）：tooltipMode="shared" 在指针那一行出一个窗列全部行，nearest（默认，同以前）只给那一行；values 里的 null 让那一段带断开、右边一列写「—」；联动的一方不出窗，每行画线、右边一列就是那一刻的读数。行名中间截断（保留末 8 个字，含汉字的留 3 个）。不接图例与变矮三档（高度由行数定）。',
      '默认：每行正值的带在基线上方叠起、负值的带同一基线叠起（发散色），右边写最新值。',
      '扫读：每行同一根竖线，右边一列写那一格的值，读数行写时间；指针所在的那一行出 LCD 窗。',
      '表格视图：一行一个横轴位置、一列一行序列。',
      '共用刻度：小行只有浅带；各自刻度：每行都填满。',
      '一行全是 0 或没数据：画成空行，值写「—」或 0。',
    ],
    donts: [
      '不要拿它读精确值：颜色深浅只是量级，精确值在右边一列与读数里。',
      '不要在 scale 为 row 时比较不同行的高低：每行的满刻度不一样。',
      '不要超过十来行：行高 24px，几十行用 SmallMultiples 或表。',
    ],
    composition:
      'HorizonChart\n  右上三件（表格视图 · 导出 · 全屏）\n  div[role=group]\n    每行：名字 · 窄带 svg（正、负各 bands 条 path）· 十字线 · LCD 窗（指针所在行）· 值\n  读数行（aria-live）· 来源行',
    keys: [
      ['← →', '选中前后一格；没选中时先落到最新一格'],
      ['Shift + ← →', '一次三格'],
      ['Home / End', '第一格 / 最后一格'],
      ['Esc', '清掉选中'],
    ],
  },
  {
    id: 'small-multiples',
    group: 'blocks',
    cardHeight: 600,
    title: 'SmallMultiples 小图阵列',
    summary:
      '自选、组合里多个品种并排各一张小折线，同一个十字线：指针在任一张上移动，所有张的竖线与读数一起走；每张标题写名字与那一格的值。功能参照 Arc 的 Small multiples。',
    exports: ['SmallMultiples'],
    props: [
      {
        part: 'SmallMultiples',
        note: '一行放几张由容器宽与 minWidth 定。各张点数应当相同，短的张在超出的格上不画竖线。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'linkGroup / times',
            type: 'string | null / number[]',
            desc: '联动组与每点的毫秒时刻；不给时阵列里各张照旧共用一个十字线。',
          },
          {
            name: 'gaps',
            type: "'break' | 'connect' | { maxGap }",
            default: "'break'",
            desc: 'values 里 null 的画法。',
          },
          { name: 'items[].thresholds', type: 'ChartThresholdSpec[]', desc: '这一张的阈值。' },
          { name: 'items', type: '{ key, label, values }[]', desc: '每张一个品种：名字与从旧到新的值。' },
          { name: 'label', type: 'string', desc: '整个阵列的读屏名（必填）。' },
          {
            name: 'formatValue',
            type: '(value: number) => string',
            desc: '标题右边的值写成什么字：没选中写最新值，选中后写那一格。',
          },
          { name: 'formatX', type: '(index: number) => string', desc: '读数行写第几个点是什么时间；不给没有读数行。' },
          {
            name: 'yScale',
            type: "'each' | 'shared'",
            default: "'each'",
            desc: 'each：每张用自己的上下范围（看形状）；shared：所有张同一把（可比）。',
          },
          { name: 'minWidth', type: 'number', default: '160', desc: '每张的最小宽（px）。' },
          { name: 'height', type: 'number', default: '56', desc: '折线区高（px）。' },
          {
            name: 'onSelect',
            type: '(key: string) => void',
            desc: '给了标题就是按钮（可聚焦），点了拿到这一张的 key。',
          },
          {
            name: 'actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen',
            type: 'Partial<SeriesTableViewProps>',
            desc: '给齐前三个才有右上三件与表格视图（一行一个横轴位置、一列一张）；单独用时要给，嵌在自带工具条的积木里（SentimentCycle）可以不给。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#291）：同步十字线改走 use-chart-crosshair，阵列里各张仍共用一个选中格；指针下那一张出浮窗，别的张画线、标题行换成那一刻的数（以前每张都出浮窗，窄格里互相压住），键盘扫读时浮窗在第一张。',
      'linkGroup 加 times：跟同组的别的图联动，别的图在走时每张画线、标题行写那一刻的数，不出浮窗。values 可含 null（按 gaps 画，孤点画成 4px 圆点）；全是同一个数的平线放在中间。items[].thresholds 每张自己的阈值。三种状态盖在整个阵列上（一张小图高加标题行的框）。',
      '名字中间截断（末尾留 4 个字，全名在 title）：同一阵列里的名字常只在末尾不同。小图矮于 48px 不出浮窗（浮窗比图还高），标题行的数与读数行就是读数。每张一条线，不设图例与提示框模式；小图定高，不设 fill，不挂标注轨道。',
      '默认：每张画一条线（series-1，不按涨跌着色），标题的值按头尾比上涨跌色，标题写最新值。',
      '扫读：所有张同一格画竖线与点，标题的值换成那一格。',
      '某张没数据：线不画，值写「—」。',
    ],
    donts: [
      '不要在 each 时比较不同张的高低：每张的上下范围不一样，要比用 shared。',
      '不要放几十张：每张都是一个 svg，量大用 HorizonChart 或表格里的迷你图。',
      '不要在包里写品种名或单位：名字与值的写法都由调用方传。',
    ],
    composition:
      'SmallMultiples\n  右上三件（给了 actionLabels 才有）\n  div[role=group]（网格；表格视图时换成表）\n    每张：标题（名字 · 值；可点时是 button）· 折线区（svg 折线 · 竖线与点）\n  读数行（aria-live）',
    keys: [
      ['← →', '选中前后一格；没选中时先落到最新一格'],
      ['Shift + ← →', '一次三格'],
      ['Home / End', '第一格 / 最后一格'],
      ['Esc', '清掉选中'],
      ['Tab / Enter', '可点时到标题、触发 onSelect'],
    ],
  },
  {
    id: 'series-explorer',
    group: 'blocks',
    cardHeight: 1100,
    title: 'SeriesExplorer 序列探索',
    summary:
      '盈亏探索积木：一排 KPI 瓦片（SparkTile），点一张展开成下面的图面板；面板顶上是指标页签、区间切换、对比上一期、右上三件，图是该指标的序列（柱或线），下面是刷选条；顶行可以对账（期初到期末、差额、灯加词），页脚来源行。交互参照 Arc 的 Metric explorer，样子与内容照设计稿 IntradayPnL、PnLLedger、EquityCurve 三张卡。',
    exports: ['SeriesExplorer'],
    props: [
      {
        part: 'SeriesExplorer',
        note: '序列、区间、指标、明细表的列都由调用方传，包里没有文案。点按时间从旧到新，at 是毫秒时间戳（UTC）；区间是最近 N 个日历月。',
        rows: [
          {
            name: 'regimes.backdrop',
            type: 'boolean',
            desc: '#433：同一份段满高铺在线后面当背景色带（12% 不透明，不接指针），时间轴下的带与图例照旧；情绪档位用 levelSegments(分数, 时间) 与 sentimentLevelStates(档名) 生成。',
          },
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'gaps',
            type: "'break' | 'connect' | { maxGap }",
            default: "'break'",
            desc: '线的缺值（values 里没有这个键）怎么画。',
          },
          { name: 'linkGroup', type: 'string | null', desc: '联动组：同组的图共用十字线时刻（points 的 at）。' },
          {
            name: 'annotations',
            type: 'Omit<AnnotationTrackProps, "domain">',
            desc: '横轴下的标注轨道，domain 按窗口自动给。',
          },
          {
            name: 'kpis[].thresholds',
            type: 'ChartThresholdSpec[]',
            desc: '参考线、目标区间（不撑纵轴；limit 才撑）。',
          },
          {
            name: 'points',
            type: '{ at, values, closed? }[]',
            desc: '每个点一个时间戳与各序列的值（指标用到的、不画的值——权益、出入金——也放在这里）。closed 是休市：图上画灰色竖带，时间轴不压缩。',
          },
          {
            name: 'series',
            type: '{ key, label, kind: "bar" | "line", color?, cost? }[]',
            desc: 'bar 柱；line 折线（2px，不填面，不用涨跌色）。颜色按在完整列表里的次序取 series-1..7，筛选不重新上色；cost 是成本类（费税），柱用 ink-100 不着色。',
          },
          {
            name: 'kpis',
            type: '{ key, label, series, reduce, format, lowerIsBetter?, limit? }[]',
            desc: '每个指标一张瓦片、一个页签。limit 是限额线：图上红虚线、瓦片上琥珀虚线；lowerIsBetter 用灰色迷你线。',
          },
          {
            name: 'ranges / defaultRange',
            type: '{ key, label, months: number | null }[]',
            desc: '区间按钮；months 是最近几个日历月，null 是全部；默认选最后一个。',
          },
          {
            name: 'reconcile',
            type: '{ net, equity, cashflow?, openingEquity, format }',
            desc: '对账：期末 − 期初 应等于 Σ净盈亏 + 出入金；对得上亮 ok 灯，否则 warn 灯并写差额。三个键指向 points 里的序列。',
          },
          {
            name: 'columns / labels',
            type: 'object',
            desc: '明细表的列（表格视图里）；所有说明文字（读屏名、开关字、来源行、对账的词、右上三件的名字、刷选条手柄名）。',
          },
          {
            name: 'formatAt / formatValue / formatChange',
            type: 'functions',
            desc: '时间（ISO 次序）、图上的数、相对上一期的变化各写成什么。',
          },
          {
            name: 'onExport / onFullscreen / defaultMetric',
            type: 'callbacks / string | null',
            desc: '导出与全屏回调不给就不画按钮；初始展开哪个指标，null 是收起。',
          },
          { name: 'chartHeight', type: 'number', default: '220', desc: '图高（px）。' },
          {
            name: 'regimes',
            type: 'Omit<RegimeStripProps, "scale">',
            desc: '市场状态带：画在时间轴下，跟序列共用横轴与十字线，悬停框多一行当前所处的状态。段是左闭右开 [from, to)，单位同 points 的 at；不给就没有这一块。十字线按 14px 的带画，所以不要传 title（它会把带挤下去一行）。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#291）三种状态：加载、空（给了 emptyText）、出错时只留一块同高的图框，网格照画，瓦片、页签、刷选条要靠数据算，不画；不给 emptyText 时没点照旧写 labels.empty。',
      '缺数据：points 里某点的 values 没有这个键就是没数，线按 gaps 断开或连上、孤点补圆点，柱那一格空着。kpis[].thresholds 是参考线或目标区间（不撑纵轴），跟 limit（限额，纵轴包进来）是两回事。annotations 挂在横轴下、状态带上面，首末各外扩半格对齐柱心。',
      'linkGroup：同组的图共用十字线时刻（points 的 at），联动的一方画线并在左上角写那一刻的值。横轴字按图宽每 130px 一个（2 到 5 个）。一次只看一个指标，不设图例与提示框模式；图定高（chartHeight），变矮三档不适用。',
      '默认：展开第一个指标，最后一个区间，对比关。',
      '点瓦片：展开那个指标的面板；再点同一张收起；Esc 先清扫读点、再收起。',
      '切指标或区间：线平滑变形（Chromium），页签高亮滑过去。',
      '拖刷选条：窗口改了，区间按钮都不亮；点区间按钮回到那个区间。',
      '对比上一期：窗口前面够长才可开，画同一序列的上一期（灰色虚线，按下标对齐）；不够长开关禁用。',
      '对账对不上：灯转琥珀，差额写在后面。',
      '表格视图：右上角第一个按钮切到明细表（键盘可达）。',
      '给了 regimes：图和时间轴下多一条状态带与图例，状态段与图里的一格一点对齐；悬停某点时带上也有十字线，悬停框多一行当前状态。',
    ],
    donts: [
      '不要在包里算盈亏：已实现、手续费、净值都由调用方在 points 里给好。',
      '不要给线填面或用涨跌色：涨跌色只上数字（明细表的盈亏列、瓦片的变化行）。',
      '不要给费税着色：成本不是亏损，柱用 ink-100。',
      '不要用它画不按时间排的数据：点必须按时间从旧到新。',
      '上一期没有或为 0 时变化写破折号，不要自己补一个百分比。',
    ],
    composition:
      'SeriesExplorer\n  对账顶行（LCD：期初 → 期末 · 差额 · 灯 + 词）\n  SparkTile × n\n  面板（页签 · 区间 · 对比 · ChartActions）\n    图（div[role=slider]：svg 柱或线 · 休市带 · 限额线 · 末点 · LCD tooltip）或 表格视图\n    BrushStrip\n  来源行',
    keys: [
      ['← →', '页签上：切指标；图上：扫读前后一点（没选中时先落到最新一点）'],
      ['Shift + ← →', '图上一次三点'],
      ['Home / End', '页签：第一个 / 最后一个指标；图：第一点 / 最后一点'],
      ['Esc', '先清扫读点，再收起面板'],
      ['Enter / Space', '瓦片：展开或收起'],
    ],
  },
  {
    id: 'json-viewer',
    group: 'readouts',
    cardHeight: 511,
    title: 'JsonViewer JSON 查看器',
    summary:
      '只读的 JSON 树：对象与数组可折叠，叶子按类型上色，上面一个查找框，命中的键名与值高亮、祖先自动展开。原始消息、Agent 调用结果、连接调试用它。功能参照 Arc，实现原创。',
    exports: ['JsonViewer'],
    props: [
      {
        part: 'JsonViewer',
        note: '底座是 UI SDK 的 Tree（角色 tree）。value 换了，展开状态重来。不是 JSON 的值（undefined、日期、bigint、循环引用）不抛错：画成看得见的字。',
        rows: [
          { name: 'value', type: 'unknown', desc: '要看的值，通常是 JSON.parse 的结果。' },
          { name: 'label', type: 'string', desc: '整棵树的读屏名。' },
          {
            name: 'labels',
            type: 'JsonViewerLabels',
            desc: '文字：search（查找框的读屏名与占位）、matches(n)（命中数）、more(n)（被截掉的子项）；包里不带语言。',
          },
          {
            name: 'defaultExpandDepth',
            type: 'number',
            default: '1',
            desc: '一开始展开几层：1 只开根，2 连根的子容器。',
          },
          {
            name: 'maxChildren',
            type: 'number',
            default: '200',
            desc: '一个容器最多画多少个子项，多出的折成一行「还有 N 项」。200 没有出处，是让一次展开最多出几百行的估计，待定。',
          },
        ],
      },
    ],
    states: [
      '折叠的容器写概要：对象 {3}，数组 [5]；展开的箭头转 90 度。',
      '叶子按类型上色：字符串琥珀、数字蓝、布尔与 null 橙。',
      '查找：键名或叶子的字含查询词（不分大小写）就高亮，命中的祖先自动展开且查找期间收不掉；清空后回到你自己展开的样子。',
      '超出 maxChildren：末尾一行「还有 N 项」。',
    ],
    donts: [
      '不要用它编辑或复制：它只读；要复制用 CodeBlock。',
      '不要喂几十万行的值：它不做虚拟滚动，超大的先在数据层裁一刀，或调小 maxChildren。',
      '不要拿它显示业务表格：规整的行列用 DataGrid。',
    ],
    composition:
      'JsonViewer\n  label > input[type=search] + span[role=status]\n  Tree（UI SDK）\n    TreeItem × n（递归）：箭头、键名、概要或值',
    keys: [
      ['↑ ↓', '上下走一行'],
      ['→ / ←', '展开 / 收起，或进子级 / 回父级'],
      ['Home / End', '第一行 / 最后一行'],
      ['打字', '在树里：跳到以它开头的键名；在查找框里：查找'],
    ],
  },
  {
    id: 'step-player',
    group: 'readouts',
    cardHeight: 155,
    title: 'StepPlayer 分步进度条',
    summary:
      '左边一个播放 / 暂停 / 重放钮，右边一排圆点：当前一步撑成长条、里面的填充随时间走，走完去下一步。可循环，可点圆点跳步。学自 rare-ui。',
    exports: ['StepPlayer'],
    propParts: [{ part: 'StepPlayer', note: '值与播放状态都可受控，也可不受控。文字全由 labels 给，包里没有文案。' }],
    states: ['播放中：当前一步撑成长条，里面的填充随时间走。', '暂停、重放；可循环。', 'seekable 时可点圆点跳步。'],
    donts: [
      '它是按时间走的演示进度，不要拿它表示真实任务进度（用 Progress）。',
      '尺寸只用 sm（24）与 md（32）：直接写像素数的旧写法留一个版本。',
      '可跳时每个圆点都要有读屏名：步上写 label，或给 labels.step。',
    ],
    composition:
      'StepPlayer\n  button（播放 / 暂停 / 重放，图标弹簧缩放着换）\n  div role=group（圆点条）\n    div（一步：长条 / 亮点 / 暗点）\n      button（可跳时的点击区）',
    keys: [
      ['Tab', '到播放钮，可跳时再到每个圆点'],
      ['Enter / Space', '播放、暂停、重放；在圆点上是跳到那一步'],
    ],
  },
  {
    id: 'theme-selector',
    group: 'forms',
    cardHeight: 457,
    title: 'ThemeSelector 主题选择',
    summary:
      '每个主题一张缩略预览（迷你控制台），选中的那张加一圈环，环在选项之间用弹簧滑过去。缩略颜色由调用方传，所以能同时预览别的主题。学自 rare-ui。',
    exports: ['ThemeSelector'],
    propParts: [
      { part: 'ThemeSelector', note: 'role=radiogroup；tab 只停在选中那张。value 传 null 表示受控但还没选。' },
    ],
    states: ['选中的那张加一圈环，环在选项之间用弹簧滑过去。', '禁用：不响应。'],
    donts: [
      '缩略颜色由调用方传，不要在包里写死主题色。',
      '不要拿它选主题以外的东西：缩略图画的是一块控制台，别的选项用 ToggleGroup 或 Select。',
      '主题超过四五个时别全摆成缩略：改成下拉，缩略只放常用的。',
    ],
    composition: 'ThemeSelector\n  button role=radio（缩略 SVG + 选中环）\n  span（名字）',
    keys: [
      ['Tab', '进入 / 离开整组（停在选中那张）'],
      ['← → ↑ ↓', '移到上一张 / 下一张并选中，到头循环'],
      ['Home / End', '第一张 / 最后一张'],
    ],
  },
  {
    id: 'code-block',
    group: 'readouts',
    cardHeight: 565,
    title: 'CodeBlock 代码块',
    summary:
      '带文件名头、行号、一键复制的代码块；配色由一个强调色混出来（关键字取强调色，字符串、数字、函数是它与正文色的不同比例，注释灰），两个主题自动跟着换。词法切分是自己写的，不加依赖。学自 rare-ui。',
    exports: ['CodeBlock'],
    propParts: [
      {
        part: 'CodeBlock',
        note: '认得 ts / tsx / js / json / py / sh / css；别的语言当纯文本。开头的空行与结尾的空白会去掉。',
      },
    ],
    states: [
      '带文件名头、行号、复制钮；复制后钮变对勾、读屏名换成 labels.copied，1.8 秒复原。',
      '可高亮指定的行（强调色 12% 的底）。',
      '没有头：复制钮浮在右上角。',
    ],
    donts: [
      '复制钮的文案由调用方传（labels.copy、labels.copied；旧的 copyLabel / copiedLabel 留一个版本）。',
      '注释不要用 ink-4：深底上不到 3:1，注释色是 ink-3 斜体。',
      '不要拿它执行或渲染代码：代码只当文字画。',
    ],
    composition:
      'CodeBlock\n  div（头：名字 + 复制钮）\n  div role=region（滚动区，可聚焦）\n    pre > 每行一个 div（行号 + token）',
    keys: [
      ['Tab', '复制钮、再到滚动区'],
      ['方向键', '滚动区聚焦时滚动'],
      ['Enter / Space', '复制'],
    ],
  },
  {
    id: 'web-search',
    group: 'feedback',
    cardHeight: 311,
    title: 'WebSearch 检索来源',
    summary:
      '联网检索的来源：一枚药丸（带进度环的地球、状态文字、叠起来的来源小标）点开是一排来源卡片；WebSearchCitation 是回答正文里的行内引用，悬停或键盘聚焦弹出预览。不存也不开 URL，来源小标是站名首字母。学自 rare-ui。',
    exports: ['WebSearch', 'WebSearchCitation', 'useHoverIntent'],
    propParts: [
      {
        part: 'WebSearch',
        note: '检索中的进度环每来一条结果补上剩下的 30%，不会自己走满；第四条起最后一格是「还有 N 条」。',
      },
      { part: 'WebSearchCitation', note: '悬停停 300ms 才开、离开 150ms 才收；键盘聚焦立即开。' },
      {
        part: 'useHoverIntent',
        note: '钩子 (openDelay = 300, closeDelay = 150)：返回 { active, set(next, delay), hover }，hover 展开到触发处与弹层上。触屏不处理。',
      },
    ],
    states: [
      '药丸：进度环、状态文字、叠起来的来源小标。',
      '点开是一排来源卡片；「还有 N 条」展开全部。',
      '行内引用：悬停或键盘聚焦弹出预览。',
    ],
    donts: [
      '不存也不开 URL：要打开来源由调用方在 onOpen 里处理。',
      '「还有 N 条」「收起」由调用方传（labels.more / labels.less；旧的 moreLabel / lessLabel 留一个版本）。',
      '不要去取网站图标：来源小标是站名首字母（micro 字号），不发网络请求。',
    ],
    composition:
      'WebSearch\n  button（药丸：地球 + 文字 + 小标 + 箭头）\n  ol（来源卡片 / 骨架 / 更多 / 收起）\nWebSearchCitation\n  button（行内小标）\n  span role=tooltip（预览）',
    keys: [
      ['Enter / Space', '展开或收起来源区；在「还有 N 条」上展开全部'],
      ['Tab', '药丸、卡片（给了 onOpen 时）、行内引用；聚焦行内引用立即弹出预览'],
    ],
  },
  {
    id: 'task-list',
    group: 'forms',
    cardHeight: 231,
    title: 'TaskList 任务清单',
    summary:
      '点一行打勾：圆圈填上强调色、对勾一笔画出来、文字被一道线划掉，划完这一行沉到底部，其余行弹簧补位；再点取消，回到原位。学自 rare-ui。',
    exports: ['TaskList'],
    propParts: [{ part: 'TaskList', note: '每行是 role=checkbox 的按钮；屏外有 role=status 的区播报勾上与取消。' }],
    states: ['未勾：空圈。', '已勾：圆圈填强调色、对勾画出、文字划掉，沉到底部。', '再点取消，回到原位。'],
    donts: [
      '任务文案与标签由调用方传。',
      '不要拿它做多选筛选：勾上的行会沉底换位置，筛选用 ChipGroup 或 Checkbox。',
      '任务的真实状态以数据为准：勾选只回调 onValueChange，写不写回由调用方定。',
    ],
    composition:
      'TaskList\n  li（layout 动画）\n    button role=checkbox（圆圈 + 对勾 + 划线文字）\n  li role=status（播报）',
    keys: [
      ['Tab', '在各行之间移动'],
      ['Space / Enter', '勾上或取消'],
    ],
  },
  {
    id: 'refresh-control',
    group: 'forms',
    cardHeight: 80,
    title: 'RefreshControl 自动刷新',
    summary:
      '自动刷新的间隔分段（TradingView 筛选器是 10 秒 / 1 分钟 / 不刷新）+ 立即刷新钮 + 上次刷新时刻 + 下次倒计时。受控：间隔、上次时刻、在不在刷都由调用方给，到点调 onRefresh；标签页隐藏时停，回来过了点马上刷。',
    exports: ['RefreshControl', 'useAutoRefresh', 'formatRemaining', 'formatRefreshClock'],
    propParts: [
      {
        part: 'RefreshControl',
        note: 'options 每项 { value 毫秒（0 是不刷新）, label }；文字都在 labels。refreshing 时图标转圈、倒计时停、钮 aria-disabled（不丢焦点）。',
      },
      {
        part: 'useAutoRefresh({ interval, lastRefreshed, onRefresh, refreshing?, pauseWhenHidden? })',
        note: '只要计时不要界面时用：返回离下次刷新的毫秒数（关着、在刷、标签页隐藏时是 null）；同一个到点时刻只调一次 onRefresh。',
      },
      {
        part: 'formatRemaining / formatRefreshClock',
        note: '倒计时写 12s / 1:05；时刻写本地 HH:MM:SS。',
      },
    ],
    states: [
      '开着：「下次 12s」每秒走一格，到 0 调 onRefresh。',
      '在刷：图标转圈，倒计时不显示。',
      '不刷新：没有倒计时，只有上次时刻与立即刷新。',
      '还没刷过：上次那段写 labels.never（默认 —）。',
    ],
    donts: [
      '不要把倒计时放进 aria-live：每秒读一遍太吵。',
      '不要在包里拉数据：onRefresh 里调用方自己拉，拉完更新 lastRefreshed。',
    ],
    composition: 'RefreshControl\n  ToggleGroup（间隔）\n  立即刷新钮\n  上次 <time> · 下次 倒计时',
    keys: [
      ['Tab', '走到间隔分段（按钮组，aria-pressed 标当前档）与刷新钮'],
      ['Enter / Space', '选间隔；在刷新钮上立即刷新'],
    ],
  },
  {
    id: 'duration-picker',
    group: 'forms',
    cardHeight: 141,
    title: 'DurationPicker 时长选择',
    summary:
      '平时是连成一整条的药丸「2 时 30 分」加笔钮；点笔钮三段用弹簧分开、内侧圆角长出来，数字变成可输入的框，笔变对勾；点对勾确认。输入超上限夹住并抖一下。学自 rare-ui。',
    exports: ['DurationPicker'],
    propParts: [
      {
        part: 'DurationPicker',
        note: '可受控（value）也可不受控（defaultValue）；打字时立刻回调夹好的值，确认另走 onConfirm。data-editing 表示在编辑。',
      },
    ],
    states: [
      '平时：连成一整条的药丸加笔钮。',
      '编辑中：三段分开，数字变成输入框，笔变对勾。',
      '输入超上限：夹住并抖一下。',
      '禁用：笔点不动。',
    ],
    donts: [
      '上限 maxHours、maxMinutes 由调用方定，不要省略。',
      '不要拿它输入时刻（几点几分）：那是 DateTimeInput 的时间段。',
      '要秒或天时别硬塞：它只有时、分两段。',
    ],
    composition: 'DurationPicker\n  div（时 + 数字框）\n  div（分 + 数字框）\n  button（笔 / 对勾）',
    keys: [
      ['Enter', '确认'],
      ['Esc', '放弃这次编辑，回到编辑前的值'],
      ['↑ ↓', '当前字段加减 1'],
    ],
  },
  {
    id: 'data-grid',
    group: 'blocks',
    cardHeight: 520,
    title: 'DataGrid 数据表',
    summary:
      '拼面板用的数据表：TanStack Table 管排序、列宽、顺序、显隐，虚拟滚动只画看得见的行；列声明一个类型（价格、数量、盈亏、涨跌幅、方向、时间、品种……），格式化、对齐、着色、排序由类型给。列的状态受控（调用方存）；应用的能力经 DataGridHost 注入。',
    exports: [
      'DataGrid',
      'DataGridHostProvider',
      'tableCsv',
      'ColumnPicker',
      'usePersistedState',
      'readPersisted',
      'useSavedViews',
      'reorderColumn',
      'moveColumn',
      'setColumnVisible',
      'setColumnFixed',
      'applyColumnSet',
      'activeColumnSet',
      'useRowOrder',
      'moveRows',
      'moveRowsBy',
      'normalizeOrder',
      'expandMoving',
      'applyRowOrder',
      'mergeVisibleOrder',
    ],
    propParts: [
      {
        part: 'DataGrid',
        note: '示例数据写死在页里，不是行情。行高档：compact 20、default 24、relaxed 32（面板密表）、comfortable 40（整页表，表头 48、正文 14px、默认行间线，#90）。没有 DataGridHost 时能点、能排序、能键盘选行，只是没有快捷键与标准右键项。',
      },
      {
        part: '列类型 ColumnType',
        note: '数字类默认靠右，用等宽数字；pnl、change、side 用 ToneText 跟 data-updown 着色（红涨绿跌时互换）。bar 是以 0 为中线的居中条（正在右用涨色、负在左用跌色，长度按本列绝对值最大者归一，数字写在条旁；format 的 digits 与 suffix 同 pnl）。pill 是一格多枚短标签（值是字符串或 { label, tone } 的数组，tone 只有 up / down / muted / accent 四种，不传色值），一行放不下的按格子宽度收成「+n」、悬停的 title 写全部，format.maxPills 可再限个数。progress 是分子 / 分母加一条 3px 细条（值是 { done, total } 或 [done, total]，分母不是正数不画条，排序按比例）。任何列都可以再声明 heat: { domain, rank? }：格子底色按值深浅（跨 0 的 domain 里正数用涨色、负数用跌色，不跨 0 的按单边从最小到最大），rank 给了就在格子右上角写名次小字，不占行高行宽；颜色只由 token 给，不传色值。#90 新增 percent、compact（K/M/B/T 或 万/亿）、rating、spark、range、date，复用 RatingText、Sparkline、RangeBar；bar 给了 format.barMax 改画单边中性横条（满格 = barMax，给相对成交量这类有大小没正负的量）；分类标签用 pill；format.unit 写小字单位。',
      },
      {
        part: 'DataGridHost（经 DataGridHostProvider 提供）',
        symbol: 'DataGridHost',
        note: '应用才有的能力；包里不带语言，文案都是宿主经 labels（DataGridLabels）传的；旧名 texts / DataGridTexts 留一个版本（G6）。',
      },
      {
        part: 'ColumnPicker',
        symbol: 'ColumnPicker',
        note: '触发按钮加弹层：上面列集芯片（整套列一键切换，亮着哪个由看得见的列恰好等于它的列推出来），下面逐列勾选。不存状态，layout 受控；最后一列看得见的不许藏。',
      },
      {
        part: 'usePersistedState(key, initial, { version, storage?, validate? })',
        note: '像 useState，值存进存储（默认 localStorage，读写包 try/catch）；版本不符、坏了、validate 不过都当没存过，不写迁移。返回 [值, 设值, 重置]。',
      },
      {
        part: 'readPersisted(key, { version, storage?, validate? })',
        note: '读 usePersistedState 存的值；没有、坏了、版本不符、validate 不过都返回 undefined。',
      },
      {
        part: 'useSavedViews({ key, version, storage?, recentLimit? })',
        note: '命名视图的快照仓库（值由调用方定，件只当不透明 JSON）：saveAs 另存、save 覆盖、remove、setDefault、use（记进最近并返回值）、recent、exportJson / importJson。',
      },
      {
        part: 'reorderColumn / moveColumn / setColumnVisible / setColumnFixed / applyColumnSet / activeColumnSet',
        note: '列摆法（layout）的纯函数，列头菜单、拖动重排与 ColumnPicker 用的同一份，都返回新数组。reorderColumn(layout, from, to) 拖到目标位置；moveColumn(layout, id, ±1) 跳过藏起来的列移一格；setColumnVisible 不许藏最后一列；setColumnFixed 固定的列挨着排在最前；applyColumnSet(layout, columns) 套列集；activeColumnSet(layout, sets) 返回看得见的列恰好等于的那个列集 id。',
      },
      {
        part: 'useRowOrder({ ids, value?, defaultValue?, onValueChange?, isSection? })',
        note: '手动行序（#77 G7，照 TradingView 自选表拖放排序）：返回 order、move(ids, before)、moveBy(ids, ±1)、reset 与 gridProps（rowOrder、onRowOrderChange，直接摊到 DataGrid 上）。要存盘把 value 接 usePersistedState。DataGrid 上配 rowSection 就有分节标题行：拖标题带整节走。',
      },
      {
        part: 'moveRows / moveRowsBy / normalizeOrder / expandMoving / applyRowOrder / mergeVisibleOrder',
        note: '行序的纯函数：moveRows(order, ids, before | null, isSection?) 挪到某行之前或最后、多选保持相对次序、拖整节时落点吸到节边界；moveRowsBy 上下一格（普通行跨过标题就换节，整节跨过相邻一节）；normalizeOrder 去掉不在的行、新行接最后；mergeVisibleOrder 过滤中挪完填回整份次序，藏起来的行不动（DataGrid 给了 rowOrder 时自己做）。',
      },
      {
        part: 'tableCsv(header, rows)',
        symbol: 'tableCsv',
        note: '导出的 CSV：含逗号、引号、换行的格子加引号，公式开头的补单引号。',
      },
    ],
    states: [
      '无行：显示 emptyText 或空白，表头仍在。',
      '有选中行：一整行底色，Esc 清掉。',
      '作废行（rowState.isVoided，#460）：行上 data-voided，整行降到次级字色、格内字 1px 划线，读屏在行首读 labels.voided；照样能选能点。',
      '有选中行且给了 selectionActions（#355）：表头原地换成选中栏「N 已选」（labels.selectedCount，默认复用 selectedRows）+ 批量操作 + 清除（labels.clearSelection），同高叠放，表体不动；清空后退回表头。',
      '键盘所在行：焦点环；排序列：表头带升降箭头。',
      '只读（interactive=false）：table 语义，表头不是按钮。',
      '子行：有子行的行带 aria-expanded（true 摊开、false 收起）；没有子行的行没有这个属性，按 → 没反应。',
      '分节（rowSection）：标题行跨满整行，左端三角收起 / 展开（collapsedSections 受控或 defaultCollapsedSections 不受控），写这一节的行数，sectionAggregates 按列写组内汇总（对齐到列下，聚合同表尾 summary），sectionSummary 是靠右的自由槽；表尾 summary 只算数据行；收起的节只留标题行，挪它时藏着的行跟着走。按列排序时标题行不参与排序，各节里的行在节内排（照 TradingView 自选表）。',
      'custom 列没有 text 时复制与导出是空字；有按钮的格子别指望整行点击。',
      '列优先级（standard 与 hero 分量，有表头）：可见列放不下容器时按 GridColumn.priority 从低到高收起（没写的按声明顺序，第一列 1、第二列 2……），至少留两列，固定在左边的列不收；表头右端出「+N 列」胶囊（文案 texts.moreColumns，默认英文 +N cols），点了切成横向滚动、显示全部列，胶囊变 texts.collapseColumns，再点收起。出胶囊时表头与数据行在右端让出它的宽度，不盖住最后一列（stretch 的表，保留的列撑满的是容器宽减胶囊宽）。状态只在组件里，不存；容器变宽放得下了胶囊就消失。只影响显示：复制与导出仍是全部可见列。compact 分量与不画表头的表不走这一套；collapseColumns={false} 关掉，一直横向滚动。',
    ],
    donts: [
      '不要把例子里的数据当真实行情；调用方要传真实行。',
      '不要为了放进窄容器自己去藏列或截断：给列写 priority，放不下的由表收起并写出收了几列。',
      '不要给数值列自己写 text-align；列类型决定对齐。',
      '不要靠颜色以外没有符号的方式表达涨跌。',
      '不要在 custom 列里重画 price、pnl 这类有类型的格子；有类型的用类型，custom 留给类型表达不了的。',
      '不要把整张子表塞进子行；子行放一两段说明或一个表单，更多的另开页面。',
    ],
    composition:
      'DataGrid\n  ContextMenu（行与空白处的右键菜单）\n  表头行（列头按钮、拖动把手）\n  选中栏（selectionActions：N 已选 · 批量操作 · 清除，叠在表头上）\n  虚拟滚动的行（单元格：文字 | ToneText | 品种两段 | 调用方 render / cell）\n  子行（renderSubRow，展开的行后面）\n  foot',
    keys: [
      ['↑ / ↓', '移一行；Home / End 到头尾'],
      ['Enter', '打开键盘所在的行（onOpen）'],
      ['→ / ←', '展开 / 收起键盘所在行的子行（renderSubRow）；在分节标题行上展开 / 收起这一节'],
      ['Enter（分节标题行）', '收起 / 展开这一节'],
      ['Shift / Ctrl 点击', '选一段 / 点选加减'],
      ['Esc', '清掉选择（右键菜单开着时归菜单）；在选中栏里按也一样，焦点回到表格'],
      ['Ctrl / ⌘+A', '全选（宿主键位表占了这个键时归宿主）'],
      ['列头右键', '列头菜单：排序、固定、隐藏、左右移、重置列'],
      ['拖动列头', '重排列（放在目标列的位置）'],
      ['拖动行', '挪行（给了 onRowOrderChange、没按列排序时；选中的几行一起走；拖到一半 Esc 取消）'],
      ['Alt+↑ / Alt+↓', '把选中的行（没选就是键盘所在的行）上下挪一格；按列排序时读出原因'],
      ['菜单键 / Shift+F10', '开右键菜单（宿主的 matchKey 提供）'],
      ['Ctrl+C / Ctrl+S / Ctrl+R', '复制所选行 / 导出 CSV / 重置列（宿主的键位表）'],
    ],
  },
  {
    id: 'grid-summary-row',
    group: 'blocks',
    cardHeight: 300,
    title: 'GridSummaryRow 表尾合计',
    summary:
      'DataGrid 的 summary 属性：表尾一到几行合计 / 均值 / 中位数，按列配聚合（sum、avg、min、max、median、count 或自己的函数），对全部行算；跟表同一份列宽与固定列，横向滚动跟着走、纵向粘在底边。字照列类型写，跟上面的行对得齐。',
    exports: ['GridSummaryRow', 'aggregateValues', 'summaryCells'],
    propParts: [
      {
        part: 'DataGrid summary: GridSummary[]',
        symbol: 'GridSummary',
        note: '每行 { id, label, columns: { 列 id: 聚合 | { aggregate, text? } } }；label（合计、均值）写在第一个没配聚合的列，都配了就挂在行的读屏名上。',
      },
      {
        part: 'aggregateValues(aggregate, values, rows?)',
        note: '一组数的聚合：空的是 null（count 是 0）；median 取中间两个的平均。',
      },
      {
        part: 'summaryCells(columns, rows, summary, env?)',
        note: '一行汇总各列的值与字（纯函数）：数值类照原类型写（价格按精度、盈亏带符号与方向），count 与非数值列按整数写；精度随行变的列取第一行的。',
      },
      {
        part: 'GridSummaryRow',
        note: 'DataGrid 内部画汇总行的件（列模板、固定列、aria-rowindex 由表给）；一般经 DataGrid 的 summary 用，不单摆。',
      },
    ],
    states: [
      '有汇总：表尾一组 rowgroup，上面一道分隔线、底色 surface-raised、600 字重；行名次要文字色。',
      '固定列：汇总行的固定格同样粘在左边。',
      '没有有效值：sum / avg 这类写 —，count 写 0。',
      '看得见的列都没配聚合的汇总行不画。',
    ],
    donts: [
      '不要对涨跌幅、价格求和：用 avg 或 median。',
      '不要只汇总看得见的行：汇总对全部行算（虚拟滚动只画几十行）。',
    ],
    composition:
      'DataGrid\n  表头\n  行\n  GridSummaryRow × n（rowgroup，粘在底边）\n    行名格 · 聚合格（ToneText 或字）',
    keys: [],
  },
  {
    id: 'use-undo-stack',
    group: 'blocks',
    cardHeight: 240,
    title: 'useUndoStack 撤销与重做',
    summary:
      '通用的撤销 / 重做栈：存整份快照，值由调用方定。push 带 kind，同种操作在 800ms 内合并成一步（拖一次滑块只撤一次）；最多 100 步；可选绑定 Mod+Z 撤销、Mod+Shift+Z 与 Ctrl+Y 重做。用于列布局、行序、分组这类「拖错了」的恢复，不进存档。',
    exports: [
      'useUndoStack',
      'undoInit',
      'undoPush',
      'undoBack',
      'undoForward',
      'undoKeyOf',
      'useUndoHotkeys',
      'undoHotkeyBindings',
    ],
    propParts: [
      {
        part: 'useUndoStack(initial, { limit?, mergeMs?, hotkeys? })',
        note: '返回 { value, push, undo, redo, reset, canUndo, canRedo, undoCount, redoCount, undoKind, redoKind }，函数引用稳定。hotkeys：true 绑在 document，给 ref 只在那块有焦点时接；焦点在输入框、文本域、contenteditable 里不接（让浏览器的文字撤销生效）。',
      },
      {
        part: 'undoPush / undoBack / undoForward / undoInit',
        note: '钩子用的纯函数（状态是 { past, present, future }），单测与不用 React 的地方直接用。撤销或重做回来的那步封住，不再跟下一次 push 合并。',
      },
      {
        part: 'undoKeyOf(event, isMac)',
        note: '一次按键是 undo、redo 还是 null：Mac 上 ⌘Z / ⇧⌘Z，别处 Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y；带 Alt 的不算。',
      },
      {
        part: 'useUndoHotkeys(stack, { labels, scope?, enabled?, id? })',
        note: '用了 useHotkeys 注册表的面板用它（#87）：把同一套组合（Mod+Z；Mod+Shift+Z，非 Mac 加 Ctrl+Y）登记成两条，快捷键总览里列得出、能改键、一起查冲突；这时不开 useUndoStack 的 hotkeys。enabled 接面板的焦点，面板没焦点时键留给别处。undoHotkeyBindings(stack, options, platform) 是它的纯函数版。',
      },
    ],
    states: [
      '没有可撤：canUndo=false，撤销钮 disabled。',
      '撤过之后：canRedo=true；再 push 一步就清掉重做。',
      '合并中：同 kind 连续 push，undoCount 不涨。',
    ],
    donts: [
      '不要把它存进 localStorage：历史只活在这一次打开里（存档用 usePersistedState 存当前值）。',
      '不要每次按键都 push 不带 kind：连续输入要给 kind 合并，否则撤一次只退一个字。',
      '不要在两个地方同时绑 Mod+Z：用了 useHotkeys 注册表就关掉这里的 hotkeys，改用 useUndoHotkeys。',
    ],
    composition: 'useUndoStack\n  { past[], present, future[] }\n  键盘：Mod+Z · Mod+Shift+Z · Ctrl+Y（可选）',
    keys: [
      ['Mod+Z', '撤销（Mac 是 ⌘Z）'],
      ['Mod+Shift+Z', '重做'],
      ['Ctrl+Y', '重做（非 Mac）'],
    ],
  },
  {
    id: 'link-group',
    group: 'blocks',
    cardHeight: 260,
    title: 'useLinkGroup 联动组',
    summary:
      '同一联动组的件共用品种、周期、十字线时刻、可见区间（#22 G8）：自选点一行，同组的图换品种；一张图上移动十字线，同组的图跟着画。照 TradingView 多图布局的同步（品种、周期、十字线、时间、日期区间）与自选联动。组 id 一般是面板头色点的 LinkGroup（A–D），null 不联动。纯 context，不带宿主、不存盘。标题栏里放 LinkGroupPicker 选组（A–D 或不联动，#150）。',
    exports: [
      'useLinkGroup',
      'LinkGroupProvider',
      'createLinkHub',
      'useLinkHub',
      'LINK_FIELDS',
      'LinkGroupPicker',
      'joinLinkGroup',
      'useHoverPriceLink',
    ],
    propParts: [
      {
        part: 'useLinkGroup(group, { fields?, initial? })',
        note: '返回 [状态, 改]：状态是 { symbol?, interval?, crosshairTime?, range? }，改是合并几个字段。group 为 null 时不联动，状态只在这个件里（initial 起头）；联动时组里没设过的字段取 initial（件自己的默认品种、周期）。fields 只订阅这几个字段：十字线一直在变，只订阅 symbol 的自选不跟着重画。',
      },
      {
        part: 'createLinkHub(initial?) / LinkGroupProvider / useLinkHub',
        note: '联动表：get、set（值没变的字段不算改，什么都没变不通知；range 按 from / to 比）、select（订阅的字段没变时返回同一个对象）、subscribe（回调拿到改了哪些字段）。没有 Provider 时整个应用一张默认表；测试、多窗口、要隔开两套联动时自己建一张包上。',
      },
      {
        part: 'LinkGroupPicker',
        note: '标题栏里 22×22 的小按钮，中间是联动灯；点开是 A–D 四组加「不联动」的单选菜单，每组行尾写联动表里这组现在的品种。不存组，value / onValueChange 由调用方接（同 useLinkGroup 的 group）；carry 传 useLinkGroup 返回的状态，进组时交给组里还没设过的字段。文字经 labels 传，组没给名字时写字母。',
      },
      {
        part: 'joinLinkGroup(hub, group, carry)',
        note: '选组件进组时调的那一步，自己做选组界面时也用它：组里还没设过的品种、周期、可见区间取 carry（经 hub.set），设过的不动；十字线时刻不交。',
      },
      {
        part: 'useHoverPriceLink(group?)',
        note: '同组共享指针悬停价（hoverPrice）：未传 group 时读外层 LinkGroupProvider 的 dataLink.group；不在联动组时独立不读写。返回 { hoveredPrice, linkedPrice, setHoverPrice }，其中 linkedPrice 仅在其它件写入时非空（写者不回显），离场或卸载只撤回自己写入的价位。',
      },
    ],
    states: [
      '联动：同组的件读写同一份状态，一边改另一边马上跟。',
      '不联动（group 为 null）：件自己记，跟谁都不同步；面板头的色点画熄灭的环。',
      '换组：读到新组的状态；新组没设过的字段用 initial。',
      '选组件：在组里灯是组色（8px，带同色光晕）；不联动是一圈 3:1 的空环；菜单开着按钮底色深一档，当前那组打勾。',
      '从选组件进组：进有品种的组改看组的；进空组时组取这件的品种与周期，件不跳回 initial；不联动时件回到自己记的状态。',
    ],
    donts: [
      '不要把十字线时刻存进存档：它只活在指针移动的这一会儿（离开图写 null）。',
      '不要让只关心品种的件订阅全部字段：十字线每帧都在变，会跟着重画。',
      '不要拿它传下单参数：联动只管看什么，不管交易（下单走执行网关）。',
      '不要在同一个标题栏里既放 LinkGroupPicker 又给 PanelFrameHeader 传 linkGroup：两个灯会重复。',
      '不要自己造组色：只有 link-a…d 四色；要第五组先问用户。',
    ],
    composition:
      'LinkGroupProvider（可省）\n  件 × n（useLinkGroup(组, 字段)）\n    标题栏：LinkGroupPicker（button · Led）\n      DropdownMenu（单选：A · B · C · D ｜ 不联动）\n联动表：组 → { symbol, interval, crosshairTime, range }',
    keys: [
      ['Enter / Space / ↓', '在选组件上：打开组菜单'],
      ['↑ / ↓', '菜单里换项；Home / End 到头尾'],
      ['Enter / Space', '选中这一组（或不联动），菜单收起，焦点回到按钮'],
      ['Esc', '收起菜单，不换组'],
    ],
  },
  {
    id: 'empty-state',
    group: 'blocks',
    cardHeight: 260,
    title: 'EmptyState 空态',
    summary: '面板的「空」态：点阵小标签、一行标题、说明与动作。没有连接、没选品种、没有数据时摆它，不画假数据。',
    exports: ['EmptyState'],
    propParts: [
      {
        part: 'EmptyState',
        note: 'role=status；标题是 h3。点阵标签、说明、动作都可省；classNames 按部位挂额外的类。',
      },
    ],
    states: ['有操作：标题、说明下面带操作区。', '无操作：只有标题与说明。'],
    donts: ['不要拿空态当加载中；加载用 Loading。', '不要写没有下一步的空态说明。'],
    composition: 'EmptyState（role=status）\n  标签\n  标题（h3）\n  说明\n  动作',
    keys: [],
  },
  {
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
  },
  {
    id: 'status-bar',
    group: 'blocks',
    cardHeight: 280,
    title: 'StatusBar 状态栏',
    summary:
      '顶栏、底栏的分段模型：左 / 中 / 右三段，每段一组项（点阵键名、值、状态灯、可点）；项由数据声明，宽度不够时按优先级收进「…」。实盘项有琥珀框、不可收起。',
    exports: ['StatusBar', 'collapsedItems'],
    props: [
      {
        part: 'StatusBar',
        rows: [
          { name: 'left / center / right', type: 'StatusItem[]', desc: '三段各一组项。' },
          { name: 'label', type: 'string', desc: '状态栏的名字（读屏念）。' },
          { name: 'labels', type: '{ more }', desc: '「…」按钮的名字（旧名 moreLabel 留一个版本）。' },
        ],
      },
      {
        part: 'StatusItem',
        note: '一项的数据。',
        rows: [
          { name: 'id', type: 'string', desc: '稳定的 id。' },
          { name: 'label / value', type: 'string / ReactNode', desc: '点阵键名（灰）与等宽的值（亮）。' },
          {
            name: 'tone / ledLabel',
            type: 'SeverityExt / string',
            desc: '前面状态灯的语气（灯由 ledOf 取，accent 是点亮的强调色）与它的名字（给了灯就必须给名字）；旧名 led（LedState）留一个版本。',
          },
          { name: 'onClick', type: '() => void', desc: '给了整项是按钮（QUOTE → 数据源）。' },
          { name: 'priority', type: 'number', default: '0', desc: '越大越晚被收起。' },
          { name: 'pinned / live', type: 'boolean', desc: '永不收起；live 另外画琥珀内描边（实盘账户）。' },
          { name: 'hidden', type: 'boolean', desc: '隐藏（宿主「无事则隐藏」算出的结果），不占位。' },
        ],
      },
      {
        part: 'collapsedItems(items, available, gap, moreWidth)',
        note: '收起哪些项的纯函数，StatusBar 内部用，自己排版时也能拿去。',
        rows: [],
      },
    ],
    states: [
      '宽度够：所有项都在条上，段与段交替 bg-400 / bg-200，斜切叠接。',
      '宽度不够：先收优先级最低的（同级收靠后的）进「…」弹层，pinned 与 live 不收。',
      '项可点：悬停提亮，是按钮；不可点是纯读数。',
      '实盘项：琥珀内描边，不能被隐藏策略收掉。',
      '灯：项给 tone（Severity，加 off / accent），灯由 ledOf 取——neutral、off 不亮，accent 是点亮的强调色（实盘项用它）；旧的 led（LedState）留一个版本。',
    ],
    donts: [
      '段不要超过 8 个，更多进运行中心。',
      '整条栏亮灯不超过两盏（时钟不算）。',
      '不要把键名与值写成一个长句，键名用短大写词。',
    ],
    composition: 'StatusBar\n  group（左 / 中 / 右）\n    StatusItem：Led · 键名 · 值\n  Popover（「…」收起的项）',
    keys: [
      ['Tab', '依次到可点的项与「…」'],
      ['Enter / Space', '触发项；「…」打开收起的项'],
    ],
  },
  {
    id: 'splitter',
    group: 'layout',
    cardHeight: 210,
    title: 'Splitter 分割线',
    summary:
      '一条 role=separator 的分割线：拖动零延迟、方向键 8px（Shift 32px）、Home / End、双击或 Enter 复位、靠近 1/3 1/2 2/3 吸附、两边最小尺寸。宿主只管排版，线只管比例。',
    exports: ['Splitter', 'clampSplitRatio', 'snapSplitRatio', 'splitKeyRatio', 'DEFAULT_SNAP_POINTS'],
    props: [
      {
        part: 'Splitter',
        note: '线放在它分开的两块之间，量父元素的宽高换算比例（父元素是 grid，线占中间一条轨道）。',
        rows: [
          { name: 'axis', type: "'row' | 'column'", desc: 'row = 左右两块（竖线）；column = 上下两块（横线）。' },
          { name: 'ratio', type: 'number', desc: '第一块占可用长度的比例，0 到 1。' },
          { name: 'defaultRatio', type: 'number', default: '0.5', desc: '双击与 Enter 回到的比例。' },
          { name: 'minFirst / minSecond', type: 'number', default: '0', desc: '两边最小尺寸（px）。' },
          {
            name: 'snapPoints / snapThresholdPx',
            type: 'number[] / number',
            default: '1/3 1/2 2/3 / 6',
            desc: '吸附点与半径；传空数组或 0 关掉吸附。',
          },
          {
            name: 'keyStepPx / fastStepPx',
            type: 'number',
            default: '8 / 32',
            desc: '方向键一步与 Shift 加速的一步。',
          },
          {
            name: 'onPreview',
            type: '(ratio) => void',
            desc: '拖动中每次移动：宿主直接写样式改布局（不要 setState）。',
          },
          { name: 'onChange', type: '(ratio) => void', desc: '提交：松手、方向键、双击、Enter。' },
          { name: 'onDraggingChange', type: '(dragging: boolean) => void', desc: '开始 / 结束拖动。' },
          {
            name: 'label / valueText',
            type: 'string / (ratio) => string',
            desc: '线的名字与读屏念的值（说明第一块占几成）。',
          },
        ],
      },
    ],
    states: [
      '默认：1px line-100 的线，中央 16×2 的把手。',
      '悬停：线变 line-200，把手提亮。',
      '拖动中：线 2px signal-orange 加发光，把手同色；两侧实时重排。',
      '键盘焦点：2px 焦点环。',
    ],
    donts: [
      '不要拿它拖出新面板或拖到边缘分裂（不是 docking）。',
      '拖动中不要触发面板内部的重渲染。',
      '不要让松手改掉用户拖到的精确位置（吸附只在半径内）。',
    ],
    composition: 'Splitter（role=separator）\n  把手',
    keys: [
      ['← →（或 ↑ ↓）', '挪 8px；Shift 挪 32px'],
      ['Home / End', '第一块缩到最小 / 放到最大'],
      ['Enter', '回到默认位置（APG 里 Enter 是折叠，这里没有折叠）'],
    ],
  },
  {
    id: 'text-measure',
    group: 'layout',
    cardHeight: 300,
    title: 'measureText 文字测量',
    summary:
      '不碰 DOM 量文字：一行多宽、放不放得下、放不下截尾加省略号、按宽度折成几行、一段字多高。包一层 @chenglou/pretext（MIT）：同一段字同一字体只准备一次，宽度变了只重算排版。给 SVG / canvas 里的字（没有自动换行与省略号）、按字宽决定写不写字的格子、按内容定列宽、虚拟列表预先定行高用。字体按 CSS 变量解析成具名字体（去掉 -apple-system 这类量不准的系统别名）；Web 字体加载完、缩放、换字体时自动清缓存；没有 canvas 的环境退回估宽。',
    exports: ['measureText', 'fitsWidth', 'truncateText', 'wrapText', 'textHeight', 'fontFor', 'resetTextMeasure'],
    props: [
      {
        part: 'measureText',
        rows: [
          { name: 'measureText(text, font)', type: 'number', desc: '一行字的宽度（像素，像 max-content）。' },
          { name: 'fitsWidth(text, font, maxWidth)', type: 'boolean', desc: '放不放得下，留 2px 余量。' },
          {
            name: 'truncateText(text, font, maxWidth, ellipsis?)',
            type: 'string',
            desc: '放不下就按字素截尾加省略号。',
          },
          {
            name: 'wrapText(text, font, maxWidth, lineHeight, maxLines?)',
            type: '{ lines, height }',
            desc: '折成多行；超过 maxLines 的折进最后一行加省略号。',
          },
          { name: 'textHeight(text, font, maxWidth, lineHeight)', type: 'number', desc: '一段字的高度，给虚拟列表。' },
          {
            name: 'fontFor(weight, sizePx, familyVar?, element?)',
            type: 'string',
            desc: '拼 canvas 字体串：读 CSS 字体变量（默认 --font-sans），去掉系统别名。',
          },
          { name: 'resetTextMeasure()', type: 'void', desc: '手动清缓存（字体变了而自动监听没覆盖到时）。' },
        ],
      },
    ],
    states: ['有 canvas：pretext 实测', '没有 canvas（单测、服务端渲染）：按全角 1em、半角 0.6em 估'],
    donts: [
      '不要在每次渲染里 prepare 新文本又丢掉：同一段字会缓存，别拼随机串',
      '能用 CSS 的 text-overflow 解决的 HTML 文字不用它',
    ],
    composition:
      'measureText / fitsWidth / truncateText / wrapText / textHeight\n  fontFor（字体串）\n  @chenglou/pretext（prepare → layout）',
    keys: [],
  },
  {
    id: 'live',
    group: 'layout',
    cardHeight: 360,
    title: 'live 数据刷新',
    summary:
      '数据在动时的四个钩子，照行情终端（TradingView、Bloomberg、同花顺）的做法：useValueFlash 数值变了给涨 / 跌方向（闪 600ms，同一格 1 秒内最多一次）；useEnterMarks 认出新来的条目（高亮 1200ms）；useFlipList 顺序变了让行平滑换位（FLIP，240ms）；useStatusFlash 状态变了给一次性的闪（炸板这类用警示色）。皮肤是 ui.css 里的 .k-live-flash / .k-live-enter / .k-live-alert，涨跌色跟「涨跌颜色」设置走；时长是 token --dur-flash / --dur-enter / --dur-reorder。RollingText、MarketHeatmap、Watchlist 已经走这一层。',
    exports: [
      'useValueFlash',
      'useEnterMarks',
      'useFlipList',
      'useStatusFlash',
      'LIVE_FLASH_MS',
      'LIVE_ENTER_MS',
      'LIVE_REORDER_MS',
      'LIVE_FLASH_GAP_MS',
    ],
    props: [
      {
        part: 'live',
        rows: [
          {
            name: 'useValueFlash(value, { enabled?, gapMs? })',
            type: '{ flash: "up" | "down" | null, key: number }',
            desc: '变大 up、变小 down；key 每闪一次加一，放在元素的 key 上让动画重放。首次渲染、null / NaN、1 秒内的第二次变化都不闪；闪完 flash 自己回到 null。',
          },
          {
            name: 'useEnterMarks(ids)',
            type: 'ReadonlySet<string>',
            desc: '本次新出现的 id。首次渲染的全算旧的；1200ms 后自动清掉；走了又回来的算新的。',
          },
          {
            name: 'useFlipList(containerRef, ids)',
            type: 'void',
            desc: 'ids 的顺序变了，让容器里带 data-live-id 的子元素从旧位置平滑移到新位置（transform，240ms，--ease-snappy）。没渲染的行与新行跳过。',
          },
          {
            name: 'useStatusFlash(status)',
            type: '{ flash: boolean, key: number }',
            desc: '状态字符串变了，flash 为 true 约 600ms；key 每变一次加一。首次渲染与 null 不闪；不节流。',
          },
          {
            name: 'LIVE_FLASH_MS / LIVE_ENTER_MS / LIVE_REORDER_MS / LIVE_FLASH_GAP_MS',
            type: 'number',
            desc: '600 / 1200 / 240 / 1000：毫秒数，与 token 一致（单测盯着）；最后一个只有 JS 用。',
          },
        ],
      },
    ],
    states: [
      '数值闪：data-flash="up" | "down" 的 .k-live-flash，背景从涨 / 跌色的弱化档淡到透明',
      '新条目：.k-live-enter，左侧 2px 强调线加底色高亮，1200ms 淡出',
      '状态警示：.k-live-alert，炸板这类用琥珀（data-tone="negative" 用跌红）闪两下',
      '没有动画的环境（单测、服务端渲染）：钩子照常给出状态，只是没人播',
    ],
    donts: [
      '不要自己再写一套 @keyframes 闪烁：时长与颜色都从这一层取',
      '不要给每一格都加高亮：只有变了的才闪，同一格 1 秒内最多一次',
      '用户滚离顶部时不要把新条目插进视野：只计数，点「新增 n 条」再合入（插入会把正在读的内容顶走）',
      '不要为重排动画去改 DOM 顺序之外的东西：useFlipList 只写 transform，不碰 className 与 style',
    ],
    composition:
      'useValueFlash / useStatusFlash（返回 flash 与 key）\n  .k-live-flash / .k-live-alert\nuseEnterMarks（返回新 id 集合）\n  .k-live-enter\nuseFlipList（容器 ref + ids，子元素 data-live-id）',
    keys: [],
  },
  {
    id: 'side-nav',
    group: 'layout',
    cardHeight: 520,
    title: 'SideNav 侧栏导航',
    summary:
      '分组的侧栏导航：组名小号大写；没选中的字淡，悬停变亮，当前项最亮。每组左边一条 1px 虚线从组顶走到当前项、用 6px 弯钩拐进去，悬停另一项时以淡色画一条到悬停项，切换时 200ms 滑过去。顶上过滤框（Mod+K 聚焦：经 useHotkeys 登记在快捷键注册表里，只认这一个组合、Ctrl+Shift+K 不拦，页上别处登记了 Mod+K 就让给它；searchHotkey 改键或给 null 关掉；Enter 打开第一项，Esc 清空），底部淡出。照 rareui.com 组件站左栏（2026-11-17 实测），实现原创。件不管路由：链接给 href，当前项由调用方传。轨迹颜色走 --k-sidenav-trail，默认品牌橙。',
    exports: ['SideNav'],
    props: [
      {
        part: 'SideNav',
        rows: [
          {
            name: 'groups',
            type: 'SideNavGroup[]',
            desc: '{ id, title, items: { id, label, href, keywords?, title? }[] }；keywords 只用来搜。',
          },
          { name: 'current', type: 'string', desc: '当前项的 id；轨迹画到它。' },
          { name: 'header', type: 'ReactNode', desc: '顶部（品牌、面包屑、收起按钮）。' },
          { name: 'footer', type: 'ReactNode', desc: '底部。' },
          {
            name: 'labels',
            type: '{ search?, empty? }',
            desc: '过滤框的占位与读屏名（不给就没有过滤框）、过滤没有结果时的文字；旧名 searchLabel / emptyLabel 留一个版本。',
          },
        ],
      },
    ],
    states: [
      '当前项：最亮，轨迹用 --k-sidenav-trail',
      '悬停：变亮，淡色轨迹画到悬停项',
      '过滤中：没命中的组整组隐藏，全没命中显示 emptyLabel',
    ],
    donts: ['不要一组放太多项：超过二十来项拆组', '不要把轨迹颜色设成跟正文一样亮：它是指引，不是内容'],
    composition: 'SideNav\n  头部（header）\n  过滤框\n  分组 × n（组名、轨迹、链接）\n  底部（footer）',
    keys: [
      ['Mod+K（Mac 是 ⌘K，别处 Ctrl+K）', '聚焦过滤框（经快捷键注册表；searchHotkey 可改）'],
      ['Enter', '在过滤框里：打开第一项'],
      ['Esc', '在过滤框里：清空'],
    ],
  },
  {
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
  },
  {
    id: 'symbol-search',
    group: 'blocks',
    cardHeight: 400,
    title: 'SymbolSearch 品种搜索',
    summary:
      '品种搜索：输入框、市场分段、结果列表；空查询先列最近搜索。焦点在图表这类容器里直接打字（useTypeToSearch）就弹出 SymbolSearchDialog，框里带着打的字。每行 SymbolMark 徽标 + 代码 + 名称与类型标签 + 右侧交易所，命中段加粗提亮。↑↓ 走行、回车选中、Esc 关。数据与搜索都由调用方传（onQuery 可异步，换词时上一次 abort），组件不带行情。功能参照 TradingView 图表的品种搜索（2026-11-18 实测），实现原创。',
    exports: ['SymbolSearch', 'SymbolSearchDialog', 'useTypeToSearch', 'typeToSearchKey'],
    propParts: [
      {
        part: 'SymbolSearch',
        note: '面板本体，可以直接摆进页里。底座是 Command（cmdk），过滤关掉，行的先后照 onQuery 返回的。最近搜索：传 recent + onRecentChange 受控；不传时有 recentKey 就经 usePersistedState 存进 localStorage（版本 1，形状不对当没存过），没有就只在内存里。',
      },
      {
        part: 'SymbolSearchDialog',
        note: 'Dialog 的 bare 皮：顶部 12dvh、宽 min(640px, 100vw−24px)、圆角 14。选中后默认关上（keepOpen 留着）；每次打开重新挂载面板，defaultQuery 就是这次打的字。',
      },
      {
        part: 'useTypeToSearch(ref, { onOpen, enabled?, accept? })',
        symbol: 'useTypeToSearch',
        note: '在 ref 指的容器上听 keydown：打出一个字（不是空格，没按 Ctrl / ⌘ / Alt，不在输入框里，不在输入法组字中，不是自动重复，没被别人 preventDefault）就 preventDefault 并调 onOpen(字)。容器要能拿焦点（tabIndex={0}）。',
      },
      {
        part: 'typeToSearchKey(event)',
        symbol: 'typeToSearchKey',
        note: '上面那条判断的纯函数：该打开就返回那个字，否则 null。',
      },
    ],
    states: [
      '空查询：先「最近搜索」（按当前分段过滤，最多 recentLimit 条，默认 8），再接 onQuery("") 返回的（调用方可以给热门）；两组都有时才写组名。',
      '有查询：只列结果；代码与名称里命中查询的第一段加粗、用主文字色，其余是正文 / 次要色；输入框里显示成大写，传给 onQuery 的是原样。',
      '加载中：这次的词还没回来时列表 aria-busy；没有旧行可显示时写 labels.loading；有旧行就先留着旧行，不闪空。',
      '没有结果：labels.empty；onQuery 抛错或 reject：labels.error（role=alert）。',
      '高亮行：选中底色 --k-selectable-subtle-background-hover，默认第一行，回车就开它。',
    ],
    donts: [
      '不要在包里写搜索逻辑或行情：onQuery 由调用方给，排序也是。',
      '不要用颜色单独标命中段：已经用字重区分了，别再加 accent 蓝或品牌橙。',
      '不要在输入框、文本域里挂 useTypeToSearch：它本来就跳过可编辑元素，挂了也不响应。',
      '不要拿它做命令面板：命令搜索用 CommandDialog。',
    ],
    composition:
      'SymbolSearchDialog（Dialog bare）\n  SymbolSearch（Command）\n    CommandInput（combobox，清空钮）\n    ToggleGroup（市场分段）\n    CommandList（listbox）\n      CommandGroup「最近搜索」\n        行：SymbolMark · 代码 · 名称 + Tag · 交易所\n      CommandGroup「结果」\n    role=status（结果个数）',
    keys: [
      ['任意字母 / 数字（焦点在容器里）', '打开搜索，框里带上这个字'],
      ['↑ ↓', '在结果间移动高亮（首尾循环）'],
      ['Enter', '选中高亮行：记进最近搜索、回调 onSelect、关上对话框'],
      ['Esc', '关上对话框，焦点回到打开前的地方'],
      ['Tab', '从输入框到清空钮、市场分段'],
    ],
  },
  {
    id: 'omnibox',
    group: 'overlays',
    cardHeight: 150,
    title: 'Omnibox 万能框',
    summary:
      '品种、命令、页面、插件、问 AI 的统一入口，IDE 式工作台的主入口：分类页签带计数；空查询列「最近」（可清除）与各类前几条，占位轮播示例查询；选中对象（品种、策略）不直接打开、变成输入框里的标签，结果换成对它的操作，空输入退格删标签回全局；输入像问句时结果收起、右侧提示换成「问 ↵」；高亮行行尾显示回车动作，⌘/Ctrl+↵ 新标签打开；高亮的对象行浮出预览卡；高亮底色在行间滑动。结果异步（AbortSignal）。交互借 Jamie Merrill 的搜索系列（2026-11-24 看的录屏帧），样子是我们的。',
    exports: ['Omnibox', 'OmniboxDialog', 'detectIntent', 'createIntentDetector'],
    propParts: [
      {
        part: 'Omnibox',
        note: '面板本体，可以直接摆进页里。底座是 Command（cmdk），过滤关掉，行的先后照 onQuery 返回的；类别、作用域、最近都能受控。',
      },
      {
        part: 'OmniboxDialog',
        note: 'Dialog 的 bare 皮：顶部 12dvh、宽 min(640px, 100vw−24px)。选中命令、页面与提问后默认关上（keepOpen 留着），对象变成标签时不关；每次打开重新挂载面板。',
      },
      {
        part: 'detectIntent(text, options?)',
        symbol: 'detectIntent',
        note: '默认的意图判定：问号结尾、疑问词开头、「吗 / 呢」收尾、超过 minLength（24）个字或 minWords（6）个词，返回 true。纯函数。',
      },
      {
        part: 'createIntentDetector(options?)',
        symbol: 'createIntentDetector',
        note: '做一个带阈值的判定函数，传给 detectIntent 属性。',
      },
    ],
    states: [
      '空查询：先「最近」（有记录时，可清除），再每类前 perCategory（默认 4）条，多的给一行「显示全部 N」（点它切到那一类的页签）。',
      '有查询：各类分组，命中段加粗提亮；页签上写每类条数；Tab 与空输入里的 ← → 切页签。',
      '作用域：选中对象行后输入框里出标签（带 ×），页签收起，结果是调用方按对象类型给的动作；空输入退格或点 × 删标签。',
      '问句：强意图（问号、疑问词）收起结果区（inert）、右侧写「问 ↵」，回车调 onAsk(文字, 作用域)；只是够长的弱意图要等搜索确实没有结果才收起（长品种名不误判）；问句模式仍在后台搜，有结果时出「改为搜索」（或按 ↓）；没有任何结果时回车也去问。没给 onAsk 或 labels.ask 就不判定。',
      '回车与结果：结果没回来按的回车先记着，结果到了且作用域、查询、页签都没变才生效；换页签、方向键、改字都作废。× 上按 Enter / 空格是删标签。禁用行不亮。',
      '高亮行：底色是一块在行间滑动的元素；行尾 meta 换成回车动作（运行 / 打开 / 查看选项），按住 ⌘/Ctrl 时变「新标签打开」。',
      '预览：高亮的对象行停约 140ms 后，面板右侧（放不下换左侧，都放不下就不出）浮出调用方渲染的预览卡。',
      '输入法组字中：回车、Esc、退格、意图切换、搜索都不触发，组字结束才认最终的字。',
      '动效不跟系统的「减少动态效果」（产品底线，theme/motion.css 头部）：占位只转 1 轮、悬停暂停、输入后消失；高亮滑动与问句收起照常。',
    ],
    donts: [
      '不要在包里写搜索逻辑、行情或文案：onQuery、预览、动作都由调用方给。',
      '不要把必须读到的信息只放进预览卡：它不给读屏读，触屏也没有悬停。',
      '不要拿它换掉 CommandPalette 的「最近的命令」或 SymbolSearch 的市场分段：只要命令用 CommandPalette，只找品种用 SymbolSearch。',
      '不要在 onQuery 里再按页签过滤：页签在本地按 item.category 分、数条数，onQuery 返回各类的结果就行。',
    ],
    composition:
      'OmniboxDialog（Dialog bare）\n  Omnibox（Command）\n    输入行：搜索图标 · 作用域标签（× 按钮）· cmdk 输入框（combobox）· 占位轮播 · 「问 ↵」\n    页签（tablist，每类带数量）\n    CommandList（listbox）\n      接近度高亮（useProximityHighlight）\n      CommandGroup「最近」（含清除选项）\n      CommandGroup × 类别（行 · 「显示全部 N」）\n    底栏键位提示\n  预览卡\n  role=status（结果个数、作用域变化）',
    keys: [
      ['↑ ↓', '在结果间移动高亮（首尾循环）'],
      ['Enter', '命令与页面：回调 onSelect；对象：变成作用域标签；问句：回调 onAsk'],
      ['⌘/Ctrl + Enter', '对高亮行直接回调 onSelect，info.newTab 为 true（新标签打开由调用方做）'],
      ['Tab / Shift+Tab', '下一个 / 上一个页签（首尾相接）'],
      ['← →', '输入框为空且没有标签时切页签；有字时是移光标'],
      ['Backspace', '输入框为空时删掉作用域标签，回到全局'],
      ['Esc', '关闭对话框，焦点回到打开前的地方；输入法组字中不关'],
    ],
  },
  {
    id: 'proximity-highlight',
    group: 'layout',
    cardHeight: 220,
    title: 'useProximityHighlight 接近度悬停',
    summary:
      '一块高亮底色在列表或菜单的行间平滑滑动，而不是逐行亮灭；指针划过行间的缝与容器内边时底色不灭，快速划过不抖（取最近的行，带 2px 迟滞）。没有指针时跟当前行（键盘高亮）。位置写在元素 style 上，不走 React 状态。万能框用它，菜单与列表也能用。',
    exports: ['useProximityHighlight', 'nearestRow'],
    propParts: [
      {
        part: 'useProximityHighlight(containerRef, options)',
        symbol: 'useProximityHighlight',
        note: '返回 highlightRef：把它挂在容器里第一个子元素（className="k-proximity-highlight"、aria-hidden）上；容器要 position: relative，行要 position: relative 盖在它上面。',
      },
      {
        part: 'nearestRow(rects, y, options?)',
        symbol: 'nearestRow',
        note: '指针 y 落在哪一行的纯函数：行里就是它，缝里取最近的，离得超过 reach 算没有；current 离上下沿不超过 hysteresis 时不换。',
      },
    ],
    states: [
      '指针在容器里：底色在最近的行上，换行时滑过去；第一次出现直接落在行上，不从别处滑来。',
      '指针离开：回到当前行（activeSelector 给的，比如 cmdk 的 aria-selected 行），没有就收起。',
      '指针在行间的缝里：底色回到当前行，不停在「最近的行」上，免得高亮的行与回车选中的行不是同一行；禁用的行不亮。',
    ],
    donts: [
      '不要再给行写悬停底色：行自己的悬停与选中底色要改成透明，不然两层叠在一起。',
      '不要把它放进 role=listbox 以外又没有 aria-hidden 的位置：底色元素是纯装饰，要带 aria-hidden（listbox 里再加 role="presentation"）。',
    ],
    composition:
      'container（position: relative）\n  div.k-proximity-highlight（highlightRef，aria-hidden）\n  行 × N（position: relative）',
    keys: [],
  },
  {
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
  },
  {
    id: 'estimate-badge',
    group: 'blocks',
    cardHeight: 90,
    title: 'EstimateBadge 估算标记',
    summary:
      '琥珀色描边的小字标记（例如「按 K 线估算」），悬停写规则摘要；字与规则由调用方传。是 Tag 的 warn、描边、md 档。',
    exports: ['EstimateBadge'],
    propParts: [
      {
        part: 'EstimateBadge',
        note: '就是 <Tag tone="warn" outlined>：caption 500、左右 6px、1px 同色边、圆角 radius-sm。',
      },
    ],
    states: ['只有一种样子：琥珀字、同色描边的小标。', '悬停：title 写估算依据（浏览器原生提示）。'],
    donts: ['不要在精确值上挂估算标记。', '不要省略 title 里的依据。', '别的语气的行内标记直接用 Tag，不要拿它改色。'],
    composition: 'EstimateBadge\n  Tag（warn · outlined · md）',
    keys: [],
  },
  {
    id: 'filter-bar',
    group: 'forms',
    cardHeight: 520,
    title: 'FilterBar 过滤条',
    summary:
      '选股器的顶部过滤行：一行可换行的胶囊，每个胶囊是一个字段；点开浮层有标题与垃圾桶（把这个过滤从条上拿掉）、搜索框、预设条件列表（主文字加灰色副标题）、底部「手动设置」（运算符加值）。最后是「+」（按分组列出所有字段，进组再选）与「⋯」（重置全部条件）。照 TradingView 选股器（主会话 2026-11-15 登录态实测），实现原创。字段、运算符、预设与文字都由调用方定义；条件受控，件不过滤数据，调用方用 applyFilters 或自己的方式过滤。',
    exports: ['FilterBar', 'ViewSwitcher', 'applyFilters', 'conditionText', 'matchCondition'],
    props: [
      {
        part: 'FilterBar',
        rows: [
          {
            name: 'fields',
            type: 'FilterField[]',
            desc: '{ key, label, group?, input?（number / text）, operators: {value,label}[], presets?: {key,label,hint?,op,value}[], shown? }。',
          },
          {
            name: 'value',
            type: 'FilterCondition[]',
            desc: '{ id, field, op, value, label? }；同一字段只留最后设的一条。',
          },
          {
            name: 'onValueChange',
            type: '(next: FilterCondition[]) => void',
            desc: '条件变了（设、清除、移除字段、重置、撤销、重做）。旧名 onChange 留一个版本（@deprecated）。',
          },
          {
            name: 'labels',
            type: 'FilterBarLabels',
            desc: '全部文字，由调用方传。传了 undo 与 redo 两个读屏名，条的最左多一对撤销 / 重做按钮（件自己记它改过的条件快照，最多 50 步；从外面换掉条件不进栈）。',
          },
          {
            name: 'defaultShown',
            type: 'string[]',
            desc: '条上一开始有哪些字段；不给取 shown 为真的，再没有取前 6 个。',
          },
        ],
      },
      {
        part: 'ViewSwitcher',
        note: '标题位置的「已保存的视图」下拉（选股器标题的保存的筛选、新闻流标题的 Full feed）；件不存视图，列表与当前项由调用方传。',
        rows: [
          { name: 'views', type: 'ViewOption[]', desc: '{ key, label }；下拉里按这个顺序列。' },
          { name: 'value', type: 'string', desc: '当前视图的键。' },
          { name: 'onValueChange', type: '(key: string) => void', desc: '选了另一个视图。' },
          {
            name: 'onSave',
            type: '() => void',
            desc: '给了，列表底部多一项「另存为」（文字 labels.save）；命名对话框与存哪里归调用方。',
          },
          { name: 'labels', type: 'ViewSwitcherLabels', desc: '{ trigger, save? }：读屏名与「另存为」文字。' },
        ],
      },
      {
        part: 'applyFilters / matchCondition',
        note: '纯函数；约定的运算符名：gt、gte、lt、lte、eq、neq、between（值写成「下限..上限」）、contains、in（逗号分隔）。别的运算符名调用方自己匹配。',
        rows: [
          {
            name: 'applyFilters(rows, conditions, getCell)',
            type: 'Row[]',
            desc: '所有条件都满足（且）；getCell 按字段键取这一行的值。',
          },
        ],
      },
    ],
    states: ['设了条件的胶囊：底色加深，字提亮并带条件文字。', '字段被移除：从条上拿掉，它的条件一并清除。'],
    donts: ['不要把过滤逻辑写进件：件只出条件，数据由调用方过滤。', '字段很多时别全摆在条上：用「+」加。'],
    composition:
      'FilterBar\n  胶囊 × n（Popover：标题 + 垃圾桶、搜索、预设列表、手动设置）\n  「+」（Popover：搜索、分组列表带计数）\n  「⋯」（重置）',
    keys: [
      ['Tab', '在胶囊、「+」、「⋯」间移动'],
      ['Enter', '打开浮层或选中预设'],
    ],
  },
  {
    id: 'rendering-settings',
    group: 'forms',
    cardHeight: 560,
    title: 'RenderingSettings 渲染设置',
    summary:
      '应用「设置 → 渲染」那一页：字体（界面、汉字、数据字、代码四个角色，各从字体目录 FONT_CATALOG 里挑：系统、开源、本机已装三类）、文字平滑（灰度 / 系统）、像素对齐、字重补偿（-60..+60，相当于终端的 font-thicken）、字号缩放（取整到整像素）、斜线零、中英对齐（font-size-adjust）。每项一行：名称、一句说明、控件。值写在根节点上（theme/rendering.css 读），件是受控的，调用方存值，启动时用 applyRendering 写回。字样表与本机字体检测见总览里的 rendering 页。',
    exports: [
      'RenderingSettings',
      'applyRendering',
      'readRendering',
      'DEFAULT_RENDERING',
      'RENDERING_LABELS_ZH',
      'FONT_CATALOG',
      'DEFAULT_FONTS',
      'fontVariables',
      'fontsFor',
    ],
    props: [
      {
        part: 'RenderingSettings',
        rows: [
          {
            name: 'value',
            type: 'RenderingSettingsValue',
            desc: '{ smoothing, pixelSnap, weightAdjust, textScale, slashedZero, cjkAdjust, fonts }；fonts 是按角色（ui、cjk、num、mono）选的字体 id，见 FONT_CATALOG。默认值是 DEFAULT_RENDERING。',
          },
          {
            name: 'onValueChange',
            type: '(next: RenderingSettingsValue) => void',
            desc: '改了任一项或按了恢复默认，给整份新值；一般在这里 applyRendering(next) 并存盘。旧名 onChange 留一个版本（@deprecated）。',
          },
          { name: 'labels', type: 'RenderingSettingsLabels', desc: '全部文字，默认 RENDERING_LABELS_ZH。' },
        ],
      },
    ],
    states: ['默认值：灰度、像素对齐开、字重 0、字号 100%、斜线零关、中英对齐关', '改任一项立刻生效（写在根节点上）'],
    donts: ['不要在件里存值：存盘交给调用方', '不要只在某个面板上改这些属性：渲染设置是整个应用一份'],
    composition:
      'RenderingSettings\n  行 × 6（名称、说明、Switch、ToggleGroup 或 Slider）\n  字体小节\n    行 × 4（界面、汉字、数据字、代码：Select）\n  恢复默认（Button）',
    keys: [
      ['Tab', '按行的次序走过每个控件，最后是恢复默认'],
      ['Space', '开关（像素对齐、斜线零、中英对齐）翻转'],
      ['Tab', '平滑方式（分段切换）按钮之间走；Enter 或 Space 按下'],
      ['← → / ↑ ↓', '字重、字号滑块走一格（字重 10，字号 5%）；Home / End 到两头'],
      ['Enter / Space', '打开字体下拉；下拉里 ↑ ↓ 选、Enter 确定、Esc 收起'],
    ],
  },
  {
    id: 'column-set-tabs',
    group: 'blocks',
    cardHeight: 520,
    title: 'ColumnSetTabs 列集标签行',
    summary:
      '表上方的一行页签（概览、估值、分红…），点一个就把 DataGrid 的列换成这一套。照 TradingView 选股器的列组标签（主会话 2026-11-15 实测）；与 ColumnPicker 里的列集芯片是同一份数据与同一个纯函数。不存状态：哪个亮着由看得见的列恰好等于它的列推出来，手动改过列之后没有页签亮着。',
    exports: ['ColumnSetTabs'],
    props: [
      {
        part: 'ColumnSetTabs',
        rows: [
          { name: 'layout / onLayoutChange', type: 'GridColumnLayout[]', desc: 'DataGrid 的列摆法，受控。' },
          { name: 'sets', type: 'ColumnSet[]', desc: '{ id, label, columns: 列 id[] }。' },
          { name: 'label', type: 'string', desc: '整行的读屏名。' },
          { name: 'children', type: 'ReactNode', desc: '右侧按钮位（刷新、全屏）。' },
        ],
      },
    ],
    states: ['选中：白底黑字小胶囊。', '手动改过列：没有页签选中。'],
    donts: [
      '不要自己存「当前列集」：它由列推出来。',
      '不要拿它代替 ColumnPicker：页签只套整套列，单列的显隐与次序在 ColumnPicker 里改。',
      '页签不要超过一行能放下的数量（约 8 个）；更多的套用放进 ColumnPicker 的列集芯片。',
    ],
    composition: 'ColumnSetTabs\n  tablist\n    tab × n\n  右侧按钮位',
    keys: [
      ['Tab', '在页签间移动'],
      ['Enter', '套用这一套列'],
    ],
  },
  {
    id: 'news-reader',
    group: 'blocks',
    cardHeight: 520,
    title: 'NewsReader 新闻阅读窗',
    summary:
      'NewsFeed 点开一条后的阅读窗：来源与操作（复制链接、举报、关闭）、标题、元信息、品种胶囊带涨跌、「要点」列表（闪电图标）、正文。照 TradingView 新闻流的阅读窗（主会话 2026-11-15 实测）。件不取数：标题、元信息、要点、正文都由调用方传；正文里的品种胶囊用 NewsSymbolChip 内联。',
    exports: ['NewsReader', 'NewsSymbolChip'],
    props: [
      {
        part: 'NewsReader',
        rows: [
          {
            name: 'title / source / sourceLogo / meta',
            type: 'string',
            desc: '标题、来源、来源徽标、写好的元信息一行。',
          },
          {
            name: 'symbols',
            type: 'NewsReaderSymbol[]',
            desc: '{ code, name?, logo?, change?（涨跌幅百分数） }；涨跌色走 pnl token。',
          },
          { name: 'keyPoints', type: 'string[]', desc: '要点；空数组不画这一块。' },
          { name: 'children', type: 'ReactNode', desc: '正文。' },
          {
            name: 'version',
            type: 'string | number',
            desc: '内容版本（修订号或更新时间）：正文改了但标题、要点没变时，靠它让件知道这一条被更新了。',
          },
          {
            name: 'labels',
            type: 'NewsReaderLabels',
            desc: '读屏名与「要点」「关闭」「举报」「复制链接」；updated（「已更新」）传了，这一条被更新时标题闪一次并留标记，不传就不闪。',
          },
          {
            name: 'onClose / onReport / onCopyLink / onSymbolSelect',
            type: 'function',
            desc: '给了才画对应的按钮；点品种胶囊回调。',
          },
        ],
      },
    ],
    states: ['品种涨跌：正涨色、负跌色，0 不上色。', '被更新：标题闪警示色，旁边留「已更新」。'],
    donts: [
      '不要在件里取数或翻译：文字由调用方传。',
      '品种胶囊的涨跌不要用橙色或蓝色：只用涨跌色（pnl token，跟 data-updown 互换）。',
      '「已更新」不要当警告：只在同一条被改了时闪一次（新信息的蓝），不要拿它提示别的条。',
    ],
    composition: 'NewsReader（article）\n  header：来源 + 操作\n  标题、元信息\n  品种胶囊\n  要点\n  正文',
    keys: [['Tab', '在操作与品种胶囊间移动']],
  },
  {
    id: 'doc-reader',
    group: 'blocks',
    cardHeight: 520,
    title: 'DocReader 文档阅读器',
    summary:
      '读长文（公告、年报、招股书，KATANAview #2395）：左边目录（标题块抽出来，点了滚到那一节），上边查找（命中数、上一个 / 下一个、命中字高亮），正文一块一块排，悬停或聚焦一段右侧出引用钮，点了把这一块交给宿主（宿主拼 kref: 给智能体）。activeId 给了就滚到那一块并标出来。件不取数、不解析 PDF：宿主把原文抽成块交进来。块用 content-visibility 省排版，不做虚拟滚动（查找与锚点要全部块在 DOM 里）。功能参照 PDF 阅读器的目录与查找。',
    exports: ['DocReader'],
    props: [
      {
        part: 'DocReader',
        note: '文字全由 props 传。',
        rows: [
          { name: 'title / meta', type: 'string', desc: '标题与下一行元信息。' },
          {
            name: 'blocks',
            type: 'DocBlock[]',
            desc: "{ id, kind: 'heading' | 'paragraph', text, level }；id 稳定，宿主拿它拼引用。",
          },
          { name: 'activeId', type: 'string', desc: '滚到这一块并标出来（从引用点回来时用）。' },
          { name: 'onCite', type: '(block) => void', desc: '引用钮；不给不画。' },
          { name: 'hideOutline', type: 'boolean', default: 'false', desc: '窄格子里不画目录。' },
          { name: 'height', type: 'number', default: '560', desc: '整块高度。' },
          {
            name: 'labels',
            type: 'DocReaderLabels',
            desc: '读屏名、目录、查找、命中计数、上一个 / 下一个、引用、空态。',
          },
        ],
      },
    ],
    states: [
      '默认：目录加正文。',
      '查找：命中字高亮，当前命中块左侧竖线，计数「3 / 12」；没找到写一行字。',
      '引用：悬停或聚焦一段右侧出钮。',
      '没有块：空态。',
    ],
    donts: ['不要在件里解析 PDF 或取数。', '不要用虚拟滚动：查找与锚点要全部块在 DOM 里。'],
    composition: 'DocReader\n  头（标题 · 元信息 · 查找条）\n  目录 | 正文（块 · 引用钮）\n  来源行',
    keys: [
      ['Enter / Shift+Enter', '在查找框里：下一个 / 上一个命中'],
      ['Esc', '在查找框里：清空'],
      ['Tab', '目录项、正文、引用钮'],
    ],
  },
  {
    id: 'news-feed',
    group: 'blocks',
    cardHeight: 560,
    title: 'NewsFeed 新闻流',
    summary:
      '快讯与要闻的流：列表（时间、来源、标题、相关品种胶囊、重要标记）与卡片网格（来源 + 时间、标题、两行摘要、胶囊）两种排法；顶上频道分段、来源多选、关键词搜索、暂停。新到的不打断阅读：在顶部且没暂停时淡入插入，否则出「n 条新消息」，点了才插入。功能参照 TradingView News Flow 帮助页（只读到：新闻集中在一处、可设多种过滤）与 uiarc.dev 的卡片结构（待核对），实现原创。演示数据是虚构的。',
    exports: ['NewsFeed'],
    props: [
      {
        part: 'NewsFeed',
        note: '筛选与排法的状态在件内；数据、频道、来源、文字、当前时间都由调用方传，件不认识任何应用。高度由外层给（件撑满外层，列表自己滚）。',
        rows: [
          {
            name: 'items',
            type: 'NewsItem[]',
            desc: '{ id, time（毫秒）, channel, source, title, summary?, symbols?: {code, name?}[], important?, href?, tags?: { label, tone? }[], sourcesCount?, alsoFrom?: string[] }。传入顺序不用排，件按时间新的在前（给了 groupBy 就保持传入的顺序）；新出现的 id 算「新消息」（分页时比已显示最新一条还旧的是翻页来的，直接接在底部）。',
          },
          {
            name: 'channels',
            type: '{ value: string; label: string }[]',
            desc: '频道分段；「全部」由件加在最前，字是 labels.all。',
          },
          {
            name: 'sources',
            type: '{ value: string; label: string }[]',
            desc: '来源多选芯片；一个都不选 = 全部来源。',
          },
          { name: 'now', type: 'number', desc: '当前毫秒时间：相对时间按它算，调用方定时更新（件不在渲染里取时间）。' },
          {
            name: 'labels',
            type: 'NewsFeedLabels',
            desc: '全部文字：all、feed、channels、sources、clearSources、search、layout、layoutList、layoutCard、pause、resume、important、empty，以及 newItems(n)、ago(秒)、absolute(时间)。包里没有语言。',
          },
          { name: 'defaultLayout', type: "'list' | 'card'", desc: '起始排法，默认 list。' },
          {
            name: 'facets',
            type: 'NewsFacet[]',
            desc: '组合过滤（照 TradingView News Flow，主会话 2026-11-15 实测）：{ key, label, options, single?, shown? }；条目用 NewsItem.facets 带取值。每个分面一个胶囊，浮层里复选、可重置、可移除，「+ 添加过滤」再加；取值之间「或」，分面之间「且」。需要 labels.facets 的文字。',
          },
          {
            name: 'categories / onCategoriesChange / NewsItem.category / labels.categories',
            type: '{ value, label }[] / (values) => void / string / string',
            desc: '类别筛选：条目带 category，来源行下面多一行类别芯片（多选，复用 ChipGroup，不选是全部，选了之后没带类别的条目被筛掉）；不传 categories 或没写 labels.categories（读屏名，labels.clearCategories 是清除钮）就没有这一行。',
          },
          { name: 'selected', type: 'string | null', desc: '阅读窗开着的那条：行底色加深。' },
          {
            name: 'onSymbolSelect',
            type: '(symbol, item) => void',
            desc: '点品种胶囊（旧名 onSymbolPick 留一个版本）。',
          },
          {
            name: 'reader',
            type: '(item, { close }) => ReactNode',
            desc: '给了就是左列表右阅读窗的并排排法（照 TradingView News Flow，主会话 2026-11-15 实测）：点标题打开这一条，返回的节点（一般是 NewsReader）画在右边，选中行底色加深；件的宽度不到 900px 时阅读窗改成盖在列表上的浮层。',
          },
          {
            name: 'views / view / onViewChange / onSaveView',
            type: 'ViewOption[] / string / (key) => void / () => void',
            desc: '标题行的已保存过滤视图下拉（Full feed 那样）；需要 labels.views。切换与另存由调用方处理，一般换 key 让件里的过滤状态重置。',
          },
          {
            name: 'symbolStyle',
            type: "'stack' | 'chips'",
            default: "'stack'",
            desc: '相关品种：stack = 重叠的一排徽标（悬停出代码与名称），chips = 带代码的胶囊。',
          },
          {
            name: 'NewsItem.readMinutes / labels.read / labels.collapse',
            type: 'number / (n) => string / string',
            desc: '条目写「n 分钟阅读」（labels.read 与 readMinutes 都有才写）；labels.collapse 给了，标题行右边有收起 / 展开过滤区的按钮。',
          },
          {
            name: 'itemActions',
            type: '(item) => RowAction[]',
            desc: '每条的快捷操作：悬停出前几颗图标按钮，右键出同一份菜单；读屏名在 labels.itemActions（旧名 itemActionsLabel）。',
          },
          {
            name: 'onSelect',
            type: '(item) => void',
            desc: '选中一条：给了，标题是按钮；没给而条目有 href，标题是新窗口链接（旧名 onOpen 留一个版本）。',
          },
          {
            name: 'onChannelChange / onSourcesChange / onPausedChange',
            type: 'callback',
            desc: '筛选或暂停变了通知调用方（可选）。',
          },
          {
            name: 'filtering',
            type: "'internal' | 'external'",
            default: "'internal'",
            desc: 'internal：件用自己的过滤条筛 items（老行为，一点没变）。external：件不筛，只画传进来的 items，过滤条只把用户的选择报给 onFilterChange，由调用方（服务端分页）按条件取回条目；新条目整批换进来时回到顶部，不算「新消息」。',
          },
          {
            name: 'filter / onFilterChange',
            type: 'NewsFilter / (filter: NewsFilter) => void',
            desc: '过滤条的值 { channel, sources, query, categories?, facets? }：给了就是受控（两种 filtering 都一样），不给件自己存。onFilterChange 总是回整份、字段给全；external 时搜索框每敲一个字都回调，防抖由调用方做。',
          },
          {
            name: 'NewsItem.tags',
            type: '{ label: string; tone?: "neutral" | "info" | "warn" }[]',
            desc: '画在标题后面的标签，纯文本，默认 neutral。只有三档语气，没有 up / down：涨跌色给新闻标签用，读起来就是价格判断（方向只写字：利好 / 利空 / 中性 / 未标）。虚拟列表的行高把标签的宽算进去。',
          },
          {
            name: 'NewsItem.sourcesCount / NewsItem.alsoFrom / labels.sourceCount / labels.alsoFrom',
            type: 'number / string[] / (n) => string / (names) => string',
            desc: 'sourcesCount 大于 1 才在标题后写 labels.sourceCount(n)（默认英文「n sources」）；alsoFrom 给了，这段字可聚焦，悬停或聚焦出提示 labels.alsoFrom(names)（默认「Also from A, B」）。注意 labels.sources 是来源芯片组的读屏名，不是来源数。',
          },
          {
            name: 'onEndReached / endState / labels.end',
            type: "() => void / 'more' | 'loading' | 'end' | { error: ReactNode; retry: () => void } / { loadingMore?, endReached?, retry? }",
            desc: '滚到底加载：底部那一行进了视野（离底 400px 内，待定）且 endState 是 more（或没给）就调 onEndReached；调用方取页时把 endState 设成 loading，取到了设回 more 或 end，失败设成 { error, retry }。loading 写转圈与 labels.end.loadingMore，end 写 endReached，error 写原因与重试钮；文字默认英文。都不给就没有这一行。用 IntersectionObserver 盯底部的哨兵，不挂 scroll 监听。',
          },
          {
            name: 'groupBy',
            type: '(item) => { key: string; label: ReactNode; count?: number }',
            desc: '连续同组键的一段前面出一个小标题（role=heading，aria-level 3，高 24px），count 写在旁边，由调用方给（件里可能只有这组的一部分）。组序由调用方排好，所以给了 groupBy 件不按时间排序；组键隔开又回来就再出一个小标题。小标题不占 aria-posinset。',
          },
          {
            name: 'chrome',
            type: "'full' | 'bare'",
            default: "'full'",
            desc: 'bare 只画列表（加「n 条新消息」与读屏播报）：没有标题行、频道、搜索、排法、暂停与过滤区，给侧栏用；行本身照旧（来源、标签、品种都在）。',
          },
        ],
      },
    ],
    states: [
      '在顶部、没暂停：新条目直接淡入插入。',
      '滚离顶部或已暂停：顶上出「n 条新消息」（只数符合当前筛选的），点了才插入并回到顶部。',
      '时间是相对的（3 分钟前），悬停出绝对时间；重要条目有琥珀小方块，读屏名「重要」。',
      '筛选没有命中：写 labels.empty。',
      '底部（endState）：more 是看不见的哨兵，loading 转圈，end 写「到底了」（列表空着时不写），error 写原因和重试。',
    ],
    donts: [
      '不要在件里取当前时间：传 now。',
      '不要用橙色标重要：橙色留给数据，重要标记是琥珀。',
      '不要拿涨跌色画标签：tone 只有 neutral / info / warn。',
      '不要在 external 时再自己筛一遍：条件交给服务端，件里不再筛。',
      '取页期间不要把 endState 留在 more：同一页会被要两次，要设成 loading。',
    ],
    composition:
      'NewsFeed\n  顶行：频道 ToggleGroup、搜索 Input、排法 ToggleGroup、暂停按钮\n  来源 ChipGroup\n  「n 条新消息」按钮\n  ol\n    li × 条目：来源、time、重要标记、标题、摘要（卡片）、品种胶囊（SymbolMark）',
    keys: [
      ['Tab', '在频道、搜索、排法、暂停、来源芯片、新消息按钮、标题、胶囊间移动'],
      ['Enter / Space', '触发当前按钮'],
    ],
  },
  {
    id: 'transmission-chain',
    group: 'blocks',
    cardHeight: 760,
    title: 'TransmissionChain 传导链图',
    summary:
      '研究「谁创造资金 → 谁先取得购买力 → 经过什么通道 → 用于什么 → 谁获得收入与利润 → 哪类资产拥有收益权」这类传导框架的有向图：节点是传导环节，边是传导关系，每条边有验证状态（未检验 / 有证据支持 / 证据反对 / 部分成立）与证据计数，边上的标签写状态图标与「支 n 反 n」。点边，右侧出这条判断的失败条件与证据列表（每条证据有立场，并标来源类别：学者观点 / 政策与资金变化 / 数据 / 财报）；点节点，列出它的上下游边，不挨着的边淡出。支持沿链回到上游的反馈边（如资产价格经抵押品与再融资回到信用）。布局用 dagre（MIT，一层一层排，环由它先反转再还原），滚轮缩放、拖动平移、一键适应。状态色：支持 = 涨色、反对 = 跌色、部分 = 琥珀点划线、未检验 = 灰虚线，状态另有图标与状态字，不只靠颜色；橙色不画数据，不用蓝。画法参照 TradingView 的缩放与平移手感；证据行与数据类型同 HypothesisLedger（HypothesisEvidence，样式用它的 k-hl-ev）。演示数据（状态与证据条数）是编的，页上与证据行都写明。',
    exports: ['TransmissionChain'],
    props: [
      {
        part: 'TransmissionChain',
        note: '件只画、只回调：节点、边、证据与全部文字由调用方传，件不认识任何应用或研究框架；高度由外层给。',
        rows: [
          {
            name: 'nodes',
            type: 'ChainNode[]',
            desc: '{ id, label, note? }：传导环节。没有节点写 labels.notConnected，不补样本。',
          },
          {
            name: 'edges',
            type: 'ChainEdge[]',
            desc: '{ id, from, to, status: untested | supported | contradicted | partial, label?, feedback?, failureCondition?, evidence?: HypothesisEvidence[]（kind、source、href、publishedAt、summary、stance: support | oppose） }。证据计数由 evidence 数出来，不另传；指向不存在节点的边、自环与重复 id 被丢掉。',
          },
          {
            name: 'labels',
            type: 'TransmissionChainLabels',
            desc: '全部文字（状态名、立场名、来源类别、各区标题、提示与 counts / edgeName 函数）。包里没有语言。',
          },
          {
            name: 'direction',
            type: "'LR' | 'TB'",
            desc: '布局方向，默认从上到下（链长时横排会宽到缩得看不清）；LR 从左到右。',
          },
          {
            name: 'defaultSelected / onSelect',
            type: 'ChainSelection',
            desc: '起始选中（{ kind: edge | node, id }）与选中变化的回调；选中的 id 不存在时当作没选。',
          },
        ],
      },
    ],
    states: [
      '没有节点：写 labels.notConnected。',
      '边没有证据：右侧写 labels.noEvidence，标签上不写计数。',
      '边没有失败条件：右侧写 labels.noFailureCondition（琥珀提示），不替调用方编。',
      '选中节点：不挨着它的节点与边淡出到 30%。',
      '反馈边：data-feedback，布局时权重很低，不参与定层，画出来绕回上游。',
    ],
    donts: [
      '不要用橙色或蓝色画状态：状态用涨色、跌色、琥珀、灰加图标与文字。',
      '不要把演示数据当研究结论。',
      '不要在件里写文字或判断状态：状态由调用方按证据定，件只显示。',
    ],
    composition:
      'TransmissionChain\n  画布：svg（dagre 布局）× 边（路径、箭头、标签）+ 节点；缩放 / 适应按钮；状态图例\n  详情：边（状态、失败条件、证据行）或节点（上下游边）',
    keys: [
      ['Tab', '在缩放按钮、边、节点间移动'],
      ['Enter / Space', '选中当前的边或节点'],
      ['滚轮 / 拖动', '缩放（以指针为中心）/ 平移'],
    ],
  },
  {
    id: 'whiteboard',
    group: 'blocks',
    cardHeight: 640,
    title: 'Whiteboard 白板',
    summary:
      '研究面板的传导链与 KATANAview #319「白板推演」共用的一块画布（#51）：节点有便签、分组框、指标 / 序列（标题 + 当前值 + 小折线，用 Sparkline）、卡片（插槽，调用方画）、假说（状态与证据计数）；边有普通、带验证状态（与 TransmissionChain 同一套线型 + 图标 + 色）、反馈边（点线 + 回环图标）。拖拽、从连接点拖出连线、框选、Delete 删除、撤销重做、复制粘贴、拖动时对齐吸附（左 / 中 / 右、上 / 中 / 下差 6px 以内贴上并画辅助线）、自动布局（dagre，TB / LR，只排顶层节点，反馈边不参与定层）、适应窗口、小地图开关、右键菜单、键盘可达。选中一个节点，沿边能到的下游节点与边加亮、其余淡到 35%；getDownstream(edges, id) 给同一份名单，「改一个指标只重算下游」由调用方按名单算。受控：nodes / edges 进、onChange 回整份新文档，纯 JSON，存哪由调用方管。底座 @xyflow/react（React Flow 13，MIT），布局 @dagrejs/dagre 3.1.3（MIT）；不用 tldraw（许可证不是开源许可，生产要密钥）。自动布局、自定义节点与边、右键菜单、节点工具条照 React Flow 官网的免费示例（MIT）；它的撤销重做、复制粘贴、辅助线是 Pro 示例（xyflow Pro License），没用，这几项是自己写的。页上的数值、折线与证据条数是演示数据。',
    exports: [
      'Whiteboard',
      'getDownstream',
      'layoutWhiteboard',
      'snapToGuides',
      'copySelection',
      'pasteClip',
      'removeItems',
    ],
    props: [
      {
        part: 'Whiteboard',
        note: '受控件：文档由调用方存；选中、量到的尺寸、撤销历史是件内的界面状态，不进文档。高度由外层给。包里没有语言，文字都由 labels 传。',
        rows: [
          {
            name: 'nodes',
            type: 'WhiteboardNode[]',
            desc: '{ id, type: note | group | metric | card | hypothesis, position: { x, y }, width?, height?, parentId?, data }。data：note { text }；group { title }（要给 width、height）；metric { title, value（写好的字）, unit?, series?: number[] }；card { title, slot? }；hypothesis { title, status, support?, oppose? }。',
          },
          {
            name: 'edges',
            type: 'WhiteboardEdge[]',
            desc: '{ id, source, target, status?: untested | supported | contradicted | partial, feedback?, label? }。不给 status 是普通边；指向不存在节点的边、自环与重复 id 被丢掉。',
          },
          {
            name: 'onChange',
            type: '(doc: WhiteboardDoc) => void',
            desc: '每次改动回整份新文档 { nodes, edges, layout }；拖动中逐帧回，松手记一步撤销历史。',
          },
          { name: 'labels', type: 'WhiteboardLabels', desc: '工具条、菜单、状态名、计数与小折线读屏名的全部文字。' },
          {
            name: 'renderCard',
            type: '(node: WhiteboardCardNode) => ReactNode',
            desc: '卡片节点的插槽里画什么（按 data.slot 分）。',
          },
          { name: 'onSelectionChange', type: '(nodeIds: string[]) => void', desc: '选中的节点变了。' },
          {
            name: 'layout',
            type: "'TB' | 'LR'",
            desc: '连接点朝向（文档的 layout 字段，受控）：缺省 TB；点自动布局时 onChange 回的文档带新的 layout，存下来，打开时按它还原。',
          },
          { name: 'defaultMinimap', type: 'boolean', desc: '小地图起始开着没有，默认关。' },
        ],
      },
    ],
    states: [
      '选中一个节点：它的下游节点亮边加选中底色、下游边加粗，其余淡到 35%；选中多个时不标下游。',
      '拖动：离别的节点的边或中线 6px 以内贴上，画一条辅助线；松手记一步历史。',
      '键盘焦点：节点四角画橙色角括号（橙色只给这里）；选中是中性的亮边。',
      '分组框选中：四角与四边出改大小的把手，组内节点跟着框拖。',
    ],
    donts: [
      '不要在件里算指标：改了一个指标，用 getDownstream 拿到下游名单，在调用方重算再传回来。',
      '不要用橙色或蓝色画节点与边的状态：状态用涨色、跌色、琥珀、灰加图标与文字。',
      '不要把演示数据当研究结论。',
    ],
    composition:
      'Whiteboard\n  ReactFlow（@xyflow/react）：点阵背景、节点 × 5 种（带连接点与选中时的节点工具条）、边（路径 + 状态标签）、辅助线、小地图\n  Toolbar：撤销、重做 | 自动布局 TB、LR | 适应窗口、小地图\n  ContextMenu：节点（复制一份、复制、选中下游、删除）/ 边（删除）/ 空白（加便签、粘贴、布局、适应）',
    keys: [
      ['Tab', '在工具条、节点、边间移动'],
      ['方向键', '挪动选中的节点'],
      ['Delete / Backspace', '删除选中的节点与边'],
      ['Ctrl+Z / Ctrl+Shift+Z（Ctrl+Y）', '撤销 / 重做'],
      ['Ctrl+C / Ctrl+V / Ctrl+D', '复制 / 粘贴 / 复制一份'],
      ['菜单键 / Shift+F10', '在聚焦的节点或边上开右键菜单'],
      ['滚轮 / 拖动空白', '缩放 / 平移'],
    ],
  },
  {
    id: 'strategy-report',
    group: 'blocks',
    cardHeight: 720,
    title: 'StrategyReport 策略报告',
    summary:
      '回测结果的一整页，页签照 TradingView 策略测试器：概览（一排关键读数：净利润、总收益率、最大回撤、胜率、盈亏比、交易次数、夏普；下面是权益曲线与回撤，可叠同期买入持有）、绩效（全部 / 多 / 空三列的指标表）、交易分析（盈亏分布与持仓时长的直方图、连续盈亏条、读数清单）、风险比率（夏普、索提诺、卡玛、恢复因子、回撤与上冲）、交易列表（DataGrid，每笔进出场、数量、盈亏、累计、最大浮盈浮亏，行可展开看信号与持仓时长）、属性（参数与回测设置的分组键值）。顶上「全部 / 多 / 空」管概览、交易分析与交易列表；绩效与风险比率三列并排，当前那列加亮。指标全由逐笔平仓算，口径写在 strategy-report-model.ts 的注释里（夏普与索提诺按日收益年化，年化日数由 periodsPerYear 给）。结构参照 TradingView 策略测试器帮助页（2026-11-15 读到概览页；其余页签没读到页面，按需求稿的结构做，待核对）。演示数据是固定种子合成的，页上与小标都写明。',
    exports: ['StrategyReport', 'computeReport', 'filterTrades', 'histogram'],
    props: [
      {
        part: 'StrategyReport',
        note: '页签与多空的状态在件内；数据、数字格式与全部文字由调用方传，件不认识任何应用或交易所，包里没有语言。高度由外层给（件撑满外层，每页自己滚；交易列表的表撑满页签区）。',
        rows: [
          {
            name: 'trades',
            type: 'ReportTrade[]',
            desc: '{ id, side: long | short, entryTime, exitTime（毫秒）, entryPrice, exitPrice, quantity, pnl（已扣费）, maxRunup（≥ 0）, maxDrawdown（≤ 0）, entrySignal?, exitSignal? }。不用排序，件按平仓时间算。',
          },
          { name: 'initialCapital', type: 'number', desc: '初始资金：总收益率、回撤比例、年化收益按它算。' },
          {
            name: 'periodsPerYear / riskFree',
            type: 'number',
            default: '252 / 0',
            desc: '夏普与索提诺的年化日数（A 股、美股 252，加密 365）与年化无风险利率（小数）。',
          },
          {
            name: 'benchmark',
            type: '{ name: string; at: (time: number) => number }',
            desc: '同期买入持有：给一个时刻，返回那时的买入持有权益（起点是初始资金）。不给就不画虚线与概览里的买入持有读数。',
          },
          {
            name: 'properties',
            type: '{ id, title, rows: { label, value }[] }[]',
            desc: '属性页：参数与回测设置，分组的键值，值已是写好的字。',
          },
          {
            name: 'format',
            type: 'StrategyReportFormat',
            desc: 'money、percent（0.12 → 12%）、price、quantity、time、duration（毫秒）必填；ratio（默认两位小数）与 axisTime（图横轴的短时刻）可选。件不格式化数值。',
          },
          {
            name: 'labels',
            type: 'StrategyReportLabels',
            desc: '全部文字：tabs、side、metrics（每个指标名）、equity（权益曲线的标题、线名、读屏名与图自带的文字）、analysis（直方图每根柱与连续条每一笔的整句）、list（列名、多空、展开行的字）、empty。',
          },
          { name: 'badge', type: 'string', desc: '页签行右端的小标，如「演示数据」。' },
          { name: 'defaultTab / defaultSide', type: 'string', desc: '起始页签与多空，默认概览与全部。' },
          { name: 'onTabChange / onSideChange', type: 'callback', desc: '页签或多空变了通知调用方（可选）。' },
          { name: 'onExport', type: '(csv, fileName) => void', desc: '给了，交易列表的表头菜单里出「导出 CSV」。' },
        ],
      },
      {
        part: 'computeReport(trades, options)',
        note: '逐笔平仓 → 全部读数与权益曲线的纯函数（净盈亏、盈亏因子、胜率、盈亏比、期望、连胜连亏、最大回撤与上冲、回撤段、夏普、索提诺、卡玛、年化、恢复因子）；没有亏损时盈亏因子、盈亏比是 null。件内部用它，调用方想在别处出同样的数也可以直接调。',
        rows: [],
      },
    ],
    states: [
      '没有交易（或筛选后没有）：概览、交易分析、交易列表写 labels.empty；绩效与风险比率照常出表，数值为 0 或「—」。',
      '读数算不出来（没有亏损的盈亏因子、日收益全相同的夏普）写「—」，不写 0。',
      '涨跌色只给字；直方图与连续条的面用中档涨跌色（灰是持平），没有橙色与蓝色。',
      '多空切换时，绩效与风险比率三列不变，当前那列加亮；别的页按所选的多空重算。',
    ],
    donts: [
      '不要传已经汇总好的指标：件只收逐笔平仓，这样多空、绩效、分布的数永远对得上。',
      '不要把演示数据当回测结果：真实回测的接入在应用里另做。',
      '不要在件里写文字：指标名、列名、整句都由 labels 传。',
    ],
    composition:
      'StrategyReport\n  Tabs\n    顶行：TabsList（line）· 小标 · ToggleGroup（全部 / 多 / 空）\n    概览：关键读数条 · EquityCurve（权益与回撤，可带买入持有）\n    绩效 / 风险比率：table（三列：全部、多、空）\n    交易分析：直方图 svg × 2 · 连续盈亏条 · dl\n    交易列表：DataGrid（renderSubRow 展开）\n    属性：分组 dl',
    keys: [
      ['← / →', '在页签间移动（UI SDK Tabs）'],
      ['Tab', '页签行、多空切换、各页里的图与表之间移动'],
      ['→ / ←', '交易列表里：焦点所在行展开 / 收起'],
    ],
  },
  {
    id: 'portfolio-run-grid',
    group: 'blocks',
    cardHeight: 420,
    title: 'PortfolioRunGrid 组合运行表',
    summary:
      '前向测试的主表：一个策略跑在一组品种上，每个品种一行——持仓、浮动盈亏、已实现盈亏、占用风险资金、权益贡献、状态（灯加文字：运行 / 暂停 / 停新开 / 断流），行内「暂停 / 恢复」与「平掉这个品种」；顶上一行组合汇总（权益、可用资金、购买力、回撤，LCD 读数）。暂停的行整行变琥珀色、按钮换成「恢复」，「平掉」仍可点；空仓的行「平掉」灰掉。底座是 DataGrid 的只读表。动作只把被点的那一行交给调用方，件不下单、不认识任何引擎或交易所。功能参照 MultiCharts Portfolio Trader 的 Forward Testing 窗口（2026-11-21 读官方页面，界面细节未实看，待核对）。演示数据是编的。',
    exports: ['PortfolioRunGrid'],
    propParts: [
      {
        part: 'PortfolioRunGrid',
        note: '数据、数字格式与全部文字由调用方传，包里没有语言与币种。onPause / onResume / onClose 收到被点的那一行（PortfolioRunRow）；没给对应回调，那个按钮灰掉。format 与 labels 要稳定的引用，换了就重建列。',
      },
    ],
    states: [
      '运行：绿灯加「运行」，行是普通底色。',
      '暂停：琥珀灯、行底与左条变琥珀，按钮由「暂停」换成「恢复」；「平掉」照常可点。',
      '停新开：强调色灯，行左一道强调色条；不再开新仓、已有仓位照常管理。',
      '断流：红灯，行底与左条变红；暂停与平掉仍可点。',
      '空仓：持仓为 0 的行「平掉」灰掉。',
      '汇总项为 null：读数写「—」；回撤为负数时走跌色。',
      '没有品种：表下面写 labels.empty。',
    ],
    donts: [
      '不要指望件去下单或平仓：它只发回调，下单与确认在调用方。',
      '不要只靠灯色表达状态：状态格永远带文字。',
      '要看回测结果用 StrategyReport；这里是正在运行的品种。',
      '不要把品种之外的东西（账户、策略）塞进行里；一行就是一个品种。',
    ],
    composition:
      'PortfolioRunGrid\n  div（汇总，role=group）\n    Lcd × 4\n  DataGrid（只读表）\n    Led + 状态文字\n    Button × 2（暂停 / 恢复、平掉）',
    keys: [
      ['Tab', '在各行的按钮间依次移动'],
      ['Enter / Space', '触发聚焦的按钮'],
    ],
  },
  {
    id: 'replay-transport',
    group: 'blocks',
    cardHeight: 300,
    title: 'ReplayTransport 回放控制条',
    summary:
      '历史回放的操作条：播放 / 暂停、逐根、倍速选择（倍数列表由调用方传，件不写死）、可拖的进度条（Scrubber）、当前回放时刻读数（LCD）、「跳到时刻」输入、「按 N 个 tick 跳过」；多图共用一个时钟时写「同步中 · N 个面板」。件不走时钟：当前时刻与是否在播由 props 回来，用户的意图（播放、跳到哪、几倍速、跳几个 tick）经回调发出，时钟与数据在调用方的引擎里。时刻默认按 UTC 写 YYYY-MM-DD HH:MM:SS，formatTime / parseTime 可换。功能参照 MultiCharts Data Replay（2026-11-21 读官方功能页，控制条细节未实看，待核对）。演示的时钟与时间都是编的。',
    exports: ['ReplayTransport'],
    propParts: [
      {
        part: 'ReplayTransport',
        note: 'time / start / end 是毫秒时间戳。onSeek 在拖动时连续触发，调用方按需节流。syncedPanels 大于 1 才显示「同步中」。全部文字经 labels 传。',
      },
    ],
    states: [
      '暂停：主按钮写「播放」。',
      '播放中：主按钮写「暂停」，根上带 data-playing。',
      '倍速：当前档按下；speed 不在 speeds 里时一档都不按下。',
      '多图同步：syncedPanels > 1 时出灯加「同步中 · N 个面板」。',
      '跳到时刻读不出：输入框标红并出提示（role=alert），不发 onSeek。',
      '跳过 tick 数不是正整数：输入框标红，「跳过」灰掉。',
      '禁用：整条按钮、输入与进度条不可操作，键位不响应。',
    ],
    donts: [
      '不要在件里加定时器推进时间：时钟只有调用方一个，免得和引擎各算一份。',
      '不要把倍速写死 1 2 5 10：能跑几倍是引擎的事，从 speeds 传。',
      '要看一个品种当下的运行状态用 PortfolioRunGrid，不用它。',
    ],
    composition:
      'ReplayTransport\n  Button × 2（播放 / 暂停、逐根）\n  ToggleGroup（倍速）\n  Lcd（时刻）\n  Led + 文字（同步中）\n  Scrubber（进度）\n  Input + Button × 2（跳到时刻、跳过 tick）',
    keys: [
      ['k', '播放 / 暂停（焦点不在输入框与进度条上时）'],
      ['.', '逐根前进'],
      ['[ / ]', '减速 / 加速一档'],
      ['← →（在进度条上）', '走一小步；Shift 走十步'],
      ['Home / End（在进度条上）', '到起点 / 终点'],
      ['Enter（在输入框里）', '提交「跳到时刻」或「跳过 tick」'],
    ],
  },
  {
    id: 'run-mode-badge',
    group: 'blocks',
    cardHeight: 200,
    title: 'RunModeBadge 运行模式徽标',
    summary:
      '一块小牌写清现在是哪种模式：模拟、回放、前向测试、实盘。四种样子分明、不混：模拟是虚线灰框，回放是蓝色细框加倒带图形，前向测试是绿色框加淡底与前进箭头，实盘是强调色实心底、粗字与外圈（最醒目，点缓缓呼吸，减弱动效偏好下不动）。每种带自己的图形，灰度或色盲下也分得出。可在词后带一小段补充文字（回放日期、账户名）。文字由调用方传。',
    exports: ['RunModeBadge'],
    propParts: [{ part: 'RunModeBadge', note: 'labels 给四种模式各一个词；同一个徽标只有一种模式。' }],
    states: [
      '模拟（paper）：灰、虚线框。',
      '回放（replay）：蓝、倒带图形。',
      '前向测试（forward）：绿、前进箭头、淡底。',
      '实盘（live）：强调色实心底、粗字、外圈与呼吸的点。',
    ],
    donts: [
      '不要让 fixture、模拟、回放、实盘共用一块牌或一种样子：用户必须一眼分出现在动的是真钱还是假的。',
      '不要用它表达连接是否正常：那是状态灯的事。',
    ],
    composition: 'RunModeBadge\n  svg（图形，对读屏隐藏）\n  span（词）\n  span（补充文字，可省）',
    keys: [],
  },
  {
    id: 'root-cause-tree',
    group: 'blocks',
    cardHeight: 420,
    title: 'RootCauseTree 排查树',
    summary:
      '数据异常（缺 K、断流、对不上账）的排查：故障在最上一行，下面一层层假设，每行写门（任一 / 同时，父行才有）、状态（待查 / 在查 / 已排除 / 已确认）、标题与涉及的文件或数据源。已排除的行变淡、竖线变虚；已确认且没有子假设的是根因，从它到故障的一条线点亮。Enter 打开这一行的证据（结论、证据种类与原文、文件、检查时间），有 onAction 时根因下面有「修复」「从这里重跑」。只画缩进树，不画分叉图。状态是字加线型，不只靠颜色。功能参照 affectUI 的 Root Cause Tree（affectui.com/components/root-cause-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['RootCauseTree', 'flattenCauses', 'isRootCause', 'litPath', 'moveCause'],
    propParts: [
      { part: 'RootCauseTree', note: '证据面板受控或不受控（openId / defaultOpenId）；不给 onAction 证据只读。' },
      { part: 'flattenCauses', note: '纯函数：前序展开成行，故障一行在最前。' },
      { part: 'isRootCause', note: '纯函数：已确认且没有子假设。' },
      { part: 'litPath', note: '纯函数：每个根因与它到故障的祖先。' },
      { part: 'moveCause', note: '纯函数：树的键盘移动。' },
    ],
    states: [
      '待查：灰字。在查：warn 色字。',
      '已排除：整行变淡、删除线、竖线变虚线。',
      '已确认：danger 色字；没有子假设的是根因，整行淡 danger 底，到故障的竖线点亮。',
      '打开一行：行底变选中色，右侧（窄时下方）是证据；还没有证据写 noEvidence。',
    ],
    donts: [
      '不要拿它画谁调用了谁：用 TraceWaterfall。',
      '不要在件里判定根因：状态由排查的人或 Agent 写回。',
      '不要让「修复」直接改数据：onAction 交给调用方，走它自己的确认。',
    ],
    composition:
      'RootCauseTree\n  头（标题 · 计数）\n  tree（每行 treeitem：门 · 状态 · 标题 · 文件）\n  region（证据：结论 · 种类 · pre 原文 · 文件 · 时间 · Button × 2）',
    keys: [
      ['Tab', '进树（一个停点），再到证据原文与按钮'],
      ['↑ ↓', '上一行 / 下一行'],
      ['← / →', '回父行 / 到第一个子'],
      ['Home / End', '故障行 / 最后一行'],
      ['Enter / Space', '打开或收起这一行的证据'],
      ['Esc', '收起证据，焦点回到树上'],
    ],
  },
  {
    id: 'trace-waterfall',
    group: 'blocks',
    cardHeight: 340,
    title: 'TraceWaterfall 链路瀑布',
    summary:
      '一次数据请求的链路：哪个源慢、哪次重试、解析花了多久。左边是可折叠的 span 树，中间是时间轴上的条（按种类取 series 色，失败 danger，运行中斜纹并长到 now），右边是耗时与调用方写的一个小数（行数、字节、HTTP 状态）；跑完的叶子里最慢的标「最慢」。Enter 打开这一步的详情（种类、状态、开始、耗时、说明、错误），是表下的内嵌区，不弹对话框。不写 token 与花费。功能参照 affectUI 的 Trace Waterfall（affectui.com/components/trace-waterfall，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: [
      'TraceWaterfall',
      'moveSpan',
      'slowestSpan',
      'spanEnd',
      'traceAxis',
      'traceExtent',
      'traceStatus',
      'visibleSpans',
    ],
    propParts: [
      { part: 'TraceWaterfall', note: '时间都是从请求开始算的毫秒；折叠（collapsed）与详情（openId）都可受控。' },
      { part: 'moveSpan', note: '纯函数：树的键盘移动，带展开收起。' },
      { part: 'slowestSpan', note: '纯函数：跑完的叶子里耗时最长的。' },
      { part: 'spanEnd', note: '纯函数：span 的结束，运行中长到 now。' },
      { part: 'traceAxis', note: '纯函数：时间轴范围与整齐刻度。' },
      { part: 'traceExtent', note: '纯函数：整棵树最晚的结束。' },
      { part: 'traceStatus', note: '纯函数：整次请求的状态。' },
      { part: 'visibleSpans', note: '纯函数：按折叠展开成可见行。' },
    ],
    states: [
      '图表契约（#291）三种状态：root 可传 null（还没回来时），盖在 span 树上，头里不写名字与耗时、轴不写刻度。thresholds 是超时线 / SLA：竖的 1px 虚线穿过每一行，指针在表上时变实线，数值字在列头下面一行，超出轴的在轴端写「→」、不撑大轴。',
      'span 名字很长（不带空格的 URL）时截断加省略号，不伸进条那一列，全名在 title 与详情里。不接联动与标注轨道（横轴是请求开始后的毫秒数）、图例、提示框模式、变矮三档。',
      '完成：条是种类色；头里写「完成 · 总耗时」（ok 色）。',
      '运行中：条带斜纹并长到 now，每行一道 now 竖线；头里 warn 色。',
      '失败：条与结果是 danger 色；根失败时头里 danger 色。',
      '最慢：名字后 warn 色小标，条加一圈 warn 描边。',
      '折叠：箭头朝右，子行不渲染。',
    ],
    donts: ['不要拿它看几个任务一天里的排程：用 RateLimitPlanner。', '不要把父 span 当成最慢：它的耗时含子。'],
    composition:
      'TraceWaterfall\n  头（标题 · 请求名 · 状态与总耗时）\n  列头（步骤 · 时间轴刻度 · 耗时 · 结果）\n  tree（每行 treeitem：折叠箭头 · 名字 · 说明 · 最慢 · 条 · 耗时 · 结果）\n  region（详情 dl）',
    keys: [
      ['Tab', '进树（一个停点）'],
      ['↑ ↓', '上一行 / 下一行'],
      ['→', '收着的先展开，展开的到第一个子'],
      ['←', '展开的先收起，否则回父'],
      ['Home / End', '第一行 / 最后一行'],
      ['Enter / Space', '打开或收起详情'],
      ['Esc', '收起详情'],
    ],
  },
  {
    id: 'fallback-chain',
    group: 'blocks',
    cardHeight: 330,
    title: 'FallbackChain 回落链',
    summary:
      '一次取数按顺序试一串数据源（腾讯三个入口 → 新浪 → 东财 …）：请求节点在上，每个源一行（第几级、状态灯、源名与入口、状态字与原因、耗时），响应节点在下。失败的行写原因、竖线变 danger 虚线；正在试的灯亮强调色；答上的那一级之前的竖线点亮到响应；没用上的写「不需要」并变淡。全部失败时响应写「全部失败」，有 onRetry 就出「重试」。竖排有序列表，不画分叉图，不写花费。功能参照 affectUI 的 Fallback Chain（affectui.com/components/fallback-chain，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['FallbackChain', 'answeredLevel', 'chainOutcome'],
    propParts: [
      { part: 'FallbackChain', note: '源按回落顺序给；状态由调用方随请求推进改写。' },
      { part: 'answeredLevel', note: '纯函数：第几级答上（从 1 数）。' },
      { part: 'chainOutcome', note: '纯函数：答上的源、失败数、试了几级、是否用完、耗时。' },
    ],
    states: [
      '等待：灯熄灭、字变淡。',
      '在试：灯亮强调色，字 warn 色；头里的摘要是 status 区，读屏会播。',
      '失败：灯与字 danger，竖线虚线，后面跟原因。',
      '答上：灯与字 ok，响应节点 ok 色边框。',
      '不需要：变淡。',
      '全部失败：响应节点 danger 色边框；有 onRetry 出「重试」。',
    ],
    donts: ['不要拿它看耗时细节：用 TraceWaterfall。', '不要只靠灯色：状态与原因都写成字。'],
    composition:
      'FallbackChain\n  头（标题 · 摘要 status）\n  请求节点（请求 · 路由）\n  ol（每级一行：级号 · Led · 源名与入口 · 状态与原因 · 耗时）\n  响应节点（结果 · Button）',
    keys: [['Tab', '全部失败时聚焦「重试」']],
  },
  {
    id: 'rate-limit-planner',
    group: 'blocks',
    cardHeight: 430,
    title: 'RateLimitPlanner 限额排程',
    summary:
      '一个数据源一天里的抓取任务（仓库回补、新闻轮询……）摆在时间轴上，叠起来的负载曲线跟它的限额比：头一行状态（在限额内 / 接近上限 / 超过限额）与峰值时刻；负载面积上一道限额实线、一道预警虚线（限额 × buffer），超过限额的部分涂 danger。每个任务一行，条可以拖（15 分对齐），聚焦后方向键挪 15 分、Shift 或 PageUp / PageDown 挪一小时、Home / End 到最早 / 最晚、Delete 删掉；已开始的任务（早于 now）不能挪。「错开」按负载大小一个个重摆压低峰值；每次挪动底栏播报结果。负载是矩形（匀速打请求），不是爬升再衰减；没有设置对话框与加任务。功能参照 affectUI 的 Rate Limit Planner（affectui.com/components/rate-limit-planner，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry），键位也照它。演示数据是示例，不是任何数据源的真实限额。',
    exports: ['RateLimitPlanner', 'clampStart', 'keyMove', 'loadCurve', 'peakOf', 'planStatus', 'spreadRuns'],
    propParts: [
      {
        part: 'RateLimitPlanner',
        note: '时间是从窗口开始算的分钟，钟点写法由 formatTime 给；受控且不给 onRunsChange 时只读。',
      },
      { part: 'clampStart', note: '纯函数：开始时间夹进窗口。' },
      { part: 'keyMove', note: '纯函数：键盘挪一个任务。' },
      { part: 'loadCurve', note: '纯函数：5 分一格的负载曲线。' },
      { part: 'peakOf', note: '纯函数：峰值与所在格。' },
      { part: 'planStatus', note: '纯函数：ok / near / over。' },
      { part: 'spreadRuns', note: '纯函数：贪心错开，峰值不升，已开始的不动。' },
    ],
    states: [
      '在限额内：ok 色状态牌。',
      '接近上限：峰值超过 限额 × buffer，warn 色。',
      '超过限额：danger 色，面积超出限额的部分涂 danger。',
      '已开始：条是斜纹灰，aria-disabled，没有删除钮，不能拖。',
      '只读：受控且不给 onRunsChange，没有删除钮与「错开」。',
      '没有任务：写 empty。',
    ],
    donts: [
      '不要拿它盯实时请求：它是排程，不是监控。',
      '不要一张图放几个限额：一个限额一张。',
      '不要在件里写死限额：各数据源的限额由调用方从适配器读。',
    ],
    composition:
      'RateLimitPlanner\n  头（标题 · 状态 · 峰值）\n  负载图（svg 面积 · 超限 · 预警线 · 限额线 · now）· 图例 · 横轴\n  ul（每个任务：名字 · 轨道与 slider 条 · 起止与速率 · 删除）\n  底栏（Button 错开 · 播报）',
    keys: [
      ['Tab', '依次聚焦每个任务的条、删除钮、错开'],
      ['← → / ↓ ↑', '早 / 晚 15 分'],
      ['Shift + 方向 / PageDown PageUp', '早 / 晚一小时'],
      ['Home / End', '最早（now 或窗口开始）/ 最晚'],
      ['Delete', '删掉这个任务，焦点到下一个'],
    ],
  },
  {
    id: 'scheduled-runs',
    group: 'blocks',
    cardHeight: 470,
    title: 'ScheduledRuns 定时运行',
    summary:
      '一周的定时任务（回补、新闻、因子重算）按「天 × 时段」排，每个时段一份额度（数据源配额、Agent 会话用量），一格最多 maxPerSession 张卡、格子等高。左边是待排栈，右边是周格子；自动模式按栈的次序从当前时段往后填，放不下就拆成几块（每块不小于 minPiece），手动模式栈里的不排、订好的与挪过的不动。卡能拖；键盘 Space 拿起、方向键瞄准（←→ 前后一天，↑↓ 上下一个时段）、Space 放下、Esc 放回，Enter 开合详情，每一步底栏播报有没有空位。过去的时段变淡、不收卡、里面的卡不能挪；当前时段顶上一道红线。功能参照 affectUI 的 Scheduled Runs（affectui.com/components/scheduled-runs，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有 Agent 头像筛选与循环演示。演示数据是示例。',
    exports: ['ScheduledRuns', 'buildSchedule', 'canDrop', 'moveSlot'],
    propParts: [
      { part: 'ScheduledRuns', note: '件里记着用户挪过的块；onMove 把每次挪动交给调用方保存。模式受控或不受控。' },
      { part: 'buildSchedule', note: '纯函数：订好的与挪过的先占位，栈里的按模式自动填（会拆）或留在栈里。' },
      { part: 'canDrop', note: '纯函数：不是过去、卡数没满、额度够。' },
      { part: 'moveSlot', note: '纯函数：拿着卡时方向键对准的格。' },
    ],
    states: [
      '订好的：实线卡。自动排进去的：虚线卡；拆开的写块号（1/2）。',
      '拿着：卡描强调色边，对准的格有空位描强调色、没有空位描 danger 虚线。',
      '过去的格：变淡，里面的卡写「已过」，不能拿起。',
      '当前格：顶上一道 danger 色线。',
      '每格底下一道细条是这格已用的额度。',
      '栈空：写 stackEmpty。',
    ],
    donts: [
      '不要拿它看一天里请求的峰值：用 RateLimitPlanner。',
      '不要拿它盯正在跑的任务：用 AgentQueue。',
      '不要在件里写死额度：limit 由调用方从配置读。',
    ],
    composition:
      'ScheduledRuns\n  头（标题 · 小注 · ToggleGroup 自动 / 手动）\n  栈（待排的卡）\n  周格子（天头 · 时段头 · 每格 group：额度细条 · 卡）\n  提示 · 播报',
    keys: [
      ['Tab', '先栈里的卡，再一天一天走格子里的卡'],
      ['Space', '拿起；拿着时放下'],
      ['← →（拿着）', '前一天 / 后一天'],
      ['↑ ↓（拿着）', '同一天的上一个 / 下一个时段'],
      ['Esc', '放回原处；没拿着时收起详情'],
      ['Enter', '开合这张卡的详情'],
    ],
  },
  {
    id: 'agent-queue',
    group: 'blocks',
    cardHeight: 440,
    title: 'AgentQueue 任务队列',
    summary:
      '抓取 / 回补任务的队列：四列从左到右是排队（高优先在前）、工位（并发槽，每槽一个在跑的任务，进度条，被限流时 warn 色倒计时）、完成、失败；头上四个数（排队超过 backpressure 变 warn 色），给了回调才有暂停 / 继续与并发步进（− N +）。下面是最近 window 毫秒的积压深度图（从任务记录推出来）与一道背压虚线，旁边写成字的摘要（现在、峰值、平均）。点一个任务或 Enter 钉住详情（排了多久、跑了多久、第几次、错误），里面有「提到最前」「取消」。件不走钟：now 由调用方给。功能参照 affectUI 的 Agent Queue（affectui.com/components/agent-queue，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有任务在区之间滑动的动画，详情是内嵌区。演示数据是示例。',
    exports: ['AgentQueue', 'depthSummary', 'queueDepth', 'queueOrder', 'workerSlots'],
    propParts: [
      {
        part: 'AgentQueue',
        note: '钉住的任务受控或不受控（openId / defaultOpenId）；暂停、并发、提到最前、取消都是给了回调才出现。',
      },
      { part: 'queueOrder', note: '纯函数：排队的次序，高优先在前，同级按入队早晚。' },
      { part: 'workerSlots', note: '纯函数：在跑的按开始早晚占槽，空槽是 null。' },
      { part: 'queueDepth', note: '纯函数：一段时间里每一刻在排队的个数。' },
      { part: 'depthSummary', note: '纯函数：现在、峰值、平均。' },
    ],
    states: [
      '排队：写排了多久；高优先的标小字。',
      '在跑：中性色进度条；被限流时条与字 warn 色，写倒计时。',
      '空槽：虚线框写 idle。',
      '失败：写错误，danger 色。',
      '背压：排队数超过 backpressure 时 warn 色，深度图上有虚线。',
      '暂停：按钮 aria-pressed 为真，写 resume。',
    ],
    donts: [
      '不要拿它看几个 Agent 随时间的分工：用 AgentLanes。',
      '不要拿它分析一次请求的耗时：用 TraceWaterfall。',
      '不要让件自己走钟：now 由调用方按自己的节奏给。',
    ],
    composition:
      'AgentQueue\n  头（标题 · 队列名 · dl 四个数 · Button 暂停 · 步进 group）\n  四列（排队 ol · 工位 ol · 完成 ul · 失败 ul；每个任务一个按钮）\n  region（详情 dl · Button × 2）\n  figure（深度图 svg · 摘要）\n  播报',
    keys: [
      ['Tab', '进任务列表（一个停点），再到详情里的按钮'],
      ['↑ ↓ / ← →', '在跑的、排队的、失败的、完成的依次走'],
      ['Home / End', '第一个 / 最后一个'],
      ['Enter / Space', '钉住或放开这个任务的详情'],
      ['Esc', '收起详情，焦点回到任务'],
    ],
  },
  {
    id: 'cost-waterfall',
    group: 'blocks',
    cardHeight: 420,
    title: 'CostWaterfall 花费瀑布',
    summary:
      '一次 Agent 会话的钱和 token 花在哪：每一步（模型调用、工具调用、子 Agent）按调用次序一行，条从前面各步的累计处起、长度是这一步的花费或 token，最后一行的条尾就是合计；负的花费是抵扣，条往回走。子 Agent 可折叠，它的数是自己的加子步的（不用预先加）。头一行写会话状态与合计；花费 / token 切换；「最贵一步」一键跳过去（展开上级、打开详情、聚焦）。每行写名字、种类、模型、量、时长、输入输出 token；Enter 打开详情（提示与回答，或工具的输入与输出，错误）。不复用 AttributionBars：它按大小排序、折「其他」、零轴对称（组件卡明写不用瀑布），这里要守调用次序与累计基线；复用的是 TraceWaterfall 的树键盘 moveSpan、series 色与 niceTicks。功能参照 affectUI 的 Cost Waterfall（affectui.com/components/cost-waterfall，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['CostWaterfall', 'costRows', 'priciestStep', 'stepTotals'],
    propParts: [
      { part: 'CostWaterfall', note: '模式、折叠、打开的详情都可受控；金额、token、时长的写法由调用方给。' },
      { part: 'costRows', note: '纯函数：按折叠展开成可见行，每行带累计轴上的起止。' },
      { part: 'priciestStep', note: '纯函数：叶子里最贵的一步与它的上级。' },
      { part: 'stepTotals', note: '纯函数：一步连同子步的花费、token 与时长。' },
    ],
    states: [
      '图表契约（#291）三种状态：盖在步骤树上（一块约三行高的框），头里不写合计、不画「最贵一步」、轴不写刻度；不给 emptyText 时没步骤照旧画空表。',
      'thresholds 是预算线：竖的 1px 虚线穿过每一行的轨道，指针在表上时变实线；数值字写在列头下面一行，靠线的一侧；按 mode 只画在花费或 token 那根轴上；超出轴的不撑大轴，在轴端写「→」。',
      '不接：十字线联动与标注轨道（横轴是累计量）、图例（每行写种类字）、提示框模式（详情区是逐行读数）、变矮三档（表随行数长高，maxHeight 封顶滚动）。容器窄于 720px 时轴只留头尾两个刻度字。',
      '完成：条是种类色；子 Agent 的条淡一些（盖住它的子步）。',
      '进行中：条带斜纹；头里写进行中（warn 色）。',
      '失败：条 danger 色，详情里写错误。',
      '抵扣：负花费，条是 ok 色虚线框、往回走。',
      '最贵一步：条外一圈 warn 描边。',
      '窄于 720px 藏输入输出两列；窄于 520px 条换到第二行。',
    ],
    donts: [
      '不要拿它看耗时：用 TraceWaterfall。',
      '不要拿它看几天、几周的用量与预算：用 Meter 或 AiContextMeter。',
      '不要预先把子步的数加到子 Agent 上：件会再加一次。',
    ],
    composition:
      'CostWaterfall\n  头（标题 · 任务 · 状态与合计）\n  ToggleGroup（花费 / token）· Button 最贵一步\n  列头（步骤 · 累计轴刻度 · 量 · 时长 · 输入 · 输出）\n  tree（每行 treeitem：折叠箭头 · 种类 · 名字 · 模型 · 条 · 数）\n  region（详情：pre 提示 / 回答 · 错误）',
    keys: [
      ['Tab', '切换、最贵一步、步骤树（一个停点）、详情里的长文本框'],
      ['↑ ↓', '上一行 / 下一行'],
      ['→', '收着的子 Agent 先展开，展开的到第一个子'],
      ['←', '展开的先收起，否则回上级'],
      ['Home / End', '第一行 / 最后一行'],
      ['Enter / Space', '打开或收起这一步的详情'],
      ['Esc', '收起详情，焦点回到这一行'],
    ],
  },
  {
    id: 'hypothesis-ledger',
    group: 'blocks',
    cardHeight: 640,
    title: 'HypothesisLedger 假说账',
    summary:
      '研究「地缘与国内利益结构 → 货币与信用流向 → 购买力与利润再分配 → 资产定价」这类框架用的面板。每条假说一行、可展开：命题、所属传导层（国家战略 / 信用供给 / 财政分配 / 跨境流动 / 产业承接 / 利润归属 / 资产配置 / 避险）、状态（待验证 / 有支持 / 被否定 / 过期）、提前写好的失败条件与检验期限（到期倒计时，过了期限的待验证项自动标过期）、证据列表（学者观点 / 政策原文 / 数据 / 财报，各带发布时间、来源链接、支持或反对）、关联品种或资产。顶上按层与状态筛选；同一面板可切「观察表」：传导层 × 核心证据 × 最容易混淆的地方。学者观点、已发生的政策与资金变化、我们的假说分开放，不混排。件不改状态，由调用方写回。字段按用户 2026-11-15 给的框架，对设计稿 HypothesisLedger 卡的功能（假设账、证据与反例）重写；样子照 TradingView 告警列表的读法，实现原创。演示数据是虚构的。',
    exports: ['HypothesisLedger'],
    props: [
      {
        part: 'HypothesisLedger',
        note: '筛选、视图与展开状态在件内；数据、文字、当前时间都由调用方传，件不认识任何应用或交易所。高度由外层给（列表自己滚）。',
        rows: [
          {
            name: 'items',
            type: 'Hypothesis[]',
            desc: '{ id, claim, layer, status, failure, deadline, evidence[], assets? }。evidence 每条 { id, kind: scholar / policy / data / filing, source, href, publishedAt, summary, stance: support / oppose }。status 是 pending / supported / refuted / expired。',
          },
          {
            name: 'watch',
            type: 'WatchRow[]',
            desc: '观察表的行 { layer, evidence, confusion }；不给就没有「观察表」视图。',
          },
          {
            name: 'now',
            type: 'number',
            desc: '当前毫秒时间：倒计时与过期都按它算，调用方更新它（件不在渲染里取时间）。',
          },
          {
            name: 'labels',
            type: 'HypothesisLedgerLabels',
            desc: '全部文字，包括八层、四个状态、四类证据、支持 / 反对、倒计时 deadlineIn(天)、过期 overdueBy(天)、日期 date(毫秒) 与观察表三列。包里没有语言。',
          },
          { name: 'renderAsset', type: '(asset) => ReactNode', desc: '关联资产旁的内容，如品种徽标。' },
          { name: 'defaultView', type: "'ledger' | 'watch'", default: 'ledger', desc: '起始视图。' },
        ],
      },
    ],
    states: [
      '待验证：灯亮、有倒计时；14 天内到期的倒计时变琥珀；快到期的排在前。',
      '过了检验期限还没结论：自动按「过期」画（调用方不必先改状态），倒计时换成已过期天数。',
      '有支持 / 被否定：人下了结论，行上显示期限日期；一行上的「n 支持 · m 反对」是证据对比。',
      '筛选：状态与传导层叠加，两边的计数各自不被对方的筛选影响；没有结果出空态。',
      '灯的语气（hypothesisSeverity → ledOf，G6）：待验证 accent（点亮的强调色）、支持 ok、证伪 danger、过期 warn；不再在件里手写灯表。',
    ],
    donts: [
      '不要把学者观点当成已发生的事实：证据按类型打标，假说自己永远是命题。',
      '不要在件里取当前时间：传 now。',
      '不要让件自己改状态：判定是人的动作，由调用方写回。',
    ],
    composition:
      'HypothesisLedger\n  视图 ToggleGroup（假说 / 观察表）、状态 ToggleGroup（带计数）\n  传导层 ChipGroup\n  ol\n    li × 假说：一行按钮（灯、状态、传导层、命题、证据对比、倒计时），展开后失败条件、证据列表（类型、支持或反对、时间、来源链接、摘要）、关联资产\n  观察表：table（传导层、核心证据、最容易混淆的地方）',
    keys: [
      ['Tab', '在视图、状态、传导层芯片、每行、证据来源链接间移动'],
      ['Enter / Space', '展开或收起一行；切换视图与筛选'],
      ['← / →', '在状态分段与传导层芯片间移动'],
    ],
  },
  {
    id: 'decision-queue',
    group: 'blocks',
    cardHeight: 600,
    title: 'DecisionQueue 建议队列',
    summary:
      '产品底线「Agent 输出只是带来源的建议，人接受后才生效」的界面：每张卡写建议动作、对象、理由摘要、置信与依据、来源链接、生成时间、过期倒计时，按钮 接受 / 拒绝 / 稍后，回调由调用方给。接受用按住确认（HoldToConfirm），单击不触发。队列按 待处理 / 已接受 / 已拒绝 / 已过期 筛选；已处理的收成一行（结果、谁、何时），点开看全文。件不改状态：回调后由调用方把条目状态改了再传回来。卡片照 uiarc（待核对）、一行记录照 TradingView 告警列表的读法，实现原创。演示数据是虚构的。',
    exports: ['DecisionQueue'],
    props: [
      {
        part: 'DecisionQueue',
        note: '筛选页与展开状态在件内；数据、文字、当前时间都由调用方传，件不认识任何应用或交易所。高度由外层给（列表自己滚）。',
        rows: [
          {
            name: 'items',
            type: 'DecisionItem[]',
            desc: '{ id, action, target, targetTag?, rationale, confidence?（0 到 1）, basis?, sources: {label, href}[], createdAt, expiresAt?, status, resolvedBy?, resolvedAt? }。status 是 pending / snoozed / accepted / rejected / expired。',
          },
          {
            name: 'now',
            type: 'number',
            desc: '当前毫秒时间：倒计时与过期都按它算，调用方每秒更新（件不在渲染里取时间）。',
          },
          {
            name: 'labels',
            type: 'DecisionQueueLabels',
            desc: '全部文字，包括各筛选页、各状态、按钮、接受的按住提示（acceptHint）、倒计时 expiresIn(秒)、各页空态。包里没有语言。',
          },
          {
            name: 'onAccept / onReject / onSnooze',
            type: '(item) => void',
            desc: '三个按钮的回调；接受要按住 holdMs 才回调。',
          },
          { name: 'holdMs', type: 'number', desc: '按住多久算接受，传给 HoldToConfirm（默认见该件）。' },
          {
            name: 'renderDetail',
            type: '(item) => ReactNode',
            desc: '卡上「详情」展开的内容，如 ConsensusBlock 的执行前检查；返回空就没有详情按钮。',
          },
          { name: 'renderTarget', type: '(item) => ReactNode', desc: '对象名旁的内容，如品种徽标。' },
          {
            name: 'defaultFilter / onFilterChange',
            type: 'DecisionFilter / callback',
            desc: '起始页（默认待处理）与切页通知。',
          },
        ],
      },
    ],
    states: [
      '待处理：灯亮、有倒计时，最后一分钟倒计时变琥珀；快过期的排在前。',
      '稍后：仍在待处理页，带「已推后」标记，不再给「稍后」按钮。',
      '过了有效期没人处理：按已过期画，不能再接受或拒绝（调用方不必先改状态）。',
      '已接受 / 已拒绝 / 已过期：收成一行（灯、结果、动作、对象、谁与何时），点开看理由与来源。',
      '灯的语气（decisionSeverity → ledOf，G6）：待处理 accent、稍后 warn、接受 ok、拒绝 danger、过期 off。',
    ],
    donts: [
      '不要把接受做成单击：它是不可撤的，必须按住。',
      '不要在件里取当前时间：传 now。',
      '不要让件自己改状态：回调后由调用方写回，来源才对得上账。',
    ],
    composition:
      'DecisionQueue\n  筛选 ToggleGroup（带计数）\n  ol\n    li 待处理：灯、生成时间、倒计时、动作与对象、理由、置信条与依据、来源链接、详情（ConsensusBlock）、HoldToConfirm 接受、拒绝、稍后\n    li 已处理：一行按钮（灯、结果、动作、对象、谁与何时），展开后理由与来源',
    keys: [
      ['Tab', '在筛选、卡上的来源、详情、按钮、已处理行间移动'],
      ['Space / Enter（按住）', '在「接受」上按住到填满才确认；松手退回'],
      ['Enter / Space', '触发拒绝、稍后、详情与已处理行的展开'],
    ],
  },
  {
    id: 'system-monitor',
    group: 'blocks',
    cardHeight: 760,
    title: 'SystemMonitor 交易系统监控',
    summary:
      '一眼看出交易系统是否正常：顶上连接状态条（每个连接 / 交易所 API / 行情源 / 引擎一盏灯 + 名称 + 状态字 + 延迟 + 最后心跳，异常的排前面）；延迟与错误率小图（SparkTile）；策略实例表（名称、账户、品种、状态、持仓、今日盈亏、额度占用条、最后一笔，行尾启停按钮由调用方回调）；事件流（按严重程度着色，可按类别与严重程度筛）。急停放面板头，按住确认。没有数据的块写「未连接」。功能参照 NinjaTrader 8 Control Center 的 Strategies 页签（2026-11-15 读到列与启停操作）与 Hummingbot 状态文档（2026-11-15 读到连接状态与错误信息；策略状态字段该页没写，待核对），实现原创。演示数据是虚构的。',
    exports: ['SystemMonitor'],
    props: [
      {
        part: 'SystemMonitor',
        note: '件只画、只回调：连接、策略、事件的数据与全部文字由调用方传，件不认识任何应用或交易所；高度由外层给，内容自己滚。',
        rows: [
          {
            name: 'links',
            type: 'MonitorLink[]',
            desc: '{ id, name, group?, state: ok | degraded | error | offline, latencyMs?, lastBeat?（毫秒时间戳）, detail? }。件把异常的排前面。',
          },
          {
            name: 'strategies',
            type: 'MonitorStrategy[]',
            desc: '{ id, name, account, symbol, status: running | paused | stopped | error, position?, pnl?, pnlText?, quota?（0 到 1）, quotaText?, lastTradeAt?, error? }。出错的排前面，其余保持传入顺序。',
          },
          {
            name: 'metrics',
            type: 'SystemMonitorMetric[]',
            desc: 'SparkTile 的 label、value、unit、series、sparkLabel、threshold、state、note 加 key；延迟与错误率各一块。',
          },
          {
            name: 'events / eventKinds',
            type: 'MonitorEvent[] / { value, label }[]',
            desc: '事件 { id, at, severity: info | warn | error, kind, text }；类别（下单、成交、拒单、断线、重连、风控触发……）由调用方定。',
          },
          {
            name: 'now',
            type: 'number',
            desc: '当前毫秒时间：「3 秒前」按它算，调用方定时更新（件不在渲染里取时间）。',
          },
          {
            name: 'labels',
            type: 'SystemMonitorLabels',
            desc: '全部文字（含状态名、列名、启停按钮名、急停提示、筛选名与 ago / latency / quotaUsed 函数）。包里没有语言。',
          },
          {
            name: 'onStrategyAction',
            type: '(strategy, action: start | pause | stop) => void',
            desc: '行尾启停按钮的回调：运行中给暂停与停止，暂停给继续与停止，停止与出错给启动；不给就没有按钮。件不改状态。',
          },
          {
            name: 'onEmergencyStop',
            type: '() => void',
            desc: '面板头的急停：按住 HoldToConfirm 填满才回调；不给就没有急停按钮。',
          },
          {
            name: 'quotaWarnAt',
            type: 'number',
            desc: '额度条转琥珀的占用比；不给不预警，≥ 1 总是红。预警线属于账户风控，由调用方给。',
          },
          {
            name: 'onSelect',
            type: '(link) => void',
            desc: '选中一个连接：给了，连接条上每个连接是按钮（旧名 onLinkPick 留一个版本）。',
          },
        ],
      },
    ],
    states: [
      '每块没有数据：写 labels.notConnected，不补样本。',
      '连接出错：红灯 + 状态字 + 左侧红边；断开 / 变慢：琥珀。状态不只靠颜色。',
      '策略出错：整行左侧红边，名字下写出错说明；排在最前。',
      '额度 ≥ 1：条贴边变红；达到 quotaWarnAt：琥珀。',
      '事件筛选没有命中：写 labels.noEvents。',
      '灯的语气（linkSeverity / strategySeverity / eventSeverity → ledOf，G6）：连接 ok / degraded warn / error danger / offline off；策略 running ok / paused warn / error danger / stopped off；事件 info neutral（不亮）/ warn / error danger。',
    ],
    donts: [
      '不要用橙色画状态或数据：橙色不画数据，状态用绿、琥珀、红加文字。',
      '不要在件里取当前时间：传 now。',
      '不要让件自己改策略状态：回调后由调用方改数据回传。',
      '不要在件里写预警线：额度预警属于账户风控。',
    ],
    composition:
      'SystemMonitor\n  头：标题、急停 HoldToConfirm\n  连接条：li × 连接（Led、名称、状态字、延迟、心跳）\n  小图：SparkTile × n\n  策略表：table（Led 状态、PnlText、额度条、启停 Button）\n  事件流：严重程度 ToggleGroup、类别 ChipGroup、ol（Led、time、类别、说明）',
    keys: [
      ['Tab', '在急停、连接、启停按钮、筛选间移动'],
      ['按住 Space / Enter', '在急停上按住填满后触发'],
    ],
  },
  {
    id: 'event-timeline',
    group: 'blocks',
    cardHeight: 597,
    title: 'EventTimeline 事件时间线',
    summary:
      '发现区的统一事件流（公告、告警、成交、数据源事件）：按显示时区的自然日分组，新的在前，每条一个钟点、一个按类型上色的圆点、标题加来源标签与说明。对设计稿的 EventTimeline 卡。功能参照 Arc，实现原创。',
    exports: ['EventTimeline'],
    props: [
      {
        part: 'EventTimeline',
        note: '件只管分组与排版：事件从哪来、怎么翻页由应用定。region 角色；每天一段 section，日标题是 h3，事件是有序列表里的 li，钟点是 time。',
        rows: [
          {
            name: 'events',
            type: '{ id: string; at: number; title: string; detail?: string; source?: string; tone?: TimelineTone }[]',
            desc: '事件。at 是毫秒时间戳；tone 是圆点颜色：neutral（默认）、up、down、warn、info。传进来的顺序不用排，件自己排；同一刻保持传入的先后。',
          },
          {
            name: 'timeZone',
            type: 'string',
            desc: '显示时区（IANA 名）：决定事件落在哪一天、钟点写几点。必填：件不读系统时区。',
          },
          { name: 'label', type: 'string', desc: '整条时间线的读屏名。' },
          {
            name: 'dayLabel',
            type: '(day: string, count: number) => ReactNode',
            desc: '一天的标题：day 是 YYYY-MM-DD，count 是这天的事件数；今天 / 昨天怎么写由调用方定。',
          },
          { name: 'emptyText', type: 'ReactNode', desc: '没有事件时写的字。' },
          {
            name: 'onSelect',
            type: '(event: TimelineEvent) => void',
            desc: '给了，每条事件变成按钮；不给就是纯展示。',
          },
        ],
      },
    ],
    states: [
      '有事件：每天一段，日标题粘在滚动容器顶上；竖线穿过当天的圆点。',
      '圆点颜色：up / down 跟红涨绿跌设置走，warn 琥珀，info 蓝，neutral 灰。',
      '可点（给了 onSelect）：悬停有底色，键盘焦点有环。',
      '空：只写 emptyText。',
    ],
    donts: [
      '不要在件里取今天、昨天：日标题的字由 dayLabel 给，「今天」是应用知道的。',
      '不要一次传几万条：它不做虚拟滚动，翻页或分段加载由应用管。',
      '不要拿它画行情或逐笔成交：那些用 DataGrid。',
    ],
    composition:
      'EventTimeline\n  section × 天\n    h3 日标题\n    ol\n      li × 事件：time、圆点、正文（标题 + 来源标签、说明；可点时是 button）',
    keys: [['Tab（可点时）', '在事件间走；Enter / 空格选中']],
  },
  {
    id: 'sparkline',
    group: 'quotes',
    cardHeight: 60,
    title: 'Sparkline 迷你图',
    summary:
      '一列数从旧到新，按容器的真实像素画（不拉伸、线宽 1.5px，高 80 以上 2px、圆角连接）。默认是线加线下渐变（贴线 22% 渐到 0），最新值处是实心点加常驻空心环；给毫秒时间戳与 domain 时横轴是整个交易时段、线只画到现在（对齐 TradingView Markets 页的日内图），可加右侧价格刻度、底部时间刻度与最新价价签；另有 line、baseline（基准上涨色下跌色）、bars、winloss（胜负格）四种画法。look 给两种可选画风（默认外观不变）：instrument 是把数据当科学档案来排版的仪器档案页（细线、一个信号色、点阵与角标、投影谱、极值与研究员批注、档案编号与来源行），ascii 是终端字形（块字符或盲文点阵、可换点阵字体）。可加基准虚线、最高最低点、右端最新值、成交量、断点、单调曲线；interactive 时悬停出一根竖线、吸附点与紧挨光标的三行读数（数值、日期、时间），键盘左右键走点。线色按最后值对基准（没基准按头尾），涨跌色跟涨跌配色走，没有数据只留「—」。',
    exports: ['Sparkline', 'sparkPoints', 'sparkTone', 'quoteTone'],
    propParts: [
      {
        part: 'Sparkline',
        note: '值是数（从旧到新）；读数、标签、刻度字由调用方的 format 与 label 写。interactive 时才可聚焦、走点。',
      },
      {
        part: '纯函数',
        note: 'sparkPoints(values, width, height) 给 polyline 的点；sparkTone(values) 取头尾三态；quoteTone(change) 由一个涨跌数取三态（报价类的件共用）。几何（断点分段、基准切分、单调插值、设备像素对齐、时间到横坐标与休市压缩、时间与价格刻度、读数框位置）在 quotes/sparkline-model.ts，都是纯函数。',
      },
    ],
    states: [
      '有数据：默认 area，一根线加线下渐变，末端点在最新值处；线色按最后值对基准，没基准按头尾（涨、跌、平）。',
      'line：只一根线；baseline：以基准为界，上面涨色、下面跌色，线与面积都分色；bars：每个值一根细柱；winloss：每个值只表示正负，等高小方块。',
      '给了 baseline：画 1px 虚线（dash 2 2）；给了 lastLabel：右端写最新值，线留出位置不压字；showExtremes：最高最低各一个点，extremeLabels 在点旁写字，放不下自动换边。',
      'values 里的 null 或 NaN 是断点：线与面积在那里断开（午休、停牌），末端点取最后一个有效值。',
      '给了数字 times（毫秒）：按时间定横坐标；给了 domain 整个时段是横轴，线只画到最后一个点，右边留空；domain 之外与休市里的点裁掉。不给 times 与 domain 仍按序号铺满整宽。',
      '给了 sessions（如 A 股上午、下午）：时段之间的休市在横轴上压成一道 4px 的细缝，线与面积在那里断开。',
      '给了 axis（高度 60px 以上才生效）：右侧价格刻度（默认 4 档，从最低均分到最高）与底部时间刻度（自动挑放得下的间隔，或按分钟数），挤在一起的刻度字丢掉；lastTag：右轴上涨跌色实底的最新价价签，字用对比色。',
      '值变化：末端环外的光晕从 0 放大淡出一次（环本身常驻），新点追加时线、面积与末端点一起平滑延伸；窗口左移不跳。',
      'interactive：悬停出一根竖线（没有横线）、吸附到最近点的圆点和紧挨光标的读数框（HTML 三行：粗体数值、日期、时间，贴边左右翻转，不出容器；图太矮放不下时放到图上方）；只给了 times 没给 formatTime 时只显示数值；聚焦后左右键走点，Home / End 到头尾，Esc 退出。',
      '有 volumes：底部四分之一高度画细量柱，价格线在它上方；volumeTone 为 updown 时按涨跌着色。',
      '没有数据（有效值少于两个）：只留「—」，读屏名说清没有数据。',
      'look="instrument"（仪器档案）：1px 中性墨色线（不用涨跌色），底上是很淡的 + 点阵，四角 6px 的 L 形对位角标（reticle 加中心十字）；全图只有末端点与批注用信号色（--accent，可传 signal）；刻度是 2 到 3px 的短线加宽字距（0.15em）等宽小字；baseline 画成细虚线，interactive 悬停是横竖两条细线的十字准星加读数框。',
      'instrument 的大图（高 80 以上）：projection 在右侧画这列值的分布（默认高斯核密度、Silverman 带宽，projectionMode 可换直方图），与主图共享纵轴，横线标当前值，新点进来柱子平滑过渡；showExtremes 的最高最低是小十字加引线加 extremeLabels 写的 H / L；annotation 是一圈手绘圈（按下标播种，不随渲染变）加一句话；meta 是左上档案编号与左下 SOURCES 行。高度低于 80 时只画线、点阵与末端点。',
      'look="ascii"（终端字形）：整幅是一个 pre（aria-hidden），外层 role=img；glyphs 取 blocks（每列一个 ▁▂▃▄▅▆▇█，高了多行、每行 8 级）或 braille（盲文 2 × 4 点连续折线）；列数按容器宽与字宽算；默认中性墨色、最新一列信号色，给 tone 着涨跌色；font="dot" 换点阵字体。',
      'ascii 的断点那一列是空格，时段横轴按列映射、休市压成一列 ┊，baseline 是一行 ┄；新点进来整幅左移一列，新列先在字形集里乱跳几帧再落定（--dur-reorder）；interactive 的读数框照旧。',
    ],
    donts: [
      '不要在静态的折线上读具体数值：要数请配价格文字，或开 interactive。',
      '表格里一行一个时不要开 interactive；行高很矮（如 22px）时用 showLast={false}。',
      '不要把读数、标签、读屏名写死在包里：format、extremeLabels、lastLabel、label 都由调用方按界面语言传。',
      '不要拿 bars 或 winloss 表达趋势：它们是逐点的涨跌与正负，趋势用 area 或 line。',
      '不要给一个根本没有基准意义的数列硬传 baseline：画出的虚线会被当成昨收。',
      '不要在 instrument 里再加第二个信号色或涨跌色：信号色只标「此刻要看的地方」（末端点、批注）。',
      '不要把 ascii 放进要读准数的地方：字符画只给走势的形状，要数配文字或开 interactive。',
    ],
    composition:
      'Sparkline\n  svg role=img（viewBox = 容器真实宽高；interactive 时 tabIndex=0）\n    defs（线下渐变、基准分色的两块裁剪）\n    量柱 · 基准虚线 · 面积 · 线（每段一个 M）· 柱 / 胜负格\n    最高最低点与字 · 光晕 · 末端点 · 右端最新值\n    价格刻度 · 时间刻度 · 最新价价签\n    悬停：竖线 · 吸附点 · 读数框（foreignObject 里的 HTML）\n  span[aria-live]（interactive 时，节流播报当前点的读数）\n\nlook="instrument"\n  svg role=img\n    + 点阵 · 四角角标 · 眉头与 SOURCES 行\n    价格刻度（短线 + 字）· 时间刻度 · 基准细虚线\n    投影谱（脊线 · 横向细柱 · 当前值横线）· 线 · 极值（小十字 + 引线 + 字）· 批注（手绘圈 + 引线 + 字）· 末端点 · 价签\n    悬停：横竖十字线 · 读数框\n\nlook="ascii"\n  span[role=img]\n    pre[aria-hidden]（每行一个 span，同色连续字符合并成一个节点）\n    悬停：列光标 · 读数框',
    keys: [
      ['左 / 右方向键（interactive，聚焦时）', '走到前一个 / 后一个有效点，读屏播报读数'],
      ['Home / End', '走到第一个 / 最后一个有效点'],
      ['Esc', '退出读数，焦点留在图上'],
    ],
  },
  {
    id: 'mini-chart',
    group: 'quotes',
    cardHeight: 260,
    title: 'MiniChart 迷你行情卡',
    summary:
      '照 TradingView 的 Mini Chart 小组件（2026-11-18 在浏览器里看的）：卡片上一行「品种图标 + 代码 + 角标」，一行「最新价 单位 + 涨跌幅」，下面是走势（Sparkline 的 area：线 2px 圆角、线下很淡的同色渐变、末端实心点加空心环）。给了毫秒时间戳与 domain，线只画到现在、右边留空；live 时价格滚动、涨跌幅闪色。没有基准线与坐标轴，默认不开悬停。',
    exports: ['MiniChart'],
    propParts: [{ part: 'MiniChart' }],
    states: [
      '默认：图标、代码、价格、涨跌幅与走势；涨跌色按 change（涨、跌、平）。',
      '给了 times 与 domain（可加 sessions）：横轴是整个交易时段，线只画到最后一个点，右边留空；午休被压缩、线在那里断开。',
      'live：价格变了用 RollingText 滚动，涨跌幅闪一次涨跌色，走势新点追加时线平滑延伸、末端环放大淡出一次。',
      '给了 onSelect：整张卡是按钮，悬停提亮、键盘焦点有环；不要同时开 interactive。',
      'look：原样交给走势的 Sparkline（instrument、ascii），卡片本身与默认外观不变。',
      '没有走势数据（有效值少于两个）：走势的位置只留「—」。',
    ],
    donts: [
      '不要在包里写文字：角标、单位、读屏名都由调用方传。',
      '不要给它加基准线与坐标轴：要它们用 Sparkline 的 baseline 与 axis。',
      '不要在可点的卡上开 interactive：按钮里不该再有可聚焦的子元素。',
      '不要拿它放进表格行：行内用 Sparkline，卡片用 MiniChart。',
    ],
    composition:
      'MiniChart\n  div[role=group] | button\n    span（SymbolMark · 代码 · 角标）\n    span（价 RollingText · 单位 · ChangeText）\n    span > Sparkline',
    keys: [['Tab / Enter', '有 onSelect 时到卡上、触发']],
  },
  {
    id: 'gauge-bar',
    group: 'quotes',
    cardHeight: 300,
    title: 'GaugeBar 进度条',
    summary:
      '上面一行名字、数和档位词，中间一条进度条标出数的位置，下面一句说明数是怎么来的。取不到时不画填充，数那里写原因。从应用的分析视图提来。',
    exports: ['GaugeBar'],
    propParts: [
      {
        part: 'GaugeBar',
        note: 'share 是 0 到 1 的位置（null 表示取不到）；名字、数、档位词与说明都是调用方写好的字。',
      },
    ],
    states: [
      '有位置：填充占轨道的 share，宽度按 snappy 弹簧变。',
      '取不到（share 为 null）：不画填充，数换成弱色小字并写原因。',
      '越界的 share 按边画。',
      '分段（给了 segments）：轨道按各段的量切成色块（色调只有 up / down / muted / accent），段间 1px 缝，标签（含家数）写在条下面；不看 share。',
    ],
    donts: [
      '不要用单段的 share 表达多值：多值给 segments。',
      '不要省掉说明一句：数怎么来的要写在 note 里。',
      '不要给 segments 传色值：只选色调名。',
    ],
    composition:
      'GaugeBar\n  figcaption（label · value · level）\n  div（轨道）\n    span（填充）| span × n（分段）\n  ul（分段标签）\n  p（note）',
    keys: [],
  },
  {
    id: 'treemap',
    group: 'quotes',
    cardHeight: 400,
    title: 'Treemap 矩形树图',
    summary:
      '一格一项，面积按大小，颜色按涨跌分七档（跟涨跌配色走），格子够大才写名字和数；点组头下钻，底部是色例。排布用 d3-hierarchy 的 squarify。从应用的分析视图提来。',
    exports: ['Treemap', 'layoutTreemap', 'colorStep', 'TREEMAP_W', 'TREEMAP_H'],
    propParts: [
      {
        part: 'Treemap',
        note: '排布由调用方先用 layoutTreemap 算好再传 blocks；工具条（下拉、返回钮）从 toolbar 传。点格子 onSelect（旧名 onItem）。',
      },
      {
        part: 'layoutTreemap(items, grouped)',
        symbol: 'layoutTreemap',
        note: 'items 是 { data, size, group }；size 不是正数的项不画；grouped 为 false 整张一块。colorStep(change, limit) 返回 −3 到 3 或 null。',
      },
    ],
    states: [
      '默认：一格一项，面积按大小，颜色七档。',
      '分组下钻：点组头只剩那一组，工具条里自己放返回钮。',
      '格子太小时只留色块，不写字。',
      '没有涨跌数的格子用中性色。',
      '格子上的字按底色明暗选黑或白（oklch 亮度 0.565 为界，relative color 从底色算）：七档在八个主题与两种涨跌配色下都 ≥ 4.5:1（2026-11-18 修，原来一律白字压在亮绿亮红上只有 1.5 到 4.4:1）；色例同理。',
    ],
    donts: [
      '不要用于项目数很多又没法下钻的场景，小格会糊成一片。',
      '不要用 classes 把格子的字色写死成白色：底色最亮的几档会掉到 4.5:1 以下。',
      '不要把排布放进渲染里重算：先用 layoutTreemap 排好再传 blocks。',
    ],
    composition:
      'Treemap\n  div（工具条）\n  div（画布）\n    div（一组）\n      button（组头）\n      div（一格：名字 · 数）\n  ol（色例，五档）',
    keys: [
      ['Tab', '到可点的格子与组头'],
      ['Enter', '点开格子（组头是原生按钮，Enter / Space 都行）'],
    ],
  },
  {
    id: 'price-tag',
    group: 'quotes',
    cardHeight: 48,
    title: 'PriceTag 行内价格标签',
    summary:
      '夹在一句话或一行里的「名字 价格 涨跌」，数字等宽对齐，涨跌带三角与颜色，跟着周围的字号走。值是数（last、changePct，跟统一行情行同名），价格文字由 formatPrice 写。',
    exports: ['PriceTag'],
    propParts: [
      {
        part: 'PriceTag',
        note: '方向由 changePct 的正负定（也可传 tone 盖过）；旧的 price / change 字符串照认一个版本（@deprecated）。不可交互，没有键盘操作。',
      },
    ],
    states: [
      '涨、跌：涨跌文字带三角与对应颜色。',
      '平：没有三角，用弱色。',
      '只有价格：不写名字与涨跌。',
      '价格变了：闪一次涨跌色（ReadoutFlash），约 1 秒落回。',
    ],
    donts: [
      '不要只靠颜色表达涨跌：三角与带符号的文字必须在。',
      '不要传写好的价格字符串：传数与 formatPrice，品种精度由调用方定。',
      '不要拿它当按钮：要可点用 QuoteCard 的 onSelect。',
    ],
    composition: 'PriceTag\n  span（名字）\n  span（价）\n  span（三角 · 涨跌）',
    keys: [],
  },
  {
    id: 'quote-card',
    group: 'quotes',
    cardHeight: 300,
    title: 'QuoteCard 报价卡',
    summary:
      '一只品种一张卡：名字与代码、最新价（大）、涨跌与涨跌幅、可选的迷你图与底部一行；QuoteStrip 是一排小号的卡，放不下横向滚动。值是数（统一行情行的 last / change / changePct），整行 {...row} 直接摊进来，价格文字由 formatPrice 写。',
    exports: ['QuoteCard', 'QuoteStrip'],
    propParts: [
      {
        part: 'QuoteCard',
        note: '方向由 change 的正负定（没有 change 看 changePct，也可传 tone）；迷你图的读屏名在 labels.spark。旧的 price / percent 与字符串 change、sparkLabel 照认一个版本（@deprecated）。',
      },
      { part: 'QuoteStrip', note: 'items 是 QuoteCard 的属性加 id；每张卡用小号。' },
    ],
    states: [
      '默认：名字、价、涨跌；可带迷你图与底部一行。',
      '可点：整张卡是按钮，悬停提亮、按下下沉 2px（--press-sink）、键盘焦点有环。',
      '小号（QuoteStrip 里）：148 宽，放不下横向滚动。',
      '价格变了：闪一次涨跌色；迷你图新点追加时线平滑延伸。',
    ],
    donts: ['不要在卡里再放可点的子元素：给了 onSelect 整张卡已是按钮。', '不要把一排卡折行成网格：一排就是横向滚动。'],
    composition:
      'QuoteCard\n  span（名字 · 代码）\n  span（价）\n  span（三角 · 涨跌 · 涨跌幅）\n  Sparkline\n  span（footer）\nQuoteStrip\n  div role=list\n    div role=listitem\n      QuoteCard size=sm',
    keys: [['Tab / Enter', '有 onSelect 时到卡上、触发']],
  },
  {
    id: 'fact-list',
    group: 'quotes',
    cardHeight: 110,
    title: 'FactList 事实表',
    summary:
      '紧凑的定义列表：一项一行「标签 + 等宽读数 + 时刻」，auto-fill 每项最窄 150px。时段条展开后的明细这类地方用。搬自 KATANAview #2980 的 .kc-rp-fact。',
    exports: ['FactList'],
    propParts: [
      {
        part: 'FactList',
        note: 'items 每项 { id?, label, value, tone?, note? }：读数由调用方格式化好，tone 只给读数上色，note 一般写时刻。',
      },
    ],
    states: [
      '网格 repeat(auto-fill, minmax(150px, 1fr))，行距 2px、列距 12px；窄到 150px 以下每行一项。',
      '标签 caption 11px 次级墨色、最窄 3.5em（读数对齐成一列）；读数 data 12px 等宽，涨跌色跟 data-updown；时刻 caption 等宽次级墨色。',
      '读数放不下时省略号截断，标签与时刻不缩。',
    ],
    donts: ['不要拿它当大号指标卡：要标题与大号数值用 KeyStats。', '标签与时刻不上涨跌色。'],
    composition: 'FactList（dl）\n  div.k-fact × n\n    dt（标签）\n    dd\n      读数 · 时刻',
    keys: [],
  },
  {
    id: 'period-strip',
    group: 'quotes',
    cardHeight: 150,
    title: 'PeriodStrip 时段条',
    summary:
      '一天切成几段，每段一小格：段名、时间范围、迷你走势（以段首为界上涨色下跌色）、主读数（涨跌色）、一个词、一行脚注；格子是按钮，点一格展开、再点收起，展开的内容由调用方画在条下面。不带数据与文案。搬自 KATANAview #2980（复盘四段条）。',
    exports: ['PeriodStrip'],
    propParts: [
      {
        part: 'PeriodStrip',
        note: 'cells 的每格：id、label、value、description 必填；range、values、baseline、tone（默认 flat）、word、foot、muted 可选。展开的格受控（value / onValueChange）或不受控（defaultValue）。',
      },
    ],
    states: [
      '几格等宽（grid repeat(n, minmax(0, 1fr))），格间 4px；格子 1px 三级分隔线边、--radius-control 圆角、三级容器底。',
      '悬停 selectable hover 底，按下 selectable active 底并下沉 2px（k-press-flat）；展开 selectable selected 底加一级分隔线边，aria-expanded=true。',
      '没有读数（muted）：透明底、虚线边、默认箭头，读数改次级墨色，aria-disabled，点了不展开。',
      '字号三级：段名、范围、词、脚注 caption 11px，读数 data 12px 等宽数字；涨跌色只上在读数上（--k-tone-*，跟 data-updown 走红涨或绿涨）。',
      '迷你走势高 22px，宽跟格子；values 里的 null 让线断开不连；有效值不到两个或没有基准不画线，位置留空，读数不上移。',
      '条宽 < 480px 收起时间范围（约 70px，不截半个时刻，读屏名里仍有）；< 360px 内距从 4px 8px 收到 4px（看板最窄格 330px）。',
      'compact：只画读数与词，几条并排比时用，段名由调用方在表头写一次。',
    ],
    donts: [
      '不要把读数做成动效（闪色、滚动数字）：复盘读数是定值。',
      '词与段名不上涨跌色：颜色只表示读数的方向。',
      '展开的内容不放在格子里：格子只是开关，明细画在条下面。',
    ],
    composition:
      'PeriodStrip（div，容器查询的根）\n  div role=group\n    button.k-period-cell × n（aria-expanded / aria-disabled）\n      段名 · 时间范围\n      Sparkline（baseline）\n      读数\n      词\n      脚注',
    keys: [
      ['Tab', '在格子之间走（没读数的格也停，能读到「未到」）'],
      ['Enter / Space', '展开或收起这一格'],
    ],
  },
  {
    id: 'performance-strip',
    group: 'quotes',
    cardHeight: 150,
    title: 'PerformanceStrip 业绩条',
    summary:
      '照 TradingView 品种页的 Performance 一行（2026-11-15 实测）：一排等宽格，上行周期（1 day … All time）、下行涨跌幅（涨跌色，过千写成 K%、M%）；点一格选中（灰底，aria-pressed）并回调，由调用方去切图表区间。数与周期名都由调用方传，件不算涨跌幅。选中用中性灰，不用 TV 的蓝。',
    exports: ['PerformanceStrip', 'formatPerformance'],
    props: [
      {
        part: 'PerformanceStrip',
        rows: [
          {
            name: 'items',
            type: 'PerformanceItem[]',
            desc: '{ id（旧名 key）, label, change（百分数；没有写 null，画「—」）}。',
          },
          {
            name: 'value / defaultValue / onValueChange',
            type: 'string / string / (id) => void',
            desc: '选中的格子；不给 value 就自己记。',
          },
          { name: 'label', type: 'string', desc: '读屏名（role=group），必填。' },
          { name: 'digits', type: 'number', default: '2', desc: '涨跌幅位数。' },
        ],
      },
      {
        part: 'formatPerformance(value, digits)',
        note: '纯函数：+12.50%、+1.84K%、+142.60K%；不是有限数写「—」。',
        rows: [],
      },
    ],
    states: [
      '选中的格子灰底、aria-pressed=true；悬停提亮。',
      '涨红跌绿由 data-updown 决定，平不着色。',
      '没有数据的格写「—」。',
    ],
    donts: ['不要在件里算涨跌幅；由调用方传。', '不要用蓝色表示选中。'],
    composition: 'PerformanceStrip role=group\n  button × n（周期名 · 涨跌幅）',
    keys: [['Tab / Space / Enter', '到格子上、选中']],
  },
  {
    id: 'peer-cards',
    group: 'quotes',
    cardHeight: 230,
    title: 'PeerCards 同业卡',
    summary:
      '照 TradingView 品种页的 Peers（2026-11-15 实测）：横向卡片带，左右翻页箭头（到头变灰）；每卡一个字母圆徽标、代码、名称（过长截断）、右上「+」、价格（带单位小字）与涨跌幅（涨跌色）；右上角整组一个「Select to compare」按钮。数、价格与文字都由调用方传，不放真实公司标志。',
    exports: ['PeerCards'],
    props: [
      {
        part: 'PeerCards',
        rows: [
          {
            name: 'items',
            type: 'PeerItem[]',
            desc: '统一行情行的字段：{ id, symbol, name, last（数）, changePct（百分数）, unit?, logoSrc? }；旧的 { key, code, price 字符串, change } 照认一个版本。',
          },
          {
            name: 'formatPrice',
            type: '(n: number) => string',
            default: 'toFixed(2)',
            desc: '价格怎么写（品种精度由调用方定）。',
          },
          {
            name: 'labels',
            type: 'PeerCardsLabels',
            desc: '{ list, prev, next, compare, add(item) }：读屏名与按钮字。',
          },
          { name: 'onSelect / onAdd / onCompare', type: 'callbacks', desc: '点卡、点「+」、点「Select to compare」。' },
        ],
      },
    ],
    states: ['滚到最左：上一页箭头 disabled；滚到最右：下一页箭头 disabled。', '名称过长：省略号，悬停看全名。'],
    donts: ['不要把「+」塞进卡的按钮里：它是卡旁边另一个按钮。', '不要放真实公司标志。'],
    composition:
      'PeerCards\n  按钮组（compare · prev · next）\n  div role=list\n    div role=listitem（button 卡 · button +）',
    keys: [['Tab / Enter', '卡、「+」、箭头、对比按钮']],
  },
  {
    id: 'key-stats',
    group: 'quotes',
    cardHeight: 300,
    title: 'KeyStats 关键数据',
    summary:
      '照 TradingView 品种页的 Key stats（2026-11-15 实测）：标题带「›」，三列网格，每项一个灰色小标签（带「›」，给了 onItem 就可点）、一个大号数值（带单位小字）、可选徽标（中性灰胶囊，不用 TV 的紫色）。数值与文字由调用方传。',
    exports: ['KeyStats'],
    props: [
      {
        part: 'KeyStats',
        rows: [
          { name: 'title', type: 'string', desc: '标题。' },
          {
            name: 'items',
            type: 'KeyStatItem[]',
            desc: '{ id（旧名 key）, label, value?, unit?, badge? }；没有值画「—」。',
          },
          {
            name: 'onTitle / onSelect',
            type: 'callbacks',
            desc: '给了标题与标签就变成按钮，带「›」（onSelect 旧名 onItem）。',
          },
          { name: 'columns', type: 'number', default: '3', desc: '列数。' },
          {
            name: 'layout',
            type: "'grid' | 'inline'",
            default: "'grid'",
            desc: 'inline 是一行紧凑排法（标签在左、副行在数值后），标题只给读屏。',
          },
          {
            name: 'items[].sub / pressed / disabled / onPress',
            type: 'ReactNode / boolean / callbacks',
            desc: 'sub 是数值后的副行（可放上色节点）；给了 pressed 或 onPress 该项就是可切换钮（aria-pressed），disabled 禁用它。',
          },
        ],
      },
    ],
    states: [
      '没给 onSelect：标签是普通文字，没有「›」。',
      'layout="inline"：一行紧凑，标题只给读屏（aria-label 照旧）。',
      '可切换项：标签钮带 aria-pressed，按下描边在整项上；disabled 时不可点。',
      '没有值：数值位写「—」。',
      '数值变了：闪一次涨跌色。',
    ],
    donts: ['不要在件里格式化数值；由调用方传。', '徽标不要用彩色。'],
    composition: 'KeyStats section\n  h3 标题（›）\n  dl 网格\n    div（dt 标签 › · dd 数值 · 单位 · 徽标）',
    keys: [['Tab / Enter', '给了回调时到标题、标签上、触发']],
  },
  {
    id: 'ticker-tape',
    group: 'quotes',
    cardHeight: 150,
    title: 'TickerTape 跑马灯',
    summary:
      '一排品种（徽标 + 代码 + 最新价 + 涨跌幅，可带走势）横向无缝循环滚动：同一排画两遍、CSS 动画平移 -50%，速度按每秒像素算（默认 40）。悬停、聚焦或按右端暂停钮停住；点一项联动。系统「减少动态效果」或 mode="static" 时不动、可横向滚动。布局照 TradingView Ticker Tape 小组件。',
    exports: ['TickerTape'],
    propParts: [
      {
        part: 'TickerTape',
        note: 'items 是 QuoteRow 加 logo / currency / series；价格文字由 formatPrice 写（可拿到这一项按品种定位数）。labels 必填：整条的读屏名、暂停与继续两种字，trend 给了才画走势。',
      },
    ],
    states: [
      '滚动（scroll）：整条匀速左移，循环接缝看不出；第二遍 aria-hidden + inert。',
      '停住：指针在条上、焦点在条里或按了暂停钮；暂停钮换成「继续」。',
      '静止（static，或系统减少动态效果）：只画一遍，没有暂停钮，条可以横向滚动（键盘可聚焦）。',
      '某项悬停：底色提到 surface-raised。价变了只闪变了的尾数（FlashPrice）。',
    ],
    donts: [
      '不要去掉暂停钮：自动动、超过 5 秒、跟别的内容并排就要能停（WCAG 2.2.2）。',
      '不要用颜色以外没有符号的方式表达涨跌：涨跌幅带 + / − 号。',
      '不要放几十项：一遍超过三四屏宽时用 Watchlist。',
    ],
    composition:
      'TickerTape（section）\n  滚动区\n    轨道（两遍）\n      项（button 或 span）：SymbolMark · 代码 · FlashPrice · 币种 · ChangeText · Sparkline\n  暂停 / 继续钮',
    keys: [
      ['Tab', '走到各项（只走第一遍）与暂停钮；焦点在条里时停住'],
      ['Enter / Space', '选这一项（给了 onSelect）；在暂停钮上切暂停 / 继续'],
      ['← / →', '静止时滚动区有焦点，横向滚'],
    ],
  },
  {
    id: 'symbol-info',
    group: 'quotes',
    cardHeight: 230,
    title: 'SymbolInfo 品种报价头',
    summary:
      '一只品种的报价头（对 TradingView 的 Symbol Info 小组件，KatanaUI #147）：徽标、代码、名称与交易所、市场状态灯；大号最新价加单位、带符号的涨跌额与涨跌幅；下面一排区间条（常是当日与 52 周，标记指着最新价，TradingView 右栏的三角画法）。值是数，价格文字由 formatPrice 写，交易所、状态、区间标题都由调用方传。TradingView 页面没写这个小组件有哪些栏，排布照它的品种页页头，待核对。',
    exports: ['SymbolInfo'],
    propParts: [
      {
        part: 'SymbolInfo',
        note: 'ranges 是 { id, title, low, high }，标记都指着 last；status 是 { tone, label }（开市 ok、盘前盘后 warn、休市 off）。',
      },
    ],
    states: [
      '涨 / 跌 / 平：涨跌额与涨跌幅上涨跌色并带三角，方向由 change 定（没有 change 看 changePct）。',
      'live：价格变了用 RollingText 滚动，涨跌幅闪一次涨跌色。',
      '给了 status：右上角一盏状态灯加文字。',
      '给了 ranges：每个区间一条 RangeBar（role=meter），最新价在区间外时标记贴边。',
      '名称或交易所过长：省略号截断。',
    ],
    donts: [
      '不要传写好的价格字符串：传数与 formatPrice，品种精度由调用方定。',
      '不要只靠颜色表达涨跌：涨跌额带符号与三角。',
      '不要在包里写交易所名与状态词：由调用方按界面语言传。',
    ],
    composition:
      'SymbolInfo section[aria-label]\n  div（SymbolMark · 代码 / 名称 · 交易所 · Led 状态）\n  div（价 RollingText · 单位 · ToneText 涨跌额 · ChangeText 涨跌幅）\n  div（RangeBar × n）\n  p（footer）',
    keys: [],
  },
  {
    id: 'symbol-overview',
    group: 'quotes',
    cardHeight: 380,
    title: 'SymbolOverview 多品种走势卡',
    summary:
      '对 TradingView 的 Symbol Overview 小组件（KatanaUI #147）：上面一排品种页签（代码、名称、最新价、涨跌幅），中间一张走势，底下一排区间按钮（1D、1M、3M、1Y、5Y、All，字由调用方给）。price 口径只画选中的那只（面积或折线）；percent 口径（它的 scaleMode Percentage）把所有品种按相对各自起点的涨跌幅叠在一张图上比，选中的那条加粗，页签上的色块兼作图例。悬停或键盘走出 LCD 读数，列出这一刻每只的值。换区间只回调，数据由调用方按区间换。',
    exports: ['SymbolOverview'],
    propParts: [
      {
        part: 'SymbolOverview',
        note: 'items 是 { id, symbol, name?, last, changePct, values, times }：values 与 times 一一对应，横轴按时刻摆，几只品种的时刻可以不同。页签是 UI SDK Tabs，区间是 ToggleGroup。',
      },
    ],
    states: [
      'price：选中那只一条 2px 线，chartType=area 时线下一层很淡的同色渐变；末端一个实心点。',
      'percent：每只一条线（颜色按 items 的次序取 series-*，切页签不换色），选中的 2px、其余 1.25px 淡显；纵轴是百分数，跨过 0 时画零线。',
      '悬停或聚焦后按方向键：竖线 + LCD 读数（时刻、每只的值）；离开或失焦清掉。',
      '选中那只有效值少于两个：走势的位置写 labels.empty。',
      '区间：选中的按钮灰底（aria-pressed），不用蓝色。',
    ],
    donts: [
      '不要指望件按区间切数据：onRangeChange 回调后由调用方换 values 与 times。',
      '不要在 price 口径叠几只不同价位的品种：比涨跌用 percent。',
      '品种多于七只时第八只起都是「其他」色，看不清：拆成几张卡。',
    ],
    composition:
      'SymbolOverview（Tabs）\n  TabsList（TabsTrigger × n：色块 · 代码 · 名称 · 价 · ChangeText）\n  TabsContent\n    div[role=slider]（svg：网格 · 零线 · 面积 · 线 × n；纵轴刻度 · 末点 · 十字线 · LcdTooltip）\n    div（横轴刻度）\n  ToggleGroup（区间）',
    keys: [
      ['← / →（页签上）', '换到前一只 / 后一只品种（UI SDK Tabs）'],
      ['← / →（图上）', '走到前一个 / 后一个点，出读数'],
      ['Shift + ← / →', '一次走三个点'],
      ['Home / End', '走到第一个 / 最后一个点'],
      ['Esc', '清掉读数'],
      ['Tab / Enter', '到区间按钮、选中'],
    ],
  },
  {
    id: 'cross-rates',
    group: 'quotes',
    cardHeight: 300,
    title: 'CrossRates 交叉汇率矩阵',
    summary:
      '对 TradingView 的 Forex Cross Rates 与 Forex Heatmap 小组件（KatanaUI #147）：行是基准货币、列是计价货币，每格一对。rates 模式写汇率与下面一行涨跌幅；heatmap 模式按涨跌幅七档上色（与 Treemap 同一套色阶，跟涨跌配色走）、只写涨跌幅，一眼看哪种货币强、哪种弱。对角线画斜线底不写数，缺报价的对写「—」。悬停或聚焦一格，它的行头与列头加亮；方向键在格子间走，Enter 或点击回调这一对。',
    exports: ['CrossRates'],
    propParts: [
      {
        part: 'CrossRates',
        note: 'quotes 是 { base, quote, rate, changePct }（changePct 是百分数）；同一对给了几次取最后一次。汇率默认不小于 100 写两位、否则四位，别的位数给 formatRate。',
      },
    ],
    states: [
      'rates：汇率等宽右对齐，涨跌幅上涨跌色。',
      'heatmap：底色按 colorStep(changePct, limit) 七档，字按底色明暗选黑或白；没有报价的格用中性底。',
      '悬停或聚焦：这一格描一圈，行头与列头灰底加亮。',
      '没有货币：画 labels.empty。',
    ],
    donts: [
      '不要在件里算交叉汇率：每一对的 rate 与 changePct 由调用方给（各家报价口径不同）。',
      '不要只靠颜色读热力：格子里写着涨跌幅。',
      '货币多于十种左右时格子会挤，放进能横向滚动的容器（件本身 overflow-x: auto）。',
    ],
    composition:
      'CrossRates\n  table[role=grid]\n    thead：角 · th（计价货币）× n\n    tbody tr × n：th（基准货币）· td[role=gridcell] × n（汇率 · ChangeText | 涨跌幅）',
    keys: [
      ['← → ↑ ↓', '在格子间走一格（到边停住）'],
      ['Home / End', '到本行的头 / 尾'],
      ['Ctrl + Home / Ctrl + End', '到整张的第一格 / 最后一格'],
      ['Enter', '回调这一对（对角线与缺报价的格不回调）'],
    ],
  },
  {
    id: 'company-profile',
    group: 'quotes',
    cardHeight: 300,
    title: 'CompanyProfile 公司简介卡',
    summary:
      '对 TradingView 的 Company Profile 小组件（KatanaUI #147；它的页面写「公司简介加 sector 与 industry」）：公司名，下面几项事实（行业、细分行业、员工数、总部、网站…，标签与值由调用方写），再下面是简介正文，超过 collapsedLines 行时截断并出「展开」按钮。没有事实也没有正文时画空态（未连接 / 未实装），不画假数据。',
    exports: ['CompanyProfile'],
    propParts: [
      {
        part: 'CompanyProfile',
        note: 'facts 是 { id, label, value? }，value 可以是任何节点（链接也行）；没给 value 画「—」。按钮与空态的字在 labels。',
      },
    ],
    states: [
      '折叠：正文只留 collapsedLines 行（line-clamp），真被截断时才出「展开」按钮（量 scrollHeight，宽度变了重量）。',
      '展开：正文全显，按钮换成「收起」，aria-expanded 跟着变。',
      '没有数据：只有公司名与 labels.empty。',
      '事实的值过长：省略号截断。',
    ],
    donts: ['不要拿它放长篇报告：正文是纯文字，长文用 Markdown 件。', '不要在没接数据源时塞样本文字：给空态。'],
    composition:
      'CompanyProfile section[aria-label]\n  h3（公司名）\n  dl（div × n：dt 标签 · dd 值）\n  div（p 正文 · button 展开 / 收起）\n  p（来源）',
    keys: [['Tab / Enter / Space', '到「展开 / 收起」按钮、切换']],
  },
  {
    id: 'watchlist',
    group: 'quotes',
    cardHeight: 380,
    title: 'Watchlist 自选列表',
    summary:
      '照 TradingView 右侧自选栏（2026-11-15 实测）：列 Symbol / Last / Chg / Chg%，行首小旗标与字母圆徽标；最新价变动时只有变了的尾数闪涨跌色、约 1 秒落回；点列头排序（升序、降序、回原顺序）。价格怎么写由 formatPrice 定，数与文字由调用方传。',
    exports: [
      'Watchlist',
      'changedTail',
      'nextSort',
      'sortRows',
      'plainPrice',
      'rowTone',
      'parseSymbolList',
      'formatSymbolList',
    ],
    props: [
      {
        part: 'Watchlist',
        rows: [
          {
            name: 'rows',
            type: 'WatchlistRow[]',
            desc: '统一行情行 QuoteRow { id, symbol, name?, last, change, changePct }（都是数）加 { flagged?, logoSrc?, volume? }；旧的 key / code 照认一个版本。',
          },
          {
            name: 'labels',
            type: 'WatchlistLabels',
            desc: '{ columns: { symbol, last, chg, chgPct, vol? }, list, empty, flag(row) }；给了 columns.vol 才画成交量列（可排序）。',
          },
          {
            name: 'formatPrice',
            type: '(n: number) => string',
            default: 'toFixed(2)',
            desc: '最新价与涨跌额怎么写；闪色按它写出来的文字比尾数。',
          },
          {
            name: 'locale / volumeUnit',
            type: 'string',
            default: "'en-US' / 无",
            desc: '成交量列（#92）：按 locale 缩写（en-US 是 K / M / B，zh-CN 是 万 / 亿），volumeUnit 写成 10px 次要色小字。',
          },
          { name: 'sort / onSortChange', type: 'WatchlistSort | null', desc: '排序（受控）；不给就自己记。' },
          { name: 'onSelect / onFlag', type: 'callbacks', desc: '点行（旧名 onRow）；点旗标（行 + 新状态）。' },
        ],
      },
      {
        part: 'QuoteRow · plainPrice · rowTone',
        note: '统一的行情行（2026-11-18）：Watchlist、QuoteTable、PeerCards、QuoteCard 都用 { id, symbol, name, last, change, changePct }，值是数，文字由 formatPrice 写；plainPrice 是不给 formatPrice 时的两位小数，rowTone(row) 由 change（再看 changePct）定涨跌。',
        rows: [],
      },
      { part: 'changedTail(prev, next)', note: '新旧价格文字从哪一位开始不同：返回 { head, tail }。', rows: [] },
      { part: 'nextSort / sortRows', note: '列头点击的循环与排序，纯函数。', rows: [] },
      {
        part: 'parseSymbolList(text) / formatSymbolList(entries)',
        note: '自选表的 .txt 导入导出（#22，照 TradingView 自选「上传 .txt：带交易所前缀、逗号分隔」，帮助中心 2026-11-23 读）：项是 EXCHANGE:SYMBOL（转大写，重复的只收一次），###节名 是分节（TradingView 导出文件的写法，页面没写，待核对）；逗号与换行都能分。认不出的项（没前缀、有空格）原样进 unknown，由调用方列给用户，不静默丢。',
        rows: [],
      },
    ],
    states: [
      '最新价变大：变了的尾数起闪涨色；变小闪跌色；约 1 秒落回原色。',
      '当前排序列的列头带 ▲ / ▼，th 的 aria-sort 跟着变。',
      '旗标：悬停才显示，标上的常亮；没有行画空态。',
    ],
    donts: [
      '不要给整个价格闪色：只有变了的尾数。',
      '不要放真实公司标志。',
      '不要传写好的价格字符串：行是数，位数交给 formatPrice。',
    ],
    composition:
      'Watchlist table\n  thead：列头按钮 × 4\n  tbody tr：旗标 · SymbolMark · 代码 | 最新价（尾数闪色）| 涨跌额 | 涨跌幅',
    keys: [['Tab / Enter', '列头排序、旗标']],
  },
  {
    id: 'market-browser',
    group: 'quotes',
    cardHeight: 430,
    title: 'MarketBrowser 市场浏览器',
    summary:
      '找品种的入口（照 OKX 永续页的「市场」组件，2026-11-26 实测）：一个搜索框、一排分类页签（自选 / 全部 / 主流币……由调用方给，每类带自己的行）、下面是当前分类的列表：星标、徽标、代码与全称、最新价、24h 涨跌。点价格或涨跌的列头排序（升、降、回原顺序）；点行回调 onSelect；点星标回调 onToggleFavorite，不触发 onSelect。搜索在当前分类里按代码、名称与别名找。表的版式、价格尾数闪色、列头排序都沿用 Watchlist，不另写一份；数据与文字全由调用方传，包里没有数据源。',
    exports: ['MarketBrowser', 'filterMarketRows'],
    propParts: [
      {
        part: 'MarketBrowser',
        note: 'categories 是 { id, label, rows }[]，「自选」页签就是调用方把 favorite 为真的行放进第一个分类；行是 QuoteRow 加 favorite / logoSrc / venue / assetClass / keywords。labels 必填。sort 与分类 value 可受控也可不受控。',
      },
      {
        part: 'filterMarketRows(rows, query)',
        symbol: 'filterMarketRows',
        note: '搜索用的纯函数：代码、名称、别名里含有搜索词（不分大小写）的行。',
      },
    ],
    states: [
      '当前排序列的列头带 ▲ / ▼，th 的 aria-sort 跟着变；换分类、改搜索词，排序保留。',
      '星标：没标是描边，标上是实心；常亮，不要等悬停。',
      '分类里没有行：写 labels.empty；有行但搜索没找到：写 labels.noResults。',
      '最新价与涨跌变了：只闪变了的尾数与涨跌格（同 Watchlist）。',
    ],
    donts: [
      '不要把「自选」做成包里的特殊页签：它就是第一个分类，行由调用方按 favorite 筛。',
      '不要传写好的价格字符串：行是数，位数交给 formatPrice。',
      '不要在包里放数据源或默认分类：分类名由市场决定（永续、现货、股票各不相同）。',
    ],
    composition:
      'MarketBrowser\n  Input（搜索）\n  Tabs · TabsList line（分类，放不下横向滚）\n  table（k-watch）：列头按钮 × 2\n    tr：星标按钮 · SymbolMark · CodeChip · 全称 | FlashPrice | ChangeText',
    keys: [
      ['Tab', '搜索框、分类页签、列头、各行、各行的星标，依次走'],
      ['← →', '在分类页签间移动'],
      ['Enter', '在行上选品种；在列头上排序；在星标上切星标'],
    ],
  },
  {
    id: 'range-bar',
    group: 'quotes',
    cardHeight: 60,
    title: 'RangeBar 区间条',
    summary: '一条横线从最低到最高，标记指着现价在区间里的位置，两端写最低与最高。用来看当日区间、52 周区间。',
    exports: ['RangeBar', 'rangeShare', 'CompareBar'],
    propParts: [
      {
        part: 'RangeBar',
        note: 'low / high / value 是数，两端的字由 digits 或调用方的 lowLabel / highLabel 写；role=meter 要 label。',
      },
      {
        part: 'CompareBar',
        note: '两条同比例尺的细条，比成交量与 30 日均量；只用中性灰（没有方向，不上涨跌色）。',
      },
      {
        part: 'rangeShare(low, high, value)',
        symbol: 'rangeShare',
        note: '现价在区间里的位置 0 到 1；算不出是 null。',
      },
    ],
    states: [
      '现价在区间内：标记停在对应位置，标记按弹簧滑动。',
      '现价在区间外：标记贴边。',
      '最高不大于最低或数不是有限数：不画标记，只留两端的数。',
    ],
    donts: ['不要拿它画没有上下界的量。', '不要省略 label：它是 role=meter，读屏要名字。'],
    composition: 'RangeBar role=meter\n  span（最低）\n  span（轨道：填充 · 标记）\n  span（最高）',
    keys: [],
  },
  {
    id: 'heat-strip',
    group: 'quotes',
    cardHeight: 120,
    title: 'HeatStrip 行内热力条',
    summary:
      '一行等宽小格，一格一天（或一期），格的深浅是这一天的量；放进表格的一格看「近 20 日热度」这类节奏。大小用中性前景色五档浓度（--k-heat-1..5，跟 CalendarHeatmap、ThemeHeatMatrix 同一套，不用橙），有正负时用发散色（跟 data-updown）；缺的一期画空心格，不当成 0；最后一格（今天）顶上一道 2px 标记。A 股分析格子模式页补的通用件。',
    exports: ['HeatStrip', 'heatLevel', 'heatMax', 'HEAT_LEVELS'],
    propParts: [
      { part: 'HeatStrip', note: 'role=img，整条一个读屏名（label，必传）；每格可带原生悬停提示（cellTitle）。' },
      {
        part: 'heatLevel(value, max, mode, log)',
        symbol: 'heatLevel',
        note: '纯函数：顺序 0–5 档（≤ 0 是 0 档），发散 -3..3；不是有限数是 null（缺）。',
      },
      { part: 'heatMax(values, max)', symbol: 'heatMax', note: '纯函数：刻度上限，给了用给的，没给取 |值| 的最大。' },
      { part: 'HEAT_LEVELS', note: '顺序档数：5。' },
    ],
    states: [
      '顺序（默认）：0 档接近面板色，1–5 档主文字色 16% 到 84% 浓度；几行共用一个 max 才可比。',
      '发散：正负各三档（div-*-100、-200、满色），跟根上 data-updown 换红绿；零是 0 档。',
      '缺的一期（null、NaN）：空心格，1px 内描边。',
      '今天：最后一格顶上 2px 主文字色标记（markLast={false} 关掉）。',
      '数据是静的：值变了直接换色，不加过渡。',
    ],
    donts: [
      '不要拿它画价格走势：连续的价格用 sparkline。',
      '不要给它上橙色或涨跌色画大小：橙只给焦点，涨跌色不上面积。',
    ],
    composition: 'HeatStrip role=img\n  格 × N（data-level / data-missing / data-last）',
    keys: [],
  },
  {
    id: 'rating-gauge',
    group: 'quotes',
    cardHeight: 190,
    title: 'RatingGauge 评级仪表',
    summary:
      '半圆分五段（强烈卖出到强烈买入），一根指针转到分数那一段，圆心下面写档位词，下面可再放卖出 / 中性 / 买入各几个。',
    exports: ['RatingGauge', 'ratingZone', 'ratingAngle'],
    propParts: [
      {
        part: 'RatingGauge',
        note: 'score 是 −1 到 +1 的数，五个档位名由调用方传（zones）；children 放在档位词下面（常是卖出 / 中性 / 买入的个数）。',
      },
      {
        part: 'ratingZone(score) / ratingAngle(score)',
        symbol: 'ratingZone',
        note: '落在第几段（0 到 4）；指针转角（度，−90 到 +90）。',
      },
    ],
    states: [
      '五段之一高亮，其余淡显；指针用 gentle 弹簧转到分数。',
      '分数越界夹到边，不是有限数当 0（中性）。',
      '可在档位词下放个数统计。',
    ],
    donts: ['不要在包里决定评级怎么算：分数与五个档位名由调用方传。', '不要把中间一段当没有信号：中性是一个有效档位。'],
    composition: 'RatingGauge\n  svg（五段弧 · 指针 · 圆心）\n  figcaption（档位词）\n  div（children）',
    keys: [],
  },
  {
    id: 'rating-panel',
    group: 'quotes',
    cardHeight: 230,
    title: 'RatingPanel 技术评级三联',
    summary:
      '摆动指标、汇总、均线三个评级仪表并排（每个就是一个 RatingGauge，分界与指针照 rating-gauge-model），汇总居中放大；上方是调用方给的周期切换（如 1m、5m、15m、1h、4h、1D、1W、1M），每个仪表下写卖出 / 中性 / 买入的个数；悬停或 Tab 到一个仪表，名字那一行换成读数（带正负号两位小数的分数与档位词）。版式照 TradingView 品种页 Technicals 顶部的三个仪表，只取布局与交互；颜色走涨跌色与中性灰，不用强调蓝 accent。只画不算：分数、个数、档位名都由调用方传。要明细表与枢轴点用 TechnicalRating。',
    exports: ['RatingPanel'],
    propParts: [
      {
        part: 'RatingPanel',
        note: 'gauges 从左到右，通常三个；primary 指定放大哪一个（默认中间）；timeframes / value / onValueChange 是受控的周期切换，不给 timeframes 就没有这一条；footer 放调用方写的一句（如免责）。',
      },
      {
        part: 'RatingPanelGauge',
        note: '一个仪表：{ key, label, score（−1 到 +1）, counts: { sell, neutral, buy } }。',
      },
      {
        part: 'RatingPanelLabels',
        note: '五档名（从卖到买）、卖出 / 中性 / 买入三个字、整件与周期切换的读屏名；包里不带语言。',
      },
    ],
    states: [
      '默认：三个仪表底边对齐，汇总那个宽 1.35 倍、档位词用标题字号，两侧用数据字号。',
      '悬停或键盘聚焦一个仪表：底色提亮一档（--k-container-tertiary-background），名字那一行换成读数胶囊，按 snappy 弹簧（333ms）淡入；聚焦时另画 2px 焦点环。',
      '档位偏卖（前两档）档位词与读数走跌色，偏买（后两档）走涨色，中性不上色；卖出个数走跌色、买入个数走涨色。',
      '分数越界夹到 ±1；不是有限数按中性画，读数写「—」。',
      '容器窄于 320px：汇总独占一行，另两个并排在下。',
    ],
    donts: [
      '不要在包里算评级：分数与个数由调用方算好传来。',
      '不要只靠读数传达结论：档位词与个数一直在，读数只补分数。',
      '要指标明细表、枢轴点用 technical-rating，不要在这件旁边自己拼。',
    ],
    composition:
      'RatingPanel role=group\n  ToggleGroup（周期，可选）\n  div role=meter tabindex=0 × 3\n    span（名字）\n    RatingGauge（五段弧 · 指针 · 档位词 · 卖出 / 中性 / 买入个数）\n    span（读数，aria-hidden）\n  div（footer，可选）',
    keys: [
      ['Tab', '走过周期切换与三个仪表；聚焦的仪表出读数'],
      ['← / →', '在周期之间移动焦点，Enter / 空格选中'],
    ],
  },
  {
    id: 'symbol-note',
    group: 'quotes',
    cardHeight: 60,
    title: 'SymbolNote 品种备注',
    summary:
      '挂在品种行或报价头上的便签：有备注时显示一个 18px 的便签图标，悬停 200ms 或 Tab 到图标先看全文，点一下钉住，钉住后点「编辑」改；没有备注而能编辑时是加号图标，点开直接进编辑。编辑是受控的：件只管草稿，点「保存」或 Ctrl / ⌘ + Enter 时把去掉首尾空白的文字交给 onValueChange，存哪由调用方定，存空字符串就是删掉。浮层是平台原生 popover（顶层，不被表格的滚动与 overflow 裁掉），外观是 k-mat-overlay 材质，位置用 CSS 锚点定位。功能参照 TradingView 自选与品种页的备注，只取交互。',
    exports: ['SymbolNote'],
    propParts: [
      {
        part: 'SymbolNote',
        note: 'value 是备注全文（受控，空白算没有）；给了 onValueChange 才能编辑，不给是只读，只读又没有备注时什么都不画；title 是浮层顶上的一行（常写品种代码）。',
      },
      {
        part: 'SymbolNoteLabels',
        note: '图标与浮层的读屏名（note）、没有备注时加号的读屏名（add）、编辑 / 保存 / 取消三个按钮的字、编辑框的占位字；包里不带语言。',
      },
    ],
    states: [
      '有备注：便签图标用次要灰，悬停或浮层开着时变主文字色、垫一层浅灰底。',
      '没有备注、能编辑：加号图标用最淡的灰；放在带 k-row-host 的行里时，行没悬停、没焦点就藏起来。',
      '悬停预览：指针停 200ms 出全文，移开 150ms 收起，指针可以移进浮层看长文；钉住之后移开不收。',
      '钉住：点图标或在图标上按 Enter；点件外、Tab 走出件或按 Esc 收起，没保存的草稿丢掉。',
      '编辑：多行编辑框（4 行，竖向可拖），右下「取消」「保存」；保存后回到全文，存空就关上浮层。',
    ],
    donts: [
      '不要把备注存进包里：值由调用方存，件只交出保存的文字。',
      '不要拿它放提醒或告警：图标不上信号色，不会主动弹出。',
      '浮层里的点击与按键不会冒泡到宿主行，不要靠它们触发行上的动作。',
    ],
    composition:
      'SymbolNote span\n  button（便签图标 · aria-haspopup=dialog · aria-expanded）\n  div popover=manual role=dialog（k-mat-overlay）\n    div（title，可选）\n    p（全文）· Button（编辑）\n    或 Textarea · Button（取消）· Button（保存）',
    keys: [
      ['Tab', '聚焦图标时出预览；再 Tab 进浮层（焦点进来即钉住）'],
      ['Enter / 空格', '钉住或收起浮层'],
      ['Ctrl / ⌘ + Enter', '编辑框里保存'],
      ['Esc', '编辑时放弃草稿；不在编辑时收起浮层，焦点回到图标'],
    ],
  },
  {
    id: 'row-actions',
    group: 'quotes',
    cardHeight: 330,
    title: 'RowActions 行快捷操作与品种菜单',
    summary:
      '所有带品种的行（DataGrid、连板天梯、报价表）与格子（市场热力图）共用的一套：悬停或键盘落到一行时，行右端浮出前几颗无边框图标按钮，浮在行上、不挤列宽；右键（菜单键、Shift+F10）出同一份菜单。件不认识「图表」「自选」，只认 { key, label, icon?, shortcut?, onSelect }，文案与动作都由调用方传；symbolMenu 把标准四项（开图、加自选、新建告警、复制代码，固定次序）拼成这样的数组，调用方的项接在后面。DataGrid、LimitLadder、MarketHeatmap 各有一个可选 prop 接它，不传就没有，旧用法不变。功能参照 TradingView 品种搜索结果行的悬停操作，自选行的细节待核对。样子照连板天梯：按钮无边框、悬停灰底，不加橙色。',
    exports: ['RowActions', 'RowActionMenuItems', 'RowContextMenu', 'symbolMenu'],
    props: [
      {
        part: 'RowActions',
        note: '按钮条绝对定位在宿主行右端，宿主行要 position: relative（单独用时给行加 k-row-host，悬停与焦点在行内都出现）。',
        rows: [
          {
            name: 'items',
            type: 'RowAction[]',
            desc: '全部项；按钮条只画带 icon 的前 max 个，没有图标的项只在菜单里。',
          },
          { name: 'label', type: 'string', desc: '屏幕阅读器念的组名。' },
          { name: 'max', type: 'number', default: '3', desc: '最多画几颗按钮。' },
          {
            name: 'focusable',
            type: 'boolean',
            default: 'true',
            desc: '按钮能不能用 Tab 走到。行自己管键盘的表与列表（DataGrid、LimitLadder）传 false，用菜单键开完整菜单。',
          },
          { name: 'role', type: 'string', default: "'group'", desc: '宿主行是表里的一格时给 gridcell。' },
          {
            name: 'pointerOnly',
            type: 'boolean',
            desc: '按钮画成不可聚焦、对读屏隐藏的 span（宿主行是 option 这类里面不许有可聚焦子项的角色时用，连板天梯就是）；键盘与读屏走菜单键开的整份菜单。',
          },
        ],
      },
      {
        part: 'RowAction',
        rows: [
          { name: 'key', type: 'string', desc: '稳定的名字（DOM 上是 data-action）。' },
          { name: 'label', type: 'string', desc: '菜单文字，按钮的读屏名与悬停提示。' },
          { name: 'icon', type: 'ReactNode', desc: '按钮图标；不给就只出现在菜单里。' },
          { name: 'shortcut', type: 'string', desc: '快捷键的字（写好的）：菜单行尾显示，按钮悬停提示里跟在名字后。' },
          { name: 'disabled', type: 'boolean', desc: '禁用。' },
          { name: 'onSelect', type: '() => void', desc: '点按钮或选菜单项。' },
        ],
      },
      {
        part: 'symbolMenu(input)',
        note: '纯函数，返回 RowAction[]。没传的标准项跳过；标准项没传 icon 用包里的默认图标。',
        rows: [
          {
            name: 'openChart',
            type: '{ label, onSelect, icon?, shortcut?, disabled? }',
            desc: '打开图表（key open-chart）。',
          },
          { name: 'addToWatchlist', type: '同上', desc: '加入自选（add-to-watchlist）。' },
          { name: 'newAlert', type: '同上', desc: '新建告警（new-alert）。' },
          { name: 'copyCode', type: '同上', desc: '复制代码（copy-code）。' },
          { name: 'extra', type: 'RowAction[]', desc: '调用方自己的项，排在标准四项后面。' },
        ],
      },
      {
        part: 'RowContextMenu',
        note: '给一组行包上同一份右键菜单（连板天梯、热力图内部就用它）；自己不画盒子（display: contents）。',
        rows: [
          {
            name: 'actionsFor',
            type: '(key: string) => RowAction[]',
            desc: '按行的键给这一行的项；空数组不出菜单；不传就原样画孩子。',
          },
          { name: 'label', type: 'string', desc: '菜单的读屏名。' },
          { name: 'keyAttribute', type: 'string', default: "'data-code'", desc: '行元素上带键的属性名。' },
        ],
      },
      {
        part: 'RowActionMenuItems',
        rows: [
          {
            name: 'items',
            type: 'RowAction[]',
            desc: '在当前菜单（右键或下拉）里画整份项：图标在名字前，快捷键在行尾。',
          },
        ],
      },
    ],
    states: [
      '默认：按钮条透明、不接指针。悬停宿主行、键盘落到这一行（DataGrid 的当前行、连板天梯的焦点行）、按钮自己聚焦时淡入。',
      '按钮：无边框，悬停 10% 白底；禁用 40% 不透明度。',
    ],
    donts: [
      '不要在件里写死「图表」「自选」的文案或动作：由调用方传。',
      '不要在悬停按钮里放超过三颗：多的进右键菜单。',
      '不要用橙色：橙色只给状态灯与选中条。',
    ],
    composition:
      'RowActions\n  span（group）\n    button × 最多 3（图标）\nRowContextMenu\n  ContextMenu\n    RowActionMenuItems（图标 | 名字 | 快捷键）',
    keys: [
      ['菜单键 / Shift+F10', '在焦点所在的行或格子上开同一份菜单'],
      ['↑ / ↓', '在行间移动（DataGrid、连板天梯），当前行的按钮条跟着出现'],
    ],
  },
  {
    id: 'quote-table',
    group: 'quotes',
    cardHeight: 250,
    title: 'QuoteTable 分组页签行情表',
    summary:
      '上面一排页签（指数、自选、热门……），下面是当前这组的行情表：名称与代码、迷你图、最新价、涨跌幅。由 Tabs 与 Sparkline 组出来；行就是 Watchlist 的行（统一行情行加 spark），值是数，价格文字由 formatPrice 写。',
    exports: ['QuoteTable', 'CodeChip', 'CodeName', 'UnitValue', 'CompactValue'],
    propParts: [
      {
        part: 'CodeChip · CodeName · UnitValue · CompactValue',
        note: '表格格内排版的共用件（#92，DataGrid、QuoteTable、Watchlist、LimitLadder、EventCalendar 同一份）：CodeChip 代码芯片（12px w600、面底、圆角 6、高 24）；CodeName 芯片后的全称；UnitValue 数后的单位小字（10px w500 次要色，空一格）；CompactValue 按 locale 缩写（en-US 是 K/M/B/T 两位小数；zh-CN ≥1 亿写 x.xx 亿，1 万–1 亿写千分位整数「8,800 万」，去掉 .00）。',
      },
      {
        part: 'QuoteTable',
        note: '页签值可受控（value / onValueChange）也可不受控（defaultValue，默认第一组）。文字在 labels（{ list, columns, empty }）；点行 onSelect。行有 symbol 与 name 时代码画成芯片、后跟全称（#92）；labels.columns.volume 给了才画成交量列，行的 volume 按 locale 缩写（K / M / B ↔ 万 / 亿），volumeUnit 写成单位小字。旧的 label / columns / empty / onRow 与字符串行（price / percent / tone）照认一个版本（@deprecated）。',
      },
    ],
    states: [
      '默认：第一组页签选中，下面是该组行情表。',
      '最新价变了：只闪变了的尾数（与 Watchlist 同一个 FlashPrice）；涨跌幅变了整格闪涨跌色。',
      '行可点：悬停提亮，键盘 Tab 到行、Enter 触发。',
      '空组：写调用方给的说明，不画表头。',
      '没有迷你图数据的行：走势列留空。',
    ],
    donts: ['不要在包里写死列名与空态文案，由调用方传。', '不要把几十个品种塞进一组不分页：这是总览，不是完整自选表。'],
    composition:
      'QuoteTable\n  Tabs\n    TabsList > TabsTrigger（一组一个）\n    TabsContent\n      table（表头 · 行：代码芯片 + 名称 · Sparkline · 价 · 涨跌幅 · 成交量（可选））',
    keys: [
      ['← →', '在页签间移动（UI SDK Tabs）'],
      ['Tab / Enter', '到可点的行、触发'],
    ],
  },
  {
    id: 'uptime-bars',
    group: 'readouts',
    cardHeight: 184,
    title: 'UptimeBars 逐格可用条',
    summary:
      '一格一天或一小时的可用条，用于数据源与连接健康：颜色加高度一起表达状态（绿满格可用、琥珀半高降级、红满格中断、虚线底无数据）；悬停或聚焦一格，条下的读数行写那一格的整句（如断流次数）。功能参照 Arc Uptime status，实现原创。',
    exports: ['UptimeBars', 'uptimeShare'],
    props: [
      {
        part: 'UptimeBars',
        note: '文字全由 props 传：每一格的整句在 cell.label 里，包里没有文案。组是一个 role=group，每格一个带名字的 role=img。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'cells',
            type: 'UptimeCell[]',
            desc: '从旧到新；{ id, status: up | degraded | down | none, label }。',
          },
          { name: 'label', type: 'string', desc: '这一条的读屏名（整句）。' },
          { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么，常是可用率。' },
          { name: 'onSelect', type: '(cell) => void', desc: '给了格子才可点（Enter / Space 也触发）。' },
          { name: 'className', type: 'string', desc: '加在最外层。' },
        ],
      },
      {
        part: 'uptimeShare(cells)',
        note: '可用格（up）占有数据的格的比例；degraded 与 down 都不算可用，不另给权重；none 不进分母；全是 none 返回 null。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#291）三种状态：条换成同高（28px）的虚线框，盖层是一行的矮档；不给 emptyText 时没格照旧画空条。超过 150 格时格子之间不留缝、不设最窄宽（一千格按 2px 加 2px 缝要 4000px，会撑出容器）。',
      '不接：联动与标注轨道（格没有时刻字段）、提示框（条下的读数行就是提示）、阈值（没有数值轴）、变矮三档（条固定高）。缺数据早就有（none：虚线底，不进可用率分母）。',
      'up 满格绿、degraded 六成高琥珀、down 满格红、none 一条细虚底；状态靠颜色与高度两路表达。',
      '悬停或聚焦一格：加描边，读数行换成那一格的整句；离开后回到 idle。',
      '只有一格在 Tab 序里（默认最新一格），左右键在格间走。',
    ],
    donts: ['不要用它画连续的数值（延迟、用量）：它只有四种离散状态。', '不要省掉每格的 label：悬停读数与读屏都靠它。'],
    composition: 'UptimeBars\n  div role=group\n    span role=img（一格，带 data-status）\n  output（读数行）',
    keys: [
      ['← / →', '焦点在格间移动，到头不绕回'],
      ['Home / End', '跳到最早 / 最新一格'],
      ['Enter / Space', '给了 onSelect 时选中当前格'],
    ],
  },
  {
    id: 'range-histogram-slider',
    group: 'forms',
    cardHeight: 162,
    title: 'RangeHistogramSlider 直方图区间滑块',
    summary:
      '一排柱子画出全体的分布，下面一条轨道两个把手：拖出来的区间里的柱子亮、区间外的暗；柱色取 seq 顺序色阶（越高越亮）。用在筛选器，在全市场分布上拖市值、涨幅、换手的区间。点柱子或轨道，最近的把手跳过去。功能参照 Arc Range histogram slider，实现原创。',
    exports: ['RangeHistogramSlider', 'histogramBins'],
    props: [
      {
        part: 'RangeHistogramSlider',
        note: '角色照 WAI-ARIA APG 的 Multi-Thumb Slider：两个 role=slider，各自带 aria-valuemin / max / now / valuetext；两个把手不交叉。值可受控也可不受控；文字全由 props 传。',
        rows: [
          { name: 'counts', type: 'number[]', desc: '每一箱的个数，等宽分箱铺满 [min, max]；用 histogramBins 算。' },
          { name: 'min / max', type: 'number', desc: '分布的范围。' },
          { name: 'step', type: 'number', default: '(max - min) / 箱数', desc: '步长，拖动与键盘都取整到它。' },
          {
            name: 'value / defaultValue / onValueChange',
            type: '[number, number]',
            desc: '当前区间；不给 value 就是不受控。',
          },
          {
            name: 'formatValue',
            type: '(value: number) => string',
            default: 'String',
            desc: '数值怎么写（读数行与 aria-valuetext）。',
          },
          { name: 'labels', type: 'RangeHistogramSliderLabels', desc: '{ low, high }：两个把手的读屏名（必填）。' },
          { name: 'label', type: 'string', desc: '整条的读屏名（必填）。' },
          { name: 'describe', type: '(range) => ReactNode', desc: '读数行；不给写「下限 – 上限」。' },
        ],
      },
      {
        part: 'histogramBins(values, min, max, bins)',
        note: '把一列数分进等宽的箱，最后一箱含 max；范围外与非有限数丢掉。',
        rows: [],
      },
    ],
    states: [
      '区间内的柱子不透明、区间外 35%，柱色按高度取 --k-heat-1 到 --k-heat-5（中性灰浓度）；区间那一段轨道用强调色。',
      '两个把手叠在一起时，按指针往哪边拖决定动哪个，不会互相夹死。',
      '键盘聚焦的把手有焦点环。',
    ],
    donts: [
      '不要拿它选单个值：单值用 Slider。',
      '不要把原始数据传进来：先用 histogramBins 分箱，箱数也别太多（柱子细到看不清就没有意义）。',
    ],
    composition:
      'RangeHistogramSlider\n  div role=group\n    div（柱子，一箱一根）\n    div（轨道与选中段）\n    div role=slider × 2（把手）\n  output（读数行）',
    keys: [
      ['← / ↓', '当前把手减一个步长'],
      ['→ / ↑', '当前把手加一个步长'],
      ['PageDown / PageUp', '减 / 加十个步长'],
      ['Home / End', '去最小 / 最大（不越过另一个把手）'],
    ],
  },
  {
    id: 'ridgeline',
    group: 'quant',
    cardHeight: 660,
    title: 'Ridgeline 山脊图',
    summary:
      '每组一条核密度曲线，上下叠着排，一眼比各组分布的位置、宽窄与形状（分位层、因子分组的收益分布）。带宽默认 Silverman 经验规则；给了基准线就画一条贯穿的虚线。分层是序数：线与点阵面取 seq 色阶（暗到亮），不用涨跌色。悬停或聚焦一条，其余变暗。功能参照 Arc Ridgeline，实现原创。',
    exports: ['Ridgeline', 'ridgelines', 'ridgeStats', 'silvermanBandwidth', 'gaussianKde'],
    props: [
      {
        part: 'Ridgeline',
        note: '文字全由 props 传：每一条的整句在 describe 里。图是一个 role=group，每条一个带整句名的 role=img。',
        rows: [
          { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
          {
            name: 'groups',
            type: 'RidgeGroup[]',
            desc: '{ id, label, values: number[] }，从上到下排；不是有限数的值丢掉。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          {
            name: 'describe',
            type: '(group, stats) => string',
            desc: '一条的整句（读屏名与读数行）；stats 有 n、mean、median、min、max。',
          },
          { name: 'formatValue', type: '(value: number) => string', default: 'String', desc: '横轴刻度怎么写。' },
          {
            name: 'baseline',
            type: 'number',
            desc: '参照线的位置（如 0）；给了就画一条贯穿的虚线。',
          },
          { name: 'domain', type: '[number, number]', desc: '横轴范围；不给取全体数据加两头各 3 个带宽。' },
          { name: 'bandwidth', type: 'number', desc: '核密度的带宽；不给每组用 Silverman 规则。' },
          { name: 'rowHeight', type: 'number', default: '40', desc: '一行的高（viewBox 单位）。' },
          {
            name: 'overlap',
            type: 'number',
            default: '2',
            desc: '最高的山峰是一行高的几倍；大于 1 山脊叠进上一行。视觉取值，待定。',
          },
          { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
        ],
      },
      {
        part: 'ridgelines(groups, options) / silvermanBandwidth(values)',
        note: 'silvermanBandwidth 是 h = 0.9 · min(σ, IQR / 1.34) · n^(−1/5)（Silverman 1986 式 3.31）；少于两个数或全相等返回 null，ridgelines 用范围的 1/50 兜底（待定）。gaussianKde(values, xs, h) 是高斯核密度，积分为 1。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧照旧画空图。外框尺寸三种状态都不变。',
      '图表契约（#288）只接三种状态（没数据时留 160px 的框给盖层）；左侧组名放不下时中间截断、全名在 title。图例、提示框模式、变矮三档、缺数据、联动都不适用：直接写名、没有提示窗、按宽等比缩放、是分布不是时间序列。',
      '默认：每条是点阵纹理的面加顶线，中位数一根竖标；颜色按条的次序取 --k-heat-1 到 --k-heat-5（中性灰浓度）。',
      '给了 baseline：多一条贯穿的虚线；涨跌色不出现（也不跟 data-updown 变）。',
      '悬停或聚焦一条：其余变暗，读数行写这一条的整句。',
      '取不出带宽的组（少于两个数或全相等）画成一个窄峰。',
    ],
    donts: [
      '不要用它比样本很少的组：核密度在几个点上画出的形状不可信，describe 里把个数写出来。',
      '不要在数量级不同的组之间共用一条横轴：先标准化或分开画。',
      '不要拿颜色表达涨跌：颜色只是层的次序，中位数竖标与读数行写出了数值。',
    ],
    composition:
      'Ridgeline\n  svg role=group\n    g（刻度线与基准线）\n    g role=img（一条：标签 · 底线 · 填充 · 顶线 · 中位数竖标）\n  output（读数行）',
    keys: [
      ['↑ / ↓', '焦点在条间移动，到头不绕回'],
      ['Home / End', '跳到第一 / 最后一条'],
    ],
  },
  {
    id: 'quantile-layers',
    group: 'quant',
    cardHeight: 700,
    title: 'QuantileLayers 因子分层',
    summary:
      '因子分层累计收益（卡 QuantileLayers）：层号是序数，线色取 --k-heat-1 到 --k-heat-5（中性灰浓度，暗到亮，最高层最亮），不用类别色也不用涨跌色。多空差是点阵纹理面加 ink-100 细线，线尾标最高层与最低层，最高层末点是强调色。悬停一层其余变 40%，点击锁定；扫读出 LCD 提示；底部一行结论（单调性灯加词、各项统计、来源）。图右上三件，表格视图必有。',
    exports: ['QuantileLayers', 'isMonotonic', 'layerLevel', 'quantileRange', 'sortLayers', 'lastFinite'],
    props: [
      {
        part: 'QuantileLayers',
        note: '文字全由 props 传。分层多于 10 不画线，只给表格（卡写改热力图，热力图待做）。',
        rows: [
          { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
          {
            name: 'tooltipMode / gaps',
            type: "'shared' | 'nearest' / GapMode",
            desc: '提示框模式（默认 shared）与缺数据画法。',
          },
          {
            name: 'height / linkGroup / times',
            type: "number | 'fill' / string | null / number[]",
            desc: '绘图区高或填满外框；联动组与每格时刻。',
          },
          {
            name: 'layers',
            type: 'QuantileLayer[]',
            desc: '{ rank, label, points }；points 是累计收益，非有限数是缺口。',
          },
          { name: 'longShort', type: 'number[]', desc: '多空差序列（最高层减最低层）。' },
          { name: 'longShortLabel', type: 'string', desc: '多空差的名字。' },
          {
            name: 'labels',
            type: 'QuantileLayersLabels',
            desc: '读屏名、表格表头、单调性两个词、分层太多的提示、图右上三件的名字。',
          },
          { name: 'formatValue / formatX', type: 'function', desc: '数值与横轴格怎么写（纵轴、提示、表格）。' },
          { name: 'monotonic', type: 'boolean', desc: '单调性结论；不给就按期末累计收益是否随层号严格递增算。' },
          {
            name: 'stats',
            type: '{ key, label, value }[]',
            desc: '结论行的统计（多空年化、换手、样本……），口径由调用方写好。',
          },
          { name: 'source', type: 'ReactNode', desc: '来源一行。' },
          { name: 'onExport / onFullscreen', type: '() => void', desc: '不给就不画那个按钮；表格视图总有。' },
        ],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空图。外框尺寸三种状态都不变。',
      '图表契约（#288）：tooltipMode="nearest" 只给离指针最近的一层；points 与 longShort 可含 null；height="fill" 按外框三档（矮档不画层按钮、右上按钮、结论行）；联动的一方在左上角写各层读数。线尾三个标签按 y 排开不叠，名字中间截断。分层是序数，不用共用图例。',
      '默认：每层一条 2px 线，多空差点阵面垫底，0 线 line-200，最高层末点强调色并标值。',
      '悬停或聚焦一层按钮：其余层变 40%；点击锁定（再点解除）。',
      '指针在图上移动或 ←→ 键：竖线加 LCD 提示，列各层与多空差的值。',
      '单调性：灯加词，通过 / 不通过各一个词，不单靠颜色。',
    ],
    donts: [
      '不要用类别色或涨跌色画分层：层号是序数。',
      '不要给多空线单独上色：用 ink-100 细线或点阵面。',
      '不要超过 10 层画线：线挤成一团，改看表格或热力图。',
    ],
    composition:
      'QuantileLayers\n  ChartActions\n  图（svg：网格 · 点阵面 · 0 线 · 多空线 · 分层线 · 竖线）+ 纵轴刻度 + 线尾标 + 末点 + LcdTooltip\n  层按钮一排\n  结论行 · 来源',
    keys: [
      ['← / →', '扫读一格（Shift 三格），Home / End 到头尾，Esc 清掉'],
      ['Tab / Enter', '层按钮：聚焦时淡出其余，Enter 锁定'],
    ],
  },
  {
    id: 'slope-chart',
    group: 'quant',
    cardHeight: 700,
    title: 'SlopeChart 斜率图',
    summary:
      '每项一条线连「前」「后」两列，看再平衡前后的权重、因子排名的变化。线与点是中性墨色，涨跌色只上变化后的那个数字（跟 data-updown 走），悬停与聚焦的线用强调色，两侧写名字与数，标签互相不重叠；rank 模式纵轴是名次，涨跌看名次升降。悬停或聚焦一条，其余变暗。功能参照 Arc Slope chart，实现原创。',
    exports: ['SlopeChart', 'slopeLayout', 'spreadLabels', 'ranks'],
    props: [
      {
        part: 'SlopeChart',
        note: '文字全由 props 传：列头在 columns、每一项的整句在 describe 里。图是一个 role=group，每项一个带整句名的 role=img。',
        rows: [
          { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
          { name: 'items', type: 'SlopeItem[]', desc: '{ id, label, before, after }。' },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          { name: 'columns', type: '{ before: string; after: string }', desc: '两列的列头。' },
          {
            name: 'describe',
            type: '(item, change) => string',
            desc: '一项的整句；change 在 value 模式是 after − before，rank 模式是名次升了几位。',
          },
          {
            name: 'mode',
            type: "'value' | 'rank'",
            default: "'value'",
            desc: 'value：纵轴是数值，值大在上；rank：纵轴是名次，第 1 名在上、等距。',
          },
          { name: 'formatValue', type: '(value: number) => string', default: 'String', desc: '两侧标签里的数怎么写。' },
          { name: 'height', type: 'number', desc: '图高（viewBox 单位）；默认按条数每条 18 高、至少 160。' },
          { name: 'onSelect', type: '(item) => void', desc: '给了才可点（Enter 也触发）。' },
          { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
        ],
      },
      {
        part: 'slopeLayout(items, options) / spreadLabels(ys, gap, lo, hi) / ranks(values)',
        note: 'spreadLabels 让标签保持上下次序、相邻至少隔 gap、整体落在 [lo, hi] 里；装不下时均匀铺满。ranks 值大的排前、从 1 起、相同按输入顺序。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧照旧画空图。外框尺寸三种状态都不变。',
      '图表契约（#288）只接三种状态（没项时留 160px 的框）；两侧名字放不下时中间截断。图例、提示框模式、变矮三档、缺数据、联动都不适用。',
      '涨：value 模式 after 大于 before，rank 模式名次升；跌相反；相等用中性色。',
      '悬停或聚焦一条：其余变暗，这一条加粗并画在最上面，读数行写它的整句。',
      '点挨得很近时线重叠，但标签被推开，各自对着自己的端点；端点旁的数仍是真值。',
    ],
    donts: [
      '不要放很多条（超过约二三十）：标签推开后离端点太远，读不出对应。',
      '不要拿它画随时间的连续走势：那是折线图；斜率图只比两个时点。',
      'rank 模式下不要再把数值当纵轴理解：线的斜率只表示名次变化。',
    ],
    composition:
      'SlopeChart\n  svg role=group\n    text（两个列头）\n    g role=img（一项：命中线 · 线 · 两个端点 · 两侧标签）\n    g aria-hidden（当前项的副本，画在最上）\n  output（读数行）',
    keys: [
      ['↑ / ↓', '焦点按左侧端点从上到下在项间移动，到头不绕回'],
      ['Home / End', '跳到最上 / 最下一项'],
      ['Enter', '给了 onSelect 时选中当前项'],
    ],
  },
  {
    id: 'radar-chart',
    group: 'quant',
    cardHeight: 1500,
    title: 'RadarChart 雷达图',
    summary:
      'N 根轴（至少 3 根）从正上方顺时针排，0 到 max 的多边形刻度环，一条读数多边形，可叠一条虚线对照多边形（昨日、N 日均值）。每根轴的名字下面直接写读数，不用悬停也读得出；悬停或方向键聚焦一根轴，轴线与顶点加亮、读数行写整句。中心插槽放调用方的内容（总分与档位）。缺数的轴画虚线、写「—」，多边形在它两边断开、不填色，不拿 0 充数。容器窄于 240px 或轴少于 3 根时改画条形读数。画法参照 tick-stock-panel 的 EmotionRadar（MIT），实现原创。',
    exports: [
      'RadarChart',
      'radarHasValue',
      'radarLabelAnchor',
      'radarAngle',
      'radarPoint',
      'radarRatio',
      'radarShape',
    ],
    props: [
      {
        part: 'RadarChart',
        note: '文字全由 props 传。图是一个 role=group，每根轴一个带整句名的 role=img；窄格的条形读数每行带同一句（读屏可见）。',
        rows: [
          {
            name: 'level',
            type: '0 | 1 | 2 | 3 | 4 | null',
            desc: '#433 情绪雷达：多边形取 SentimentGauge 色带同一档的颜色，盖掉 tone；配 rings={SENTIMENT_RINGS}（20 / 40 / 60 / 80 / 100）让刻度环就是档边，中心放总分与档名，compare 叠昨日。',
          },
          {
            name: 'axes',
            type: 'RadarAxis[]',
            desc: '{ key, label, value }；value 为 null 是缺数。按顺序从正上方顺时针排。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          { name: 'max', type: 'number', default: '100', desc: '刻度上限，读数按 [0, max] 映射到半径，越界按边。' },
          {
            name: 'rings',
            type: 'number[]',
            default: 'max 的 25/50/75/100%',
            desc: '刻度环（值），沿正上方那根轴写刻度数。',
          },
          { name: 'compare', type: '{ label, values }', desc: '对照多边形：按轴的 key 取值，虚线、不填色。' },
          { name: 'seriesLabel', type: 'string', desc: '主多边形的名字；和 compare 都给了才出图例。' },
          {
            name: 'center',
            type: 'ReactNode',
            desc: '中心插槽（如总分与档位）；圆心下垫一块半透明底，窄格时放在条形上面。',
          },
          {
            name: 'tone',
            type: "'accent' | 'up' | 'down' | 'flat' | 'warn'",
            default: "'accent'",
            desc: '多边形的颜色（语义 token）。',
          },
          { name: 'formatValue', type: '(value) => string', default: '取整', desc: '读数与刻度怎么写。' },
          { name: 'missingText', type: 'string', default: "'—'", desc: '缺数的轴写什么。' },
          {
            name: 'describe',
            type: '(axis, compare) => string',
            desc: '一根轴的整句；默认「轴名 读数（对照名 读数）」。',
          },
          { name: 'idle', type: 'ReactNode', desc: '给了才有读数行：没有悬停与聚焦时写它。' },
          { name: 'note', type: 'ReactNode', desc: '图下一句说明（如为什么没叠对照）。' },
          {
            name: 'loading / error / emptyText',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约）；全部轴缺数算没数据。',
          },
          { name: 'actionLabels / tableLabel / tableHead', type: 'ChartViewProps', desc: '都给了才有表格视图钮。' },
        ],
      },
      {
        part: 'radarShape(values, max, cx, cy, r) / radarPoint / radarAngle / radarRatio / radarLabelAnchor',
        note: 'radarShape 全部有值时返回一个闭合多边形，有缺数时按环形顺序切成几段连续有值的折线（跨过末尾的那段不断开）。',
        rows: [],
      },
    ],
    states: [
      '全部有值：填色多边形（tone 色，16% 透明度）加 1.75 线宽描边。',
      '有缺数：缺的那根轴画虚线、轴名下写「—」，多边形断成几段折线、不填色。全缺算没数据，给了 emptyText 盖空态。',
      '对照：虚线（4 3）、中性墨色、不填色，画在主多边形下面。',
      '悬停或聚焦一根轴：轴线换十字线色、顶点从 2.75 放大到 4、轴名变亮，读数行写整句。',
      '轴名放不下时中间截断，全名在 <title> 与读屏名里。',
      '容器窄于 240px（推导：两侧轴名各约 56px 加最小半径 64 × 2）或轴少于 3 根：条形读数，一行「轴名 · 条 · 读数」，对照值是条上一道竖线。',
    ],
    donts: [
      '轴多于 8 根时轴名挤在一起，改用条形或表格。',
      '不同量纲的数别直接放一张雷达上：先归一到同一个 0–max（件不替你归一）。',
      '别拿面积比大小：雷达的面积随轴的顺序变，比的是各轴的读数。',
    ],
    composition:
      'RadarChart\n  图例 · ChartActions（给了才有）\n  中心插槽（HTML，叠在圆心）\n  svg role=group\n    刻度环 · 刻度数 · 轴线\n    对照多边形（虚线）· 主多边形 · 圆心底 · 顶点\n    g role=img（每根轴：命中扇形 · 轴名与读数）\n  条形读数（窄格）\n  output（读数行）· 说明 · 来源',
    keys: [
      ['→ / ↓', '下一根轴（顺时针，到头绕回）'],
      ['← / ↑', '上一根轴'],
      ['Home / End', '第一根 / 最后一根轴'],
    ],
  },
  {
    id: 'connected-scatter',
    group: 'quant',
    cardHeight: 1146,
    title: 'ConnectedScatter 连线散点图',
    summary:
      '每个点是一个时刻的 (x, y)，按时间顺序连成轨迹，看一个对象在两个量之间怎么走（如策略的波动 vs 收益按月的路径、风格漂移）。时间方向不单靠颜色：起点空心圈、终点强调色实心圈加箭头、中间的点按时间取 seq 色阶（越晚越亮）。多条轨迹各取 series 色板的一个色。功能参照 Arc Connected scatter，实现原创。',
    exports: ['ConnectedScatter', 'scatterLayout'],
    props: [
      {
        part: 'ConnectedScatter',
        note: '文字全由 props 传：每个点的整句在 point.label 里，轴名在 axes。图是一个 role=group，每条轨迹一个 role=group，每个点一个带整句名的 role=img。',
        rows: [
          {
            name: 'legend / legendPosition / defaultHidden',
            type: 'ChartLegendLabels · auto | right | bottom · string[]',
            desc: '给了 legend 用共用图例（不给照旧一排静态名字）；位置 auto 时容器 ≥ 560px 放右侧。',
          },
          { name: 'emptyText', type: 'string', desc: '空状态的标题（没有一条有点的轨迹）。' },
          { name: 'height', type: "'fill'", desc: '填满外框，按像素画、变矮分三档；不给照旧 16:9。' },
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'series',
            type: 'ScatterSeries[]',
            desc: '{ id, label, points: { x, y, label }[] }；点按时间从早到晚排。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          { name: 'axes', type: '{ x: string; y: string }', desc: '两根轴的名字。' },
          { name: 'formatX / formatY', type: '(value: number) => string', default: 'String', desc: '刻度怎么写。' },
          { name: 'xDomain / yDomain', type: '[number, number]', desc: '轴范围；不给取全体数据放宽 5%。' },
          { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
        ],
      },
      {
        part: 'scatterLayout(series, frame, options)',
        note: '点到像素的纯函数：返回刻度位置、每个点的像素坐标与终点箭头的三个顶点。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（emptyText）盖在绘图区上，轴与网格照画、不写刻度字；给了 legend 用共用图例（点一条隐去、Alt 加点或长按只看它、第 8 条起折进可点开的「其他」，颜色不变）；悬停或聚焦一个点出 LcdTooltip；height="fill" 时按像素画、分三档（< 160 不画图例与右上角按钮、轴名，< 50 只画点与线）。',
      '起点空心圈、中间小点、终点大实心圈加箭头；中间的点取 --k-heat-1 到 --k-heat-5（按时间分档），终点用强调色加辉光。',
      '悬停或聚焦一个点：该点描白边，别的轨迹变暗，读数行写这个点的整句。',
      '单点的轨迹只画一个点，没有连线与箭头。',
    ],
    donts: [
      '不要在没有时间顺序的数据上用它：连线表示先后。',
      '不要放太多条轨迹：第 8 条起都是 series-other 的灰（折进图例的「其他」），轨迹交叠时看不清。',
      '不要只靠颜色认哪条是哪条：图例与每个点的整句里都写了名字。',
    ],
    composition:
      'ConnectedScatter\n  svg role=group\n    g（刻度线与轴名）\n    g role=group（一条轨迹：折线 · 终点箭头 · 各点 circle role=img）\n  ul（图例）\n  output（读数行）',
    keys: [
      ['← / →', '沿时间在同一条轨迹的点上走，到头不绕回'],
      ['↑ / ↓', '去上一条 / 下一条轨迹的同一位置（不够长落在最后一个点）'],
      ['Home / End', '去这条轨迹的第一个 / 最后一个点'],
    ],
  },
  {
    id: 'mae-mfe-scatter',
    group: 'quant',
    cardHeight: 760,
    title: 'MaeMfeScatter MAE / MFE 散点',
    summary:
      '每笔交易一个点：横轴是持仓期间的最大浮亏（MAE）或最大浮盈（MFE）的大小，纵轴是这笔最终盈亏，赢是圆、亏是方（不只靠颜色），可切百分比与金额。看 MAE：赢单从没亏多深、亏单一路亏穿，止损就能收紧；看 MFE：亏单曾浮盈很多，止盈放得太远。每笔的 MAE、MFE 两套单位由调用方给（件不算，要逐笔行情）；移到点上或方向键走点，读数区写这一笔，底下是赢亏两侧的平均偏移。新做；参照 MultiCharts 的 Strategy Performance Report，演示数据是固定种子合成的。',
    exports: ['MaeMfeScatter', 'excursionPoints', 'summarizeExcursions', 'outwardDomain'],
    props: [
      {
        part: 'MaeMfeScatter',
        note: '文字与数值写法全由 props 传。横轴与单位都可受控（axis / unit + 回调），不给用内部状态。',
        rows: [
          {
            name: 'legend / legendPosition',
            type: 'ChartLegendLabels · auto | right | bottom',
            desc: '给了就把赢 / 亏两类换成共用图例（可隐去、只看一类）；不给照旧在头里写色例。',
          },
          { name: 'height', type: "'fill'", desc: '填满外框，变矮分三档。' },
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'trades',
            type: 'ExcursionTrade[]',
            desc: '{ id, pnl, pnlPct, mae, maePct, mfe, mfePct }：金额与百分比（小数）两套都要；mae ≤ 0、mfe ≥ 0，画图取绝对值。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          { name: 'axis / onAxisChange', type: "'mae' | 'mfe'", default: 'mae', desc: '横轴看哪个。' },
          { name: 'unit / onUnitChange', type: "'amount' | 'percent'", default: 'percent', desc: '金额还是百分比。' },
          {
            name: 'formatAmount / formatPercent',
            type: '(value: number) => string',
            desc: '两种单位的写法（带不带币种、正负号）。',
          },
          { name: 'labels', type: 'MaeMfeScatterLabels', desc: '开关、纵轴名、赢亏、平均偏移、空读数的文字。' },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图：三个图工具的名字、表格视图、来源一行、导出与全屏的回调。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在绘图区上；给了 legend 时赢 / 亏用共用图例（圆与方的色块，可隐去一类、Alt 加点或长按只看一类，汇总仍按全部算）；选中一笔出 LcdTooltip；height="fill" 时分三档（< 160 不画开关、图例与按钮，< 50 只画点）。',
      '默认：横轴 MAE，百分比；赢是圆、亏是方，持平是空心圆。',
      '悬停或聚焦后方向键：选中最近的点，白环加粗，读数区写这一笔的盈亏、MAE、MFE（金额与百分比）。',
      '切横轴或单位：选中清空，点与刻度重算。',
      '某一侧没有单（比如全是赢单）：那一侧的平均偏移不写。',
    ],
    donts: [
      '不要在件里算 MAE / MFE：它要逐笔行情，由回测内核给。',
      '不要只靠颜色分赢亏：形状不同，读数里也有数。',
      '不要超过几千笔：每笔是一个 SVG 元素，更多的先在调用方聚合。',
    ],
    composition:
      'MaeMfeScatter\n  头（横轴开关 · 单位开关 · 赢亏图例与笔数 · 表格视图/导出/全屏）\n  svg role=group（网格 · 零线 · 点）\n  读数区（选中那一笔）· 赢亏平均偏移\n  来源行',
    keys: [
      ['Tab', '进图'],
      ['← →', '沿横轴走到上一个 / 下一个点'],
      ['Home / End', '到最左 / 最右的点'],
      ['Esc', '取消选中'],
    ],
  },
  {
    id: 'underwater-chart',
    group: 'quant',
    cardHeight: 760,
    title: 'UnderwaterChart 水下回撤图',
    summary:
      '权益距历史最高的回撤百分比随时间的面积图（点阵纹理，不用实色），标出最大回撤段（前高到恢复的一块底色）、谷底读数，顶上写深度、前高到谷底与恢复用时；到末点还没回到前高时写「尚未恢复」，这一段改琥珀底。横轴复用 EquityCurve 的 timeX 与默认刻度、同样的 xDomain / xTicks / formatTime 写法，左侧留白一致，叠着放时同一时刻落在同一列。EquityCurve 里已有镜像回撤，但没有最大回撤段与恢复时长，所以这里新做一件，不改它。数据由调用方给（drawdown 小数 ≤ 0）。',
    exports: ['UnderwaterChart', 'maxDrawdownSegment', 'underwaterShare'],
    props: [
      {
        part: 'UnderwaterChart',
        note: '文字与数值写法全由 props 传。与 EquityCurve 对齐：两边传同一对 xDomain、同一个 formatTime（和 xTicks）。',
        rows: [
          { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
          {
            name: 'gaps',
            type: "'break' | 'connect' | { maxGap }",
            default: "'break'",
            desc: 'drawdown 为 null 时怎么画。',
          },
          { name: 'height', type: "number | 'fill'", default: '120', desc: '绘图区高度；fill 按外框三档让位。' },
          { name: 'points', type: '{ time, drawdown }[]', desc: 'time 是毫秒时刻；drawdown 是小数，≤ 0，创新高时 0。' },
          { name: 'title / label', type: 'string', desc: '标题与整张图的读屏名。' },
          { name: 'xDomain', type: '[start, end]', desc: '横轴定义域（毫秒）；不给取 points 首末。落在外面的点不画。' },
          { name: 'xTicks', type: '(start, end) => { time, label }[]', desc: '同 EquityCurve；不给均分 5 个。' },
          {
            name: 'formatTime / formatPercent / formatDuration',
            type: 'function',
            desc: '横轴与读数、回撤百分比、时长的写法。',
          },
          {
            name: 'labels',
            type: 'UnderwaterChartLabels',
            desc: '回撤、最大回撤、前高到谷底、恢复、尚未恢复、没有回撤的文字。',
          },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧什么都不画。外框尺寸三种状态都不变。',
      '缺数据（#288）：drawdown 可为 null，按 gaps 画（break 断开、connect 连上、maxGap 限长）；最大回撤段只在有数的点里找。height="fill" 时按外框三档让位；联动的一方在左上角写那一刻的回撤。只有一条序列，不设提示框模式与图例。',
      '默认：点阵面加细线，最大回撤段淡底色，谷底标读数。',
      '悬停或聚焦后 ← →：十字线与 LCD tooltip 写时刻与回撤。',
      '到末点还没恢复：恢复一栏写「尚未恢复」，段底色改琥珀。',
      '一直创新高：只留 0 线，头里写「没有回撤」。',
    ],
    donts: [
      '不要把回撤画成实色面：用纹理。',
      '不要在面上用涨跌色：跌色只混进纹理与细线。',
      '不要自己换横轴写法：和权益曲线用同一组 xDomain 与 formatTime，才对得齐。',
    ],
    composition:
      'UnderwaterChart\n  头（标题 · 图例 · 最大回撤 / 前高到谷底 / 恢复 · 表格视图/导出/全屏）\n  图（网格 · 最大回撤段 · 回撤面 · 谷底读数 · 十字线与 LCD tooltip）\n  横轴 · 来源行',
    keys: [
      ['← →', '在图上扫读一点（Shift 三点）'],
      ['Home / End', '扫读到头 / 尾'],
      ['Esc', '清除扫读点'],
    ],
  },
  {
    id: 'period-returns-table',
    group: 'quant',
    cardHeight: 760,
    title: 'PeriodReturnsTable 周期收益表',
    summary:
      '年 × 月的收益热力表，可切季与周，行尾是年度合计。调用方给细粒度的收益样本（日收益或逐笔），件按周期复利聚合（时区由调用方给，周按 ISO 周）。色阶是涨跌发散色，两端是发散色 token、零附近中性灰，没有彩虹色阶；涨跌色只给年度合计与读数的字。周视图格子窄，数字收进读数区与 title。日历热力图（CalendarHeatmap）是按日的月历格，没有年度合计也不聚合，所以这里新做一件，色用同一套发散 token。',
    exports: ['PeriodReturnsTable', 'aggregateReturns', 'compound', 'isoWeek'],
    props: [
      {
        part: 'PeriodReturnsTable',
        note: '文字与数值写法全由 props 传；周期可受控。',
        rows: [
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'samples',
            type: '{ time, value }[]',
            desc: 'time 毫秒时刻，value 小数收益；件把同一周期的样本复利。',
          },
          { name: 'unit / onUnitChange', type: "'month' | 'quarter' | 'week'", default: 'month', desc: '周期。' },
          {
            name: 'utcOffsetMinutes',
            type: 'number',
            default: '0',
            desc: '时区相对 UTC 的分钟数（东八区 480）；决定样本落进哪个月。',
          },
          {
            name: 'formatPercent / formatPeriod',
            type: 'function',
            desc: '收益的写法、读数里一格的名字（如「2026 年 3 月」）。',
          },
          {
            name: 'scaleLimit',
            type: 'number',
            desc: '着色上限（绝对值，小数）；不给取表里最大格。固定它几张表可用同一把尺。',
          },
          { name: 'labels', type: 'PeriodReturnsLabels', desc: '开关、列头（月名、季名、第几周）、全年、空态的文字。' },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在表的位置上；色条换成共用色标图例（−上限 · 0 · +上限）；月、季视图每格至少 52px，放不下整表横向滚，不让数叠在一起。',
      '默认：月视图，每格写收益，行尾加粗写全年合计。',
      '没有样本的周期是空格（不是 0%）；收益在零附近的格子中性灰。',
      '周视图：52 列放不下数字，格子只留颜色，表格自己横向滚动，数在读数区与 title。',
      '悬停或聚焦一格：读数区写它的名字与收益。',
    ],
    donts: [
      '不要用彩虹色阶：只有涨跌两端和中间灰。',
      '不要把年度合计画进色阶的上限：一年的合计会把月份压成灰。',
      '不要在件里猜时区：样本归哪个月由 utcOffsetMinutes 定。',
    ],
    composition:
      'PeriodReturnsTable\n  头（月/季/周开关 · 色条）\n  table（年 × 周期的格 · 行尾全年合计）\n  读数区 · 来源行',
    keys: [
      ['Tab', '进表，停在一格上'],
      ['方向键', '在格间走'],
      ['Home / End', '到行首 / 行尾'],
    ],
  },
  {
    id: 'statement-table',
    group: 'quant',
    cardHeight: 560,
    title: 'StatementTable 财务报表表',
    summary:
      '三张报表的科目 × 期间表（KATANAview #2395）：科目成树，层级靠缩进与字重（小计加粗、合计上方一条细线），父科目能折叠；期间从早到晚做列，容器放不下时先收起最早的几期、最新一期最后收；工具条切原值 / 同比 / 环比，给了频率就再切季 / 年 / TTM（数据由调用方换，件不聚合）。更正过的格右上一个中性小点，悬停写第几版。表本身是 DataGrid：科目列粘左，复制与导出是原数。功能参照 TradingView 品种页 Financials 与 Koyfin FA。',
    exports: ['StatementTable'],
    props: [
      {
        part: 'StatementTable',
        note: '件只认科目的 parent 与 kind，不认科目名；数与文字全由 props 传。',
        rows: [
          {
            name: 'items',
            type: 'StatementItem[]',
            desc: '科目：id、label、parent（父科目 id）、kind（line / subtotal / total）。次序就是显示次序。',
          },
          { name: 'periods', type: '{ id, label }[]', desc: '期间，从早到晚；id 是 values 里的键。' },
          {
            name: 'values',
            type: 'Record<科目, Record<期间, number | null | { value, revision, note }>>',
            desc: 'revision > 1 的格画更正标记。缺的格写「—」。',
          },
          { name: 'periodsPerYear', type: 'number', default: '4', desc: '同比往前比几列：季报 4、年报 1。' },
          {
            name: 'formatValue',
            type: '(value, item) => string',
            default: 'compact',
            desc: '原值的写法（亿、万由调用方定）。',
          },
          {
            name: 'mode / onModeChange',
            type: "'value' | 'yoy' | 'qoq'",
            default: 'value',
            desc: '口径；不给受控用内部状态。',
          },
          {
            name: 'frequencies / frequency / onFrequencyChange',
            type: '{ id, label }[]',
            desc: '频率开关（季 / 年 / TTM）；给了才画，换数据由调用方做。',
          },
          { name: 'defaultCollapsed', type: 'string[]', desc: '一开始收起的科目 id。' },
          { name: 'labels', type: 'StatementTableLabels', desc: '表名、列头、开关、折叠钮读屏名、更正提示、空态。' },
        ],
      },
    ],
    states: [
      '默认：原值，全部展开。',
      '同比 / 环比：格里写带符号的百分比，涨跌色只给变化率；分母为 0、缺数或前面没有可比期写「—」。',
      '收起父科目：子科目不显示，导出的是看得见的行（跟 DataGrid 一致）。',
      '更正过的格：右上 4px 中性小点，悬停写第几版与说明（更正是事实，不是错误，不用警示色）。',
      '没有科目：空态一行字。',
    ],
    donts: [
      '不要画格子线：块与块之间靠细线和留白。',
      '不要用框表示层级：缩进与字重就够。',
      '不要在件里算 TTM 或年报：频率开关只发回调，数据由调用方换。',
      '不要把更正标成红色或警示色。',
    ],
    composition: 'StatementTable\n  工具条（原值/同比/环比 · 季/年/TTM）\n  DataGrid（科目列粘左 · 期间列）\n  来源行',
    keys: [
      ['Tab', '进表；折叠钮可聚焦'],
      ['Enter / Space', '在折叠钮上：展开或收起'],
      ['方向键', '在格间走（DataGrid）'],
    ],
  },
  {
    id: 'comps-table',
    group: 'quant',
    cardHeight: 480,
    title: 'CompsTable 同业对比表',
    summary:
      '一行一家公司、一列一个指标的同业对比（KATANAview #2395）：本公司置顶、左侧一条竖线并写「本公司」，排序时不动；表尾中位数、均值两行（对全部行算原数）；每格按相对中位数好多少着强度底色，方向由指标的 better 定（PE 越低越好），没写方向的只写数不着色。指标分组用表上方的列集页签切换（估值 / 增长 / 盈利）。表本身是 DataGrid，页签是 ColumnSetTabs。功能参照 Koyfin Comps 与 Bloomberg RV。',
    exports: ['CompsTable'],
    props: [
      {
        part: 'CompsTable',
        note: '数与文字全由 props 传；颜色只由 token 给。',
        rows: [
          { name: 'rows', type: 'CompsRow[]', desc: 'id、symbol、name、subject（本公司）、values（指标 id → 数）。' },
          {
            name: 'metrics',
            type: 'CompsMetric[]',
            desc: 'id、label、sub（口径小字）、group、better（higher / lower）、format、width。',
          },
          { name: 'groups', type: '{ id, label }[]', desc: '列集页签；第一组默认选中。不给就一次显示全部列。' },
          {
            name: 'labels',
            type: 'CompsTableLabels',
            desc: '表名、公司列头、页签读屏名、中位数、均值、本公司、空态。',
          },
        ],
      },
    ],
    states: [
      '默认：第一组列，原次序，本公司在最上。',
      '按列排序：本公司仍在最上，其余按这一列，没数的排最后。',
      '缺数的格写「—」，不进中位数与均值。',
      '没写 better 的指标：只写数，不着色（字段语义推不出不自动给方向）。',
    ],
    donts: [
      '不要给本公司行换底色：底色留给好坏强度。',
      '不要猜指标的好坏方向。',
      '不要用表尾的中位数去算底色以外的东西：底色是相对中位数，表尾写的是原数。',
    ],
    composition:
      'CompsTable\n  列集页签（估值/增长/盈利）\n  DataGrid（公司列粘左 · 指标列 · 表尾中位数 / 均值）\n  来源行',
    keys: [
      ['Tab', '进页签、进表'],
      ['方向键', '在页签间、格间走'],
      ['Enter', '在列头上：排序'],
    ],
  },
  {
    id: 'valuation-band',
    group: 'quant',
    cardHeight: 420,
    title: 'ValuationBand 估值带',
    summary:
      '价格线叠估值分位带（PE / PB Band，KATANAview #2395）：每条带 = 当期每股盈利 × 历史分位倍数（默认 10 / 25 / 50 / 75 / 90），最外两档之间一层很淡的面不盖住价格线；带线是中性灰浓度，越近中位越亮，价格线 2px 主墨色；右上读出当前分位与当前倍数。负倍数（亏损期）不进分布，那一段带线断开。坐标、十字线、LCD 读数与表格视图同 QuantileLayers。参照理杏仁、Wind 的 PE Band（只取画法）。',
    exports: ['ValuationBand'],
    props: [
      {
        part: 'ValuationBand',
        note: '数与文字全由 props 传；颜色只用语义 token，不用涨跌色。',
        rows: [
          { name: 'prices', type: '(number | null)[]', desc: '价格序列。' },
          { name: 'multiples', type: '(number | null)[]', desc: '与 prices 同长的估值倍数；负数与空不进分布。' },
          {
            name: 'quantiles',
            type: 'number[]',
            default: '[0.1, 0.25, 0.5, 0.75, 0.9]',
            desc: '分位档（0..1，从低到高）。',
          },
          { name: 'formatPrice / formatMultiple / formatX', type: 'function', desc: '价格、倍数、横轴的写法。' },
          { name: 'labels', type: 'ValuationBandLabels', desc: '读屏名、图右上三件、表头、带名、当前分位、空态。' },
          { name: 'title / source', type: 'ReactNode', desc: '标题与来源行。' },
        ],
      },
    ],
    states: [
      '默认：价格线、五条带、淡面，右上当前分位。',
      '扫读：十字线与 LCD 读数列价格、倍数与各带的价位。',
      '亏损期：带线断开，价格线照画。',
      '没有可用倍数：空态一行字，不画图。',
      '表格视图：同一份数写成表。',
    ],
    donts: ['不要用涨跌色画带：带只表示估值档位，不是涨跌。', '不要把负倍数算进分位。', '不要让面盖住价格线。'],
    composition:
      'ValuationBand\n  头（标题 · 当前分位读数 · 图右上三件）\n  图（淡面 · 带线 · 价格线 · 尾标）\n  表格视图 · 来源行',
    keys: [
      ['Tab', '进图'],
      ['← →', '逐点扫读'],
      ['Shift + ← →', '跳三点'],
      ['Esc', '清除扫读点'],
    ],
  },
  {
    id: 'param-surface-heatmap',
    group: 'quant',
    cardHeight: 900,
    title: 'ParamSurfaceHeatmap 参数曲面热力图',
    summary:
      '优化结果的参数平面：两个参数为横纵轴、目标值（可切）为色，悬停或聚焦一格，右侧读数区列出这一格全部参数与全部指标；最优格加琥珀环，周围一圈用细框标出，并算最优格邻域的均值、方差与保留率（邻均值 ÷ 最优值）——孤峰过拟合一眼能看出来（调用方给 spikeBelow 就标「孤峰」）。参数多于两个时选两轴，其余固定为切片，每个一个下拉。ParamScatter 是自由散点（点没有网格邻接关系、没有切片与邻域），这里要的是格子邻接，所以新做一件；最优与色阶的做法与它一致（暗灰到亮灰、跨 0 用涨跌发散色）。',
    exports: ['ParamSurfaceHeatmap', 'sliceGrid', 'bestCell', 'surfaceNeighborhood', 'isSpike', 'resolveSlice'],
    props: [
      {
        part: 'ParamSurfaceHeatmap',
        note: '数据（每组参数的各项指标）由调用方给，件不算优化。轴、目标值、切片都可受控。',
        rows: [
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'points',
            type: 'SurfacePoint[]',
            desc: '{ id, params: {key: 数}, metrics: {key: 数 | null} }；没跑出结果的指标传 null。',
          },
          { name: 'params', type: '{ key, name, format? }[]', desc: '参数表：可选做轴的、切片的都在这里。' },
          {
            name: 'metrics',
            type: '{ key, name, format, goal, formatSpread? }[]',
            desc: '指标表：goal 决定最优格与色阶方向（max 越大越好、min 越小越好）。',
          },
          {
            name: 'axes / onAxesChange',
            type: '[xKey, yKey]',
            desc: '两根轴的参数；选到另一根轴在用的参数时两轴对调。',
          },
          { name: 'metric / onMetricChange', type: 'string', desc: '当前目标值的 key。' },
          {
            name: 'slice / onSliceChange',
            type: 'Record<string, number>',
            desc: '其余参数固定在哪；不给各取第一个取值。',
          },
          { name: 'radius', type: 'number', default: '1', desc: '邻域半径（格）：1 即八邻。' },
          {
            name: 'spikeBelow',
            type: 'number',
            desc: '保留率低于它标「孤峰」；不给就不判，只显示数（阈值是策略判断，件里不写死）。',
          },
          {
            name: 'formatRatio / labels',
            type: 'function / ParamSurfaceLabels',
            desc: '保留率的写法；轴名、读数区各项、空态的文字。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在格子区的位置上；色条换成共用色标图例，跨 0 时写 −上限 · 0 · +上限（跟着色一致），越小越好的指标两端对调；只有一格时只写一个数；列多于 12 时横轴隔列写。',
      '默认：前两个参数为轴，第一个指标为色；最优格琥珀环，它的邻格细琥珀框。',
      '悬停、聚焦或点一格（再点取消）：读数区列这格全部参数与指标；没选时读数区看最优格。',
      '右下「最优格的邻域」：邻格数、邻域均值、邻域方差、保留率；保留率低于 spikeBelow 标「孤峰」。',
      '格子多于 14 列时只留颜色不写字；没有结果的格是空心框。',
    ],
    donts: [
      '不要只看最优值：旁边的邻域稳定度才说明它是平台还是孤峰。',
      '不要在件里写死孤峰阈值：由调用方按策略定。',
      '不要在这里跑优化：件只画结果。',
    ],
    composition:
      'ParamSurfaceHeatmap\n  头（横轴 · 纵轴 · 目标值开关 · 各切片下拉）\n  网格 role=grid（行头 · 格 role=gridcell · 横轴刻度）· 色条\n  读数区（这一格全部参数与指标）· 最优格的邻域\n  来源行',
    keys: [
      ['Tab', '进图，停在一格上'],
      ['方向键', '走格（到头不绕回）'],
      ['Home / End', '到行首 / 行尾'],
      ['Enter / 空格', '钉住或取消当前格'],
      ['Esc', '取消钉住'],
    ],
  },
  {
    id: 'walk-forward-matrix',
    group: 'quant',
    cardHeight: 840,
    title: 'WalkForwardMatrix 步进窗口矩阵',
    summary:
      '步进（Walk-Forward）优化的窗口表：每个窗口一行——样本内与样本外区间、这个窗口里选中的参数、样本外收益、通过与否，行首一条共用时间轴的小条（灰是样本内、亮而高是样本外），锚定模式样本内条都从同一处起，滚动模式整条后移。底部汇总通过窗口、样本外盈利占比、样本内与样本外年化与步进效率（样本外年化 ÷ 样本内年化；年化取各窗口的平均，不把重叠的样本内区间复利）。锚定与滚动各一套窗口由调用方给，件里切换；「通过」的判据是调用方的策略。新做。',
    exports: ['WalkForwardMatrix', 'summarizeWindows', 'annualize'],
    props: [
      {
        part: 'WalkForwardMatrix',
        note: '件只汇总调用方给的每窗口结果，不切窗口、不优化。',
        rows: [
          {
            name: 'modes',
            type: '{ rolling?: WalkForwardWindow[]; anchored?: WalkForwardWindow[] }',
            desc: '两种模式的窗口集；只给一种就不显示切换。窗口：{ id, inStart, inEnd, outStart, outEnd, params, inReturn, outReturn, passed }。',
          },
          {
            name: 'mode / onModeChange',
            type: "'rolling' | 'anchored'",
            desc: '当前模式；不给用内部状态（有锚定先显示锚定）。',
          },
          {
            name: 'formatDate / formatPercent / formatRatio',
            type: 'function',
            desc: '区间端点、收益、占比与效率的写法。',
          },
          { name: 'labels', type: 'WalkForwardMatrixLabels', desc: '表头、通过与否、汇总各项与空态的文字。' },
        ],
      },
    ],
    states: [
      '默认：表头加每窗口一行；通过用对勾加「通过」，没通过用叉加「未通过」，不只靠颜色。',
      '样本外收益的涨跌色只给这一格的字。',
      '样本内年化不为正：步进效率没有意义，写 noValue。',
      '没有窗口：写 empty。',
    ],
    donts: [
      '不要在件里定「通过」的判据：它是策略的判断，由调用方给 passed。',
      '不要拿首尾相接复利代替各窗口年化的平均：锚定模式的样本内区间重叠。',
      '不要拿步进效率单独当结论：和稳健性门的其他判定一起看。',
    ],
    composition:
      'WalkForwardMatrix\n  头（锚定/滚动开关 · 图例）\n  table（窗口 · 时间轴小条 · 样本内 · 样本外 · 选中参数 · 样本外收益 · 结果）\n  汇总（窗口数 · 通过 · 盈利占比 · 样本内年化 · 样本外年化 · 步进效率）\n  来源行',
    keys: [['Tab', '进表后按表格语义读；开关用方向键切换']],
  },
  {
    id: 'robustness-gate',
    group: 'quant',
    cardHeight: 520,
    title: 'RobustnessGate 稳健性门',
    summary:
      '一组判定条：每条一行写名字、实测值、比较符号与阈值、一根小条（条长是实测值、一道刻线是阈值）与通过状态；全部通过才过门，有一条失败或没测出来就不过（未知不当通过放行）。阈值、比较方向（≥ ≤ > <）与数值写法全由调用方传，件里没有任何写死的数字。状态用文字加图标，不只靠颜色。新做；设计卡在 KATANAview 的 RobustnessGate。',
    exports: ['RobustnessGate', 'evaluateCheck', 'summarizeGate'],
    props: [
      {
        part: 'RobustnessGate',
        note: '阈值与口径全由调用方给。',
        rows: [
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'checks',
            type: 'RobustnessCheck[]',
            desc: '{ id, name, value, threshold, op, format?, hint? }：op 是 gte / gt / lte / lt；value 为 null 是「未测出」。',
          },
          { name: 'label / title', type: 'string / ReactNode', desc: '整组读屏名与标题。' },
          {
            name: 'labels',
            type: 'RobustnessGateLabels',
            desc: '三列小标题、通过 / 未通过 / 未测出、过门 / 未过门、汇总写法（函数）、空态。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在判定列表的位置上；加载与出错时不写结论与计数（不知道就不下结论）；行的排布按件自己的宽度（容器查询）。',
      '全部通过：头里「过门」加对勾。',
      '有失败：「未过门」加叉，失败的行写「未通过」。',
      '有未测出：那行写「未测出」，整组不过门。',
      '没有判定条：写 empty，不过门。',
    ],
    donts: ['不要在件里写死阈值：它们是策略判断。', '不要把未测出当通过。', '不要只靠颜色：状态有字有图标。'],
    composition:
      'RobustnessGate\n  头（标题 · 过门/未过门 · 通过计数）\n  列表（名字 · 实测值 比较符 阈值 · 小条与阈值刻线 · 状态）\n  来源行',
    keys: [],
  },
  {
    id: 'experiment-card',
    group: 'quant',
    cardHeight: 300,
    title: 'ExperimentCard 实验卡',
    summary:
      '两到五组参数或两个策略的回测对比：头一行标题、状态、小注；指标切换（只有一个指标不画）；每组一行写徽标字母、名字（基准、领先各一个小标）、当前指标的值、值条、相对基准的变化（好坏色加箭头，越小越好的指标变小才是好）、样本数与置信度。点一行或 Space 选为胜者，再点撤回；选了胜者底栏出动作按钮。卡一直展开，不做悬停才展开。指标方向与数值写法由调用方给。功能参照 affectUI 的 Experiment Card（affectui.com/components/experiment-card，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['ExperimentCard', 'baselineOf', 'changeVerdict', 'leaderOf', 'relativeChange'],
    propParts: [
      {
        part: 'ExperimentCard',
        note: '指标切换受控或不受控（metric / defaultMetric），胜者同（winner / defaultWinner，null 是没选）。',
      },
      { part: 'baselineOf', note: '纯函数：基准是标了 control 的第一个，都没标取第一个。' },
      { part: 'changeVerdict', note: '纯函数：变化是好是坏，越小越好的指标反过来。' },
      { part: 'leaderOf', note: '纯函数：在一个指标上领先的变体，跳过没测出的。' },
      { part: 'relativeChange', note: '纯函数：(值 − 基准) ÷ |基准|，基准为 0 或没测出时 null。' },
    ],
    states: [
      '默认：领先的一行标「领先」，基准行标「基准」，基准行不写变化。',
      '悬停或聚焦一行：底栏预览这一行的值。',
      '选了胜者：这一行左边一道强调线、徽标变强调色，底栏写「已选」并出动作按钮（给了 onAction 才有）。',
      '没测出的指标写 missing，值条为空，不参与领先。',
      '没有变体：写 empty。',
    ],
    donts: [
      '不要拿它比五组以上：用 ParallelAttempts 或参数散点图。',
      '不要看一段时间的走势：用 KpiChart 或权益曲线。',
      '不要在件里定「好坏」：指标方向由调用方给 lowerIsBetter。',
    ],
    composition:
      'ExperimentCard\n  头（标题 · 状态 · 小注）\n  ToggleGroup（指标切换）\n  radiogroup（每组一行：徽标 · 名字与小标 · 值 · 值条 · 变化 · 样本与置信）\n  底栏（提示或已选 · Button）',
    keys: [
      ['Tab', '指标切换、每一组、动作按钮依次聚焦'],
      ['← →', '在指标切换里换指标'],
      ['Space / Enter', '在一组上：选为胜者；再按撤回'],
    ],
  },
  {
    id: 'parallel-attempts',
    group: 'quant',
    cardHeight: 330,
    title: 'ParallelAttempts 并行尝试',
    summary:
      '一次参数扫描的几组同时跑：每组一行写名字、参数说明、进度条、状态（运行中写当前步，跑完写分数、小注与耗时，失败写原因），跑完且分最好的标「最优」。每个跑完的行有一个「用这组」单选，默认选中最优，点别的就改选。分数方向可配（lowerIsBetter），不写花费。进度条只是装饰，信息都在字里。功能参照 affectUI 的 Parallel Attempts（affectui.com/components/parallel-attempts，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['ParallelAttempts', 'attemptFill', 'bestAttempt', 'countAttempts'],
    propParts: [
      { part: 'ParallelAttempts', note: 'picked 不给时跟着最优走，用户点过就以用户的为准。' },
      { part: 'attemptFill', note: '纯函数：进度条长度，跑完满格、排队空、失败停在 progress。' },
      { part: 'bestAttempt', note: '纯函数：跑完且有分的里分最好的，并列取靠前的。' },
      { part: 'countAttempts', note: '纯函数：各状态的个数。' },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（labels.empty）盖在列表的位置上，不画假行；行的排布按件自己的宽度（容器查询）换成两行，运行中的步骤字最多占 45%，不把名字挤成四行。',
      '排队：空条，写「排队」。',
      '运行中：中性墨色条到当前进度，右边写当前步。',
      '跑完：ok 色满条，写分数；最优的名字后标「最优」。',
      '失败：danger 色条停在失败处，写失败与原因。',
      '选中：左边一道强调线，按钮写「已选」。',
      '没有尝试：写 empty。',
    ],
    donts: ['不要拿它看一组参数的细节：用 ExperimentCard 或策略报告。', '不要把失败的组当成 0 分：它不参与最优。'],
    composition:
      'ParallelAttempts\n  头（标题 · 任务 · 计数）\n  radiogroup（每组一行：名字与最优 · 参数 · 进度条 · 状态 · 小注 · 用这组）',
    keys: [
      ['Tab', '依次聚焦跑完的组的「用这组」'],
      ['Space / Enter', '用这组'],
    ],
  },
  {
    id: 'change-summary',
    group: 'quant',
    cardHeight: 220,
    title: 'ChangeSummary 变化摘要',
    summary:
      '周报、日报、看板顶上的「这段时间变了什么」：灰底托盘，头一行图标、标题、区间；每个指标一行写名字与变化的文字（调用方写好，如「1.12 → 1.38」）和方向箭头。好坏与涨跌分开：回撤变大是 bad，箭头照样朝上，颜色走状态色（ok / danger），不用涨跌色。用 dl，读屏把变化和指标名一起读，箭头是装饰。功能参照 affectUI 的 Change Summary（affectui.com/components/change-summary，2026-11-23 读；页上标 MIT，这里也只学功能，代码原创）。演示数据是示例。',
    exports: ['ChangeSummary'],
    propParts: [
      {
        part: 'ChangeSummary',
        note: '每行的 tone 定颜色（good / bad / neutral），direction 定箭头（up / down，不给是平的）。',
      },
    ],
    states: [
      'good：ok 色字与箭头。',
      'bad：danger 色。',
      'neutral：正文色。',
      '没有变化：给了 empty 就写它，不给不画列表。',
    ],
    donts: ['不要超过六行：长了用表。', '不要拿它比精确数值的走势：用 KpiChart 或表。'],
    composition: 'ChangeSummary\n  头（图标 · 标题 · 区间）\n  dl（每行：dt 指标名 · dd 变化文字与箭头）',
    keys: [],
  },
  {
    id: 'kpi-chart',
    group: 'quant',
    cardHeight: 380,
    title: 'KpiChart KPI 图',
    summary:
      '大号当前值、较上期的变化（涨跌色），下面几条线并看（权益、回撤、夏普）：图例、首中末三处横轴字、提示窗跟着指针或方向键走，写这一点每条线的真值。两种纵轴：shared 同一单位共用一根轴（有刻度）；normalized 各自按最低到最高压到同一高度（单位不同的线并看，不画刻度）。扫读用 useScrubber，比例尺用 series-geometry，提示窗是 LcdTooltip，不另写一套（#1917 的分工）。线 2px 不填面、不用涨跌色。没有数据时盖一块空态（emptyText）。图表契约（#282）：三种状态 loading / empty / error、外框变矮按档让位、提示窗的行来自 tooltip-rows。功能参照 affectUI 的 KPI Chart（affectui.com/components/kpi-chart，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；normalized 纵轴是我们加的。演示数据是固定种子合成的。',
    exports: ['KpiChart', 'axisIndexes', 'kpiRange', 'normalizeValues'],
    propParts: [
      {
        part: 'KpiChart',
        note: '图是 role=slider，aria-valuetext 写这一点每条线的值；index 可受控（几张图共用一个扫读点）。',
      },
      { part: 'axisIndexes', note: '纯函数：横轴写字的点（首、中、末）。' },
      { part: 'kpiRange', note: '纯函数：纵轴区间，normalized 固定 0..1。' },
      { part: 'normalizeValues', note: '纯函数：一条线压到 0..1，平线放中间，缺的点是 NaN。' },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 emptyText。外框尺寸三种状态都不变。',
      '提示框（#288）：tooltipMode="nearest" 只给离指针最近的那条（normalized 各按自己的纵轴比距离），shared（默认）给全部；缺数据按 gaps 画，被缺口隔开的单个点补圆点。',
      '纵轴单位（#288）：series.unit 第一种在左轴、第二种在右轴（右侧也留 56px，两根轴顶上各写单位），第三种起不画、开发时 console.warn 一次；都不写单位时不变。dataviz.md §1 写「不做双 Y 轴」，与契约表冲突，待用户定。',
      '联动（#288）：给 times（与点一一对应的毫秒）和 linkGroup；别的图在走时这张画线、圆点跟到那一刻，左上角写读数，不出浮窗。',
      '静止：标记点在 defaultIndex（不给是最后一点）。',
      '扫读：十字线加 LCD 提示窗；靠右半边时提示窗翻到左边。',
      'shared：有网格与纵轴刻度；normalized：没有刻度，左侧留白收窄。',
      '缺的点：线断开，提示窗写「–」。',
      '加载（loading）：网格照画、不画线，超过 200ms 才出加载标记，数据更早到就不闪；空与出错（error，带重试钮）盖在绘图区上，外框尺寸不变。没有数据：标题 emptyText 加一行 emptyDescription。',
      'height="fill"（外框定高）：< 160px 不画图例，< 50px 只画线与数据（不画头、轴）；legend 给了就换成共用图例（点隐去、Alt 加点只看一项、超过七条折进「其他」）。',
    ],
    donts: [
      '不要超过六条线：拆成小多图（SmallMultiples）。',
      '不要拿 normalized 比两条线谁高：高低只是各自的相对位置，看提示窗里的真值。',
      '不要画几百个点的长序列：用 BrushChart 或权益曲线（带刷选）。',
    ],
    composition:
      'KpiChart\n  头（标题 · 当前值 · 变化）\n  图例\n  slider（svg 网格与线 · 纵轴刻度 · 标记点 · 十字线 · LcdTooltip）\n  横轴（首中末）\n  页脚',
    keys: [
      ['← →', '上一点 / 下一点'],
      ['Shift + ← →', '一次三点'],
      ['Home / End', '第一点 / 最后一点'],
      ['Esc', '清掉扫读点'],
    ],
  },
  {
    id: 'line-chart',
    group: 'quant',
    cardHeight: 340,
    title: 'LineChart 折线图',
    summary:
      '几条走势放一起比：实线、虚线（基准、目标）、点阵面三种画法，缺数断开。图例、提示窗、阈值、均值线、三种状态、变矮三档、十字线联动、表格视图照图表契约。绘图区跟 KpiChart 是同一份；功能与键位改自 Arc 的 line-chart（MIT）。',
    exports: ['LineChart'],
    propParts: [
      {
        part: 'LineChart',
        note: '细项收在分组对象里：x（横轴字、时刻、联动、受控的点）、plot（高、写法、提示窗、阈值、均值、缺数）、legend、status、view。',
      },
    ],
    states: [
      '静止：每条线的最后一点有标记点。',
      '扫读：十字线加提示窗，列这一点每条线的数；plot.tooltip="nearest" 只列离指针最近的一条。',
      '缺数：线断开；两边都缺的单个点补圆点。',
      '加载、空、出错盖在绘图区上，外框不变。',
      'plot.height="fill"：外框 < 160px 不画图例与按钮，< 50px 只画线。',
    ],
    donts: ['不要把单位不同的线硬放一根轴：series.unit 最多两种，再多用 KpiChart 的 normalized。'],
    composition:
      'LineChart\n  静态图例 · ChartActions\n  绘图区（与 KpiChart 共用） · ChartLegend\n  表格视图（切换）\n  来源',
    keys: [
      ['← → / ↓ ↑', '上一点 / 下一点'],
      ['Shift + 方向键', '一次三点'],
      ['PageDown / PageUp', '往前 / 往后走六分之一'],
      ['Home / End', '第一点 / 最后一点'],
      ['Esc', '清掉扫读点'],
    ],
  },
  {
    id: 'bar-chart',
    group: 'quant',
    cardHeight: 560,
    title: 'BarChart 柱状图',
    summary:
      '逐日比大小、盈亏分布、两三组并排。纵轴总从 0 起；柱可以按正负或逐根的色调用发散色。一万根也只画几条路径。图例、提示窗、均值线、三种状态、变矮三档、联动、表格视图照图表契约。功能与键位改自 Arc 的 bar-chart（MIT）。',
    exports: ['BarChart'],
    propParts: [
      { part: 'BarChart', note: '分组对象同 LineChart；序列多一个 tones："sign" 按数的正负着色，数组逐根给。' },
    ],
    states: [
      '静止：全部同色；给了 tones 用发散色（涨、跌、平）。',
      '扫读：别的柱变淡，这一格保持原色，出提示窗。',
      '0 与缺数都不画柱，提示窗里 0 写 0、缺数写「–」；非 0 的数至少画 1px。',
      '加载、空、出错盖在绘图区上，外框不变。',
      '变矮三档同 LineChart。',
    ],
    donts: ['不要用它画上千类没有次序的东西：排序后取前几名，其余进表。'],
    composition:
      'BarChart\n  静态图例 · ChartActions\n  绘图区（与 KpiChart 共用） · ChartLegend\n  表格视图（切换）\n  来源',
    keys: [
      ['← → / ↓ ↑', '上一根 / 下一根'],
      ['Shift + 方向键', '一次三根'],
      ['PageDown / PageUp', '往前 / 往后走七根'],
      ['Home / End', '第一根 / 最后一根'],
      ['Esc', '清掉扫读点'],
    ],
  },
  {
    id: 'donut-chart',
    group: 'quant',
    cardHeight: 320,
    title: 'DonutChart 环形图',
    summary:
      '几份占一个整体：环、中心的合计、右边一行一份的图例（数与占比）。小份折进「其他」；隐去一份，环重新分。指到或用方向键走到一份，中心换成它的名字、数与占比；点一下选中。功能与键位改自 Arc 的 donut-chart（MIT）。',
    exports: ['DonutChart'],
    propParts: [
      {
        part: 'DonutChart',
        note: '细项收在分组对象里：labels（文字与写法）、layout（大小、粗细、折叠）、selection（选中与隐去，可受控）、status、view。',
      },
    ],
    states: [
      '静止：中心写合计。',
      '悬停或键盘走到一份：别的变淡，中心写这一份。',
      '选中：这一份沿中线滑出 4px，再点一次或 Esc 取消。',
      '隐去：这一份收成一点，合计与占比按剩下的重算；至少留一份。',
      '中心的数按字宽缩字号（22 到 11px），再放不下出省略号。',
      '内圆半径小于 44px 时中心只写数，不写名字与占比。',
      '负数、0 与缺数不画；全都画不出来时盖空态。',
      '图例左右还是上下照共用图例（容器 ≥ 560px 在右）；超过 7 项按 legend.other 折起，再长在自己框里滚；layout.size="fill" 时环跟外框高走，< 160px 只留环与中心。',
    ],
    donts: ['不要拿两个环并排比占比变化：用折线或并排柱。'],
    composition:
      'DonutChart\n  ChartActions\n  环（slider） · 中心读数 · 状态盖层\n  ChartLegend\n  表格视图（切换）\n  来源',
    keys: [
      ['→ / ↓', '下一份（顺时针，绕回）'],
      ['← / ↑', '上一份'],
      ['Home / End', '第一份 / 最后一份'],
      ['Enter / 空格', '选中或取消'],
      ['Esc', '清掉选中'],
    ],
  },
  {
    id: 'param-scatter',
    group: 'quant',
    cardHeight: 800,
    title: 'ParamScatter 参数优化散点图',
    summary:
      '参数扫描的结果图：两个参数为横纵轴，一个点是一组参数，颜色是目标值（夏普、净利润……），点选看这组参数的读数，最优点加琥珀环并有「跳到最优」。颜色：目标值跨过 0 用涨跌发散阶（中灰为中点，负跌色、正涨色），否则用暗灰到亮灰的单色阶，都不用橙与蓝。没有结果的点（如约束不成立）画空心灰点。TradingView 没有这张图，照通用的参数扫描做法；数据是固定种子合成的演示数据。',
    exports: ['ParamScatter', 'valueRange', 'resolveRamp', 'rampPosition', 'rampColor', 'bestIndex', 'moveParam'],
    props: [
      {
        part: 'ParamScatter',
        note: '文字全由 props 传。每个点是 role=button 的圆，读屏名是整句（两个参数、目标值，最优再加一句）；图右上有表格视图、导出、全屏三件（表格视图总有）。',
        rows: [
          { name: 'emptyText / height', type: "string · 'fill'", desc: '空状态的标题；填满外框、变矮分三档。' },
          {
            name: 'loading / loadingText / error / emptyDescription',
            type: 'ChartStatusProps',
            desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
          },
          {
            name: 'points',
            type: 'ParamPoint[]',
            desc: '{ id, x, y, value }；value 是目标值，没跑出结果传 null。',
          },
          { name: 'label', type: 'string', desc: '整张图的读屏名。' },
          { name: 'axes', type: '{ x: string; y: string }', desc: '两个参数的名字。' },
          { name: 'valueName', type: 'string', desc: '目标值叫什么（色条、读数）。' },
          {
            name: 'formatX / formatY / formatValue',
            type: '(value: number) => string',
            default: 'String',
            desc: '刻度与读数怎么写。',
          },
          {
            name: 'goal',
            type: "'max' | 'min'",
            default: 'max',
            desc: '目标值越大越好还是越小越好，决定哪个点是最优。',
          },
          {
            name: 'ramp',
            type: "'auto' | 'sequential' | 'diverging'",
            default: 'auto',
            desc: '色阶；auto 在目标值跨过 0 时用发散阶。',
          },
          {
            name: 'bestLabel / jumpLabel / noValue / idle',
            type: 'string | ReactNode',
            desc: '「最优」「跳到最优」「没有结果」与没选点时读数区的字。',
          },
          { name: 'selected / onSelect', type: 'string | null', desc: '选中点的 id；不给 selected 用内部状态。' },
          { name: 'extra', type: '(point) => ReactNode', desc: '选中后读数里多加什么（这组参数的其他指标）。' },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图：三个图工具的名字、表格视图的读屏名与表头、来源一行、导出与全屏的回调。',
          },
        ],
      },
    ],
    states: [
      '图表契约（#289）：loading / error / 空（emptyText）盖在绘图区上；色条换成共用色标图例（两端与中点的数，发散时中点是 0）；悬停或聚焦一个点出 LcdTooltip；height="fill" 时分三档（< 160 不画色标、按钮与「跳到最优」，< 50 只画点）。',
      '点按目标值着色；最优点琥珀环，选中点白环加粗，悬停与聚焦描白边。',
      '点选后读数区写两个参数与目标值；选中的就是最优时再标「最优」。',
      '没有选点时读数区写 idle；没有有效的目标值时不画色条。',
    ],
    donts: [
      '不要只靠颜色分高低：读数区与表格视图里都有数。',
      '不要把它当时间序列用：连线与时间顺序用 ConnectedScatter。',
      '不要超过几千个点：每个点是一个 SVG 圆，更多的点请先在调用方聚合。',
    ],
    composition:
      'ParamScatter\n  图右上三件（表格视图 · 导出 · 全屏）\n  svg role=group\n    g（刻度线与轴名）\n    circle role=button × 点\n  色条（目标值名 · 最小值 · 渐变 · 最大值）\n  output（选中点的读数）\n  「跳到最优」按钮',
    keys: [
      ['Tab', '进图，停在一个点上'],
      ['方向键', '到该方向最近的点'],
      ['Home / End', '到最左 / 最右的点'],
      ['Enter / 空格', '选中当前点'],
      ['Esc', '取消选中'],
    ],
  },
  {
    id: 'flow-sankey',
    group: 'quant',
    cardHeight: 640,
    title: 'FlowSankey 资金流向桑基图',
    summary:
      '资金从来源（央行、银行信贷、财政、海外……）经通道到用途（偿债、消费、投资、资产配置）再到受益方的桑基图，节点与流量由调用方给，列由节点的 column 定。悬停节点或链路出 LCD 读数：金额、占来源流出、占总量；点节点（或聚焦后 Enter / 空格）钉住它的全部上游与下游，其余压暗，再点或 Esc 取消。「交易流量」与「价格重估」分开：交易流量是实色带，价格重估（估值变了、没有资金移动）是斜纹带，占比与总量只算交易流量，右上有开关可以把重估整条拿掉；图例分开写。链路与节点是中性灰，不用橙与蓝，节点想着色由调用方给 color。排布用 d3-sankey 0.12.3（BSD-3-Clause，见 NOTICE），有环时不画、写 labels.cycle（先把回流拆成另一个节点）。需求稿是 issue #45，没有读到可对照的参照产品页面，待核对；演示数据全部虚构。',
    exports: ['FlowSankey', 'layoutFlow', 'linkEnds', 'moveNode', 'neighborhood'],
    props: [
      {
        part: 'FlowSankey',
        note: '文字全由 props 传。图是 viewBox 960 宽的 svg，随容器缩放；每个节点是 role=button 的矩形，读屏名带流入与流出；图右上有表格视图、导出、全屏三件（表格视图总有，表里每条链路一行）。',
        rows: [
          {
            name: 'loading / error / emptyText / emptyDescription',
            type: 'ChartStatusProps',
            desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
          },
          {
            name: 'nodes',
            type: 'FlowNode[]',
            desc: '{ id, label, column?, color? }。column 全给才按它分列（从 0 起），否则由链路深度定；没有任何链路的节点不画。',
          },
          {
            name: 'links',
            type: 'FlowLink[]',
            desc: '{ id?, source, target, value, kind?: flow | revaluation, note? }。value 不是正数或指向不存在节点的链路丢掉。kind 默认 flow。',
          },
          {
            name: 'labels',
            type: 'FlowSankeyLabels',
            desc: '全部文字：读屏名、两种链路的名字、读数行名、开关、空态与有环的提示。',
          },
          { name: 'columnLabels', type: 'string[]', desc: '每一列顶上的标题；不给不画。' },
          {
            name: 'formatValue / formatShare',
            type: '(number) => string',
            desc: '金额（含单位）与占比（0.25）怎么写；占比默认一位小数的百分数。',
          },
          { name: 'height', type: 'number', default: '420', desc: '图高（viewBox 单位）。' },
          { name: 'badge', type: 'ReactNode', desc: '图例行右端的小标，如「演示数据」。' },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图：三个图工具的名字、表格视图的读屏名与表头（五列：链路、类型、金额、占来源流出、占总量）、来源一行、导出与全屏的回调。',
          },
        ],
      },
      {
        part: 'layoutFlow(nodes, links, options)',
        note: '节点与链路 → 排布、占比、总量的纯函数（总量是没有交易流入的节点的交易流出之和）；返回 { ok: true, nodes, links, total, dropped, columns } 或 { ok: false, reason: empty | cycle }。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#291）三种状态：整张图换成同宽高比（viewBox 的比例）的虚线框，盖层在上面；不给 emptyText 时没链路照旧写 labels.empty，有环照旧写 labels.cycle（不算空）。提示框早就是 LcdTooltip；两种链路的图例管的是一类链路，带「显示价格重估」开关，不换成共用图例；没有时间轴与数值轴，不接联动、标注轨道、阈值。',
      '没有选中：全部链路与节点正常亮度；悬停节点时它的上下游亮、其余压暗；悬停链路时只亮它与两端。',
      '钉住节点后离开也保持高亮，直到再点同一个节点、点空白或按 Esc。',
      '价格重估链路是斜纹，不进占比与总量；关掉开关后它整条不参与排布，图上只剩交易流量。',
      '没有可画的链路写 labels.empty；有环写 labels.cycle，不抛错。',
    ],
    donts: [
      '不要把价格重估写成 kind: flow：它没有资金移动，会混进占比。',
      '不要传环（A→B→A）：资金回流请记成另一个节点（例如「回流」）。',
      '不要在件里写文字、也不要把演示数据当真实资金流向。',
    ],
    composition:
      'FlowSankey\n  Switch（显示价格重估）· 图右上三件（表格视图 · 导出 · 全屏）\n  svg role=group\n    pattern（斜纹）\n    path × 链路\n    rect role=button × 节点 · text 标签\n  LcdTooltip（悬停读数）\n  图例（交易流量 · 价格重估 · 小标）',
    keys: [
      ['Tab', '进图，停在一个节点上'],
      ['↑ / ↓', '同一列里上一个 / 下一个节点'],
      ['← / →', '去连着的上一列 / 下一列里纵向最近的节点'],
      ['Home / End', '第一个 / 最后一个节点'],
      ['Enter / 空格', '钉住或取消钉住这个节点的上下游'],
      ['Esc', '取消钉住'],
    ],
  },
  {
    id: 'seasonal-chart',
    group: 'quant',
    cardHeight: 330,
    title: 'SeasonalChart 季节性图',
    summary:
      '对 TradingView 的 Seasonal Chart 小组件（KatanaUI #147；它的页面写「把各年的价格表现叠在一起的多年季节性图」）：横轴是 366 格日历（1 月 1 日到 12 月 31 日，同一个日期每年同一格），纵轴是相对年初基准（上一年最后一个收盘价）的涨跌幅，几年叠在一张图上看某段时间是不是年年涨或年年跌。最新的一年（或 highlight）2px，其余淡显；图例是图表契约的共用图例（lib/chart/chart-kit/chart-legend，#282）：一排年份开关（aria-pressed）隐去 / 显出一年，Alt 加点只看这一年，至少留一年，可受控（hidden / onHiddenChange），第八年起折进「其他」（给了 labels.other 才折），够宽放右侧、窄了在下方；height="fill" 时外框变矮按档让位；悬停或键盘走出 LCD 读数，列出这一天各年的涨跌幅；给了 actionLabels 右上有表格视图。数据先用 seasonalSeries 按年切好再传，件不取数据。',
    exports: ['SeasonalChart', 'seasonalSeries'],
    propParts: [
      {
        part: 'SeasonalChart',
        note: 'years 是 { year, points: { day, pct }[] }（day 是 366 格日历的格：0 是 1 月 1 日，59 是 2 月 29 日，60 是 3 月 1 日）；月份的字在 labels.months（12 个）。hidden / onHiddenChange 受控图例，不给是内部状态（defaultHidden）；actionLabels（加 tableLabel、labels.month、onExport、onFullscreen）给了才画右上的图操作。',
      },
      {
        part: 'seasonalSeries(points, offsetMs)',
        symbol: 'seasonalSeries',
        note: 'points 是从旧到新的 { time, value }；按 UTC 加 offsetMs（交易所时区，东八区给 8 × 3600000）切年；同一天取最后一个。基准是上一年最后一天的收盘，数据里没有上一年（或它是 0）时用这一年第一个价，基准是 0 时不要这一年（#147 起；之前一律用这一年第一个价）。',
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 labels.empty。外框尺寸三种状态都不变。',
      '图表契约（#288）：点的 pct 可为 null（按 gaps 画，单个点补 3px 圆点）；tooltipMode="nearest" 只列离指针最近的那一年。不接联动：横轴是一年里的第几天，不是时刻。',
      '默认：每年一条线，颜色按年份次序取 series-*，关掉一年不让其余换色；月初画淡虚线，跨过 0 画零线。',
      '关掉的年：开关淡显、色块变空心，线不画；最后一条线不让关。Alt 加点只看这一年，再 Alt 加点全部回来（键盘 Alt 加 Enter）。',
      'height="fill"（外框定高）：< 160px 不画图例与图操作，< 50px 只画线（不画轴与网格）；规则见模式页「图表契约」。',
      '悬停或聚焦后按方向键：竖线 + 读数（「月 日」与每年的涨跌幅）；PageUp / PageDown 跳月初；往年最后一个点之后沿用到年底，今年还没走到的日子写「—」。',
      '表格视图（右上按钮）：每月一行、每个看得见的年一列，写月末涨跌幅；图藏起来，图例照旧能开关年。',
      '没有至少两个点的年：画 labels.empty。',
    ],
    donts: [
      '不要把不同口径的数（价格、收益率）混进同一张图：先换成同一口径再切年。',
      '年份多于七个时第八个起都是「其他」色：只留最近几年。',
    ],
    composition:
      'SeasonalChart figure\n  div（ChartActions）\n  ChartLegendLayout\n    ChartTable（表格视图）\n    div[role=slider]（svg：网格 · 月初虚线 · 零线 · 线 × 年；纵轴刻度 · 十字线 · LcdTooltip）\n    div（月份刻度）\n    ChartLegend div[role=group]（button[aria-pressed] × 年：色块 · 年份，名字中间截断）\n  figcaption（来源）',
    keys: [
      ['← / →（图上）', '前一天 / 后一天，出读数；没选中时第一下落在今年最后一个点'],
      ['Shift + ← / →', '一次走三天'],
      ['PageUp / PageDown', '上一个 / 下一个月初'],
      ['Home / End', '到 1 月 1 日 / 12 月 31 日'],
      ['Esc', '清掉读数'],
      ['Tab / Enter / Space', '到年份开关、切换'],
    ],
  },
  {
    id: 'vintage-series',
    group: 'quant',
    cardHeight: 760,
    title: 'VintageSeries 按发布时间的宏观序列',
    summary:
      '宏观序列按发布时间（point-in-time）画，避免把后来修订的数当成当时已知（框架第十节的要求）。横轴是统计期，同一期有一串发布值（首次发布、每次修订）：一条实线是「当时已知值」（默认每期的首次发布值；给 asOf 就是截至那一刻已知的最后一次发布，那时还没发布的期不画），一条灰虚线是「最新修订值」，上面一排分段按钮切「当时已知值 / 最新修订值 / 两条都看」。每次发布画一个点（空心是当时已知，灰点是最新，更小的是中间的修订），同一期的点之间连细竖线，线长就是修订幅度；下面一条小图画每期修订了多少（最新 − 首次，涨跌发散阶，没修订过的期不画）。顶上四个读数：修订过的期数、平均绝对修订、平均修订方向（正是后来普遍上修）、最大一次。坐标、网格、十字线与 LCD 读数复用 SeriesExplorer 的那套，键位同它。演示数据是固定种子合成的虚构月度同比，页上与小标都写明。',
    exports: ['VintageSeries', 'normalizeVintages', 'knownAt', 'knownValue', 'revisionStats', 'vintageExtent'],
    props: [
      {
        part: 'VintageSeries',
        note: '文字与格式全由 props 传，件不认识任何统计口径。主图高 chartHeight，下面修订小图固定 64px；统计期不超过 72 个时才画发布点，更多只留线与修订竖线。',
        rows: [
          { name: 'loading / error', type: 'ChartStatusProps', desc: '三种状态（图表契约）；空态用 labels.empty。' },
          { name: 'chartHeight', type: "number | 'fill'", default: '220', desc: '主图高；fill 按外框三档让位。' },
          { name: 'linkGroup', type: 'string | null', desc: '联动组，按 period 对齐。' },
          {
            name: 'observations',
            type: 'VintageObservation[]',
            desc: '{ period, releases: { at, value, note? }[] }。period 是统计期（毫秒，UTC），at 是这个值发布的时刻；不用排序，件整理（同一期给两次会合并，非有限数丢掉）。',
          },
          {
            name: 'labels',
            type: 'VintageSeriesLabels',
            desc: '全部文字：读屏名、三个切换项、修订小图名、读数行名、四个读数名、空态。',
          },
          {
            name: 'formatPeriod / formatAt',
            type: '(ms) => string',
            desc: '统计期与发布时刻怎么写；时区与语言由调用方定。',
          },
          { name: 'formatValue / formatDelta', type: '(number) => string', desc: '值与带正负号的变化怎么写。' },
          {
            name: 'asOf',
            type: 'number',
            desc: '「当时已知」取截至这一刻的最后一次发布；不给取每期首次发布值。「最新修订值」不受它影响（它就是事后看到的）。',
          },
          { name: 'defaultMode', type: "'known' | 'latest' | 'both'", default: 'both', desc: '起始看哪条线。' },
          {
            name: 'chartHeight / badge',
            type: 'number / string',
            default: '220',
            desc: '主图高（px）；右上小标，如「演示数据」。',
          },
          {
            name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
            type: 'ChartViewProps',
            desc: '同其他图；表格视图每次发布一行（五列：统计期、发布时刻、值、较上次、较首次）。',
          },
        ],
      },
      {
        part: 'normalizeVintages / knownAt / knownValue / revisionStats',
        note: '整理发布值、取某一刻已知的值、统计修订的纯函数；调用方想在别处出同样的数可以直接调。只发布过一次的期修订是 null，不写成 0。',
        rows: [],
      },
    ],
    states: [
      '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 labels.empty（以前缩成一行字）。外框尺寸三种状态都不变。',
      'chartHeight="fill"（#288）时按外框三档：50–160 不画切换钮、四个读数、修订小图与图例；<50 只画两条线。联动按统计期 period 的时刻对齐，联动的一方在左上角写当时已知值与最新修订值。不接提示框模式与图例（提示窗列的是历次发布、切换钮就是图例）。',
      '只发布过一次的期：只有一个点，没有修订竖线，修订小图里没有它的柱。',
      '给了 asOf：那一刻还没发布的期，「当时已知」线在那里断开，读数里写 labels.notYet。',
      '修订小图：最新高于首次是涨色柱、低于是跌色柱，零线以上以下对称不拉伸；没有任何修订时是一条零线。',
      '没有数据写 labels.empty。',
    ],
    donts: [
      '不要把「最新修订值」当成当时已知拿去回测或写成当时的判断：那是偷看未来。',
      '不要只传最新值：件要的是每次发布的值与发布时刻。',
      '不要把演示数据当真实统计。',
    ],
    composition:
      'VintageSeries\n  ToggleGroup（当时已知值 / 最新修订值 / 两条都看）· 小标 · 图右上三件\n  dl（四个修订读数）\n  role=slider 的图\n    主图 svg（网格 · 修订竖线 · 两条线）· 纵轴刻度 · 发布点（HTML 小点）· 十字线 · LcdTooltip\n    修订小图 svg（零线 · 柱）\n  横轴 · 图例',
    keys: [
      ['← / →', '逐期走，十字线与读数跟着'],
      ['Shift + ← / →', '一次走三期'],
      ['Home / End', '第一期 / 最后一期'],
      ['Esc', '清掉十字线'],
    ],
  },
  {
    id: 'symbol-galaxy',
    group: 'blocks',
    cardHeight: 807,
    title: 'SymbolGalaxy 品种星系',
    summary:
      '持仓、自选、筛选结果按行业、市场、因子分位或状态聚成一团团的圆：面积是市值或仓位，圆面用发散色 div-*：正负各两档，-200 只给涨跌幅绝对值在前 20% 的点，中点灰，涨跌色不上面积；团名放在团的外接圆上方的留白里。上面一排切换分组方式，点在团间平滑迁移；悬停读详情，点击选中；Tab 在团间走、方向键在团内走。点多时自动改画 canvas。布局用 d3-hierarchy 的 pack，同样的数据永远同样的位置。功能参照 Arc Customer galaxy，实现原创。',
    exports: ['SymbolGalaxy', 'layoutGalaxy', 'hitNode', 'stepNode'],
    props: [
      {
        part: 'SymbolGalaxy',
        note: '文字全由 props 传：团名取自每个点 groups 里的值，一个点与一团的整句在 describe 与 groupText 里，包里没有文案。每团是一个 Tab 停靠点（role=group）；SVG 与 canvas 两种画法的键盘与读屏一样（团的圈、标签与标记都是 SVG）。',
        rows: [
          {
            name: 'nodes',
            type: 'GalaxyNode[]',
            desc: '{ id, label, size, change, groups: { 分组方式 id: 团名 } }；size 不是正的有限数的点不画；change 是涨跌幅（小数），null 用中性色。',
          },
          { name: 'groupings', type: '{ id, label }[]', desc: '可切换的分组方式，每个点的 groups 里要有这些 id。' },
          {
            name: 'groupBy / defaultGroupBy / onGroupByChange',
            type: 'string',
            desc: '当前分组方式；不给 groupBy 就是不受控。',
          },
          { name: 'label / groupingLabel', type: 'string', desc: '整张图与分组开关的读屏名（必填）。' },
          { name: 'describe', type: '(node) => string', desc: '一个点的整句详情（读数行）。' },
          { name: 'groupText', type: '(group, count) => string', desc: '一团的读屏名，含个数。' },
          { name: 'legendText', type: '(step: number) => string', desc: '色例每一档（-2 到 +2）写的字。' },
          {
            name: 'tooltip',
            type: '(node) => { title, rows }',
            desc: '悬停时的 LCD 提示（标题与「名字 / 数值」几行）；不给就只有读数行。涨跌色只许上数字。',
          },
          {
            name: 'onSelect / selectedId',
            type: '(node) => void / string | null',
            desc: '点击或 Enter 选中；selectedId 画一圈强调色的标记。',
          },
          {
            name: 'canvasFrom',
            type: 'number',
            default: '2000',
            desc: '点数达到它就改画 canvas。2000 出自 issue #1918 的设想，没有实测依据，待测量（测量票 #1923）。',
          },
          { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
        ],
      },
      {
        part: 'layoutGalaxy(nodes, groupBy, frame) / hitNode / stepNode',
        note: '布局：先按团做圆堆积、团内的点也按大小做圆堆积（输入按大小与 id 定序，不用随机），返回各团的圆与每个点的位置；hitNode 找包含某个坐标的最小的圆；stepNode 在一团里按方向键挑最近的点。',
        rows: [],
      },
    ],
    states: [
      '默认：一团一个虚线圈，圈上方写团名，圈里是各点的圆，面积跟大小成正比。',
      '悬停一个点：描一圈，读数行写它的详情；点击选中后留一圈强调色。',
      '切换分组方式：点在团间平滑迁移（SVG 用 CSS 过渡，canvas 自己插值，时长同 --dur-snappy）。',
      '点数达到 canvasFrom：点改画在 canvas 上，团的圈、标签与标记仍是 SVG。',
      '键盘聚焦一团：圈加粗成焦点环，团内当前点描一圈，读数行写它的详情。',
    ],
    donts: [
      '不要拿它比精确的数：面积与位置只给一个大概，要读数看读数行或表格。',
      '不要放没有分组意义的数据：分组方式切到只有一团时它就是一个普通的圆堆。',
      '不要把 canvasFrom 调得很大还指望流畅：SVG 每点一个节点，点多了迁移会卡。',
    ],
    composition:
      'SymbolGalaxy\n  ToggleGroup（分组方式）\n  div\n    canvas（点多时，aria-hidden）\n    svg role=group\n      circle（一个点，SVG 画法）\n      g role=group tabindex=0（一团：圈 · 团名）\n      circle（选中 / 键盘 / 悬停的标记）\n  ol（色例，七档）\n  output（读数行）',
    keys: [
      ['Tab', '在团间走（每团一个停靠点）'],
      ['← ↑ ↓ →', '在团内跳到那个方向最近的点，那一侧没有点就不动'],
      ['Enter / Space', '给了 onSelect 时选中团内当前点'],
    ],
  },
  {
    id: 'textarea',
    group: 'forms',
    cardHeight: 150,
    title: 'Textarea 多行输入',
    summary:
      '多行文本框：与 Input 同一套皮肤（4% 白底 7% 白边，聚焦边提亮），默认三行高，竖向可拖。改自 SmoothUI（MIT）。',
    exports: ['Textarea'],
    propParts: [{ part: 'Textarea', note: '其余属性透传给原生 textarea。' }],
    states: ['默认、有值、禁用。', 'aria-invalid 时边框变危险色。', '焦点：边框提亮，焦点环画在里面。'],
    donts: ['单行文字用 Input。', '不要不带 label 就放出去。'],
    composition: 'Textarea',
    keys: [['Tab', '聚焦；聚焦时边框提亮']],
  },
  {
    id: 'radio-group',
    group: 'forms',
    cardHeight: 150,
    title: 'RadioGroup 单选',
    summary:
      '一组互斥的单选钮：14px 凹陷圆框，选中后框换亮中性，中心一颗深色点从小弹到位。方向键在选项间移动并选中。改自 SmoothUI（MIT）。',
    exports: ['RadioGroup', 'RadioGroupItem'],
    propParts: [
      { part: 'RadioGroup', note: '其余属性透传给 UI SDK RadioGroup。' },
      { part: 'RadioGroupItem', note: '其余属性透传给 UI SDK Radio；文字用 Label 包在外面。' },
    ],
    states: [
      '未选、已选、禁用、禁用已选。',
      '错误（aria-invalid）：框变危险色。',
      '竖排（默认）与横排（orientation=horizontal）。',
    ],
    donts: ['选项不超过五个才用；更多换 Select。', '只在两三个选项里切换的工具条，用 ToggleGroup。'],
    composition: 'RadioGroup\n  RadioGroupItem\n  Label',
    keys: [
      ['Tab', '聚焦到选中项（没有选中项就到第一项）'],
      ['↑ ↓ ← →', '移到上一项或下一项并选中'],
      ['Space', '选中当前项'],
    ],
  },
  {
    id: 'toggle',
    group: 'forms',
    cardHeight: 66,
    title: 'Toggle 开关按钮',
    summary:
      '单个按下即开的按钮（aria-pressed）：外形是 Button，开时换分段选中的底与字；按下跟 Button 一样下沉 2px、顶边高光消失。改自 SmoothUI（MIT）。',
    exports: ['Toggle'],
    propParts: [{ part: 'Toggle', note: '其余属性透传给 UI SDK Toggle。' }],
    states: [
      '关、开、禁用关、禁用开。',
      'md（默认）30 高，sm 是 26 高，icon 是 28 见方；旧名 size="default" 等于 md。',
    ],
    donts: ['互斥的几项用 ToggleGroup。', '设置页里的开关用 Switch。'],
    composition: 'Toggle',
    keys: [
      ['Tab', '聚焦'],
      ['Space / Enter', '翻转'],
    ],
  },
  {
    id: 'checkbox-group',
    group: 'forms',
    cardHeight: 150,
    title: 'CheckboxGroup 勾选组',
    summary: '一组勾选框，值是被选项的数组；带「全选」父项，部分选中时父项半选。改自 SmoothUI（MIT）。',
    exports: ['CheckboxGroup', 'CheckboxGroupItem'],
    propParts: [
      { part: 'CheckboxGroup', note: '其余属性透传给 div（role=group）；读屏名用 aria-label。' },
      { part: 'CheckboxGroupItem' },
    ],
    states: ['未选、已选、禁用项。', '父项：全未选、部分选中（半选）、全选。'],
    donts: ['只有一个勾选框不要包组。', '「全选」要把所有子项的值传给 allValues，组不会自己扫 children。'],
    composition: 'CheckboxGroup\n  CheckboxGroupItem（parent）\n  CheckboxGroupItem',
    keys: [
      ['Tab', '在每个勾选框间走'],
      ['Space', '翻转当前项；在父项上全选或清空'],
    ],
  },
  {
    id: 'input-group',
    group: 'forms',
    cardHeight: 150,
    title: 'InputGroup 输入框组',
    summary:
      '一个外框包住输入框与前后附件（图标、币种、单位、按钮），里面的 Input 去掉自己的边与底；焦点环画在外框里。改自 SmoothUI（MIT）。',
    exports: ['InputGroup', 'InputGroupAddon', 'InputGroupText'],
    propParts: [
      { part: 'InputGroup', note: '其余属性透传给 div（role=group）。' },
      { part: 'InputGroupAddon', note: '其余属性透传给 div。' },
      { part: 'InputGroupText', note: '其余属性透传给 span。' },
    ],
    states: ['默认、聚焦（外框边提亮并画焦点环）、禁用、里面的 Input aria-invalid（外框变危险色）。'],
    donts: ['附件里的按钮必须有 aria-label。', '只要一个单位后缀的数字框用 NumberInput 的 unit。'],
    composition: 'InputGroup\n  InputGroupAddon（start）\n    InputGroupText\n  Input\n  InputGroupAddon（end）',
    keys: [['Tab', '聚焦输入框，再到附件里的按钮']],
  },
  {
    id: 'otp-field',
    group: 'forms',
    cardHeight: 190,
    title: 'OtpField 验证码输入',
    summary:
      '一次性验证码输入（交易二次验证、短信码）：每格一个字，当前格的外框用弹簧滑到下一格，字翻进来，空格里一根闪的光标。一个透明的真输入框接键盘、粘贴与自动填充。改自 SmoothUI（MIT）。',
    exports: ['OtpField'],
    propParts: [{ part: 'OtpField', note: '其余属性透传给里面真正的 input。' }],
    states: [
      '空：第一格显示光标；输入：字翻进格里，外框滑到下一格；填满：触发 onComplete。',
      'mask：格里显示圆点。groupSize：分组之间留一道间隔。',
      '错误（invalid）：格与外框变危险色，aria-invalid。禁用：降到 45%。',
    ],
    donts: [
      '不要拿它收不定长的口令，长度固定才用。',
      '它只在末尾输入与退格，不做格间方向键；输错了退格重来。',
      '读屏名（aria-label）必须传，格子本身对读屏隐藏。',
    ],
    composition: 'OtpField\n  span（格子 × length，aria-hidden）\n  span（当前格的外框）\n  input（透明，真正的输入）',
    keys: [
      ['Tab', '聚焦'],
      ['0-9', '输入一位（pattern=alphanumeric 时字母也行）'],
      ['Backspace', '删最后一位'],
      ['Ctrl/⌘ + V', '粘贴整串，超出长度的截掉'],
    ],
  },
  {
    id: 'morph-toggle',
    group: 'forms',
    cardHeight: 150,
    title: 'MorphToggle 变形开关',
    summary:
      '带仪式感的单个开关：圆钮滑动时形状跟着变（方块变圆），或钮里两个图标转着换。底座是 UI SDK Switch，尺寸与颜色同 Switch。改自 SmoothUI（MIT）。',
    exports: ['MorphToggle'],
    propParts: [{ part: 'MorphToggle', note: '其余属性透传给 UI SDK Switch。' }],
    states: [
      'plain、morph、icon 三种变体 × 关、开。',
      'md（默认，与 Switch 同大）；lg 尺寸给带图标的圆钮；旧名 size="default" 等于 md。',
      '禁用降到 45%。',
    ],
    donts: ['设置页里成排的开关用 Switch，别都换成它。', 'icon 变体的两个图标要一眼分得清开与关。'],
    composition: 'MorphToggle\n  span（轨道）\n    motion.span（圆钮）\n      图标（icon 变体）',
    keys: [
      ['Tab', '聚焦'],
      ['Space / Enter', '翻转'],
    ],
  },
  {
    id: 'morph-icon',
    group: 'motion',
    cardHeight: 120,
    title: 'MorphIcon 变形图标',
    summary:
      '图标的线条与形状在两个状态间补间：侧栏收展、列表与网格、菜单与叉、搜索放大、播放与停止、勾选方块。改自 SmoothUI（MIT）。',
    exports: ['MorphIcon', 'MORPH_ICON_VARIANTS'],
    propParts: [
      { part: 'MorphIcon' },
      {
        part: 'MORPH_ICON_VARIANTS',
        note: '八个字形名的只读数组：sidebar、list、grid、compact、menu、search、play、check。',
      },
    ],
    states: ['active 为假：第一个形状；为真：线条补间到第二个形状（时长 duration，默认 0.3 秒）。'],
    donts: [
      '不要拿它做纯装饰的循环动画，它只在状态变化时动。',
      '图标放在按钮里时，名字写在按钮上，图标不要再传 label。',
    ],
    composition: 'MorphIcon\n  svg\n    motion 线条 / 矩形 / 路径',
    keys: [],
  },
  {
    id: 'motion-preference',
    group: 'motion',
    cardHeight: 220,
    title: 'MotionPreference 减少动态效果开关',
    summary:
      '减少动态效果的显式开关（用户 2026-12-06 定：支持跟随系统，但默认不减少）。三档：full（默认，不看系统）、reduce、system（跟 prefers-reduced-motion）。写 data-motion（CSS 读，往下继承），配好 motion/react 的 MotionConfig，并给 useMotionReduced() 上下文。减少时弹簧退化为 120ms 线性、位移与缩放归零只留淡入淡出、数据刷新直接赋值（motion.md §6、gamefeel.md §1）。',
    exports: ['MotionPreference', 'useMotionReduced', 'isReduced', 'reducedMotionOf'],
    propParts: [
      { part: 'MotionPreference', note: '外面包一层 display: contents 的 div（data-motion），不占排版。' },
      {
        part: 'useMotionReduced()',
        symbol: 'useMotionReduced',
        note: '钩子：最近的 MotionPreference，没有就读根元素的 data-motion，都没有是 full（false）。',
      },
      {
        part: 'isReduced(value, systemReduce)',
        symbol: 'isReduced',
        note: '纯函数：这一档在当前系统设置下算不算减少。',
      },
      {
        part: 'reducedMotionOf(value)',
        symbol: 'reducedMotionOf',
        note: '纯函数：映射到 motion/react 的 reducedMotion（never / always / user）。',
      },
    ],
    states: [
      'full（默认）：完整动效；系统设了减少也不减少。',
      'reduce：弹簧 120ms 线性，菜单、弹层、对话框、抽屉只淡入淡出；按下不沉、只有顶边高光变化；数值闪与新条目高亮不播；RollingText 直接换字；跑马灯静止。',
      'system：系统要求减少时同 reduce，否则同 full。',
    ],
    donts: [
      '不要在件里直接写 prefers-reduced-motion：读 --k-motion（CSS）或 useMotionReduced()（JS），默认才是 full。',
      '不要把它当安静模式以外的开关用：只管动效，不改颜色、不藏信息。',
    ],
    composition:
      'MotionPreference\n  div[data-motion] display: contents\n    MotionConfig reducedMotion\n      children',
    keys: [],
  },
  {
    id: 'swap-panel',
    group: 'blocks',
    cardHeight: 460,
    title: 'SwapPanel 兑换面板',
    summary:
      '付出一栏（输入、余额、Max）、收到一栏（报价算出的数额，换了会往上滚；报价中扫光）、中间翻转钮、报价明细（汇率、费用、影响、滑点，有效期画成倒计时圆环）与提交钮。文案全走 labels。改自 SmoothUI（MIT）。',
    exports: ['SwapPanel'],
    propParts: [{ part: 'SwapPanel' }],
    states: [
      'idle / ready：显示报价明细，提交钮可点。',
      'quoting：收到栏扫光，提交钮禁用。',
      'submitting：提交钮写 submitting 的文字并禁用。',
      'error：error 文字显示在报价下面（role=alert），提交钮写 retry 的文字。',
    ],
    donts: [
      '报价要有时效：给 expiresAt，过期由调用方重新取价，面板不自己续。',
      '数额不超过精度时再提交，校验与下单在调用方。',
      '要两个以上币对的列表用 QuoteTable，这个件只做一对。',
    ],
    composition:
      'SwapPanel\n  label · input · AssetChip（Button）\n  Button（翻转）\n  RollingFigure · AssetChip\n  CountdownRing · 报价明细\n  Button（提交）',
    keys: [
      ['Tab', '输入、币种钮、Max、翻转、提交，依次走'],
      ['Enter', '在币种钮、翻转、提交上触发'],
    ],
  },
  {
    id: 'order-ticket',
    group: 'blocks',
    cardHeight: 620,
    title: 'OrderTicket 下单面板',
    summary:
      '版式照 OKX 的下单面板：顶上开仓 / 平仓（双向持仓时），一条保证金模式与杠杆，文字页签的限价 / 市价；下面买、卖两栏并排，每栏自己的价格（带「最优价」）、仓位框、0–100% 滑杆、可用与可开、勾选后原地展开的止盈止损、整宽的下单钮（买用涨色、卖用跌色），钮下列出张数、保证金、订单价值、开平手续费、总占用、预估强平价、保本价、止盈止损盈亏与盈亏比；底部费率与计算器。面板窄于 560px 时改成买 / 卖切换、一次一栏。仓位框可按成本 / 数量 / 风险三种填法：按成本时名义价值 = 成本 ÷（1/杠杆 + 开仓费率 + 平仓费率），数量向下取整，改杠杆成本不变。面板只算和显示，账户、费率、规格由调用方传，下单是 onSubmit。OKX 与 ATAS 的页面 2026-11-19 读，实现原创。',
    exports: [
      'OrderTicket',
      'computeSizing',
      'contractsForCost',
      'contractsForRisk',
      'exitPnl',
      'breakevenPrice',
      'liquidationPrice',
      'floorToStep',
    ],
    propParts: [{ part: 'OrderTicket' }],
    states: [
      '没填数量：读数全是 0，提交钮禁用，不报错。',
      '不足最小下单量 / 超过可用：仓位框红边，下面一行 role=alert 写原因，提交钮禁用。',
      '按风险：止盈止损一栏强制展开；没填止损或止损填在盈利一侧，止损框红边并写原因。',
      '平仓页（hedged）：仓位只按数量填，没有滑杆、止盈止损与保证金，钮上的字是平空 / 平多，onSubmit 的 reduceOnly 为 true。',
      '窄于 560px：两栏并不下，顶上出现买 / 卖切换，只显示选中的一栏。',
      '市价：价格框灰掉写 labels.marketPrice，按对手价（买看卖一、卖看买一）算。',
      '没给 maxLeverage（现货、A 股）：杠杆与保证金模式不显示，保证金与强平价两行不显示，等于「按金额买」。',
      'stopCustody=local：止盈止损栏右上写「本机触发」并用警示色；venue 写「交易所托管」。',
      '受控价格（price / onPriceChange，#176）：两栏的价格框显示 price 里各自那一份，打字或点最优价回调 onPriceChange(字, 方向)；没给的一栏照旧自己管，defaultPrice 是不受控时一开始的字。订单簿点一档时调用方把两栏都写成这档价。',
      'locked（#176）：两个下单钮都灰掉（disabled），lockedReason 写在钮下、警示色加锁形图标，钮经 aria-describedby 读到它；面板照样算数，填的数都留着。',
    ],
    donts: [
      '不要在面板里取账户或下单：数据由调用方传，onSubmit 里走自己的执行网关。',
      '强平价是单仓逐仓的近似，标着「预估」；全仓或交易所给了精确值时，不要拿这个数当准。',
      '币本位（反向）合约不要用它算，公式只对正向合约与现货成立。',
      '账户级风控（日亏线、连亏次数）不放进这里。',
    ],
    composition:
      'OrderTicket\n  ToggleGroup（开仓 / 平仓）\n  ToggleGroup sm（保证金模式）· 杠杆框\n  Tabs · TabsList line（限价 / 市价）\n  买栏 · 卖栏（各一份）\n    价格框 · Button（最优价）\n    Select（填法）· 仓位框 · Slider（0–100%）\n    可用 · 可开\n    Checkbox（止盈止损）· Select（出场模板）· 止盈框 · 止损框\n    下单钮 · 锁住原因（locked 时）\n    读数（dl）\n  费率 · Button（计算器）',
    keys: [
      ['Tab', '开平、保证金模式、杠杆、委托类型，然后买栏从上到下、再卖栏从上到下'],
      ['← →', '在滑杆上按 1% 调仓位'],
      ['Space', '在止盈止损的勾选框上展开或收起'],
      ['← →', '在委托类型页签间移动'],
      ['Enter', '在开平、最优价、下单钮上触发'],
    ],
  },
  {
    id: 'position-calculator',
    group: 'blocks',
    cardHeight: 330,
    title: 'PositionCalculator 仓位计算器',
    summary:
      '简化的计算器：方向、开仓价、平仓价、数量、杠杆五个输入，答三件事——平在这个价赚或亏多少（含开平手续费，另给保证金回报率）、预估强平价、保本价。打开时由调用方带入当前价格、杠杆、数量与费率，不用从头手填。PositionCalculator 是弹窗，PositionCalculatorPanel 是可内嵌的主体。',
    exports: ['PositionCalculator', 'PositionCalculatorPanel'],
    propParts: [{ part: 'PositionCalculatorPanel' }, { part: 'PositionCalculator' }],
    states: [
      '没填平仓价：盈亏与回报率写「—」，强平价与保本价照算。',
      '没给 maintenanceMarginRate，或多头不加杠杆：强平价写「—」。',
    ],
    donts: ['不要拿它下单，它只算数；下单用 OrderTicket。', '强平价是近似，标着「预估」。'],
    composition:
      'PositionCalculator\n  Dialog · DialogHeader · DialogTitle\n  PositionCalculatorPanel\n    SideSwitch · 开仓价 · 平仓价 · 数量 · 杠杆\n    读数（dl）',
    keys: [
      ['Tab', '方向、开仓价、平仓价、数量、杠杆，依次走'],
      ['Esc', '关掉弹窗'],
    ],
  },
  {
    id: 'panel-tabs',
    group: 'blocks',
    cardHeight: 150,
    title: 'PanelTabs 面板页签组',
    summary:
      '一个面板格子里叠几个组件，各一个页签（照 OKX 交易页每个面板顶上的页签栏，2026-11-19 实测）：文字页签、当前页签底下一道线；悬停或聚焦页签出「×」移除；末尾「+」打开添加组件；放不下的收进「…」下拉且当前页签始终可见；栏右端是这个面板自己的动作（设置、浮窗）。拖动或 Alt+方向键排序，拖出去的页签带 PANEL_TAB_MIME，跨面板的落点由宿主接。智能的部分：每个页签声明自己的 kind 与 tools，栏上只显示当前页签的工具（K 线是品种、周期、指标、画线；表是筛选、列、导出），切页签工具跟着换；一行放不下时工具落到第二行，页签不被挤掉；「+」把当前页签的 kind 带给宿主，目录按它推荐；页签可带状态点与当前对象。与 PanelFrame（一个面板一个固定标题）并存，两种做法都支持。宿主给数据与回调。',
    exports: ['PanelTabs', 'PANEL_TAB_MIME'],
    propParts: [{ part: 'PanelTabs' }],
    states: [
      '当前页签有 tools：画在页签右边、一道竖线隔开；没有 tools 的页签不留空位。',
      '页签加工具一行放不下：工具落到第二行（data-stacked），页签用整行；宽度够了再回到一行。',
      '当前页签有 context：名字后面淡一档写当前对象（BTCUSDT · 15m）；没选中的页签不写。',
      'status：名字前一个小点，live 绿、stale 琥珀、error 红，读屏名取 labels.status。',
      '放得下：全部页签在栏上。',
      '放不下：末尾的页签收进「…」下拉；当前页签在被收起的一段时，与最后一个看得见的换位。',
      'closable=false 或没给 onClose：这个页签没有「×」，Delete 也不动它。',
      '没给 onAdd：不画「+」。',
      '拖到另一个页签上：那个页签左边出一道竖线，松手换到它的位置。',
    ],
    donts: [
      '面板里只有一个组件、也不让用户加时，用 PanelFrame 的固定标题，不要摆一个只有一项的页签栏。',
      '页签名不要超过四五个字；放不下靠「…」，不要截断成看不懂的半截。',
      '顶层的工作区切换用 WorkspaceTabs，不是它。',
    ],
    composition:
      'PanelTabs\n  role=tablist · 页签（状态点 · 图标 · 名字 · 当前对象 · 角标）· 「×」\n  DropdownMenu（「…」）\n  「+」\n  当前页签的 tools（role=group，放不下落到第二行）\n  actions（宿主给的按钮）',
    keys: [
      ['← → Home End', '在页签间移焦点'],
      ['Enter / 空格', '切到聚焦的页签'],
      ['Delete / Backspace', '移除聚焦的页签，焦点落到相邻的页签'],
      ['Alt + ← →', '把聚焦的页签往前 / 往后挪一位'],
    ],
  },
  {
    id: 'notification-center',
    group: 'blocks',
    cardHeight: 360,
    title: 'NotificationCenter 通知中心',
    summary: '按宿主分组展示通知，筛选未读，展开详情，单条或批量标记已读。展开与已读互相独立。',
    exports: ['NotificationCenter'],
    propParts: [{ part: 'NotificationCenter', note: '每条有独立 ID。调用方负责存储已读状态。' }],
    states: ['没有通知与没有未读使用不同文案。', '没有未读时禁用全部标为已读。'],
    donts: ['已读不确认告警，也不执行通知里的操作。'],
    composition: 'NotificationCenter\n  ToggleGroup + Button + Collapsible',
    keys: [['Enter / Space', '展开详情或执行聚焦的已读操作']],
  },
  {
    id: 'workspace-library',
    group: 'blocks',
    cardHeight: 680,
    title: 'WorkspaceLibrary 工作区模板与面板目录',
    summary:
      '在模板里搜工具名，按类别与收藏筛选，用分格坐标画缩略图。面板目录传 preview 后先选中预览，再确认添加。分类数按当前搜索结果算。',
    exports: ['WorkspaceLibrary'],
    propParts: [{ part: 'WorkspaceLibrary', note: '收藏、最近使用与真实预览由宿主传入。' }],
    states: [
      '类别多选取并集。切换视图时保留筛选。',
      '未连接时预览显示空态，已添加或不可用的项不能重复添加。',
      '搜不到时清除筛选回到全部。',
    ],
    donts: ['不编热度和行情。需要直接点卡片增删或拖出时用 ComponentCatalog。'],
    composition: 'WorkspaceLibrary\n  Input + Select + ToggleGroup\n  分类 + 缩略图或列表 + 预览',
    keys: [
      ['/', '聚焦搜索'],
      ['方向键', '在卡片间移动'],
      ['Enter', '选模板或预览面板'],
      ['Esc', '请求关闭宿主对话框'],
    ],
  },
  {
    id: 'component-catalog',
    group: 'blocks',
    cardHeight: 620,
    title: 'ComponentCatalog 添加组件',
    summary:
      'PanelTabs 的「+」打开的目录（照 OKX 的「添加组件」抽屉，2026-11-19 实测）：标题与「重置布局」、一句说明、搜索框、类别页签，下面按类别分组的卡片，每张一个缩略图加名字；已在工作区里的打勾，当前品种用不了的置灰并写明原因；卡片可拖（带 CATALOG_ITEM_MIME）。variant="menu"（2026-11-26，OKX 页签栏「+」垂下来的清单）是紧凑样式：没有标题、搜索与类别页签，每类一个可折叠标题，每行名字加右边的「+」，已添加的与不可用的置灰、悬停或聚焦时用提示说明原因（已添加写 labels.inUse，不可用写条目自带的 unavailable）。我们加的：搜索（名字与别名）、最前面一组「推荐」：宿主按当前品种与市场包标 recommended，或组件自己声明 pairsWith（适合放在哪种组件旁边），传入 context（当前页签的 kind）后自动推荐，已在用的不再推荐。点卡片回调 onToggle（加或移除）。没给缩略图时按 kind 画一张示意。只是目录本身，放进 Sheet 还是侧栏由宿主定。',
    exports: ['ComponentCatalog', 'CATALOG_ITEM_MIME', 'groupCatalog'],
    propParts: [{ part: 'ComponentCatalog' }],
    states: [
      'variant="menu"：每类一个标题按钮（aria-expanded），点开合；行是名字加「+」，点一行只添加（onToggle(id, true)）；灰的行点了没反应，悬停与键盘聚焦都出提示。',
      '没搜索、没选类别：先「推荐」一组，再按类别各一组；推荐过的不在类别里重复出现。',
      '选了类别：只看这一类，没有「推荐」。',
      '在搜索：按名字与别名筛，不分「推荐」；搜不到写 labels.empty。',
      '已在工作区：缩略图上盖一层并打勾，名字加粗，aria-pressed=true；再点是移除。',
      '用不了：整张置灰、不可拖、点了不回调，名字下面写原因。',
    ],
    donts: [
      '缩略图是示意，不要拿它当真实数据的预览；要真截图由宿主经 thumbnails 传。',
      '不要把「用不了」的项直接藏掉：留着并写原因，用户才知道有这个组件、为什么现在加不了。',
      '「重置布局」是不可撤的，宿主要自己再确认一次（HoldToConfirm 或对话框）。',
      'menu 样式不要塞缩略图与搜索：要那些用抽屉样式；menu 里组件超过三十个就该换抽屉。',
    ],
    composition:
      'ComponentCatalog\n  标题 · Button（重置布局）\n  Input（搜索）\n  Tabs · TabsList line（类别）\n  分组 · 卡片（button aria-pressed：缩略图 · 名字 · 原因）',
    keys: [
      ['Tab', '搜索框、类别页签、各卡片，依次走；menu 样式是各分组标题与各行'],
      ['← →', '在类别页签间移动'],
      ['Enter / 空格', '在卡片上加进工作区或移除；menu 样式里在分组标题上开合、在行上添加（灰的行只出提示）'],
    ],
  },
  {
    id: 'strategy-launcher',
    group: 'blocks',
    cardHeight: 420,
    title: 'StrategyLauncher 策略入口',
    summary:
      '一列策略与工具的入口卡（照 OKX 永续页的「工具」组件，2026-11-26 实测）：顶上一条可关的风险提示（文字由调用方给，点关闭钮收起并回调），下面每张卡是图标、名字、可选的「新」角标、标签串（默认用「 / 」连成一行，tagStyle="chips" 画成小标签）、右箭头。点卡回调 onOpen(id)。件只列入口，入口指向什么（下单策略、运行中心、信号）由宿主定，包里不带任何策略。',
    exports: ['StrategyLauncher'],
    propParts: [
      {
        part: 'StrategyLauncher',
        note: 'entries 是 { id, name, icon?, isNew?, tags? }[]；labels 必填：整件的读屏名、关闭钮的读屏名、角标文字。notice 不给就没有提示条。',
      },
    ],
    states: [
      '有 notice：顶上一条 warn 语气的提示条，右上角关闭钮；关了就不再画（件内记住，同时回调 onNoticeDismiss）。',
      '卡悬停：底色提亮、箭头变主文字色；键盘聚焦画内缩焦点环。',
      '带 isNew：名字后面一个 ok 语气的小角标。',
      '没有 icon 的卡：不留图标位，文字顶到左边。',
    ],
    donts: [
      '不要把风险提示写在卡里：它在整列顶上，关掉以后不再回来。',
      '不要每张卡写超过四个标签：一行放不下就是写多了。',
      '不要在包里放策略名单：入口全由宿主传。',
    ],
    composition:
      'StrategyLauncher section[aria-label]\n  Alert（warn，role=note）：图标 · 说明 · 关闭钮\n  ul > li > button 卡：图标块 · 名字 + 角标 · 标签串 | 右箭头',
    keys: [
      ['Tab', '关闭钮、各张卡，依次走'],
      ['Enter / 空格', '打开聚焦的卡；在关闭钮上收起提示'],
    ],
  },
  {
    id: 'floating-window',
    group: 'blocks',
    cardHeight: 300,
    title: 'FloatingWindow 悬浮窗',
    summary:
      '把任意子树放进一个置顶的小窗（照 OKX 下单面板的「在悬浮窗中交易」，2026-11-26 实测）：浏览器有 Document Picture-in-Picture（Chrome / Edge 116+）时开真窗口，开窗时复制当前文档的样式表、根元素的 data-theme 与正文底色字色；没有时退成页内可拖的浮层（popover 顶层，标题栏拖动或方向键移动，关闭钮与 Esc 关）。受控：open 与 onClose，配 useFloatingWindow。子树始终渲染进同一个 host 元素、换窗只搬这个元素，所以输入的半截字、滚动位置、组件状态都不丢；关窗回到原处。',
    exports: ['FloatingWindow', 'useFloatingWindow', 'isFloatingWindowSupported'],
    propParts: [
      {
        part: 'FloatingWindow',
        note: 'open 受控，用户关窗时回调 onClose，宿主再把 open 设回 false。placeholder 画在原位（窗开着时）。width / height 只在开窗那一刻读。inPageOnly 强制只用页内浮层。',
      },
      {
        part: 'useFloatingWindow(initialOpen?)',
        symbol: 'useFloatingWindow',
        note: '返回 { open, supported, show, hide, toggle, props }；props 直接展开到 FloatingWindow 上。',
      },
      {
        part: 'isFloatingWindowSupported()',
        symbol: 'isFloatingWindowSupported',
        note: '浏览器现在能不能开真 PiP 窗（每次调用时现读）。',
      },
    ],
    states: [
      '关着：子树在原处，不画占位。',
      '开着、浏览器有 PiP：先在原处，窗一开成功就搬进小窗，原位画 placeholder。',
      '开着、没有 PiP（或开窗被拒：没有刚操作过、已有一个窗）：搬进页内浮层，默认贴右下角 16px，拖过之后用 left / top。',
      '用户关 PiP 窗、点浮层的关闭钮或在浮层里按 Esc：回调 onClose；宿主设回 open=false，子树回到原处，状态还在。',
      '主文档切主题：PiP 窗的 data-theme 等根属性跟着同步。',
    ],
    donts: [
      '不要用 key 或条件渲染在窗内外各放一份：子树只传一份，件自己搬 DOM，状态才不丢。',
      '不要在没有用户操作的时候把 open 设成 true：PiP 要用户刚点过，否则被拒、退到页内浮层。',
      '开窗之后新加的样式表（懒加载的 CSS）不会跟过去；要用到的样式先在开窗前载入。',
    ],
    composition:
      'FloatingWindow\n  slot（关着时子树的家）· placeholder（窗开着时）\n  页内浮层（popover=manual，role=dialog）：标题栏把手 button · 关闭钮 · 内容区\n  host（子树的容器，在 slot、浮层内容区、PiP 窗 body 之间被搬动）',
    keys: [
      ['Tab', '到页内浮层的标题栏把手、关闭钮与子树里的控件'],
      ['← ↑ → ↓', '焦点在标题栏把手上，移动页内浮层 8px；按住 Shift 32px'],
      ['Esc', '焦点在页内浮层里，关窗（onClose）'],
    ],
  },
  {
    id: 'order-book',
    group: 'blocks',
    cardHeight: 520,
    title: 'OrderBook 订单簿',
    summary:
      '买卖挂单的阶梯：买卖并列（卖在上买在下，中间一行是最新价与价差）、只看买、只看卖三种模式；档位按 tick 合并（选项由调用方给，合并在 model 里按整数算：买盘向下取整、卖盘向上取整，同档的量十进制精确相加，不会出现 0.30000000000000004）；每行底下一条累计量深度条；底部买卖占比条（买量 /（买 + 卖），保留一位小数，两个数相加恒为 100）；点一行回调 onPriceSelect(价, 买或卖)，下单面板拿去回填价格，件不认下单面板。变了量的档位闪一下涨跌色（共用层 live.ts）。只吃 props，快照与增量由调用方合并好整份传，不连交易所。',
    exports: ['OrderBook'],
    propParts: [
      {
        part: 'OrderBook',
        note: 'priceDecimals / sizeDecimals 由调用方按品种给，价格与数量按它换成整数再算。模式与档位都可受控（mode / tick）也可不受控（defaultMode / defaultTick）。',
      },
    ],
    states: [
      '买卖并列：卖盘最远的在上、最优价贴着中间行，买盘最优价紧接在下；每侧 depth 行（默认 10）。',
      '只看买 / 只看卖：行数翻倍，中间行贴着那一侧的最优价；底部占比仍只数并列模式能看到的前 depth 行，数不随模式跳。',
      '合并档位：切到 0.5 时卖盘价都是 0.5 的整数倍（向上取整），买盘向下取整；行数随之变少。',
      '深度条：这一行累计量占显示行里最大累计量的比例，买盘走涨色、卖盘走跌色。',
      '占比条：买占比与卖占比各占条宽的一部分，写一位小数；买卖都没有量时不画。',
      '没给 onPriceSelect：行不是按钮，不可点。没有任何档位：画 labels.empty。',
    ],
    donts: [
      '不要在件里拼价格字符串或做数量加法：合并、累计、占比都用 model 的整数算法，要换写法传 formatPrice / formatSize。',
      '不要把增量一条条塞进来：调用方先合并成当前整簿再传，量为 0 的档就是已经撤光。',
      '点价回调只说「点了哪个价、哪一侧」，不要在回调里假设这是买单还是卖单：点卖盘可以是想买（吃单）也可以是想挂卖。',
    ],
    composition:
      'OrderBook\n  ToggleGroup（模式）· ToggleGroup（合并档位）\n  列头（价格 | 数量 | 累计）\n  卖盘 list：行（深度条 + 价 + 量 + 累计）\n  中间行：FlashPrice（最新价）· 价差\n  买盘 list：行\n  占比条（买 | 卖）',
    keys: [
      ['Tab', '在模式、档位切换与可点的行之间走'],
      ['Enter / 空格', '点选聚焦的行（回调 onPriceSelect）'],
    ],
  },
  {
    id: 'depth-chart',
    group: 'blocks',
    cardHeight: 380,
    title: 'DepthChart 深度图',
    summary:
      '买卖累计量的阶梯面积图：买盘在中间价左边、卖盘在右边，中间价一条虚线分界，买卖价差处留空。可用 rangePct 把横轴限制在中间价上下各 x%（深处的大单不再把图压扁，纵轴跟着重新取整）。悬停读价格、累计量与距中间价的百分比（带符号），读数框贴着光标，靠右时翻到左边；键盘聚焦后左右方向键一档一档走，Esc 清掉。累计量按整数算，档位次序不限。只吃 props。',
    exports: ['DepthChart'],
    propParts: [
      { part: 'DepthChart', note: '档位与 OrderBook 同一个形状（{ price, size }），同一份数据可以喂两个件。' },
    ],
    states: [
      '图表契约（#291）三种状态：盖在绘图区上，网格照画、不画面积；不给 emptyText 时没档位照旧写 labels.empty 一行。height="fill" 时按外框三档：<160px 不写中间价字，<50px 只画面积（不画轴字、右侧不留轴宽）。',
      '纵轴字留白默认 56px，最长的刻度字放不下（量上亿）就按字宽加宽，不截字；横轴价格字按绘图区宽度每「最长价格字 + 16px」放一个（2 到 5 个），8 位小数的币价在窄图里不叠字；中间价离左右边不到 15% 就靠那一边对齐。',
      '不接：十字线联动与标注轨道（横轴是价格不是时刻）、提示框模式（同一价位只有一侧有量）、缺数据画法（量为 0 的档当没有）、图例（两侧靠中间价虚线、颜色与提示框里的「买盘 / 卖盘」）、阈值（纵轴是累计量；价位标记要竖线，待定）。',
      '默认：横轴是最远买价到最远卖价，纵轴取到刚好放下最大累计量的整齐刻度。',
      'rangePct：横轴限制在中间价 ±x%，范围外的档不画，纵轴最大值按范围内的重算。',
      '悬停 / 方向键：十字线、曲线上的圆点与读数框（价格、累计量、距中间价）；读屏从 role=status 读同一句。',
      '只有一侧或一档：横轴留一点宽度，不会宽为 0；一侧都没有写 labels.empty。',
    ],
    donts: [
      '不要在件外把档位累加成累计量再传：传原始档位，累计在 model 里按整数算。',
      '不要用它读精确的下单价：读数落在鼠标位置的价上，要点价下单用 OrderBook 的 onPriceSelect。',
      'rangePct 要选合理：太小买卖两侧都画不出来，写 labels.empty 之外不会补假数据。',
    ],
    composition:
      'DepthChart\n  plot（role=group，可聚焦）\n    svg：网格 · 买卖面积与描边 · 中间价虚线\n    纵轴刻度 · 中间价标注\n    十字线 · 圆点 · LcdTooltip（读数）\n  横轴价格\n  role=status 读数（视觉隐藏）',
    keys: [
      ['← →', '读数在档位价上一档一档走（先聚焦图）'],
      ['Esc', '清掉读数'],
    ],
  },
  {
    id: 'trade-tape',
    group: 'blocks',
    cardHeight: 520,
    title: 'TradeTape 成交明细',
    summary:
      '最近的成交：时间、价格（按主动方向着涨跌色：主动买走涨色、主动卖走跌色）、数量。新成交从顶上滑入并带蓝线高亮一阵（共用层 live.ts），首次渲染的不闪；大单阈值 largeSize 由调用方传，量不小于它的行整行淡底加粗；aggregate 把紧挨着的同价同方向成交并成一行，右边写笔数（×3），量十进制精确相加，聚合行取最老那笔的 id 当标识，并进新成交时不会再当新行进场一次。只留最近 maxRows 行。只吃 props，调用方把增量并进列表、按从新到旧整份传。',
    exports: ['TradeTape'],
    propParts: [
      { part: 'TradeTape', note: 'trades 从新到旧，id 要稳定；时间默认写 UTC 的时分秒，要本地时区传 formatTime。' },
    ],
    states: [
      '逐笔：一笔一行。聚合：只并紧挨着、同价、同方向的成交，夹了别的价或方向就断开，次序不变。',
      '大单：量不小于 largeSize（聚合行按合计量比）整行淡底、数量加粗，读屏多读一句 labels.large。',
      '新成交：从顶上滑入，蓝线高亮约 1.2 秒；没有成交写 labels.empty。',
    ],
    donts: [
      '不要靠颜色单独表达方向：件里已经带了读屏用的「主动买 / 主动卖」文字，自己换版式时保留它。',
      '成交号要稳定且唯一：用数组下标当 id，每来一笔所有行都会被当成新行高亮。',
      '不要在这里存历史：只留最近 maxRows 行，更早的走调用方的历史查询。',
    ],
    composition: 'TradeTape\n  列头（时间 | 价格 | 数量）\n  list：行（时间 · 价格 · ×n 徽标 + 数量）',
    keys: [],
  },
  {
    id: 'text-reveal',
    group: 'motion',
    cardHeight: 520,
    title: 'TextReveal 文字进场',
    summary:
      '文字一块一块进场：整段、按行、按词或按字，从上下左右某一侧来，可带一点模糊与缩放，按顺序、从中间向外或从两头向中间错峰。SmoothUI 的 17 个文字进场原件（blur-out-up、bottom-up-letters、per-word-crossfade、soft-blur-in、stagger-from-center、mask-reveal-up 等）是同一个机制的不同参数，这里合成一个件：preset 取原件的参数，再改任一项就是自己的变体。新闻标题进场、结论句出现都用它。',
    exports: ['TextReveal', 'TEXT_REVEAL_PRESETS', 'TEXT_REVEAL_EASES'],
    propParts: [
      {
        part: 'TextReveal',
        note: '读屏读完整的句子（sr-only 副本），逐块的字是 aria-hidden。by="all" 时整段就是一块，不拆。',
      },
      {
        part: 'TEXT_REVEAL_PRESETS',
        note: '17 个原件的参数表，键是原件名（短横线小写）；值只有时长、位移、模糊、缩放这些数，直接来自原件。',
      },
      {
        part: 'TEXT_REVEAL_EASES',
        note: '原件用到的六条三次贝塞尔缓动：out、steep、tv、calm、soft、overshoot（过冲）。',
      },
    ],
    states: [
      '进场前：每块透明，按 from 偏到一侧，带 blur 与 scale 的起点。',
      '播放中：每块按 stagger 与 order 的次序到位，到位后不再动。',
      'triggerOnView 且还没滚进视口：保持进场前的样子，进视口才播。',
      'replayKey 变了：从头再播一遍。',
    ],
    donts: [
      '不要给整页的表格或长段落按字进场：按字适合 40px 以上的短标题，长文用 by="word" 或 by="line"。',
      '不要在行情刷新时反复用：它是出现一次的进场，数据变化用 TextMorph 或 RollingText。',
    ],
    composition: 'TextReveal\n  span.sr-only（整句）\n  motion.span（逐块，aria-hidden）',
    keys: [],
  },
  {
    id: 'text-swap',
    group: 'motion',
    cardHeight: 430,
    title: 'TextSwap 文字换句',
    summary:
      '一句话换成下一句：旧的出、新的进。fade-through（Material 淡入淡出）、axis-x（向左滑出、从右滑入）、axis-z（缩放与景深）、word-cut（逐词硬切的阶梯）、slide-right（整句从左滑入、词依次显现）五种换法，对应 SmoothUI 的 fade-through、shared-axis-x/y/z、short-slide-right。自己轮播，或给 index 由外面控制（切换视图时让标签跟着换）。',
    exports: ['TextSwap'],
    propParts: [{ part: 'TextSwap', note: '外层是 aria-live=polite，换句时读屏播报新句。给了 index 就不再自己轮播。' }],
    states: [
      '没给 index：每 interval 毫秒换到下一句，循环。',
      '给了 index：只跟着 index 换，interval 不起作用。',
      'interval 为 0 或只有一句：不换。',
    ],
    donts: [
      '不要用它显示价格这类每秒都在变的数字：aria-live 会不停播报，数字用 RollingText 或 TextMorph。',
      '不要放很长的句子：换句期间会按最宽的一句撑开，长短差得多时版面会跳。',
    ],
    composition: 'TextSwap\n  AnimatePresence\n    motion.span（当前这一句，按 key 换）',
    keys: [],
  },
  {
    id: 'word-build',
    group: 'motion',
    cardHeight: 220,
    title: 'WordBuild 逐词搭句',
    summary:
      '一句话一个词一个词地搭起来，停一会儿，整句退场，再搭下一句。from="right" 是新词从右边进来、把一行推到居中（SmoothUI kinetic-center-build）；from="top" 是新词从上方落下、叠成一列（short-slide-down）。适合一句话的市场摘要、AI 的一行结论。',
    exports: ['WordBuild'],
    propParts: [{ part: 'WordBuild', note: '外层是 aria-live=polite；读屏读到的是已经出现的词。' }],
    states: [
      '搭建中：每隔 wordInterval 毫秒多出一个词。',
      '搭好：停 hold 毫秒。',
      '退场：整句淡出并略位移，然后换下一句；只有一句时搭好就停住。',
    ],
    donts: ['不要用来显示需要一眼读完的关键数据：词是慢慢出现的，读完整句要等。'],
    composition: 'WordBuild\n  AnimatePresence\n    motion.span（一个词）',
    keys: [],
  },
  {
    id: 'typewriter-text',
    group: 'motion',
    cardHeight: 200,
    title: 'TypewriterText 打字机',
    summary:
      '一个字一个字地打出来，可以带光标、循环。文字变长（新文字以已打出的部分开头）时接着往下打，不从头重来，所以流式追加的 AI 回复和交易建议可以直接把累积的文字传进来。读屏读完整的句子，不读打到一半的字。',
    exports: ['TypewriterText'],
    propParts: [
      { part: 'TypewriterText', note: '整句放在 sr-only 里，打字的过程是 aria-hidden，读屏不会读到半句话。' },
    ],
    states: [
      '打字中：根上有 data-typing。',
      '打完：触发一次 onComplete（循环时不触发）；loop 为真则停 1 秒后重打。',
      '文字被换成别的（不是追加）：从头打。',
    ],
    donts: ['不要用它显示用户必须马上读到的告警：先出整句，再决定要不要动画。'],
    composition: 'TypewriterText\n  span.sr-only\n  span（已打出的字，aria-hidden）\n  span.k-tw-caret（caret 时）',
    keys: [],
  },
  {
    id: 'scramble-text',
    group: 'motion',
    cardHeight: 300,
    title: 'ScrambleText 乱码解码',
    summary:
      '文字先乱成随机字符再落回真字：trigger="hover" 在悬停或键盘聚焦时扰一次（SmoothUI scramble-hover）；trigger="change" 在文字变了时扰一次，代码、价格换了用它。数字只换成数字、字母只换成字母、标点不动，宽度跟着原字走；settle="left-to-right" 从左到右一位一位定下来，比整串一起定更好读。',
    exports: ['ScrambleText', 'scrambleFrame'],
    propParts: [
      {
        part: 'ScrambleText',
        note: '读屏读真实文字（sr-only），乱码是 aria-hidden；hover 只在有悬停的指针设备上生效。',
      },
      {
        part: 'scrambleFrame',
        note: '纯函数 (原文, 进度, settle, glyphs)：算某一刻的一帧乱码，进度越大 left-to-right 定下的位越多。',
      },
    ],
    states: [
      '静止：显示真文字。',
      '扰动中：根上有 data-scrambling，按 speed 一帧一帧换字符，duration 到了落回真字。',
      '悬停中途移开或失焦：立刻回到真字。',
    ],
    donts: [
      '不要在比例字体里扰数字：数字宽度不一样会晃，价格配等宽字体（--font-mono）。',
      '不要拿它当唯一的变化提示：涨跌另有颜色和符号。',
    ],
    composition: 'ScrambleText\n  span.sr-only\n  span（当前一帧，aria-hidden）',
    keys: [],
  },
  {
    id: 'text-morph',
    group: 'motion',
    cardHeight: 220,
    title: 'TextMorph 文字变形',
    summary:
      '把一串字变成另一串：按字（或词）对比，两边都有的沿用同一个 key、用布局动画滑到新位置，没了的缩着出去，新来的弹着进来。价格 106,977.4 变 107,011.0 时没变的位置不动；订单状态词整个换。',
    exports: ['TextMorph', 'morphTokens'],
    propParts: [
      { part: 'TextMorph', note: '完整文字放在 sr-only，逐字是 aria-hidden；根元素用 as 换成标题或段落。' },
      {
        part: 'morphTokens',
        note: '纯函数 (text, mode)：切成片并给 key，同一个字第二次出现是「字-1」，对比才能一一对上。',
      },
    ],
    states: ['文字没变：静止。', '文字变了：共有的字滑到新位置，多出的字弹入，没了的字缩出。'],
    donts: [
      '不要用在要逐位翻滚方向的数字上：涨跌方向的里程表式滚动用 RollingText。',
      '不要放整段正文：每个字一个动画节点，字多了会卡。',
    ],
    composition:
      'TextMorph\n  span.sr-only\n  motion.span（排列容器，layout）\n    motion.span（一个字或词，aria-hidden）',
    keys: [],
  },
  {
    id: 'shine-text',
    group: 'motion',
    cardHeight: 150,
    title: 'ShineText 流光文字',
    summary:
      '一道高光循环扫过文字：背景渐变裁进字形，再平移。AI 在分析、数据在加载这类「进行中」的文字用它；底色默认次要文字色，高光默认主文字色，都可传 token。',
    exports: ['ShineText'],
    propParts: [{ part: 'ShineText', note: '就是一个 span；文字对读屏照常可读。' }],
    states: ['一直循环：每次扫过 duration 秒，之间停 repeatDelay 秒。'],
    donts: ['不要给已经完成的状态用：流光表示「还在进行」，完成了就换成普通文字。'],
    composition: 'ShineText\n  motion.span（背景渐变裁到字形）',
    keys: [],
  },
  {
    id: 'wave-text',
    group: 'motion',
    cardHeight: 150,
    title: 'WaveText 波浪文字',
    summary:
      '每个字依次上下起伏，一道波在文字里循环走，表示「正在实时」。起伏高度、一个周期的时长、字与字的间隔都可调。',
    exports: ['WaveText'],
    propParts: [{ part: 'WaveText', note: '整句放在 sr-only，逐字是 aria-hidden。' }],
    states: ['一直循环，没有静止态。'],
    donts: ['不要放在密集的表格里：一整屏的字都在起伏会盖过数据本身。'],
    composition: 'WaveText\n  span.sr-only\n  motion.span（一个字，aria-hidden）',
    keys: [],
  },
  {
    id: 'scroll-reveal-paragraph',
    group: 'motion',
    cardHeight: 300,
    title: 'ScrollRevealParagraph 滚动逐词点亮',
    summary:
      '一段话随滚动一个词一个词地亮起来：每个词叠两层，底层是暗字，上层按滚动进度的一小段从 0 渐到 1。适合长篇研报摘要、说明页的导读。在某个滚动容器里滚时传 container。',
    exports: ['ScrollRevealParagraph'],
    propParts: [{ part: 'ScrollRevealParagraph', note: '整段放在 sr-only，读屏读到全文，与滚动位置无关。' }],
    states: ['还没滚到：全是暗字。', '滚动中：按进度从前往后逐词变亮。', '滚过：全文亮着。'],
    donts: ['不要用在需要一眼读完的重点：未点亮的暗字对比度低。'],
    composition: 'ScrollRevealParagraph\n  p\n    span.sr-only\n    span（一个词：暗字 + 亮字叠层，aria-hidden）',
    keys: [],
  },
  {
    id: 'kinetic-type-scroll',
    group: 'motion',
    cardHeight: 300,
    title: 'KineticTypeScroll 滚动波浪排版',
    summary:
      '随滚动，一道「波」从第一个词走到最后一个词：波峰上的词放大、拉开字距、上浮、变亮，过了就回落；字体是可变字体时还能随之变粗（给 weightRange）。标题与分段大字用。',
    exports: ['KineticTypeScroll'],
    propParts: [
      {
        part: 'KineticTypeScroll',
        note: '整句放在 sr-only，逐词是 aria-hidden。字重默认不动，给了 weightRange 才随波变化（需要可变字体）。',
      },
    ],
    states: [
      '没滚到：所有词在静止值（略小、略暗）。',
      '滚动中：波峰处的词到峰值，前后的词按距离过渡。',
      '滚过：回到静止值。',
    ],
    donts: ['不要用在正文：字距与大小在变，正文阅读会被打断。'],
    composition: 'KineticTypeScroll\n  div\n    span.sr-only\n    motion.span（一个词，aria-hidden）',
    keys: [],
  },
  {
    id: 'perspective-text-3d',
    group: 'motion',
    cardHeight: 300,
    title: 'PerspectiveText3D 景深文字',
    summary:
      '文字摆在一个 3D 平面上，词或行沿 Z 轴错开深度；整个平面随滚动进度、指针位置倾斜（driver），或固定一个角度。大标题的装饰。',
    exports: ['PerspectiveText3D', 'splitDepthSegments'],
    propParts: [
      { part: 'PerspectiveText3D', note: '整句放在 sr-only，各段是 aria-hidden；children 与 text 二选一。' },
      { part: 'splitDepthSegments', note: '纯函数 (内容, split)：按词或按换行切成要错开深度的段。' },
    ],
    states: [
      'static：固定倾斜 rotateX、rotateY。',
      'pointer：随指针在上面的位置倾斜，移开回正。',
      'scroll：随滚动进度在 ±rotate 之间倾斜。',
    ],
    donts: ['不要用在小字号或表格里：透视会让小字发虚。'],
    composition:
      'PerspectiveText3D\n  div（perspective）\n    span.sr-only\n    motion.div（preserve-3d，倾斜）\n      div（一段，translateZ，aria-hidden）',
    keys: [],
  },
  {
    id: 'gravity-letters',
    group: 'motion',
    cardHeight: 360,
    title: 'GravityLetters 重力掉字',
    summary:
      '文字的每个字被放开后受重力掉到容器底、弹几下、静下来；再触发就被弹簧拉回原位。物理（掉落与回位）是纯函数。用于空状态、熔断提示这类带一点玩笑的场合。',
    exports: ['GravityLetters'],
    propParts: [
      {
        part: 'GravityLetters',
        note: 'trigger 为 click 时根是 role=button，aria-pressed 表示是否已掉下；整句放在 sr-only。可以用 collapsed 受控。',
      },
    ],
    states: [
      '静止：字排在原位。',
      '掉落：按 stagger 一个个放开，落地后反弹、摩擦，静止。',
      '回位：弹簧把每个字拉回原位。',
    ],
    donts: ['不要用在需要读的警告上：字掉下去后就读不了了，警告用 Alert。'],
    composition:
      'GravityLetters\n  div（容器）\n    span.sr-only\n    div（隐藏的测量层）\n    div（可见层，每个字绝对定位）',
    keys: [
      ['Enter / Space', 'trigger 为 click 时掉下或收回'],
      ['Tab', 'hover 与 click 时可聚焦；hover 时聚焦即掉下，失焦收回'],
    ],
  },
  {
    id: 'ransom-note',
    group: 'motion',
    cardHeight: 220,
    title: 'RansomNote 剪报勒索信',
    summary:
      '文字像从报纸上剪下的纸片：每个字有自己的字体、底色、倾斜与大小，由种子决定（同种子同文字同排布）；可以飞进来拼好，或一直轻轻抖。纯装饰，与交易数据无关，给空状态和品牌页用；纸色与字体都取我们的 token。',
    exports: ['RansomNote', 'createSeededRandom', 'ransomScraps'],
    propParts: [
      { part: 'RansomNote', note: '整句放在 sr-only，纸片是 aria-hidden。' },
      { part: 'createSeededRandom', note: '纯函数 (seed)：返回一个同种子同序列的随机数函数（mulberry32）。' },
      {
        part: 'ransomScraps',
        note: '纯函数 (文字, 种子, 强度, 角度, 字体, 纸色)：算每张纸片的字体、底色、倾斜、大小与进场偏移。',
      },
    ],
    states: ['assemble：纸片从随机的位置与角度飞来拼好。', 'jitter：纸片在原位轻轻抖。', 'none：静止。'],
    donts: ['不要放数据或需要认真读的内容：纸片的字体和倾斜是故意不统一的。'],
    composition: 'RansomNote\n  div\n    span.sr-only\n    div（aria-hidden）\n      motion.span（一张纸片）',
    keys: [],
  },
  // ---- AI 组：对话、推理、工具调用、审批、来源（多数改自 SmoothUI，MIT） ----
  {
    id: 'ai-conversation',
    group: 'ai',
    cardHeight: 640,
    title: 'AiConversation 对话容器',
    summary:
      '对话的滚动容器：只在读者本来就贴着底部时才跟着往下，往上翻读东西时不拽人；不再跟时冒出「回到最新」药丸。页上是一整段交易助手的演示：问「600519 今天为什么跌」→ 推理 → 调工具 → 带来源的回答 → 一条减仓建议进审批。改自 SmoothUI。',
    exports: ['AiConversation'],
    propParts: [
      {
        part: 'AiConversation',
        note: 'role=log，读屏名取 label；contentKey 变了（消息数或流式文字长度）且读者在底部时跟随。',
      },
    ],
    states: [
      '贴着底部：内容长高时即时滚到底（不用平滑，平滑滚动途中会把「贴底」误判成「已离开」）。',
      '离开底部：冒出药丸，点击平滑滚回。',
    ],
    donts: ['不要在读者往上翻时把他拽回底部。', 'label 与 jumpLabel 必传。'],
    composition: 'AiConversation\n  div role=log（滚动区，可聚焦）\n  button（回到最新药丸，离底时出现）',
    keys: [
      ['Tab', '聚焦滚动区'],
      ['方向键 / PageUp / PageDown', '滚动'],
    ],
  },
  {
    id: 'ai-message',
    group: 'ai',
    cardHeight: 320,
    title: 'AiMessage 对话消息',
    summary:
      '一条消息：气泡加不碍事的动作（复制、重试、赞踩）。动作从气泡自己的边上滑出来，悬停与键盘聚焦都显出，始终挂着只是淡掉，所以行高不跳。助手自带卡片的回合关掉气泡。改自 SmoothUI。',
    exports: ['AiMessage'],
    propParts: [{ part: 'AiMessage', note: '动作按钮用我们的 Button 图标款；哪个动作有 labels 里的名字才画哪个。' }],
    states: [
      '用户 / 助手：气泡朝向与底色不同。',
      '悬停或聚焦：动作滑出；复制后图标换成对勾并弹一下。',
      '赞踩只在助手消息上。',
    ],
    donts: ['别给自己的消息画赞踩。', '助手回合里有推理、工具、diff 卡片时用 bubble={false}。'],
    composition: 'AiMessage\n  div（avatar）\n  div（气泡）\n  div（时间戳 + 动作按钮）',
    keys: [
      ['Tab', '进入消息后依次聚焦各动作（聚焦时动作显出）'],
      ['Enter / Space', '触发动作'],
    ],
  },
  {
    id: 'ai-response',
    group: 'ai',
    cardHeight: 180,
    title: 'AiResponse 流式回答',
    summary:
      '流式的助手文字：词到了才进场（淡入、去模糊、上移 2px），不是定时器逐字打；正文里的 [n] 换成行内引用小标，直接用 WebSearchCitation。切词用 Intl.Segmenter，中文也一词一词进。改自 SmoothUI。',
    exports: ['AiResponse'],
    propParts: [{ part: 'AiResponse', note: 'text 随流增长重新传入；citations 里没有的 [n] 保持普通文字。' }],
    states: [
      '流式中：末尾有明灭的光标。',
      '新来的词进场，已画出的词不再动。',
      '引用：悬停停一会儿或聚焦弹出站名、标题、摘要。',
    ],
    donts: [
      '不要自己用定时器切 text 来模拟打字：节奏要跟真实的流走。',
      'locale 不传时按页面语言切词，混排时建议显式传。',
    ],
    composition: 'AiResponse\n  p\n    span（词）\n    WebSearchCitation（引用小标）\n    span（光标）',
    keys: [['Tab', '聚焦行内引用，立即弹出预览']],
  },
  {
    id: 'markdown',
    group: 'ai',
    cardHeight: 320,
    title: 'Markdown 安全正文',
    summary:
      '模型写的话与帮助文档的正文：不渲染 HTML、不画图片（只写「[图片：说明]」）、外链只认 http(s) 并在新标签页打开，挡掉把数据带出去的路。占位符 markdownSlot(n) 的位置画调用方给的节点（引用小标）。传 resolveLink 进文档模式：标题带锚点，相对链接交给调用方。从 KATANAview 搬来。',
    exports: ['Markdown', 'renderMarkdown', 'renderDoc', 'docHeadings', 'markdownSlot'],
    propParts: [
      {
        part: 'Markdown',
        note: 'slots 按序号对应 markdownSlot(n)；超出的占位符当没有。resolveLink 与 labels 要稳定的引用，换了就重画。',
      },
    ],
    states: [
      '回话：粗体、列表、表格、代码照常画；HTML 当字、图片写说明。',
      '角标槽：占位符的位置画 slots 里的节点。',
      '文档：标题带 data-anchor；认得的相对链接点了交给 onOpenLink，不跳页；不认得的只留文字。',
    ],
    donts: [
      '用户自己打的字不要走它：原样写、保留换行就好。',
      '流式逐词进场的回答用 AiResponse；整段到齐了再用 Markdown。',
      '不要为了画图片放开限制：要图就由调用方自己渲染一个可信的件放进 slots。',
    ],
    composition: 'Markdown\n  div.k-md（innerHTML）\n    span.k-md-slot × n（portal 进 slots[n]）',
    keys: [],
  },
  {
    id: 'ai-reasoning',
    group: 'ai',
    cardHeight: 230,
    title: 'AiReasoning 推理过程',
    summary:
      '可折叠的推理过程：摘要行只在模型真在想的时候有流光；结束后停一拍自动收起并报耗时。手动开合过就不再替你决定。改自 SmoothUI。',
    exports: ['AiReasoning'],
    propParts: [{ part: 'AiReasoning', note: 'labels 三条文案必传；duration 不给就自己计时。' }],
    states: ['流式中：展开，摘要流光。', '结束：停 600ms 后收起，摘要报耗时。', '手动开合后不再自动。'],
    donts: ['流光只给「还在干活」，不要常亮。', '要展示最终回答别放在这里，用 AiResponse。'],
    composition: 'AiReasoning\n  button（展开钮 + 摘要）\n  div（推理内容，左侧竖线）',
    keys: [['Enter / Space', '展开或收起']],
  },
  {
    id: 'ai-tool-call',
    group: 'ai',
    cardHeight: 360,
    title: 'AiToolCall 工具调用',
    summary:
      '一次工具调用，默认一行：名字、右侧小注、状态环。环是一个会变脸的东西：排队呼吸、运行缺一口并转、成功画对勾、失败画叉。参数与结果展开才看。改自 SmoothUI。',
    exports: ['AiToolCall'],
    propParts: [{ part: 'AiToolCall', note: 'args 与 result 是 ReactNode，原样渲染；都没有时整行不可展开。' }],
    states: [
      'pending 排队：环呼吸。',
      'running 运行：环缺一口并匀速转。',
      'success / error：环变绿 / 红并画出对勾 / 叉。',
    ],
    donts: ['状态读屏词在 labels.status，必传，别只靠颜色。', '长结果别塞进 summary，放 result。'],
    composition: 'AiToolCall\n  button（状态环 + 名字 + 小注 + 箭头）\n  div（参数 / 结果，展开时）',
    keys: [['Enter / Space', '展开或收起详情']],
  },
  {
    id: 'ai-diff',
    group: 'ai',
    cardHeight: 360,
    title: 'AiDiff 改动对比',
    summary:
      '一份等人点头的修改：新增行从左往右擦进来，上下文行不动；接受闪一下绿，拒绝闪一下红并把各行收到零高让出版面。交易里用来展示 AI 改了哪些策略参数。改自 SmoothUI。',
    exports: ['AiDiff'],
    propParts: [
      { part: 'AiDiff', note: '只有给了 onAccept / onReject 才画对应按钮；决定后按钮收起，状态词在 role=status 里。' },
    ],
    states: [
      '待决定：标题栏 +N -M，底部两个按钮。',
      '接受：绿色一闪，写「已接受」。',
      '拒绝：红色一闪，行收起，写「已拒绝」。',
    ],
    donts: ['别用它做长文件的行级审阅：它没有折叠与跳转。', '改动要真的落地，调用方在 onAccept 里做，组件只记录决定。'],
    composition:
      'AiDiff\n  div（标题 + 增删计数）\n  div role=list（行：行号 + 符号 + 内容）\n  div（拒绝 / 接受）\n  p role=status',
    keys: [
      ['Tab', '依次聚焦拒绝、接受'],
      ['Enter / Space', '触发'],
    ],
  },
  {
    id: 'ai-approval',
    group: 'ai',
    cardHeight: 620,
    title: 'AiApproval 审批卡',
    summary:
      'Agent 动手之前摆出来的一张卡：问题、事实表（标的、方向、数量、理由）、几个选项。选中不是勾单选钮：选中的一项展开铺满，其余收没。高风险动作（真的下单）的选项带 hold，画成 HoldToConfirm，按住填满才批。改自 SmoothUI，hold 是我们加的。',
    exports: ['AiApproval'],
    propParts: [
      {
        part: 'AiApproval',
        note: 'options 里 hold 有值的项画成「按住确认」；其余是普通按钮。facts 的 tone 读 --pnl-up / --pnl-down。',
      },
    ],
    states: [
      '待决定：事实表加选项，逐个错开进场。',
      '按住确认：底色从左填满，松手退回，填满才触发 onDecide。',
      '已决定：选中项铺满，其余收没；resolvedId 可直接画成已决定。',
    ],
    donts: [
      '下单、撤单、停策略这类不可撤的动作必须给 hold，不要一次点击就批。',
      '不要把被否的选项灰着留着。',
      '一次只决定一次：决定后不能再改。',
    ],
    composition:
      'AiApproval\n  p（问题）\n  dl（事实表）\n  div（理由）\n  div role=group\n    HoldToConfirm / Button（选项）\n    div role=status（已决定）',
    keys: [
      ['Tab', '依次聚焦各选项'],
      ['Enter / Space（按住）', 'hold 项：按住到填满才触发；单击与松开都不触发'],
      ['Enter / Space', '普通选项：触发'],
    ],
  },
  {
    id: 'ai-context-meter',
    group: 'ai',
    cardHeight: 220,
    title: 'AiContextMeter 上下文用量',
    summary:
      '上下文窗口用掉了多少：一个小环加「已用/总量」；越过 80% 变琥珀、越过 95% 变红，几何不变只换色相。悬停、聚焦或点按弹出分项（什么在占窗口）。改自 SmoothUI。',
    exports: ['AiContextMeter'],
    propParts: [
      { part: 'AiContextMeter', note: 'label 必传（读屏名，如「上下文已用 62%」）；有 breakdown 才可展开。' },
    ],
    states: ['常态：环与读数。', '越过 warningAt：环变琥珀；越过 dangerAt：变红。', '有分项：悬停、聚焦或点按弹出。'],
    donts: ['越线不要放大环：放大读成「进展不错」。', '没有分项数据就别给 breakdown，按钮会保持禁用。'],
    composition: 'AiContextMeter\n  button（环 + 读数）\n  div（分项，弹出时）',
    keys: [
      ['Tab', '聚焦，键盘聚焦时弹出分项'],
      ['Enter / Space', '切换分项'],
    ],
  },
  {
    id: 'ai-prompt-input',
    group: 'ai',
    cardHeight: 380,
    title: 'AiPromptInput 提示词输入框',
    summary:
      '多行自动长高（到 8 行封顶再滚）、回车发送、Shift+回车换行；流式中发送钮变停止；附件一排小标；字数到上限的 80% 才显示计数。中文输入法选词时的回车不发送。改自 SmoothUI。',
    exports: ['AiPromptInput'],
    propParts: [
      {
        part: 'AiPromptInput',
        note: 'label 与 labels.send / labels.stop 必传；state 为 streaming 时发送钮是停止，error / done 画一圈语义色。',
      },
    ],
    states: [
      '空：发送钮禁用。',
      'streaming：发送钮变停止（scale 与淡入淡出换字形）。',
      'error / done：边上一圈红 / 绿。',
      '附件：一排小标，可移除。',
    ],
    donts: ['别靠 placeholder 当读屏名：label 必传。', '不要在流式中禁用停止钮。'],
    composition:
      'AiPromptInput\n  ul（附件）\n  textarea（给了 mentions 时是 MentionInput）\n  div（附件钮 + children + 计数 + 发送钮）',
    keys: [
      ['Enter', '发送（输入法选词中的回车不发送）'],
      ['Shift + Enter', '换行'],
    ],
  },
  {
    id: 'ai-suggestions',
    group: 'ai',
    cardHeight: 170,
    title: 'AiSuggestions 提示词建议',
    summary:
      '提示词建议的药丸：对话的空态与回答后的追问一行。从中间向两边错开进场，因为这些是同等分量的备选，不是从左到右的优先级。改自 SmoothUI。',
    exports: ['AiSuggestions'],
    propParts: [{ part: 'AiSuggestions', note: '药丸是我们的 Button；换一组 suggestions 时旧的淡出、新的进场。' }],
    states: ['进场：中间先出，两边依次跟上。', '换组：旧的缩淡出，新的进场。'],
    donts: ['不要超过一行半，太多就失去「建议」的意思。', '选中后由调用方决定是否清掉这一排。'],
    composition: 'AiSuggestions\n  p（标题）\n  ul > li > Button',
    keys: [
      ['Tab', '依次聚焦'],
      ['Enter / Space', '选中'],
    ],
  },
  {
    id: 'ai-artifact',
    group: 'ai',
    cardHeight: 260,
    title: 'AiArtifact 产出框',
    summary:
      '模型产出的东西的框：标题、预览 / 代码两个视图、复制。两个视图沿同一条水平轴走，预览永远在代码左边，所以切换有方向；选中指示块是一个共享元素在页签间滑。改自 SmoothUI。',
    exports: ['AiArtifact'],
    propParts: [
      { part: 'AiArtifact', note: '只给 preview 或只给 code 时不画页签；copyText 与 labels.copy 都给了才画复制钮。' },
    ],
    states: ['预览 / 代码：内容横向挪 24px 淡入淡出。', '复制：图标换对勾约 1.6 秒。'],
    donts: ['两个视图内容要对得上：预览是代码的渲染结果。'],
    composition: 'AiArtifact\n  div（标题 + role=tablist + 复制钮）\n  div role=tabpanel（预览 / 代码）',
    keys: [
      ['← →', '在页签间移动并切换'],
      ['Tab', '页签、复制钮'],
    ],
  },
  {
    id: 'ai-branch',
    group: 'ai',
    cardHeight: 220,
    title: 'AiBranch 对话分支',
    summary:
      '同一个问题重答出的几个版本，用上一个 / 下一个翻，到头绕回；换分支时新的从下面淡入上来；只有一个版本时翻页条不画。复合件。改自 SmoothUI。',
    exports: ['AiBranch', 'AiBranchMessages', 'AiBranchNext', 'AiBranchPage', 'AiBranchPrevious', 'AiBranchSelector'],
    propParts: [
      { part: 'AiBranch', note: '容器，其余属性透传给 div。' },
      { part: 'AiBranchMessages', note: '每个子元素是一个分支；只渲染当前那个。' },
      { part: 'AiBranchSelector', note: 'from 指翻页条靠哪一侧；只有一个分支时不画。' },
      { part: 'AiBranchPrevious', note: 'label 必传，读屏名。' },
      { part: 'AiBranchNext', note: 'label 必传，读屏名。' },
      { part: 'AiBranchPage', note: 'format(位置, 总数) 写页码文字，如「第 1 个，共 3 个」。' },
    ],
    states: ['多个分支：翻页条出现，到头绕回。', '只有一个分支：翻页条不画。'],
    donts: ['不要在 AiBranch 之外用它的子件。', '分支内容变长时别用固定高度。'],
    composition:
      'AiBranch\n  AiBranchMessages（每个子元素一个分支）\n  AiBranchSelector\n    AiBranchPrevious\n    AiBranchPage\n    AiBranchNext',
    keys: [
      ['Tab', '上一个、下一个'],
      ['Enter / Space', '翻页'],
    ],
  },
  {
    id: 'ai-task-list',
    group: 'ai',
    cardHeight: 320,
    title: 'AiTaskList Agent 计划',
    summary:
      'Agent 要走完的一份计划，只读：每一步是 排队 / 进行中 / 完成 / 失败，可带一层子步骤与小注。表头计数从任务派生；完成的行安静下来，进行中的行有流光下划线。与 TaskList（人来勾的清单）是两回事。改自 SmoothUI。',
    exports: ['AiTaskList'],
    propParts: [{ part: 'AiTaskList', note: 'label 与 statusLabels 必传；读者不能改状态，调用方推进 tasks。' }],
    states: [
      'pending：空框。',
      'running：流光下划线。',
      'done：绿框、对勾被画出来、行淡到 65%。',
      'failed：红框、叉被画出来。',
    ],
    donts: ['要让用户勾选用 TaskList。', '计数别手传，它是派生的。'],
    composition: 'AiTaskList\n  div（标题 + n/m）\n  ul > li（框 + 文字 + 小注，子步骤缩进一层）',
    keys: [],
  },
  {
    id: 'agent-avatar',
    group: 'ai',
    cardHeight: 250,
    title: 'AgentAvatar Agent 头像',
    summary:
      'Agent 的像素头像：由字符串种子确定地生成 6×6 的色块，同一个种子永远同一张脸；带呼吸、脉动、斜扫、闪点四种环境动效。多个 Agent（研究员、风控、执行）并存时一眼认出是谁说的话。改自 SmoothUI。',
    exports: ['AgentAvatar'],
    propParts: [
      { part: 'AgentAvatar', note: '画在 canvas 上，role=img，读屏名取 label。颜色是按种子生成的身份色，不跟主题。' },
    ],
    states: ['动画：四种环境动效叠加。', 'animated=false：画静止的一帧。'],
    donts: ['不要拿它当用户头像。', '同一个 Agent 的种子要稳定，别用随机数或时间。'],
    composition: 'AgentAvatar\n  canvas（requestAnimationFrame）',
    keys: [],
  },
  {
    id: 'plan-vs-actual',
    group: 'ai',
    cardHeight: 230,
    title: 'PlanVsActual 计划对实际',
    summary:
      'Agent 动手前的计划与做的过程放在同一根时间轴上：头一行计划完成、推算完成与推移（晚了 warn 色）；每步一行写名字、状态（排队 / 进行中 / 超时 / 完成 / 超时完成）、轨道（计划是空心框，实际是实心条，超过计划时长的那一截 warn 色，没开始的步与进行中的步 now 之后的部分按推算位置画虚框）、计划对实际的时长；一道竖线是 now。推算：做完的用实际结束，正在做的按计划时长与 now 取晚的，没开始的接在上一步后面按计划时长排。时间单位与写法由调用方给。功能参照 affectUI 的 Plan vs Actual（affectui.com/components 目录页的说明，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创）。演示数据是示例。',
    exports: ['PlanVsActual', 'planDomain', 'planShift', 'projectPlan'],
    propParts: [
      { part: 'PlanVsActual', note: '步按计划次序给；now 与各时间同一单位。' },
      { part: 'planDomain', note: '纯函数：时间轴范围。' },
      { part: 'planShift', note: '纯函数：计划完成、推算完成与推移。' },
      { part: 'projectPlan', note: '纯函数：逐步推算状态、起止与超时。' },
    ],
    states: [
      '排队：名字变淡，轨道上是推算位置的虚框。',
      '进行中：实心条到 now，后面到推算结束是虚框。',
      '超时：进行中且超过计划时长，超出的一截 warn 色，状态字 warn。',
      '完成：实心亮条，状态字 ok。超时完成：超出的一截 warn 色。',
      '推移：晚了 warn 色，早了 ok 色，按时正文色。',
      '没有步：写 empty。',
    ],
    donts: ['不要拿它当待办清单：Agent 报进度用 AiTaskList。', '不要拿它比多个 Agent 并行：它只有一条顺序计划。'],
    composition:
      'PlanVsActual\n  头（标题 · dl 计划完成与推算完成 · 推移）\n  ol（每步一行：名字 · 状态 · 轨道（计划框 · 实际条 · 超时段 · 推算框 · now）· 时长）',
    keys: [],
  },
  {
    id: 'agent-recap',
    group: 'ai',
    cardHeight: 420,
    title: 'AgentRecap 离开期间回顾',
    summary:
      '隔夜或离开几小时回来，后台 Agent 做了什么：上面一条离开期间的分布（每段几件、每件一个点；装饰，对读屏隐藏，卡里都有），下面三列：要你拍板、失败、做完，列头写总数（含超出 limit 的）。每张卡写状态字、时间、标题、小注、数量与动作：要你的有查看与主动作（批准），失败的有查看与重试，做完的有查看与撤销。动作可以返回 Promise：等的时候写「处理中」，失败退回原状；做完换成状态字加撤销，撤销后可重做。悬停或聚焦一张卡，分布上它的点变亮。卡等高。主动作只把人的决定回调出去，件不替人做。功能参照 affectUI 的 Agent Recap（affectui.com/components/agent-recap，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；不做开场回放动画。演示数据是示例。',
    exports: ['AgentRecap', 'recapBuckets', 'recapCounts', 'recapLanes'],
    propParts: [
      {
        part: 'AgentRecap',
        note: 'since 与 until 由调用方给（不在渲染里取时间）；onAction / onUndo / onRedo 可返回 Promise。',
      },
      { part: 'recapLanes', note: '纯函数：按类分开，每类新的在前。' },
      { part: 'recapCounts', note: '纯函数：各类的个数。' },
      { part: 'recapBuckets', note: '纯函数：since 到 until 等分，每段几件。' },
    ],
    states: [
      '要你：状态字 warn 色，主动作是 primary 按钮。',
      '失败：状态字 danger 色，主动作是重试。',
      '做完：状态字 ok 色，有撤销（给了 onUndo）。',
      '处理中：按钮写 working，aria-busy，仍可聚焦。',
      '已处理 / 已撤销：状态字换成 doneLabel（或 acted）/ undone，按钮换成撤销 / 重做。',
      '某列没有：写 empty。',
    ],
    donts: [
      '不要拿它盯正在跑的：用 RunningNow 或 AgentLanes。',
      '不要拿它当完整的变更记录：它只摘离开期间的几件。',
      '不要在聊天里放三列：对话里用 AwaySummary。',
    ],
    composition:
      'AgentRecap（section，标题命名）\n  分布 svg（每段柱 · 每件一个点）· 起止钟点\n  三列 section（列头与总数 · ul 卡：状态字 · time · 标题 · 小注与数量 · Button × 2）\n  播报',
    keys: [
      ['Tab', '一张一张走卡里的按钮：先查看，再主动作或撤销 / 重做'],
      ['Enter / Space', '执行；做完焦点移到撤销，撤销后回到动作'],
    ],
  },
  {
    id: 'away-summary',
    group: 'ai',
    cardHeight: 300,
    title: 'AwaySummary 离开摘要',
    summary:
      '回到对话或面板时的一张小卡：头一行写离开了多久（或从几点起，由调用方的 heading 写）与各类计数；下面一行一件：状态字（要你 / 失败 / 做完）、标题、小注、一个动作（默认决定 / 重试 / 打开，可改字，action 给 null 不要）。要你的排最前、失败其次、做完最后；超过 limit 的收进「再看 n 件」。「知道了」或 Esc 把卡折成一行分隔条，点分隔条再展开、焦点回到上次用的动作。动作可以返回 Promise，等的时候写「处理中」。行等高。件不走钟：now 由调用方给。功能参照 affectUI 的 Away Summary（affectui.com/components/away-summary，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['AwaySummary', 'recapOrder'],
    propParts: [
      {
        part: 'AwaySummary',
        note: '折叠受控或不受控（collapsed / defaultCollapsed）；onDismiss 让调用方记下「看过了」。',
      },
      { part: 'recapOrder', note: '纯函数：要你的在前、失败其次、做完最后，同类新的在前。' },
    ],
    states: [
      '展开：标题、计数、清单与底栏。',
      '折起：只剩一行分隔条（aria-expanded 为假），折起的内容不在焦点里。',
      '处理中：这一行的按钮写 working，仍可聚焦。',
      '超出 limit：底栏有「再看 n 件」，展开后焦点到第一个新行的动作。',
      '窄于 420px：计数换到标题下，长标题截断（title 里有全文）。',
    ],
    donts: [
      '不要拿它放整夜的回顾与分布图：用 AgentRecap。',
      '不要拿它批一个高风险动作：用 AiApproval 或 DecisionQueue（按住确认）。',
    ],
    composition:
      'AwaySummary（section，标题命名）\n  头（标题 · 计数）\n  ul（每行：状态字 · 标题与小注 · Button）\n  底栏（再看 n 件 · 知道了）\n  折起时：button 分隔条',
    keys: [
      ['Tab', '按清单次序走每行的动作，再到「再看」「知道了」'],
      ['Enter / Space', '执行；「知道了」折起并把焦点放到分隔条'],
      ['Esc', '折起，焦点到分隔条；点分隔条展开、焦点回到上次用的动作'],
    ],
  },
  {
    id: 'running-now',
    group: 'ai',
    cardHeight: 120,
    title: 'RunningNow 正在跑',
    summary:
      '标题栏或状态栏上的一颗胶囊，写「3 个在跑 · 2 个要你」（有要你的前面的点是 warn 色）；点开是任务清单，每行写进度环、标题、当前步与「第几 / 共几步」，一个图标钮：在跑的暂停、暂停的继续、要你的打开；点行本身也打开。行的次序不跟着状态变、行固定 52px；底下可选「打开任务」。很窄时胶囊只写数字（读屏名仍是全文）。弹层是我们的 Popover。功能参照 affectUI 的 Running Now（affectui.com/components/running-now，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['RunningNow', 'runningCounts'],
    propParts: [
      { part: 'RunningNow', note: '弹层开合受控或不受控（open / defaultOpen）；暂停、继续、打开都是给了回调才出钮。' },
      { part: 'runningCounts', note: '纯函数：各状态的个数。' },
    ],
    states: [
      '有要你的：胶囊前的点 warn 色，那一行进度环 warn 色、右上一个小点。',
      '没有任务：点是灰的，写 summary 给的空闲文字。',
      '完成：进度环 ok 色、满圈，没有钮。',
      '很窄（容器窄于 360px）：胶囊只写 short。',
    ],
    donts: [
      '不要把它当任务管理页：清单只是一眼看；全部任务给 onOpenAll。',
      '不要拿它看几个 Agent 的分工：用 AgentLanes。',
    ],
    composition:
      'RunningNow\n  button 胶囊（点 · 全文 · 数字版）\n  Popover（ul：每行 button（进度环 · 标题与当前步 · 步数）· 图标 Button）· 底栏 Button\n  播报',
    keys: [
      ['Enter / Space / ↓', '在胶囊上：打开清单并聚焦第一行'],
      ['↑ ↓', '行与行之间'],
      ['Home / End', '第一行 / 最后一行'],
      ['Tab', '这一行的钮，再到下一行'],
      ['Esc', '关上，焦点回胶囊'],
    ],
  },
  {
    id: 'agent-lanes',
    group: 'ai',
    cardHeight: 260,
    title: 'AgentLanes 多 Agent 泳道',
    summary:
      '几个 Agent 并行时，每个 Agent 一条泳道：左边头像缩写、名字、模型与标签（空闲 / 要你），右边最近 span 毫秒的时间轴上画它的任务块（完成中性、在跑斜纹、等人 warn、失败 danger），没结束的长到 now。一个 Agent 交给另一个时，从交出那一块的结束处画一道竖线到接手的泳道。点块或 Enter 打开：等人的块弹出问题与「批准」「拒绝」（焦点先到批准），别的块写做了什么、用了哪些工具、交给谁，给了 onOpen 有「打开」。头上写几个块等人（读屏会播）。件不走钟：now 由调用方给。批准与拒绝只回调人的决定；不给回调时件自己改块的状态（批准接着跑、拒绝算失败），只为文档站演示。功能参照 affectUI 的 Agent Lanes（affectui.com/components/agent-lanes，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['AgentLanes', 'agentTag', 'blockSpan', 'handoffLinks'],
    propParts: [
      { part: 'AgentLanes', note: '窗口默认 30 分钟；时间写法由 formatTime 给。' },
      { part: 'blockSpan', note: '纯函数：块在窗口里的位置，窗口外是 null。' },
      { part: 'agentTag', note: '纯函数：泳道的标签（要你 / 在忙 / 空闲）。' },
      { part: 'handoffLinks', note: '纯函数：交接线的位置与起止泳道。' },
    ],
    states: [
      '完成：中性实心块。在跑：斜纹块，长到 now。',
      '等人：warn 色块，泳道标签写「要你」，头上计数。',
      '失败：danger 色块。',
      '空闲：这个 Agent 没有在跑也没有等人，泳道标签写 idle。',
      '窄于 520px：名字列只留头像。',
    ],
    donts: [
      '不要拿它排将来的任务：它只看最近的窗口，排程用 ScheduledRuns。',
      '不要拿它看一次运行的步骤：用 PlanVsActual 或 AiTaskList。',
      '不要拿它看一个 Agent 分给很多 worker：用 FanOutGrid。',
    ],
    composition:
      'AgentLanes\n  头（标题 · 等人计数 status）\n  轴（起 · 中 · now）\n  每条泳道（头像 · 名字与模型 · 标签 · ul 块：Popover 触发按钮）\n  交接线 svg',
    keys: [
      ['Tab', '一条泳道一条泳道地走每个块'],
      ['Enter / Space', '打开这个块；等人的块弹出批准 / 拒绝'],
      ['Esc', '关上弹层，焦点回到块'],
    ],
  },
  {
    id: 'fan-out-grid',
    group: 'ai',
    cardHeight: 260,
    title: 'FanOutGrid 分发网格',
    summary:
      '一个 Agent 把一件大活（给 300 只票补资金流、给 240 篇研报打标签）拆给很多 worker，每个子任务一格，按状态着色：排队灰、在跑强调色、重试 warn、成功 ok、失败 danger。头一行写任务、进度、剩余时间（没跑完的 × 跑完的平均耗时 ÷ 并行数）与花费合计；悬停或聚焦一格，下面写它的 worker、耗时、第几次、结果与错误，Enter 钉住。底下一排状态计数是开关钮（一次亮一种，其余格变淡），有失败的出「重试失败的」。进度每过一成播报一次。功能参照 affectUI 的 Fan-out Grid（affectui.com/components/fan-out-grid，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；花费写法由调用方给，在跑的格不做流光动画。演示数据是示例。',
    exports: ['FanOutGrid', 'fanCounts', 'fanEta', 'fanProgress'],
    propParts: [
      { part: 'FanOutGrid', note: '格子按 tasks 的次序摆；onSelect 收到钉住的任务或 null。' },
      { part: 'fanCounts', note: '纯函数：各状态的个数。' },
      { part: 'fanProgress', note: '纯函数：跑完（含失败）的占比。' },
      { part: 'fanEta', note: '纯函数：剩余时间，估不出来是 null。' },
    ],
    states: [
      '排队：轨道色。在跑：强调色。重试：warn。成功：ok。失败：danger。',
      '钉住：格子一圈焦点色，aria-pressed 为真。',
      '只看一种：那个计数钮按下，其余格降到 25%。',
      '有失败：底栏出「重试失败的」（给了 onRetry）。',
    ],
    donts: [
      '不要拿它看几个 Agent 各干什么：用 AgentLanes。',
      '不要拿它看一个队列的积压：用 AgentQueue。',
      '不要只靠格子颜色：详情与计数都写成字。',
    ],
    composition:
      'FanOutGrid\n  头（标题 · 任务 · 进度 · 剩余 · 花费）· 进度细条\n  ul（每格一个按钮）\n  详情一行（aria-describedby）\n  底栏（计数开关 group · Button 重试）\n  播报',
    keys: [
      ['Tab', '进格子（一个停点），再到计数开关与重试'],
      ['← →', '前一格 / 后一格'],
      ['↑ ↓', '上一行 / 下一行'],
      ['Home / End', '第一格 / 最后一格'],
      ['Enter / Space', '钉住或放开这一格的详情'],
      ['Esc', '放开钉住的格'],
    ],
  },
  {
    id: 'smart-recommendation',
    group: 'ai',
    cardHeight: 220,
    title: 'SmartRecommendation 建议卡',
    summary:
      'Agent 给一个建议（options 的第一项是推荐）：写理由、来源与置信度（0–3 格，旁边写成字，不只靠格子）；「其他选项」是一个单选菜单，换了就显示那一项；「采用」把人选的回调出去，之后换成「已采用」与「撤销」。标题本身是开合钮（aria-expanded），默认展开。模型输出只是带来源的建议，人接受才生效，件不替人采用。菜单是我们的 DropdownMenu。功能参照 affectUI 的 Smart Recommendation（affectui.com/components/smart-recommendation，2026-11-23 读；页上标 MIT，这里也只学功能，代码原创）。演示数据是示例。',
    exports: ['SmartRecommendation', 'clampSignal'],
    propParts: [
      { part: 'SmartRecommendation', note: '采用与撤销都只回调，状态由件记着；理由与来源由调用方给。' },
      { part: 'clampSignal', note: '纯函数：置信度夹到 0–3 的整数。' },
    ],
    states: [
      '默认：推荐项带「推荐」小标，置信度按级点亮。',
      '换了一项：显示那一项的理由与置信度，没有「推荐」小标。',
      '已采用：ok 色「已采用」加撤销，菜单与采用钮收起。',
      '收起：只剩标题。',
    ],
    donts: [
      '不要在没有明显更好的一项时用：把几项并排给人比（ExperimentCard）。',
      '不要拿它批下单这种高风险动作：用 AiApproval（按住确认）。',
    ],
    composition:
      'SmartRecommendation\n  h4 > button（开合）\n  内容（选中项 · 推荐小标 · 理由 · 来源 · 置信度格与字）\n  动作（DropdownMenu 单选 · Button 采用 / 已采用 · Button 撤销）',
    keys: [
      ['Enter / Space', '在标题上开合；在「其他选项」上打开菜单；在「采用」上采用'],
      ['↑ ↓', '菜单里换一项'],
      ['Esc', '关上菜单'],
    ],
  },
  {
    id: 'decision-tree',
    group: 'ai',
    cardHeight: 320,
    title: 'DecisionTree 决策树',
    summary:
      'Agent 走到岔口要人拍板（清洗规则、回补范围、调仓幅度）：左边问题、背景、Agent 名与风险标（高 / 中）；中间两到四个分支挂在一道轨上（编号 1–4，Agent 倾向的那支标出来、轨线强调色）；每个分支右边是它的后果，一行一条，有风险的打标，聚焦或悬停（或按 F 依次跳过去）看注释与出处。最后一支是「其他…」：写一句指示，Enter 发出、Shift+Enter 换行，onChoose 返回的回话写在下面。选了分支这个决定就离开清单，接着看下一个；←→（或 K / J）在待定的决定之间走。件只回调人的选择，Agent 不会因为倾向某支就自动执行。功能参照 affectUI 的 Decision Tree（affectui.com/components/decision-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有命令式句柄。演示数据是示例。',
    exports: ['DecisionTree'],
    propParts: [{ part: 'DecisionTree', note: 'onChoose 收到分支或指示；对指示可返回（Promise 的）回话字符串。' }],
    states: [
      'Agent 倾向：那支按钮是 primary，下面写 agentPick，轨线强调色。',
      '风险：高 danger、中 warn 的小标在 Agent 名后。',
      '有风险的后果：前面一个 warn 色「!」、虚下划线，聚焦或悬停出注释。',
      '其他…展开：标了名的输入框与发出钮；回话写在下面。',
      '没有待定的：写 empty。',
    ],
    donts: [
      '不要拿它问只有是 / 否的问题：用 DecisionQueue 或 AiApproval。',
      '不要拿它审做完的活：用 AgentRecap。',
      '不要超过四个分支：拆成两个决定。',
    ],
    composition:
      'DecisionTree\n  头（标题 · 上一个 · 位置 · 下一个）\n  问题（问题 · 背景 · Agent 名与模型 · 风险标）\n  ol 分支（Button 编号与名字 · 倾向小标 · 后果 ul：打标的带 tooltip）· 其他…（textarea · Button 发出 · 回话）\n  播报',
    keys: [
      ['1–4', '选这个分支；分支数加一打开「其他…」'],
      ['Enter', '在「其他…」里发出；Shift+Enter 换行'],
      ['← → / K J', '上一个 / 下一个决定'],
      ['F', '跳到下一条有风险的后果，看它的注释'],
      ['Esc', '关上「其他…」或注释'],
    ],
  },
  {
    id: 'flow-builder',
    group: 'blocks',
    cardHeight: 520,
    title: 'FlowBuilder 流程编排',
    summary:
      '一条自动化（收盘后拉数据 → 条件 → 发提醒 / 交给 Agent）自上而下摆在一块定高、两向滚动、拖空白处平移的画布上，打开时居中。第一步总是触发；每条线上一个「+」，点开是调用方给的模板菜单（流程为空时是「加触发」与触发模板）；条件步分出几条有名字的路并排画、最后汇回主线。步骤可在自己那一列里上下挪（Alt+↑↓）、删（Backspace；删条件步时第一条路的步骤留在原处）、撤销（Ctrl/⌘+Z）；选中一步回调 onSelect，检查器由调用方开。给了 onRun 且至少两步时出「测试运行」，跑的时候换成「停止」；每步的状态与开始、结束时间由调用方的 run 给，在跑的步写它的 note，整条路都跳过的变淡。件不取时间：耗时量到调用方给的 now。底座没用 Whiteboard：这里是有结构的流程（一个触发、分出的路汇回），结构由数据保证，键盘按读的次序走；自由连线的图用 Whiteboard。功能参照 affectUI 的 Flow Builder（affectui.com/components/flow-builder，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['FlowBuilder', 'flowElapsed', 'flowOrder', 'insertStep', 'moveStep', 'removeStep'],
    propParts: [
      { part: 'FlowBuilder', note: 'steps 受控或 defaultSteps 不受控，每次改动 onStepsChange 回整份新列表。' },
      { part: 'flowOrder', note: '纯函数：读的次序（键盘上下走的次序）。' },
      { part: 'insertStep', note: '纯函数：在插入点放一步；最外层插不到触发前面。' },
      { part: 'removeStep', note: '纯函数：删一步，返回新列表与该聚焦的那一步；触发后面还有步骤时返回 null。' },
      { part: 'moveStep', note: '纯函数：在自己那一列里上下挪一格，挪不动返回 null。' },
      { part: 'flowElapsed', note: '纯函数：一步跑了多久（量到 now）。' },
    ],
    states: [
      '空：只有一个虚线框的「加触发」。',
      '选中：卡片焦点色边、选中底色，aria-pressed 为真。',
      '在跑：强调色边，第二行换成 note、强调色，右边写耗时。',
      '通过：图标 ok 色。失败：danger 边与图标。跳过：整张卡 45%；整条路都跳过时路名与步骤 40%。',
      '窄于 480px：卡缩到 168px，两条路仍并排，耗时不写。',
    ],
    donts: [
      '不要拿它画自由连线的图：用 Whiteboard。',
      '不要拿它审 Agent 跑之前的计划：用 AiTaskList 或 PlanVsActual。',
      '不要拿它回看跑过的：用 TraceWaterfall。',
    ],
    composition:
      'FlowBuilder\n  头（名字 · Button 撤销 · Button 测试运行 / 停止）\n  画布 region\n    列：步骤 button（图标 · 名字 · detail 或 note · 耗时）· 「+」DropdownMenu（模板项）\n    条件步：短竖线 · 并排的路（路名 · 列 · 尾线）\n  键位说明（aria-describedby）· 播报',
    keys: [
      ['Tab', '依次走步骤与「+」'],
      ['↑ ↓ / ← →', '按读的次序到上一步 / 下一步（含路里的）'],
      ['Home / End', '第一步 / 最后一步'],
      ['Enter / Space', '选中或取消这一步；在「+」上打开模板菜单'],
      ['Alt+↑ / Alt+↓', '在自己那一列里上挪 / 下挪'],
      ['Backspace / Delete', '删这一步，焦点去它前面那一步'],
      ['Ctrl+Z / ⌘+Z', '撤销上一次改动'],
      ['Esc', '关菜单；再按清掉选中'],
    ],
  },
  {
    id: 'agent-tree',
    group: 'ai',
    cardHeight: 380,
    title: 'AgentTree Agent 树',
    summary:
      '一次多 Agent 运行里，编排 Agent 派生子 Agent、子 Agent 再派生，画成一棵卡片树：每张卡写名字、模型、状态、任务（前面一排工具小方块，多于 4 个摆 3 个加 +N）、花费（有子的写整个分支的花费）与耗时；排队与停下的卡和通向它的线变淡。头一行合计几个 Agent、在跑、要你、失败与总花费（读屏会播）。宽于 560px 时第一层子 Agent 在根下面并排，再往下挂在各自的父下面；窄了每层往里缩。要你、失败与带步骤的卡 Enter 或点开小窗：步骤清单、问题或失败原因、「批准 / 拒绝」「重试 / 不管了」（给了 onResolve）。件不取时间（在跑的耗时量到调用方给的 now）；回答只回调人的决定，状态由调用方的数据改。树的键盘复用 TraceWaterfall 的 moveSpan。功能参照 affectUI 的 Agent Tree（affectui.com/components/agent-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['AgentTree', 'agentElapsed', 'agentTotals', 'branchCost', 'visibleAgents'],
    propParts: [
      { part: 'AgentTree', note: '收起的分支 collapsed 受控或 defaultCollapsed 不受控；花费与时间写法由调用方给。' },
      { part: 'branchCost', note: '纯函数：分支花费（自己加整棵子树，不是有限数字的不算）。' },
      { part: 'agentElapsed', note: '纯函数：耗时，没结束量到 now；开始在将来算 0。' },
      { part: 'agentTotals', note: '纯函数：几个 Agent、在跑、要你、失败、做完与花费。' },
      { part: 'visibleAgents', note: '纯函数：按收起的分支展开成可见行（读的次序）。' },
    ],
    states: [
      '在跑：状态字强调色。做完：ok。要你：warn 边与字。失败：danger 边与字。',
      '排队、停了：卡 55%，通向它的线变虚。',
      '收起：chevron 朝右，aria-expanded 为假，子卡不画。',
      '小窗：步骤清单（每步一个状态点）、问题或失败原因、回答钮（给了 onResolve）。',
      '窄于 560px：每层往里缩 20px，线在左边。',
    ],
    donts: [
      '不要拿它看几个 Agent 随时间的分工：用 AgentLanes。',
      '不要拿它看几个并行的主 Agent：用 AgentFleet。',
      '不要拿它看常驻的小组与上下文：用 AgentCrew。',
    ],
    composition:
      'AgentTree\n  头（标题 · 合计 status）\n  ul tree\n    li treeitem（卡：chevron · 名字 · 模型 · 状态 · 工具小方块 · 任务 · 花费 · 耗时；Popover 小窗）\n      ul group（子 Agent）\n  键位说明',
    keys: [
      ['Tab', '进树（一个停点）'],
      ['↑ ↓', '上一张 / 下一张卡'],
      ['→', '收着的先展开，展开的到第一个子'],
      ['←', '展开的先收起，否则回父'],
      ['Home / End', '第一张 / 最后一张'],
      ['Enter', '选中这张卡；要你、失败、带步骤的打开小窗'],
      ['Space', '有子的收起或展开，没子的同 Enter'],
      ['Esc', '关小窗，焦点回卡'],
    ],
  },
  {
    id: 'agent-fleet',
    group: 'ai',
    cardHeight: 400,
    title: 'AgentFleet Agent 总览',
    summary:
      '几个主 Agent 同时跑（盘后研究、风控巡检、回补数据），左边一列主卡：状态环（子 Agent 做完的占比）、一句说明（调用方由合计写）、任务、整个分支的花费与耗时。点主卡在右边打开它的子 Agent 树，再点收起（open 受控或 defaultOpen，缺省打开第一个）；窄于 640px 树落到那张卡下面、把下面的卡往下推。头一行合计整个 Agent 群（读屏会播）。打开的树就是 AgentTree 的树：卡、键盘、要你与失败的小窗都一样。件不取时间；回答只回调人的决定。主卡本身是展开钮，钮里不再放「回答」快捷钮，回答在树里。功能参照 affectUI 的 Agent Fleet（affectui.com/components/agent-fleet，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
    exports: ['AgentFleet'],
    propParts: [
      { part: 'AgentFleet', note: '主 Agent 与子 Agent 用 AgentTree 同一个 RunAgent 类型；ring 收到子孙的合计。' },
    ],
    states: [
      '打开：主卡焦点色边与选中底色，aria-expanded 为真，右边是它的树。',
      '环：按主 Agent 的状态着色（在跑强调色、要你 warn、失败 danger、做完 ok），弧长是做完的占比。',
      '排队、停了：主卡 55%。',
      '没有子 Agent：打开后写 noSubAgents。',
      '窄于 640px：一列，树在打开的那张卡下面。',
    ],
    donts: [
      '不要拿它看一次编排的整棵树：用 AgentTree。',
      '不要拿它看时间上的先后：用 AgentLanes。',
      '不要拿它分派任务：它只看，不派。',
    ],
    composition:
      'AgentFleet\n  头（标题 · 合计 status）\n  group\n    button 主卡（环 · 名字 · 模型 · 状态 · 说明 · 工具 · 任务 · 花费 · 耗时）\n    region 打开的树（AgentTree 的树）',
    keys: [
      ['Tab', '进主卡（一个停点），再到打开的树'],
      ['↑ ↓', '上一个 / 下一个主 Agent'],
      ['Home / End', '第一个 / 最后一个主 Agent'],
      ['Enter / Space', '打开或收起这个主 Agent 的树'],
      ['树里', '同 AgentTree'],
    ],
  },
  {
    id: 'agent-crew',
    group: 'ai',
    cardHeight: 420,
    title: 'AgentCrew 多角色小组',
    summary:
      '一个主 Agent 带一组常驻的子 Agent（研究员、风控、撰稿……），所有成员一直摆着：每张卡写名字、模型、状态（在忙 / 空闲 / 暂停 / 要你 / 做完 / 失败）、正在做什么与上下文条（到 80% 变 warn、95% 变 danger；给了上限写「136k / 200k」），卡下一行写工具与最近交接。宽于 560px 子 Agent 在主 Agent 下面并排，第三层起小一号。新交接（handoffs 里新出现的 id）到达时，接手的卡从进来的那一边升起一层底色再淡掉，读屏播报谁交给谁；打开时已有的不亮。点卡或 Enter 打开详情：任务、模型、用时、花费、token、工具、最近交接与引导动作（留言总在；在忙可暂停、停止；暂停可继续；要你可批准、拒绝；失败可重试），只回调 onSteer。给了 projects 时标题换成项目切换。件不取时间。功能参照 affectUI 的 Agent Crew（affectui.com/components/agent-crew，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；交接灯不沿连线走，详情用居中的 Dialog。演示数据是示例。',
    exports: ['AgentCrew', 'crewContextLevel', 'steerActions'],
    propParts: [
      { part: 'AgentCrew', note: '花费、时长、token 的写法都由调用方给；onSteer 收到动作与留言。' },
      { part: 'crewContextLevel', note: '纯函数：上下文占比的档（ok / warn / danger）。' },
      { part: 'steerActions', note: '纯函数：这个状态下能用哪些引导动作。' },
    ],
    states: [
      '在忙：状态字强调色。要你：warn 边与字。失败：danger 边与字。',
      '上下文：ok 中性灰，≥ 80% warn，≥ 95% danger；数字跟着变色。',
      '交接到达：接手的卡升起一层强调色的底，900ms 淡掉（时长待定）。',
      '换项目：卡片轻升进场。',
      '第三层：卡 52px，不画上下文条。',
    ],
    donts: [
      '不要拿它看来来去去、各有花费与审批的子 Agent：用 AgentTree。',
      '不要拿它看一个 Agent 的步骤：用 AiTaskList。',
      '不要拿它看 Agent 之间的整段对话：用 AiConversation。',
    ],
    composition:
      'AgentCrew\n  头（标题或项目 Select · 在忙与要你）\n  ul tree\n    li treeitem（卡：名字 · 模型 · 状态 · 在做什么 · 上下文条；卡下：工具 · 最近交接）\n      ul group\n  Dialog 详情（dl 事实 · 引导 Button · 留言 Textarea）\n  播报',
    keys: [
      ['Tab', '进小组（一个停点），再到项目切换'],
      ['↑ ↓ / ← →', '按读的次序到上一张 / 下一张卡'],
      ['Home / End', '主 Agent / 最后一张'],
      ['Enter / Space', '打开详情'],
      ['Esc', '先收起留言框，再关详情，焦点回卡'],
    ],
  },
  {
    id: 'agent-run-detail',
    group: 'ai',
    cardHeight: 700,
    title: 'AgentRunDetail Agent 单次运行详情',
    summary:
      '一次 Agent 运行的详情页或抽屉：头（返回钮、运行名、右上一颗随状态变的动作钮）→ 大号百分比加分段刻度进度条加一行时间 → 阻塞时的问题卡 → 完成时的「接着跑」→ 可收起的「详情」键值对与「步骤」。状态五种：在跑、阻塞、完成、暂停、失败。时间（已用、约剩、阻塞多久、总用时、预估）都是毫秒、由调用方给，件不读钟；包里不带语言。交互与信息结构借自 Jamie Merrill 的 Agent workflow（in progress / blocked / complete）与 Agent drawer（x.com/jamiemerrill，2026-11-24 看截图）：只借信息结构与交互，样子是我们的 Graphite 风格，没有他的蓝橙绿原色，没抄任何素材。列表侧见 AgentRunList。演示数据是示例。',
    exports: [
      'AgentRunDetail',
      'clampRunProgress',
      'currentRunStep',
      'runHeaderAction',
      'runHeadingLevel',
      'runPercent',
      'runSegments',
      'runStepTone',
      'runSubHeadingLevel',
      'runTimeLine',
      'runTone',
    ],
    propParts: [
      {
        part: 'AgentRunDetail',
        note: '状态、进度、各段时间、问题卡、建议动作、详情、步骤都由调用方给；返回、动作钮、确认、建议动作都是给了回调才出现或才起作用；折叠的分组用 defaultCollapsed。',
      },
      { part: 'runTone', note: '纯函数：状态的语气（在跑 accent、阻塞 warn、完成 ok、暂停 neutral、失败 danger）。' },
      { part: 'runStepTone', note: '纯函数：步骤状态的语气（等待是 off）。' },
      { part: 'runHeaderAction', note: '纯函数：右上动作钮是哪一个。' },
      { part: 'runSegments', note: '纯函数：几根刻度亮、当前刻度是哪根。' },
      { part: 'runTimeLine', note: '纯函数：这个状态的时间行写什么。' },
      { part: 'runHeadingLevel', note: '纯函数：标题层级取 2 到 6，其余当 2。' },
      { part: 'runSubHeadingLevel', note: '纯函数：下一级标题（分组标题、问题标题），到 6 为止。' },
      { part: 'runPercent', note: '纯函数：进度写成整数百分数。' },
      { part: 'clampRunProgress', note: '纯函数：进度夹在 0 到 1，坏值当 0。' },
      { part: 'currentRunStep', note: '纯函数：第一个在跑或阻塞的步骤。' },
    ],
    states: [
      '进度条：默认 40 根竖短刻度（ticks 可调，取整后夹在 1 到 120，不是有限数取 40），亮的是走过的整根（向下取整）、着状态色，暗的是同色 16%；刻度全部对读屏隐藏，条本身是 progressbar。',
      '百分比同样向下取整、跟刻度一致：没跑完（在跑、阻塞）最多显示 99%，只有 done 才是 100%。',
      '在跑：强调色刻度，第一根暗刻度是「当前刻度」，亮正文主色加一圈同色外框；时间行左写已用、右写约剩；右上「暂停」。',
      '阻塞：warn 色刻度、没有当前刻度；时间行只写阻塞了多久；进度条下出一张 warn 语气的问题卡（标题、一句说明、一颗「确认」），阻塞的那步名字 warn 色；右上「取消」是 danger 样式（离问题卡的「确认」很近，要分得开）；要不要二次确认由调用方在 onAction 收到 cancel 时定，件不加。',
      '完成：100%、刻度全亮 ok 色，写总用时；出「接着跑」，每个建议是一颗钮分两段（图标加名字 | 预估时长）；右上「再跑一次」。',
      '暂停：中性灰刻度、不画当前刻度；右上「继续」。失败：danger 色刻度；右上「再跑一次」。',
      '状态永不单靠颜色：百分比右边一盏灯加状态词（role=status）；步骤图标形状各不同（勾、转圈、空圈、警示、叉），右边写耗时或状态字。',
      '分组标题（接着跑、详情、步骤）是按钮，箭头朝上是展开、朝下是收起；收起的内容用 hidden="until-found"，浏览器内查找命中会自动展开。',
      '没有给 onBack、onAction、onConfirm 的钮就不画；没有 details、steps、next 的分组就不画。',
      '标题层级：运行名是 headingLevel（2 到 6，默认 2），分组标题与问题标题低一级（到 6 为止）；按所在页面的大纲传，免得 axe 报标题跳级。',
    ],
    donts: [
      '不要拿它看很多个运行的总览：用 AgentRunList（一行一个）、AgentFleet、AgentQueue。',
      '不要拿它看一次编排的子 Agent 树：用 AgentTree。',
      '不要把它的状态跟 AgentTree 的混着传：这件的 RunDetailStatus 是 running / blocked / done / paused / failed，AgentTree 的 AgentRunStatus 是 queued / running / waiting / done / failed / stopped；同样是「要你回答」，这边叫 blocked、那边叫 waiting（一一对应）；queued 在这边没有对应（不传，或当 paused）；stopped 对应 paused 还是 failed，待用户定，统一叫法另开票。RunDetailStep 也不是 AgentTree 的 AgentRunStep（多了 blocked，少了 tool），别拿错。',
      '不要让件自己走钟：已用时、约剩、阻塞多久都由调用方按自己的节奏给。',
      '不要把状态色换成别的：在跑强调色、阻塞 warn、完成 ok、失败 danger 是全库统一的语气。',
    ],
    composition:
      'AgentRunDetail（article）\n  头（Button 返回 · 运行名 h3 · Button 动作）\n  进度（百分比 · 状态灯与词 · progressbar（40 根 i，aria-hidden）· 时间行）\n  问题卡（阻塞时：标题 h4 · 说明 · Button 确认）\n  接着跑（完成时：标题按钮 · ul · 每个建议一个 button）\n  详情（标题按钮 · dl）\n  步骤（标题按钮 · ol（图标 · 名字 · 耗时或状态字））',
    keys: [
      ['Tab', '依次到返回、动作钮、确认钮、各分组标题、建议动作'],
      ['Enter / Space', '按下聚焦的钮；在分组标题上是收起或展开'],
    ],
  },
  {
    id: 'agent-run-list',
    group: 'ai',
    cardHeight: 520,
    title: 'AgentRunList Agent 运行列表',
    summary:
      'AgentRunDetail 的列表侧：分组的运行清单，一行一个运行：左上名字、左下副标题、右上状态字（灯加词，着状态色）、右下相对时间、行尾箭头；点一行回调 id，选中的行 aria-current。相对时间的文字（「6 分钟前开始」「昨天」）由调用方写好传进来，件不读钟。现有的 RunningNow 是标题栏胶囊加弹层、AgentFleet 是带状态环与子树的主卡，都不是平列表，所以补这一件。信息结构借自 Jamie Merrill 的 Agent tracker（x.com/jamiemerrill，2026-11-24 看截图）。演示数据是示例。',
    exports: ['AgentRunList'],
    propParts: [
      {
        part: 'AgentRunList',
        note: '分组与行都由调用方给；title 与 actions（如「新建」钮）可选；selectedId 受调用方管，onOpen 收到点的那一行的 id。',
      },
    ],
    states: [
      '行：名字与副标题在左，状态字与相对时间在右，行尾一个箭头；名字与副标题过长截断成省略号。',
      '状态字着状态色（在跑强调色、阻塞 warn、完成 ok、失败 danger、暂停中性），前面一盏灯，不单靠颜色。',
      '标题层级：列表标题是 headingLevel（2 到 6，默认 2），分组标题低一级；按所在页面的大纲传。',
      '悬停：行底变浅；选中（selectedId）：选中底色加 aria-current；键盘焦点：焦点环。',
    ],
    donts: [
      '不要拿它看一个运行的步骤与进度：用 AgentRunDetail。',
      '不要拿它放标题栏里的小胶囊：用 RunningNow。',
      '不要让件自己算相对时间：由调用方写好文字。',
    ],
    composition:
      'AgentRunList（section）\n  头（标题 h3 · 动作槽）\n  分组 × N（group · 小标题 h4 · ul）\n    li > button 行（名字 · 状态灯与词 · 副标题 · 相对时间 · 箭头）',
    keys: [
      ['Tab', '一行一个停点'],
      ['Enter / Space', '打开这一行的运行'],
    ],
  },
  {
    id: 'avatar',
    group: 'readouts',
    cardHeight: 120,
    title: 'Avatar 头像',
    summary:
      '圆形头像：图片没到或失败时显示缩写，右下角可挂在线状态点，AvatarGroup 叠放并把多出的折成 +N；三档尺寸 24 / 32 / 40。',
    exports: ['Avatar', 'AvatarGroup', 'useAvatarSize'],
    propParts: [
      { part: 'Avatar', note: '其余属性透传给 UI SDK Avatar。' },
      { part: 'AvatarGroup' },
      { part: 'useAvatarSize', note: '返回最近一个头像的尺寸，给放在头像里的自定义部件用。' },
    ],
    states: [
      '图片加载中或失败：显示 fallback（缩写），7% 白底、ink-200 字（ink-300 在 Console 下只有 4.42:1）。',
      '有 status：右下角一个状态点（在线、离开、忙碌、离线），读屏名由 statusLabel 给。',
      '在 AvatarGroup 里：叠放、环形描边，超过 max 的折成 +N。',
    ],
    donts: [
      '不要单靠状态点的颜色传达在线与否：statusLabel 要给，旁边有文字更好。',
      '不要在头像里放超过两个字符的缩写。',
      '要显示一个人的完整信息用 RichPopover 或 HoverCard，不要塞进头像。',
    ],
    composition:
      'AvatarGroup\n  Avatar\n    AvatarImage（有 src）\n    AvatarFallback\n    span（status 点）\n  span（+N）',
    keys: [],
  },
  {
    id: 'breadcrumb',
    group: 'layout',
    cardHeight: 48,
    title: 'Breadcrumb 面包屑',
    summary: '路径导航：一节一节从左侧轻滑进来（错开 40ms），最后一节是当前页、不是链接；分隔符可换。',
    exports: ['Breadcrumb'],
    propParts: [{ part: 'Breadcrumb' }],
    states: [
      '有 href 的节：链接，悬停提亮。',
      '没有 href 的中间节：纯文字。',
      '最后一节：aria-current="page"，ink 色。',
    ],
    donts: [
      '不要超过五节：太深的路径用折叠或换导航方式。',
      '不要拿它当标签页：它只表达位置，不切换并列视图（那是 Tabs）。',
    ],
    composition: 'Breadcrumb\n  nav\n    ol\n      li（每节）\n        a / span',
    keys: [],
  },
  {
    id: 'pagination',
    group: 'layout',
    cardHeight: 48,
    title: 'Pagination 分页',
    summary:
      '分页器：当前页的底块在页码之间用弹簧滑过去，页码错开 30ms 进场，页数多时首尾常驻、当前页两侧留 siblings 页、其余折成省略号。',
    exports: ['Pagination', 'buildPageRange'],
    propParts: [{ part: 'Pagination' }, { part: 'buildPageRange', note: '页码列表的算法，导出给单测与自定义渲染。' }],
    states: [
      '当前页：带底块，aria-current="page"。',
      '第一页时上一页禁用，最后一页时下一页禁用。',
      '总页数不超过 siblings*2+5：全部列出，没有省略号。',
    ],
    donts: ['不要用它翻无限流（行情、新闻流）：那是加载更多。', '不要把 siblings 设成 0：当前页与首尾页会连成一团。'],
    composition:
      'Pagination\n  nav\n    ul\n      li > Button（上一页）\n      li > Button（页码，当前页内含滑动底块）\n      li（省略号）\n      li > Button（下一页）',
    keys: [
      ['Tab', '在按钮间走'],
      ['Enter / Space', '翻到该页'],
    ],
  },
  {
    id: 'sequence-nav',
    group: 'layout',
    cardHeight: 200,
    title: 'SequenceNav 序列导航',
    summary:
      '「列表名 ‹ 第 n / N 只 ›」：在一串有序的东西里前后切（品种详情按自选此刻的顺序切上一只 / 下一只）。到头停住、那一边的钮变灰，不循环。caption 字号，钮 24 见方。搬自 KATANAview #2722。',
    exports: ['SequenceNav', 'sequenceAt'],
    propParts: [
      {
        part: 'SequenceNav',
        note: '件只管第几个（从 1 数）、一共几个，onChange 给新位置，调用方换成自己的东西。文字全在 labels：count(position, total) 写计数，position 为 null 表示当前这只不在序列里。快捷键（如 [ 与 ]）由调用方接，提示文字放 labels.previousHint / nextHint。',
      },
      { part: 'sequenceAt', note: '位置在 1..total 里就原样返回，否则（含空序列、小数）是 null。' },
    ],
    states: [
      '中间：两个钮都能点，计数是主墨色、等宽数字。',
      '第一只：上一只变灰（35% 不透明度、不响应指针），仍能聚焦，焦点不会掉；最后一只同理。',
      '只有一只、空序列、位置越界：两个钮都变灰，计数写 labels.count(null, total)。',
      '列表名放不下时省略号截断，悬停看全名（title）。',
      '计数格按「位置与总数同位数」的最宽写法预留宽度（隐形叠一份 count(total, total)）：从 9 到 10、99 到 100，钮的位置不动，连点不落空。',
    ],
    donts: [
      '不要首尾循环：到头停住，用户看得出已经到底。',
      '要列页码、跳到任意页的用 Pagination。',
      '不要给计数加动效：连按时它每下都变。',
    ],
    composition:
      'SequenceNav（nav）\n  列表名（span，可选）\n  Button（上一只）\n  计数（span，aria-live=polite）\n  Button（下一只）',
    keys: [
      ['Tab', '走到上一只、下一只'],
      ['Enter / Space', '切到上一只或下一只；到头的钮按了不动'],
    ],
  },
  {
    id: 'collapsible',
    group: 'layout',
    cardHeight: 90,
    title: 'Collapsible 单项折叠',
    summary: '一个标题行加一块可收起的内容；内容高度从 0 长出来，箭头翻过来。成组、同时只开一项的用 Accordion。',
    exports: ['Collapsible', 'CollapsibleContent', 'CollapsibleTrigger'],
    propParts: [
      { part: 'Collapsible', note: '其余属性透传给 UI SDK Collapsible。' },
      {
        part: 'CollapsibleTrigger / CollapsibleContent',
        symbol: 'CollapsibleTrigger',
        note: '标题行（带箭头）与展开的内容，透传 UI SDK 同名部件。',
      },
    ],
    states: ['收起、展开。', '禁用：标题行降到 45% 不透明度，不响应。'],
    donts: ['不要把用户必须读的内容收起来。', '几项并列要互斥展开时用 Accordion。'],
    composition: 'Collapsible\n  CollapsibleTrigger\n  CollapsibleContent',
    keys: [['Enter / Space', '展开或收起']],
  },
  {
    id: 'menubar',
    group: 'overlays',
    cardHeight: 48,
    title: 'Menubar 菜单栏',
    summary:
      '一排顶层菜单（文件、视图、运行）：方向键在它们之间走，一个开着时划到别的自动换开；面板用下拉菜单同一套皮肤与入场。',
    exports: ['Menubar', 'MenubarContent', 'MenubarItem', 'MenubarMenu', 'MenubarSeparator', 'MenubarTrigger'],
    propParts: [
      { part: 'Menubar', note: '其余属性透传给 Radix Menubar.Root。' },
      {
        part: 'MenubarMenu / MenubarTrigger / MenubarContent',
        symbol: 'MenubarTrigger',
        note: '一个顶层菜单的入口与面板，透传 Radix 同名部件。',
      },
      {
        part: 'MenubarItem / MenubarSeparator',
        symbol: 'MenubarItem',
        note: '面板里的行与分隔线，透传 Radix 同名部件。',
      },
    ],
    states: [
      '关闭：只有触发器一排。',
      '打开：面板从触发处轻升；再划到旁边的触发器，直接换开。',
      '禁用的行不高亮、不可选。',
    ],
    donts: ['不要把它当应用导航：整页导航用 SideNav，带大块说明的顶栏用 NavigationMenu。', '不要嵌套超过两层。'],
    composition:
      'Menubar\n  MenubarMenu\n    MenubarTrigger\n    MenubarContent\n      MenubarItem\n      MenubarSeparator',
    keys: [
      ['← →', '在顶层菜单之间走'],
      ['↓ / Enter', '打开菜单'],
      ['Esc', '关闭'],
    ],
  },
  {
    id: 'navigation-menu',
    group: 'layout',
    cardHeight: 210,
    title: 'NavigationMenu 导航菜单',
    summary: '顶栏上一排带下拉面板的入口：面板共用一个视口，在入口之间划动时按方向滑入滑出，宽高平滑过渡。',
    exports: [
      'NavigationMenu',
      'NavigationMenuContent',
      'NavigationMenuItem',
      'NavigationMenuLink',
      'NavigationMenuList',
      'NavigationMenuTrigger',
      'navigationMenuTriggerClass',
    ],
    propParts: [
      { part: 'NavigationMenu', note: '其余属性透传给 Radix NavigationMenu.Root；视口内建。' },
      {
        part: 'NavigationMenuList / NavigationMenuItem',
        symbol: 'NavigationMenuList',
        note: '入口的列表与单项，透传 Radix 同名部件。',
      },
      {
        part: 'NavigationMenuTrigger / NavigationMenuContent / NavigationMenuLink',
        symbol: 'NavigationMenuTrigger',
        note: '入口按钮（带箭头）、面板内容与面板里的链接，透传 Radix 同名部件。',
      },
      { part: 'navigationMenuTriggerClass', note: '入口按钮的类名，给要做成链接外观的单项（没有面板的入口）用。' },
    ],
    states: [
      '关闭：一排入口。',
      '打开：面板在视口里长出来；换入口时按方向横向滑入。',
      '当前链接（data-active）有底色。',
    ],
    donts: ['不要在面板里放要操作的表单：面板随指针离开会收起。', '入口只有一两个并且没有面板时不要用它，直接放链接。'],
    composition:
      'NavigationMenu\n  NavigationMenuList\n    NavigationMenuItem\n      NavigationMenuTrigger\n      NavigationMenuContent\n        NavigationMenuLink',
    keys: [
      ['← →', '在入口之间走'],
      ['↓ / Enter', '打开面板'],
      ['Esc', '关闭'],
    ],
  },
  {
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
  },
  {
    id: 'dock',
    group: 'layout',
    cardHeight: 110,
    title: 'Dock 坞',
    summary:
      '一排工具图标，指针靠近时按距离放大（升余弦衰减，邻居跟着长）；悬停或聚焦出标签；选中时往上弹跳；active 的在底下画一个点。',
    exports: ['Dock', 'falloff'],
    propParts: [{ part: 'Dock' }, { part: 'falloff', note: '放大的衰减曲线：指针正下是 1，影响半径外是 0。' }],
    states: [
      '静止：所有图标原大小。',
      '指针靠近：按距离放大，标签出现。',
      '键盘聚焦：标签出现。',
      '选中：图标弹跳一次。',
    ],
    donts: [
      '不要当主导航：它是工具坞，放四到八个常用动作。',
      '不要在触屏为主的界面放它：放大靠指针。',
      '没有简化的积分布局：整排的中心会随指针略有漂移。',
    ],
    composition: 'Dock\n  div role=toolbar\n    div（一格）\n      button（图标）\n      span（标签，隐藏时不进读屏）',
    keys: [
      ['← →', '在图标间走（竖排为 ↑ ↓）'],
      ['Enter / Space', '选中'],
    ],
  },
  {
    id: 'rich-popover',
    group: 'overlays',
    cardHeight: 200,
    title: 'RichPopover 富提示',
    summary:
      '点触发器弹出的一张小卡：标题（可带外链）、一段说明、一枚元信息小标和一个主动作，带小尖角；入场是模糊加缩放一起收敛。品种悬停预览用 HoverCard，需要带动作、要点开的用它。',
    exports: ['RichPopover'],
    propParts: [{ part: 'RichPopover' }],
    states: [
      '关闭：只有触发器。',
      '打开：卡从触发处收敛进场，指向触发器的尖角。',
      '没有 actionLabel：不画主动作；没有 meta：左边留空。',
    ],
    donts: [
      '不要放表单：它是预览卡加一个动作。',
      '不要用它代替 Tooltip：一句话的提示用 Tooltip。',
      '不要放需要读屏读到的唯一信息：重要信息在页面里另有一份。',
    ],
    composition:
      'RichPopover\n  Radix Popover.Root\n    Popover.Trigger（你的元素）\n    Popover.Content\n      标题 · 说明 · meta · Button\n      Popover.Arrow',
    keys: [
      ['Enter / Space', '在触发器上打开'],
      ['Esc', '关闭'],
    ],
  },
  {
    id: 'rule-tip',
    group: 'overlays',
    cardHeight: 120,
    title: 'RuleTip 规则提示卡',
    summary:
      '悬停或键盘聚焦一个规则徽记，弹出一张几行的卡：名字（加粗）、规则原文（等宽，任意处折行，可原样贴进筛选）、出处或说明一句、口径小字。底座是 Tooltip（同一套 500ms 延时与择边），只把内容排成竖的几行，最宽 360px。搬自 KATANAview #2995（竞价评分）。',
    exports: ['RuleTip'],
    propParts: [
      {
        part: 'RuleTip',
        note: 'children 是触发元素，经 TooltipTrigger asChild 合并上去，不多包一层；它要自带读屏名，且能聚焦（Tag 要加 tabIndex={0}）。note、basis 不给（或空串）就不画那一行。',
      },
    ],
    states: [
      '关闭：只有触发元素。',
      '悬停停 500ms 或键盘聚焦立即出卡，默认在下方、左边对齐触发元素；放不下自动换边。',
      '卡里四行纵向排、行距 2px、左对齐，层次是名字 > 原文 ≈ 说明 > 口径：名字 data 12px、600 字重、一级墨色；原文 caption 11px 等宽；说明 caption 11px 正文墨色；口径 caption 11px 次级墨色。说明不比原文大（用户审图 2026-12-22）。',
      '卡带 k-tip 钩子类（应用的浏览器测试按它找提示框）。',
    ],
    donts: [
      '一句话的提示用 Tooltip；卡里要放链接或按钮用 RichPopover 或 HoverCard（提示框不能聚焦）。',
      '不要把规则只放在卡里：卡可以错过，规则名要在触发元素上。',
    ],
    composition:
      'RuleTip\n  Tooltip\n    TooltipTrigger asChild（你的元素）\n    TooltipContent.k-tip.k-rule-tip\n      名字 · 原文（code） · 说明 · 口径',
    keys: [
      ['Tab', '聚焦触发元素时出卡'],
      ['Esc', '收起'],
    ],
  },
  {
    id: 'animated-file-upload',
    group: 'forms',
    cardHeight: 210,
    title: 'AnimatedFileUpload 文件上传区',
    summary:
      '拖文件进来时区块放大、图标上浮，放下后文件行错落滑入，删除时向右滑出、剩下的补位；整块是一个按钮，超限的文件过滤掉并提示。导入回测数据、策略文件用。',
    exports: ['AnimatedFileUpload', 'formatBytes'],
    propParts: [{ part: 'AnimatedFileUpload' }, { part: 'formatBytes', note: '字节数写成 B / KB / MB。' }],
    states: [
      '待机：虚线框与说明。',
      '拖入：框放大、实线强调色、图标上浮、说明换成「松开」。',
      '有文件：下面列出文件行，每行可移除。',
      '超限：红字提示（role=alert），超限文件不进列表。',
      '禁用：45% 不透明度，不响应拖放。',
    ],
    donts: [
      '不要在这里做上传进度：它只收文件，上传由调用方做。要带进度、失败重试的多文件清单用 FileImport（它把这里的 list 关掉、只用 onFilesAdded）。',
      '不要把 accept 当安全校验：它只是选择器的提示，要在服务端再验。',
    ],
    composition:
      'AnimatedFileUpload\n  input[type=file]（隐藏）\n  div role=button（落点）\n  p role=alert（错误）\n  ul（文件行）',
    keys: [['Enter / Space', '打开文件选择']],
  },
  {
    id: 'file-import',
    group: 'forms',
    cardHeight: 560,
    title: 'FileImport 资料导入',
    summary:
      '研究资料的导入面板：顶部「上传 / 粘贴 / 链接」三个来源页签，下面是多文件清单，每行类型图标、名字、大小、上传百分比、完成或失败，失败行有「重试 / 移除」。上传本身由调用方做：件只显示 items 给的状态，选了文件、粘了文字、给了链接、按了重试与移除都只回调。上传区是现有的 AnimatedFileUpload（list={false}）。研报 PDF、因子 CSV、回测结果 parquet 用。交互借自 Jamie Merrill 的「文档上传」，样子是我们的。',
    exports: ['FileImport'],
    propParts: [
      {
        part: 'FileImport',
        note: 'items 是调用方跟踪的清单；onPaste、onLink 给了才出现对应页签，两个都不给就只有上传区。id 在回调里带回来。',
      },
    ],
    states: [
      '排队：灰字「等待中」。',
      '上传中：状态字写百分比，行底贴 3 高的进度条；不给 progress 是不确定态的条。',
      '完成：ok 色的字加勾。',
      '失败：整行换危险色的边与底，状态字加叹号，原因（error）写在名字下面（role=alert），出现「重试」与「移除」。',
      '「移除」每行都有（上传中的也能移除，等于取消）；移除后焦点接给相邻的一行，没有了就回上传区。交接只在移除之后的第一次 items 变化里生效：调用方不同意移除（行还在）就作废。',
      '粘贴页签：文字框加「添加」，⌘/Ctrl+Enter 也添加，添加后清空；在框里粘贴文件或截图时转给 onFiles（同上传区的大小限制，超限提示 role=alert），件不去读剪贴板。',
      '链接页签：只认 http 与 https，不合法时框标红、框下写 labels.link.invalid；Enter 添加。',
      '超限的文件在上传区被拦下并提示，不进回调。',
      '禁用：整件不响应，上传区降到 45%。',
    ],
    donts: [
      '不要指望件去上传：它没有网络与定时器，进度、重试次数、失败原因都由调用方更新 items。',
      '不要把 accept 当安全校验：它只是选择器的提示，要在服务端再验。',
      '输入法组字时的 Enter 不算添加（isComposing 或 keyCode 229），别在外面再包一层去绕。',
    ],
    composition:
      'FileImport\n  Tabs（上传 / 粘贴 / 链接）\n    AnimatedFileUpload（list={false}）\n    Textarea + Button\n    Input + Button\n  section\n    p（计数）\n    ul > li × n（图标、名字、大小、状态、重试 / 移除、Progress）',
    keys: [
      ['← →', '在来源页签间走'],
      ['Enter / Space', '上传区：打开文件选择'],
      ['⌘/Ctrl + Enter', '粘贴页签：添加'],
      ['Enter', '链接页签：添加（输入法组字时不算）'],
      ['Tab', '行内：重试、移除两个按钮'],
    ],
  },
  {
    id: 'template-library',
    group: 'forms',
    cardHeight: 420,
    title: 'TemplateLibrary 模板库',
    summary:
      '左边可搜索、分组（我的 / 内置）的模板树，右边详情：标题与正文就地编辑（点即编辑，Esc 取消，⌘↵ 保存）、元信息、复制、「使用模板」。量化里放策略模板、提示词模板、回测配置模板。树是 UI SDK 的 Tree：↑↓ 走、→ 展开、← 收起、Enter 选中；搜索按标题过滤，命中的字高亮，命中的分支自动展开。内置分组只读，只能复制或使用。交互借自 Jamie Merrill 的「保存模板」「Inline editing」。',
    exports: ['TemplateLibrary'],
    propParts: [
      {
        part: 'TemplateLibrary',
        note: '数据（groups）、选中项都是调用方的；保存、使用、复制都只回调 id。onSave 返回的 Promise reject 时正文退回旧值并提示，标题照 InlineEdit 回滚。',
      },
    ],
    states: [
      '搜索：按标题不分大小写过滤；变体命中时留下它的父模板；没有命中的分组整组去掉；全无命中写 labels.noMatch。命中的字加粗加下划线，屏外区播报命中个数。',
      '选中：行上一条左 2px 前景线，不改字重。分组行是小字标题，不可选。',
      '就地编辑：标题照 InlineEdit（Enter 保存、Esc 放弃）；正文点一下变输入框，⌘/Ctrl+Enter 保存、Esc 放弃、点到外面也保存。',
      '输入法组字（isComposing 或 keyCode 229）时，Enter、Esc、⌘↵ 都不触发保存或放弃，搜索框的 Esc 也一样。',
      '内置分组（readOnly）：标题与正文只显示，不可编辑；复制与使用照常。',
      '复制：把「标题 + 正文」写进剪贴板，按钮字变「已复制」1.5 秒；剪贴板拒绝（没权限、不是安全上下文）时按钮字变 labels.copyFailed（同一个 aria-live 播报）并回调可选的 onCopyError(id, error)，不降级到 execCommand；给了 onDuplicate 才有「复制为我的模板」。',
      '保存失败由调用方提示：onSave 抛错或 Promise reject 时，开着的编辑器退回旧值并在正文下写 labels.bodyFailed；编辑中切走模板时没存的正文会在卸载那一刻补存一次；这时编辑器已卸载、失败看不到，所以件另外回调可选的 onSaveError(id, patch, error)，调用方在这里 toast。受控的外部状态改变（程序化换模板、换 groups）时，没存的草稿会丢。',
      '搜索中树可以收起、再展开（每次改搜索词重新全部展开）；清空搜索时把选中项的分组与父模板并进展开集合，选中项不会被藏起来。',
      '没选中：右边写 labels.empty。',
    ],
    donts: [
      '不要在件里存模板：groups 与保存都在调用方，件只回调 id 与改动的那一个字段。',
      '不要把 id 写重：分组与模板、变体的 id 全树唯一，树靠它定位。',
      '不要用它做长文档编辑：正文是纯文本，没有格式。',
    ],
    composition:
      'TemplateLibrary\n  div（左）\n    Input（搜索）\n    Tree > TreeItem（分组）> TreeItem（模板）> TreeItem（变体）\n  div（右）\n    InlineEdit（标题）\n    dl（元信息）\n    正文（button / textarea）\n    Button × 2–3（复制、复制为我的、使用模板）',
    keys: [
      ['↑ ↓', '树里上下走'],
      ['→ / ←', '展开 / 收起，或进子级 / 回父级'],
      ['Enter / Space', '选中这个模板'],
      ['Esc', '搜索框里清空；编辑中放弃修改'],
      ['⌘/Ctrl + Enter', '正文编辑中：保存'],
    ],
  },
  {
    id: 'expandable-cards',
    group: 'layout',
    cardHeight: 250,
    title: 'ExpandableCards 展开卡片',
    summary:
      '横排卡片，点一张它横向撑开、露出右边的详情，其余保持窄卡，再点收回。并排比较几个版本或方案（策略 v1 到 v4）。',
    exports: ['ExpandableCards'],
    propParts: [{ part: 'ExpandableCards' }],
    states: [
      '全部收起：窄卡，只有标题与一行摘要。',
      '展开一张：宽度弹开，详情带模糊淡入；点别的卡自动换开。',
      '卡多了：横向滚动，点中的卡滚到中间。',
    ],
    donts: ['不要放超过一屏的详情：详情区自己滚，但长内容应另开页面。', '不要放必须同时看见的内容：同时只展开一张。'],
    composition:
      'ExpandableCards\n  div role=group\n    motion.div（一张卡）\n      h3 > button（标题，整张卡面可点）\n      face\n      detail（展开时）',
    keys: [],
  },
  {
    id: 'time-machine-stack',
    group: 'layout',
    cardHeight: 330,
    title: 'TimeMachineStack 时间机器叠层',
    summary:
      '一摞面板按深度排开，只有最前一张可读；滚轮、拖动、方向键往后翻，前一张飞过观众、后一张补上。回看策略版本史：最前是当前版本，往后是更早的。',
    exports: ['TimeMachineStack'],
    propParts: [{ part: 'TimeMachineStack' }],
    states: [
      '静止：最前一张完整，后面的缩小、上移、往后推。',
      '翻页：最前一张飞出，下一张升到最前；往回翻则从前面落下。',
      '到头：滚轮交还给页面。',
      '读屏：aria-live 播报位置。',
    ],
    donts: [
      '不要放需要同时对比的东西：只有最前一张可读（要对比用 ExpandableCards）。',
      '不要放超过几十项：每次只挂 visibleCount 张，但翻起来要很多下。',
    ],
    composition: 'TimeMachineStack\n  div role=listbox\n    motion.div role=option（一张面板）\n  div aria-live',
    keys: [
      ['↓ / ↑', '往后 / 往前翻一张'],
      ['Home / End', '到最前 / 最后一张'],
      ['滚轮 / 拖动', '翻页'],
    ],
  },
  {
    id: 'floating-navbar',
    group: 'layout',
    cardHeight: 230,
    title: 'FloatingNavbar 悬浮导航条',
    summary:
      '一条胶囊浮在内容上，当前项的底块用弹簧滑到点中的项；往下滚时条淡出上移让路，往回滚立即出现，滚过 120px 后收紧。研究报告、长文档的页内跳转用。',
    exports: ['FloatingNavbar'],
    propParts: [{ part: 'FloatingNavbar' }],
    states: [
      '静止：胶囊在顶（或底）部居中。',
      '往下滚：淡出上移，不接收指针。',
      '往回滚：立即出现。',
      '滚过 120px：内边距收紧。',
    ],
    donts: ['不要当整个应用的导航：那是 SideNav。', '不要在没有滚动的页面里设 hideOnScroll：它没有可隐藏的时机。'],
    composition: 'FloatingNavbar\n  motion.nav\n    logo\n    ul > li > a / button（含滑动底块）\n    actions',
    keys: [],
  },
  {
    id: 'expandable-navbar',
    group: 'layout',
    cardHeight: 230,
    title: 'ExpandableNavbar 可展开导航条',
    summary:
      '一排入口，悬停或点击一个，条的下沿长出一块面板把条撑高；在入口间移动时面板按方向横向交叉淡入，高度跟着内容变。',
    exports: ['ExpandableNavbar'],
    propParts: [{ part: 'ExpandableNavbar' }],
    states: [
      '关闭：一排入口。',
      '打开：面板高度用弹簧撑开。',
      '换入口：面板按方向横向交叉淡入，高度过渡到新内容。',
      'Esc、点外面、焦点移出：收起；指针离开延迟 closeDelay 收起。',
    ],
    donts: ['不要在面板里放要填写的表单：指针离开会收起。', '入口多到一行放不下时不要用它。'],
    composition:
      'ExpandableNavbar\n  nav\n    ul > li > button（入口）\n    motion.div（高度）\n      role=region（面板）',
    keys: [
      ['Tab', '在入口间走'],
      ['Enter / Space', '开合面板'],
      ['Esc', '收起'],
    ],
  },
  {
    id: 'mac-terminal',
    group: 'readouts',
    cardHeight: 280,
    title: 'MacTerminal 终端窗',
    summary:
      '一段「命令逐字敲入、输出逐行出现」的脚本回放，用来演示回测日志、部署输出、AI 的推理过程。是回放，不是真终端：没有输入。离开屏幕或标签页隐藏时暂停。',
    exports: ['MacTerminal'],
    propParts: [{ part: 'MacTerminal' }],
    states: [
      '播放：命令打字、输出按 delay 出现，光标闪烁，自动滚到底。',
      'autoPlay 关：等点一下或按 Enter 开始。',
      'loop：播完停 1.5 秒后重来。',
      '成功、错误、注释行各用自己的 token 色。',
    ],
    donts: [
      '不要拿它当日志查看器：真的日志用 CodeBlock 或表格，它只回放脚本。',
      '不要把重要信息只放在逐字出现的行里：完整文本另有一份给读屏。',
    ],
    composition:
      'MacTerminal\n  div role=group\n    顶栏（交通灯 · 标题）\n    pre aria-hidden（回放内容）\n    div sr-only（完整文本）',
    keys: [],
  },
  {
    id: 'folder-reveal',
    group: 'motion',
    cardHeight: 300,
    title: 'FolderReveal 文件夹展开',
    summary:
      '一个合着的文件夹，悬停（或点击）时前盖翻开、里面几张卡扇形展开。装饰件：适用首页、营销页里「一组东西收在一起」的示意；不进交易主界面。',
    exports: ['FolderReveal'],
    propParts: [{ part: 'FolderReveal' }],
    states: [
      '合着：只露最上面一张卡的边。',
      '悬停或聚焦：前盖翻开，卡依次扇出。',
      'trigger=click：点开合；触屏一律点。',
    ],
    donts: ['不要放进交易主界面：它是插画式交互，不是数据容器。', '卡里不要放要点的东西：卡合着时 aria-hidden。'],
    composition: 'FolderReveal\n  div（透视）\n    svg（后板）\n    div aria-hidden（卡）\n    button（前盖）',
    keys: [],
  },
  {
    id: 'glass-card',
    group: 'motion',
    cardHeight: 170,
    title: 'GlassCard 玻璃卡',
    summary:
      '毛玻璃底、内沿高光、随指针的镜面高光，悬停轻轻抬起。装饰件：适用压在图片或渐变上的首页、营销页卡片；压在纯色底上没有意义，不进交易主界面。没有搬原件的 SVG 折射环。',
    exports: ['GlassCard'],
    propParts: [{ part: 'GlassCard' }],
    states: [
      '静止：毛玻璃与内沿高光。',
      '悬停（精细指针）：抬起 3px，镜面高光跟着指针。',
      '触屏：不抬起、没有镜面高光。',
    ],
    donts: ['不要放进交易主界面：背景模糊在大面积重绘时很贵。', '不要压在纯色底上：看不出玻璃。'],
    composition: 'GlassCard\n  motion.div\n    span（色散边）\n    span（镜面高光）\n    div（内容）',
    keys: [],
  },
  {
    id: 'glow-hover-card',
    group: 'motion',
    cardHeight: 130,
    title: 'GlowHoverCard 悬停辉光卡',
    summary:
      '指针在卡上移动时，一团强调色的光斑跟着它，边线在光斑处亮起来。装饰件：适用首页的功能入口卡；不进交易主界面。光斑不跨卡（与原件的差别）。',
    exports: ['GlowHoverCard'],
    propParts: [{ part: 'GlowHoverCard' }],
    states: ['静止：没有光斑。', '悬停：光斑与边线亮起，渐入。', '离开：光斑渐出。'],
    donts: ['不要放进交易主界面。', '不要把 color 写成会和涨跌色混淆的红绿。'],
    composition: 'GlowHoverCard\n  div\n    span（光斑）\n    div（内容）',
    keys: [],
  },
  {
    id: 'gooey-popover',
    group: 'motion',
    cardHeight: 260,
    title: 'GooeyPopover 软糖弹出层',
    summary:
      '圆钮点开，一块「液体」从圆钮里长出来变成内容面板，收起时缩回去；SVG goo 滤镜只画形状，文字在滤镜上层不糊。装饰件：适用首页、营销页的小彩蛋式入口；交易主界面的弹层用 Popover。',
    exports: ['GooeyPopover'],
    propParts: [{ part: 'GooeyPopover' }],
    states: ['收起：一个圆钮。', '展开：形状从圆钮长到面板大小，内容在 57% 处淡入。', '点外面或按 Esc：缩回。'],
    donts: ['不要放进交易主界面：圆钮到面板的形变没有语义。', '不要放要填的长表单：面板靠点外面收起。'],
    composition:
      'GooeyPopover\n  svg（goo 滤镜）\n  div（滤镜层）\n  button（圆钮）\n  motion.div（面板）\n  div（隐藏镜像，量高度）',
    keys: [],
  },
  {
    id: 'morph-surface',
    group: 'motion',
    cardHeight: 190,
    title: 'MorphSurface 变形面',
    summary:
      '一颗小药丸点开后自己长成一张面板，宽、高、圆角一起弹簧过渡；点外面或按 Esc 收回。装饰件：适用首页浮在页面一角的「问 AI」入口；交易主界面提问走命令面板或 AI 输入件。',
    exports: ['MorphSurface'],
    propParts: [{ part: 'MorphSurface' }],
    states: ['收起：药丸，圆角 20。', '展开：宽高圆角一起弹簧过渡到面板，内容淡入；收起时延迟 80ms 让内容先淡出。'],
    donts: [
      '不要放进交易主界面：面板盖在内容上，靠点外面收起，盯盘时容易误触。',
      '原件写死的文案与输入框不在这里：外壳只管变形，内容由调用方传。',
    ],
    composition: 'MorphSurface\n  motion.div（变形的外壳）\n    button（药丸）\n    motion.div（面板内容）',
    keys: [],
  },
  {
    id: 'tilt-card',
    group: 'motion',
    cardHeight: 150,
    title: 'TiltCard 倾斜卡',
    summary:
      '指针在卡上移动时，卡跟着转（最多 12 度），一道高光跟着走，可选让带 data-tilt-depth 的子元素按深度错位出视差。装饰件：适用首页、营销页的功能卡；行情与下单区要稳，不进交易主界面。',
    exports: ['TiltCard'],
    propParts: [{ part: 'TiltCard' }],
    states: [
      '静止：平放。',
      '悬停（精细指针）：倾斜加放大，高光跟着指针。',
      '键盘聚焦：固定的小倾斜。',
      '触屏：不倾斜。',
    ],
    donts: ['不要放进交易主界面。', '不要在要读的长文字卡上用：转动时文字会糊。'],
    composition: 'TiltCard\n  div（透视）\n    motion.div（倾斜）\n      内容\n      div（高光）',
    keys: [],
  },
  {
    id: 'animated-list',
    group: 'feedback',
    cardHeight: 420,
    title: 'AnimatedList 信息流进场',
    summary:
      '新闻快讯、成交回报这类往上顶的信息流：新条目从上方弹性插入并带蓝线高亮，旧条目被挤着下移，超出 maxVisible 的从底部淡出。鼠标停在列表上时新条目先攒着、不往下挤，移开后一次进来，攒了几条可提示。递减（越旧越淡）默认关，信息流要让每一条都读得清。',
    exports: ['AnimatedList'],
    propParts: [
      {
        part: 'AnimatedList',
        note: '条目按显示顺序从上到下给，id 稳定；列表自己比较前后两次的 id 决定谁进谁出。放进 NewsFeed 的列表前面做「新到」区，或给成交回报、炸板提醒这类短流用。',
      },
    ],
    states: [
      '新条目：从上方 14px 处缩放弹入（弹簧 0.25s），带 k-live-enter 的蓝线高亮；一次来几条依次落下。',
      '被挤下移：layout 动画，位置平滑过渡。',
      '悬停：新条目攒着，pendingLabel 给了就出「n 条新快讯」；移开后一起进来。',
      '超出 maxVisible：最老的从底部淡出。',
    ],
    donts: [
      '不要拿它画上千行的表格：每行是一个 layout 动画，行多了用 DataGrid 或 NewsFeed 的虚拟滚动。',
      '不要在信息流上开 recede 再叠高亮：越旧越淡会让人漏读。',
      'onItemClick 开着时每条要给 label。',
    ],
    composition:
      'AnimatedList\n  div\n    span（pendingLabel，role=status）\n    ul（aria-live=polite）\n      motion.li（一条）',
    keys: [
      ['Tab', 'onItemClick 开着时在每条按钮间走'],
      ['Enter / Space', '点中当前条'],
    ],
  },
  {
    id: 'infinite-slider',
    group: 'quotes',
    cardHeight: 300,
    title: 'InfiniteSlider 行情跑马灯',
    summary:
      '无限滚动条，行情跑马灯（Ticker tape）的底座：内容复制一份首尾相接，匀速平移，没有接缝。速度按像素每秒，悬停可减速或停住，暂停与恢复都是平滑的变速，不跳。内容放 RollingText 价格与涨跌色，价格变了数字滚、整串闪一下。',
    exports: ['InfiniteSlider'],
    propParts: [
      {
        part: 'InfiniteSlider',
        note: '只给一份内容，件自己复制第二份；第二份 aria-hidden，读屏只读一遍。paused 是受控的，接 LiveToggle 或页面可见性。',
      },
    ],
    states: [
      '滚动：按 speed 像素每秒匀速，reverse 反向，direction=vertical 竖向。',
      '悬停：减速到 speedOnHover（0 就是停住），移开恢复，速度平滑趋近，不跳。',
      'paused：减速到停，恢复时从原位继续。',
    ],
    donts: [
      '不要在里面放要点击的小控件：它一直在动，目标不好点；要点的用 Watchlist 或 QuoteTable。',
      '不要用它承载唯一的重要信息：读屏用户读到的是静态的一份。',
      '速度别超过 100 像素每秒：读不清。',
    ],
    composition:
      'InfiniteSlider\n  div（role=group）\n    motion.div（轨）\n      div（第一份）\n      div（第二份，aria-hidden）',
    keys: [],
  },
  {
    id: 'dynamic-island',
    group: 'feedback',
    cardHeight: 280,
    title: 'DynamicIsland 通知岛',
    summary:
      '一个胶囊，内容换了它就弹着变成新内容的大小；旧内容模糊淡出、新内容从略小处模糊淡入。拿来放成交回报、炸板提醒、连接状态这类「一眼看到、过会儿退回」的通知。内容与切换时机都由调用方定，件只管那一下弹性变形。',
    exports: ['DynamicIsland'],
    propParts: [
      {
        part: 'DynamicIsland',
        note: 'view 是当前内容的键，换了才触发过渡；内容变了读屏礼貌播报（role=status、aria-live=polite）。',
      },
    ],
    states: [
      '内容换了：胶囊按 snappy 令牌曲线变到新内容的大小，内容模糊淡入。',
      '同一 view 内内容变了：只改内容，不触发过渡。',
    ],
    donts: [
      '不要同时放两座岛：一个窗口只有一个通知出口。',
      '不要用它承载要处理的事（确认、拒绝）：它会被下一条通知顶掉，要处理的用 Toast 或 Dialog。',
      '内容别比 360px 宽：胶囊拉太宽会盖住顶栏。',
    ],
    composition: 'DynamicIsland\n  div\n    motion.div（胶囊，role=status）\n      motion.div（内容，key=view）',
    keys: [],
  },
  {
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
  },
  {
    id: 'animated-avatar-group',
    group: 'quotes',
    cardHeight: 150,
    title: 'AnimatedAvatarGroup 品种徽标堆',
    summary:
      '重叠的 SymbolMark 堆：ETF 前几大持仓、板块成分、相关品种一行放得下；悬停时拉开、略放大，超出的折成「+n」。外圈用底色描边把相邻两枚隔开。只有有鼠标的设备才展开。与 Avatar / AvatarGroup 的分工：那是人的头像，这是品种徽标。',
    exports: ['AnimatedAvatarGroup'],
    propParts: [{ part: 'AnimatedAvatarGroup', note: '每枚的 name 是读屏名与悬停提示；label 是整组的读屏名。' }],
    states: [
      '收拢：按 overlap 比例重叠，层级前高后低。',
      '悬停（有鼠标）：拉开 4px 间隔、放大 1.05，依次错开 30ms。',
      '超出 maxVisible：末尾一个「+n」圆。',
    ],
    donts: [
      '不要用它放要点击的品种：徽标是装饰性的堆，要点的用 Watchlist。',
      '不要超过 6 枚可见：再多就读不出谁是谁。',
    ],
    composition: 'AnimatedAvatarGroup\n  div（role=group）\n    motion.span\n      SymbolMark\n    motion.span（+n）',
    keys: [],
  },
  {
    id: 'hover-expand',
    group: 'layout',
    cardHeight: 230,
    title: 'HoverExpand 悬停展开面板',
    summary:
      '并排的一组面板，鼠标移到哪块哪块撑开（flex-grow 弹簧 4 比 1），其余收窄、标题竖排；键盘聚焦与方向键同样展开。拿来放板块概览、策略卡、情景对比这类「同时只看一块细节」的并列项。触屏没有悬停，点击展开。',
    exports: ['HoverExpand'],
    propParts: [
      { part: 'HoverExpand', note: 'activeIndex 受控；面板是 aria-pressed 的按钮，children 只在展开时渲染。' },
    ],
    states: ['展开：flex-grow 4，显示 children。', '收起：flex-grow 1，只剩竖排标题。', '聚焦：同悬停，立即展开。'],
    donts: [
      '展开区不要放可点击的控件：悬停到别的面板它就收起了；要交互的内容用 Tabs。',
      '不要超过 5 个面板：收起后标题挤不下。',
    ],
    composition: 'HoverExpand\n  div（role=group）\n    motion.button\n      motion.div（标题与内容）',
    keys: [
      ['← → / ↑ ↓', '横排 / 竖排时切到相邻面板'],
      ['Tab', '聚焦即展开'],
    ],
  },
  {
    id: 'dither-chart',
    group: 'readouts',
    cardHeight: 520,
    title: 'DitherChart 抖动点阵图',
    summary:
      '整张图都由方点拼出来的小图：先在低分辨率画布上画线、柱、堆叠、环、仪表、漏斗或热力，再按 Bayer 矩阵把透明度量化成有点没点，放大成像素风。与 DotMatrix 的分工：DotMatrix 是 SVG 里的固定点阵纹理，DitherChart 是整图。装饰性的概览，不可取值，读准数用 Sparkline 与 EquityCurve。',
    exports: ['DitherChart', 'DITHER_CHART_VARIANTS'],
    propParts: [
      {
        part: 'DitherChart',
        note: '画布图：读屏靠 description（必填）；颜色是 CSS 颜色，画前解析成实色，所以 token 也能用。',
      },
      { part: 'DITHER_CHART_VARIANTS', note: '常量：七种款式的名字。' },
    ],
    states: [
      '进入视口：900ms 缓出画入（animate 为 false 直接画满）。',
      '每个序列按 TONE_RAMP 取不同点阵密度，靠密度而不是只靠色相区分。',
      'matrix 2、4、8：越大渐变越细。',
    ],
    donts: ['不要拿它读精确数值：没有悬停与坐标。', '不要放进要截图比对的页：画入动画与点阵都依赖设备像素比。'],
    composition: 'DitherChart\n  figure\n    canvas（aria-hidden）\n    span.sr-only（description）',
    keys: [],
  },
  {
    id: 'count-badge',
    group: 'readouts',
    cardHeight: 300,
    title: 'CountBadge 角标',
    summary:
      '贴在任何元素角上的角标：点、数字、状态点三种；数字变了按增减方向上下滚，0 时淡出，超过上限写「99+」；可选向外扩散的一圈。与 NotificationBell 的分工：铃是「铃 + 未读数」一个整件，CountBadge 是通用的、贴在头像、标签页、图标按钮上的那一颗。',
    exports: ['CountBadge'],
    propParts: [
      {
        part: 'CountBadge',
        note: 'label 要带数字（「3 条未读」），变了会播报；不给 label 是纯装饰（aria-hidden、不播报）。inline 是跟在文字后的行内数字（不定位角上、不画占位），status="neutral" 用中性灰调。',
      },
    ],
    states: [
      'count：数字，0 时淡出（showZero 保留）；增减时数字上下滚。',
      'dot：纯点，ping 时外扩一圈。',
      'status：online 绿、away 琥珀、busy 红、offline 灰，带底色描边。',
      'inline：行内数字，跟在文字后排；status="neutral" 中性灰，其余用强调色。',
    ],
    donts: [
      '不要只用颜色传状态：承载数时 label 里写出状态词；纯装饰时把数写进宿主元素的读屏名。',
      '不要在同一个元素上叠两颗角标。',
    ],
    composition:
      'CountBadge\n  span\n    children\n    motion.span（role=status）\n      span（数字）\n      span（ping）',
    keys: [],
  },
  {
    id: 'switchboard-card',
    group: 'readouts',
    cardHeight: 620,
    title: 'SwitchboardCard 灯板卡片',
    summary:
      '一块小灯阵加标题与说明：灯按 lit 矩阵常亮，或按种子随机明灭（灭、中、亮三档，像交换机面板）。拿来做「市场活跃度」「在线品种」这类带装饰意味的总览卡。随机用带种子的线性同余，同一个种子同一串，可暂停。',
    exports: ['SwitchboardCard', 'litIndexes'],
    propParts: [
      { part: 'SwitchboardCard', note: '给 onClick 整卡就是按钮（读屏名是 title）；不给就是静态卡。' },
      { part: 'litIndexes', note: '纯函数 (lit, columns, rows)：把一维或二维的 0/1 图案转成亮灯的序号。' },
    ],
    states: [
      'lit 给定：图案常亮。',
      'random：每 200ms 让约 20% 的灯推进一档（灭、中、亮）。',
      'paused：随机的灯停在当下。',
    ],
    donts: ['不要拿灯阵读数：灯没有刻度，数要写在标题或说明里。', '同一页别放超过两块随机的：同时闪会分散注意。'],
    composition:
      'SwitchboardCard\n  button（有 onClick 时）\n    div\n      div（灯阵）\n        span（一盏灯）\n      h3\n      p',
    keys: [['Enter / Space', '有 onClick 时点中整卡']],
  },
  {
    id: 'animated-tags',
    group: 'forms',
    cardHeight: 320,
    title: 'AnimatedTags 标签挑选',
    summary:
      '上面是「已选」，下面是「可选」，点一个标签它就飞到另一边（布局动画加模糊淡出淡入）。拿来选关注板块、策略标签、自选分组。与 ChipGroup 的分工：ChipGroup 是原地开关的筛选芯片，选中不换位置；AnimatedTags 把选中的拎出来单独放，适合要看清「我选了哪几个」。',
    exports: ['AnimatedTags'],
    propParts: [
      { part: 'AnimatedTags', note: 'selected 受控；labels 五项必填（两个区的小标题、空态、移除与添加的读屏名）。' },
    ],
    states: ['已选区：标签带 ×，点一下移走；空时显示 empty。', '可选区：标签带 +，点一下加入。'],
    donts: [
      '不要超过 20 个标签：两个区都会换行成一堆；多的用 MultiSelect 带搜索。',
      '不要拿它做互斥选择：互斥用 ToggleGroup 或 RadioGroup。',
    ],
    composition: 'AnimatedTags\n  div\n    div（已选）\n      motion.button\n    div（可选）\n      motion.button',
    keys: [
      ['Tab', '在标签间走'],
      ['Enter / Space', '加入或移除'],
    ],
  },
  {
    id: 'exposure-slider',
    group: 'forms',
    cardHeight: 300,
    title: 'ExposureSlider 双向刻度尺',
    summary:
      '刻度尺式的双向调节：中间一根定位线，左右拖动刻度尺，对准的刻度亮起，上方的环形读数左半圆表示负、右半圆表示正。拿来调净敞口、仓位偏移、杠杆这类中点是 0 的量；松手吸附到刻度。tone=pnl 时正负按涨跌色着色。',
    exports: ['ExposureSlider'],
    propParts: [
      {
        part: 'ExposureSlider',
        note: 'role=slider：aria-valuenow 是当前值，aria-valuetext 是 format 的结果。受控 value 与 onValueChange。',
      },
    ],
    states: [
      '拖动：刻度尺跟手，弹簧平滑，松手吸附。',
      '键盘：← → 一格，PageUp / PageDown 十格，Home / End 到两端。',
      '值为 0：环不画弧，数字用中性色。',
    ],
    donts: ['不要用来输入精确数字：刻度尺适合粗调，精确值用 NumberInput。', '不要用于只有正数的量：用 RulerSlider。'],
    composition: 'ExposureSlider\n  div\n    div（环形读数）\n    div（role=slider）\n      motion.ul\n        Notch',
    keys: [
      ['← → / ↑ ↓', '一格'],
      ['PageUp / PageDown', '十格'],
      ['Home / End', '到最小 / 最大'],
    ],
  },
  {
    id: 'ruler-slider',
    group: 'forms',
    cardHeight: 480,
    title: 'RulerSlider 单向刻度尺',
    summary:
      '只有一侧的量用的刻度尺：中间一根定位线，左右拖动刻度尺，从 min 到当前值的刻度都亮，上方的环从 12 点顺时针画到当前值占全程的比例。拿来调仓位比例、杠杆、数量占可用的百分比；手感照 ExposureSlider，点一下刻度就滑到那一格（交互照 TradingView 下单面板的数量滑块）。',
    exports: ['RulerSlider'],
    propParts: [
      {
        part: 'RulerSlider',
        note: 'role=slider：aria-valuenow 是当前值，aria-valuetext 是 format 的结果。受控 value 与 onValueChange；带数字的大刻度只标 majorEvery × step 整数倍上的值。',
      },
    ],
    states: [
      '拖动：刻度尺跟手，弹簧平滑，松手吸附。',
      '点按：挪不到 4px 算点，点的那一格滑到定位线下。',
      '键盘：← → 一格，Shift + ← → 与 PageUp / PageDown 一大格，Home / End 到两端。',
      '值在 min：环不画弧，数字用中性色。',
    ],
    donts: [
      '不要用于有正有负、中点是 0 的量：用 ExposureSlider。',
      '不要用来输入精确数字：刻度尺适合粗调，精确值用 NumberInput。',
    ],
    composition:
      'RulerSlider\n  div\n    div（环形读数）\n    div（role=slider）\n      motion.ul\n        Notch（大刻度带数字）',
    keys: [
      ['← → / ↑ ↓', '一格'],
      ['Shift + ← → / PageUp / PageDown', '一大格（majorEvery 格）'],
      ['Home / End', '到最小 / 最大'],
    ],
  },
  {
    id: 'scrubber',
    group: 'forms',
    cardHeight: 380,
    title: 'Scrubber 擦洗条',
    summary:
      '一条带填充的擦洗控件：左边写名字，右边写读数，在条上按下并拖动就把值擦到那里，松手停住，值按步长吸附。拿来擦回测的回看时间点、拖下单数量、调价格偏移。把手平时小而淡，悬停、聚焦与拖动时变实。',
    exports: ['Scrubber', 'scrubSnap', 'scrubValueAt'],
    propParts: [
      {
        part: 'Scrubber',
        note: 'role=slider：名字取 label，aria-valuetext 是 format 的结果。受控 value 与 onValueChange；不给 value 就自己持有。',
      },
      { part: 'scrubSnap', note: '纯函数 (value, min, max, step)：夹进范围并吸附到步长。' },
      { part: 'scrubValueAt', note: '纯函数 (x, width, min, max, step)：条上的横坐标换成值；宽为 0 返回 null。' },
    ],
    states: [
      '静止：把手小而淡，填充到当前值。',
      '悬停或聚焦：把手变实放大。',
      '拖动：填充与把手跟手，没有过渡；松手停在吸附后的值。',
      '到两端：值夹在最小或最大，不越界。',
    ],
    donts: [
      '不要用来填表单里的必填数值：表单里的单值与区间用 Slider，精确数字用 NumberInput。',
      '不要不写读数格式：调用方用 format 给单位或日期，条里只有一个读数。',
    ],
    composition: 'Scrubber\n  div（role=slider）\n    填充 · 刻度点 · 把手\n    名字 · 读数',
    keys: [
      ['← → / ↑ ↓', '走一步'],
      ['Shift + 方向键 / PageUp / PageDown', '走十步'],
      ['Home / End', '到最小 / 最大'],
    ],
  },
  {
    id: 'power-off-slide',
    group: 'forms',
    cardHeight: 220,
    title: 'PowerOffSlide 滑动确认',
    summary:
      '把圆钮从左拖到头才算数，拖不到头松手就弹回。拿来做「全部平仓」「清仓」「关闭策略」这类不可轻易误触的操作。轨上的字有一道光扫过，圆钮拖远了字渐渐淡掉；确认后轨换成「执行中」文字，到点圆钮回位。键盘与读屏另有路：圆钮聚焦后按 Enter 或空格直接确认。',
    exports: ['PowerOffSlide'],
    propParts: [
      { part: 'PowerOffSlide', note: 'label、busyLabel 与 icon 必填；onConfirm 只在拖到头或键盘确认时调一次。' },
    ],
    states: [
      '待机：圆钮在左端，轨上字闪光。',
      '拖动：圆钮跟手，超过 160px 松手算确认。',
      '执行中：轨换成 busyLabel（role=status），duration 后回位。',
      '禁用：圆钮半透明不可拖。',
    ],
    donts: [
      '不要用来确认可撤销的小事：普通确认用 Dialog 或 Button。',
      '不要把它当唯一的确认入口：键盘与读屏靠 Enter，要在文档里写出来。',
    ],
    composition:
      'PowerOffSlide\n  div\n    div（轨）\n      motion.div（字）\n      motion.div（role=button，圆钮）\n    p（执行中）',
    keys: [['Enter / Space', '圆钮聚焦时直接确认']],
  },
  {
    id: 'animated-stepper',
    group: 'layout',
    cardHeight: 520,
    title: 'AnimatedStepper 步骤条',
    summary:
      '步骤条：下单向导（选品种、填参数、确认）这类多步流程。当前步的圆点外扩一圈光环，完成的步打钩（笔画画出来），步与步之间的线随进度填满，下方内容按前进或后退方向滑入。横排与竖排两种。与 StepPlayer 的分工：StepPlayer 是回放控制，这个是用户自己填的流程进度。',
    exports: ['AnimatedStepper'],
    propParts: [
      {
        part: 'AnimatedStepper',
        note: 'currentStep 受控；allowClickNavigation 关着时步骤只能从外面改，圆点是禁用的。',
      },
    ],
    states: [
      '未到：灰线圆点显示序号。',
      '当前：强调色实心，外扩一圈光环。',
      '完成：打钩，线填满。',
      'allowClickNavigation：点或方向键走任意步。',
    ],
    donts: ['不要超过 6 步：横排标题挤不下。', '步骤互相独立可任意顺序时用 Tabs。'],
    composition:
      'AnimatedStepper\n  div\n    div（role=tablist）\n      motion.button（role=tab）\n    div（role=tabpanel）\n      motion.div（内容）',
    keys: [
      ['← → / ↑ ↓', '允许点击导航时在步骤间走'],
      ['Tab', '焦点只停在当前步'],
    ],
  },
  {
    id: 'squircle',
    group: 'layout',
    cardHeight: 220,
    title: 'Squircle 平滑圆角',
    summary:
      '把元素用 clip-path 裁成曲率连续的圆角矩形（苹果图标那种角）：比 border-radius 的圆弧过渡柔和。smoothing 为 0 就是普通圆角，1 把曲线推到很深。边框改成沿同一条曲线画的 SVG 描边（CSS 边框会被裁断）。本系统的面板默认直角，这件只给头像、徽标、图标底这类单个小方块用。',
    exports: ['Squircle', 'squirclePath'],
    propParts: [
      { part: 'Squircle', note: '裁切会连阴影与焦点环一起裁掉：不要给它放要伸出去的东西。' },
      { part: 'squirclePath', note: '纯函数 (宽, 高, 半径, 平滑度)：返回 clip-path: path() 用的 SVG 路径。' },
    ],
    states: [
      'smoothing 0：与 border-radius 一样。',
      'smoothing 0.6（默认）：柔和的连续曲率。',
      'border：沿曲线的 1px 描边。',
    ],
    donts: [
      '不要用在要带焦点环的可聚焦元素上：焦点环会被裁掉。',
      '不要在一个面板里混用 Squircle 与直角：整块面板统一。',
    ],
    composition: 'Squircle\n  div（clip-path）\n    children\n    svg（描边，border 时）',
    keys: [],
  },
  {
    id: 'grid-loader',
    group: 'feedback',
    cardHeight: 360,
    title: 'GridLoader 点阵加载',
    summary:
      '3×3 像素点阵的转圈：几何小方块按图案亮起、呼吸（pulse）、依次点亮（stagger）或整图案轮换（sequence），带一点辉光。与 Loading 的分工：Loading 是「等数据时先出骨架」的整块门，GridLoader 是小的、不定长等待指示（按钮里、面板角上、AI 在想）。图案有 15 个常用的，也可传自己的 3×3 矩阵。',
    exports: ['GridLoader', 'GRID_LOADER_PATTERNS'],
    propParts: [
      { part: 'GridLoader', note: 'role=status，label 必填。颜色是任意 CSS 颜色，默认当前文字色。' },
      { part: 'GRID_LOADER_PATTERNS', note: '常量：15 个预置图案（3×3 的 0/1 矩阵）。' },
    ],
    states: [
      'pulse：亮的格 0.4 到 1 之间呼吸。',
      'stagger：亮的格按顺序一个一个点亮再灭。',
      'sequence：每个周期换下一个图案。',
      'still：只画图案，不动。',
    ],
    donts: ['不要用来表示有进度的等待：有进度用 Progress。', '不要在一屏里放超过三个：同时闪烁抢注意。'],
    composition: 'GridLoader\n  span（role=status）\n    motion.span（一格）',
    keys: [],
  },
  {
    id: 'motion-loader',
    group: 'feedback',
    cardHeight: 360,
    title: 'MotionLoader 圆形加载',
    summary:
      '一组连续运动的小加载指示：轨道、彗星、雷达、波形条、点环、呼吸光、方块蛇、变形环；都从 size 一个数缩放，颜色跟文字色。波形条与行情的条形很搭，点环适合行内。与 GridLoader 的分工：GridLoader 是像素点阵，MotionLoader 是连续运动的圆形。',
    exports: ['MotionLoader', 'MOTION_LOADER_VARIANTS'],
    propParts: [
      { part: 'MotionLoader', note: 'role=status，label 必填；speed 是倍率。' },
      { part: 'MOTION_LOADER_VARIANTS', note: '常量：八个款式的名字。' },
    ],
    states: ['八个款式各自循环；size 缩放到 16px 也能读出。', 'speed 2 为两倍速。'],
    donts: ['不要拿它当进度条：它不表示进度。', '不要给它加文字说明靠颜色：说明写在 label 里。'],
    composition: 'MotionLoader\n  span（role=status）\n    （款式的运动层）',
    keys: [],
  },
  {
    id: 'page-preloader',
    group: 'feedback',
    cardHeight: 340,
    title: 'PagePreloader 进场遮罩',
    summary:
      '面板或整页的进场遮罩：先盖住内容停一会儿，数据就绪后用幕布、阶梯、像素、文字四种方式之一揭开。用在切换工作区、冷启动首屏。默认只盖住父级，整页遮罩要显式 fullScreen。与 Loading 的分工：Loading 管等数据时的骨架与超时，PagePreloader 只管「揭开」这一下，两者可叠着用。',
    exports: ['PagePreloader', 'PAGE_PRELOADER_VARIANTS', 'preloaderExitMs'],
    propParts: [
      {
        part: 'PagePreloader',
        note: 'active 受控：设为 false 播揭开；不传就停 duration 毫秒后自己揭开。揭开完成后卸载并调 onComplete。',
      },
      { part: 'PAGE_PRELOADER_VARIANTS', note: '常量：四个款式的名字。' },
      { part: 'preloaderExitMs', note: '纯函数 (款式, 列数)：揭开这一下要多少毫秒。' },
    ],
    states: [
      'hold：遮罩盖住，文字款循环换词。',
      'exiting：按款式揭开（幕布向两侧、阶梯逐列下沉、像素乱序消失、文字上滑）。',
      'idle：卸载，什么也不画。',
    ],
    donts: [
      '不要用来掩盖慢：停留时间超过 1.5 秒就该显示真实的加载状态。',
      '不要每次切页都用：只在工作区或整页冷启动时用一次。',
    ],
    composition: 'PagePreloader\n  div（role=status）\n    （款式层：幕布 / 阶梯 / 像素 / 文字）',
    keys: [],
  },
  {
    id: 'scroll-progress',
    group: 'feedback',
    cardHeight: 380,
    title: 'ScrollProgress 滚动进度',
    summary:
      '读长文（研报、新闻正文、策略报告）时指示读到哪了：条、环、数字、分段四种；值经弹簧平滑，不跟着滚轮的颗粒抖。自己读滚动位置（窗口，或 container 指定的滚动容器），不用传值。与 Progress 的分工：Progress 是受控的任务进度，这个读滚动。',
    exports: ['ScrollProgress'],
    propParts: [
      {
        part: 'ScrollProgress',
        note: 'role=progressbar，aria-valuenow 是百分比；label 必填。position=top 或 bottom 时是 sticky，钉在滚动容器的边上。',
      },
    ],
    states: [
      'bar：顶边一条，前端带亮头。',
      'ring：圆环，showValue 时中间写百分比。',
      'number：只有大数字。',
      'segments：一排胶囊依次填满。',
    ],
    donts: ['不要用它表示任务进度：那是 Progress 的事。', '不要在内容短到不滚动的页面放：它永远是 0。'],
    composition: 'ScrollProgress\n  div（role=progressbar）\n    motion.div / svg / span / 胶囊',
    keys: [],
  },
  // —— 动效：过场、背景、特效、媒体（改自 SmoothUI，MIT）——
  {
    id: 'shader-reveal',
    group: 'motion',
    cardHeight: 256,
    title: 'ShaderReveal 着色器过场',
    summary:
      '视图切换时，一层 WebGL 着色器的光带扫过，遮住的那一刻换内容，播完淡去；八种变体（noise、zoom、circle、wipe、luma、planetary、stripes、push）共用一个件。适用持仓、订单、成交这类整块视图的切换；表格里的行刷新不要用。颜色取主题 token，WebGL 不可用或标签页隐藏时退回普通淡入淡出。',
    exports: ['ShaderReveal'],
    propParts: [{ part: 'ShaderReveal' }],
    states: [
      '静止：画布全透明，不画、不占动画帧。',
      '播放：transitionKey 一变就播，过半换内容，约 1 秒；播放中 data-transitioning=true。',
      '被打断：新的 transitionKey 来了就取消上一次，从头再播。',
      'WebGL 不可用：旧内容淡出、换内容、新内容淡入，总时长不变。',
    ],
    donts: [
      '不要用在表格行或价格的刷新上：那是 LiveFlash 与 ReadoutFlash 的事。',
      '不要在内容要读时反复触发：一次过场约 1 秒，用户切得比它快就取消上一次。',
      '不要在动画期间依赖旧内容：换内容发生在过半时刻，之前读到的还是旧的。',
    ],
    composition: 'ShaderReveal\n  div（内容层，换内容时淡出淡入的是它）\n  canvas（aria-hidden，WebGL 光带）',
    keys: [],
  },
  {
    id: 'sdf-blob-transition',
    group: 'motion',
    cardHeight: 212,
    title: 'SdfBlobTransition 融球过场',
    summary:
      '圆、扭环、两球相融、放射圆簇与全部叠加五种距离场形状，从中间长大，遮住的那一刻换内容。和 ShaderReveal 共用同一个 WebGL 引擎，形状更柔，适合首页与引导页的切换；盘中视图用更克制的 ShaderReveal 的 wipe。',
    exports: ['SdfBlobTransition'],
    propParts: [{ part: 'SdfBlobTransition' }],
    states: ['静止：不画。', '播放：约 1.1 秒，过半换内容。', 'WebGL 不可用：普通淡入淡出。'],
    donts: ['不要用在高频切换的视图上。', '不要拿它盖住需要立刻读的数据。'],
    composition: 'SdfBlobTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
    keys: [],
  },
  {
    id: 'aperture-blur-transition',
    group: 'motion',
    cardHeight: 210,
    title: 'ApertureBlurTransition 光圈过场',
    summary:
      '一圈光从中心像光圈一样扩开，带细微的边缘起伏与颗粒，约 0.76 秒，是几个着色器过场里最短的。适合对话框式的内容整体换一页；颜色取主题 token。',
    exports: ['ApertureBlurTransition'],
    propParts: [{ part: 'ApertureBlurTransition' }],
    states: ['静止：不画。', '播放：约 0.76 秒，进度到 0.48 换内容。', 'WebGL 不可用：普通淡入淡出。'],
    donts: ['不要用在盘中行情区。', '不要同时放几个：每个过场件占一个 WebGL 上下文，浏览器对上下文数有上限。'],
    composition: 'ApertureBlurTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
    keys: [],
  },
  {
    id: 'signal-motion',
    group: 'motion',
    cardHeight: 260,
    title: 'SignalMotion 信号动效',
    summary: '18 种一次性入场动效，最后合成一个方块。选一个名称预览，再点一次重播。',
    exports: ['SignalMotion'],
    propParts: [{ part: 'SignalMotion' }],
    states: ['挂载或切换 variant 时播放一次。', '减少动效时直接显示方块。'],
    donts: ['不用在高频行情更新或连续告警中。'],
    composition: 'SignalMotion\n  span（装饰层）\n    svg（288 × 64）',
    keys: [],
  },
  {
    id: 'chroma-blur-transition',
    group: 'motion',
    cardHeight: 210,
    title: 'ChromaBlurTransition 色散过场',
    summary:
      '一道带色散的柔光帘子斜着扫过整块内容，约 1 秒；比光圈更柔、更慢。适合整页或整块视图的切换；颜色取主题 token。',
    exports: ['ChromaBlurTransition'],
    propParts: [{ part: 'ChromaBlurTransition' }],
    states: ['静止：不画。', '播放：约 1.04 秒，过半换内容。', 'WebGL 不可用：普通淡入淡出。'],
    donts: ['不要用在盘中行情区。', '不要同时放几个：每个过场件占一个 WebGL 上下文。'],
    composition: 'ChromaBlurTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
    keys: [],
  },
  // —— 数学质感（#384）：程序化、可计算、可验证；数学移植自 XartLab/design-pipeline 的模板库（MIT）——
  {
    id: 'contour-field',
    group: 'motion',
    cardHeight: 240,
    title: 'ContourField 等高线场',
    summary:
      '固定种子的地形高度场（三个八度的梯度噪声加域扭曲），用行进方块切出 9 条等高线，等级相位缓慢漂移，线像呼吸一样收放；可叠细方格，可把一条等级标成强调色。同种子永远同一片地形；canvas 画，屏外与标签页隐藏时停。适用标题卡、空状态、封面的底；只当底，不承载数据。',
    exports: ['ContourField'],
    propParts: [{ part: 'ContourField' }],
    states: [
      '运行：等级相位每秒移动 1/40 个等级间距（speed 1），周期 1，循环没有接缝。',
      '暂停（paused）或屏外：停在当前相位。',
      '减少动态效果：画相位 0 的一帧，不动。',
      '尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素，高度场按新短边重新采样。',
    ],
    donts: ['不要在它上面直接放小字而不加底：线密处对比不够。', '不要拿线的疏密表示数据：地形是种子生成的装饰。'],
    composition: 'ContourField\n  canvas（aria-hidden）\n  div（children）',
    keys: [],
  },
  {
    id: 'wind-field',
    group: 'motion',
    cardHeight: 240,
    title: 'WindField 风场草地',
    summary:
      '一片定向草丝被风吹弯：风场 = 底风（带沿风向传播的阵风）+ 一对反向旋转的旋翼涡（Rankine 涡，核内线性、核外 1/r，带下洗外流，中心速度为 0）。旋翼对按 16 秒的飞行时间线走：原地起转、爬升、横向 8 字、悬停、降落；飞高了、舱前倾了，打到地面的风眼变弱变大；涡旋到了水上，水面以它为圆心起同心波。onFrame 每帧回传飞行状态，演示页的旋翼机（SliceStack 切片叠层）就在里面同步画，悬停时拆层。弯折按 tanh 饱和、梢的位移最多 0.9 倍草长，沿草按 s² 分布。风场按 6px 网格在 CPU 算、着色器双线性插值后弯草，草再多 CPU 也只算格点；WebGL2 一根草一个实例，默认每 100 px² 3 根，上限 10 万根；画面是时间的纯函数，同种子同时刻同一张。适用封面、空状态、加载页的底；只当底，不承载数据。',
    exports: ['WindField'],
    propParts: [{ part: 'WindField' }],
    states: [
      '运行：时间按 dt × speed 前进，16 秒一个周期，回到起点没有接缝。',
      '暂停（paused）或屏外：停在当前时刻。still={ time }：画那一时刻，不动。',
      '减少动态效果：画 t = 0 的一帧，不动。',
      '尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素，按新尺寸重新种草（同种子同布局）。',
      '没有 WebGL2：不画，只留 children。',
    ],
    donts: [
      '不要拿草的朝向或疏密表示数据：风场是装饰。',
      '一屏不要放多个在跑的：每个都要一份 WebGL 上下文，每帧还要算一遍风场网格。',
    ],
    composition: 'WindField\n  canvas（aria-hidden，WebGL2）\n  div（children）',
    keys: [],
  },
  {
    id: 'slice-stack',
    group: 'motion',
    cardHeight: 240,
    title: 'SliceStack 切片叠层',
    summary:
      '俯视像素切片从下往上叠（sprite stacking）：第 i 层上移 i × 间距，整叠按 angle 旋转，看起来有体积；explode 0→1 把每层额外拉开 explodeGap，结构一层层摊开。切片是字符行，`.` 与空格透明，其余字符查调色板（CSS 颜色或令牌名）；每层按高度明暗 0.62→1，合拢时每层画「间距取整」份填缝、拆满只画一份。prepareSlices + drawSliceStack / drawSliceShadow 可画进任意 2D 画布，风场草地的旋翼机就是这样同步画上去的。',
    exports: ['SliceStack', 'prepareSlices', 'drawSliceStack', 'drawSliceShadow', 'sliceToScreen', 'sliceLayerOffset'],
    propParts: [{ part: 'SliceStack' }],
    states: [
      '静态：属性（切片、调色板、朝向、缩放、拆层）变了重画一次，不自己动。',
      '画布按 DPR（封顶 2）出像素，关闭平滑，像素边是硬的。',
      '有 label 时 role=img 带读屏名，没有时 aria-hidden。',
    ],
    donts: ['不要拿它画数据：它只摆模型。', '切片别超过约 64 层：每层合拢时要画好几份。'],
    composition: 'SliceStack\n  canvas（2D）',
    keys: [],
  },
  {
    id: 'chart-ground',
    group: 'motion',
    cardHeight: 240,
    title: 'ChartGround 图表地面',
    summary:
      '一块带刻度的网格地面：主格（短边的 0.29）分 4 个次格，主格线上每个次格一根刻度，主格交点有十字标；可选针孔相机透视（倾角 tilt、视角 fov，焦距 f = 短边/2 ÷ tan(fov/2)），远处的平行线汇到灭点，地平线下渐隐。地面沿纵深缓慢平移、按主格距回绕。适用封面、空状态、加载页的底。',
    exports: ['ChartGround'],
    propParts: [{ part: 'ChartGround' }],
    states: [
      '正视（tilt 0、fov 0）：平面方格。',
      '透视：灭点在中心上方 f·cot(tilt) 处；fov 0 而 tilt 大于 0 是正交斜视，线保持平行。',
      '运行：每秒平移 1/20 个主格距（speed 1）；暂停、屏外、减少动态效果时停（减少动态效果停在平移 0）。',
    ],
    donts: ['不要把格子当坐标轴读数：它没有刻度值。', '不要倾角拉到 80° 又配大视角：地平线贴近中心，远处全是密线。'],
    composition: 'ChartGround\n  canvas（aria-hidden）\n  div（children）',
    keys: [],
  },
  {
    id: 'segment-counter',
    group: 'motion',
    cardHeight: 220,
    title: 'SegmentCounter 段码计数',
    summary:
      '七段或十四段数码，不用字体：每段是一个多边形，前倾 tan 10°（0.176），没亮的段留 0.08 的淡影，可加横向百叶。值变了只切换亮灭不同的段：cut 同一帧切完，sequential 按 --stagger（30ms）一段一段切；不做连续插值。十四段多了 A–Z 与 + / *。',
    exports: ['SegmentCounter'],
    propParts: [{ part: 'SegmentCounter', note: '读屏读真实文字（sr-only，live 可设 polite）；svg 是 aria-hidden。' }],
    states: [
      '静止：亮段不透明，暗段透明度 ghost。',
      '变值（cut）：差异段同一帧切换，其余段不动。',
      '变值（sequential）：第 i 个差异段晚 i × 30ms 切换；减少动态效果时 --stagger 为 0，同一帧切完。',
      '画不出的字符：那一格全暗。',
    ],
    donts: [
      '不要用它显示长句：十四段的字母只适合短代号。',
      '每秒变好几次的值不要用 sequential：一轮还没切完下一轮就来了。',
    ],
    composition: 'SegmentCounter\n  span.sr-only（aria-live 可选）\n  svg（aria-hidden）\n    path.k-seg × 段数',
    keys: [],
  },
  {
    id: 'geometric-title',
    group: 'motion',
    cardHeight: 200,
    title: 'GeometricTitle 几何标题',
    summary:
      '几何工业字标题：字形由笔画骨架加粗、斜接、切角算出（Lettering 引擎），不用字体文件；按笔画（stroke）或逐字（char）硬切进场，第 i 个单位晚 i × --stagger（30ms）出现。默认笔画 0.2 字高、字距 0、对角切角 0.1。适用封面、章节页的短标题，一到三个词。',
    exports: ['GeometricTitle'],
    propParts: [{ part: 'GeometricTitle' }],
    states: [
      '进场：挂上、text 或 replayKey 变了时播一遍；reveal="none" 直接出现。',
      '减少动态效果：整串一帧出现。',
      '有画不出的字符（汉字、emoji）：整串回退成普通文字并警告一次。',
    ],
    donts: ['不要用来排正文或汉字标题：字形只有拉丁大写、数字与常用符号。', '不要逐笔进场很长的串：40 笔就是 1.2 秒。'],
    composition: 'GeometricTitle\n  svg（role=img，aria-label=原文）\n    g × 字\n      path × 笔画',
    keys: [],
  },
  {
    id: 'slash-wipe',
    group: 'motion',
    cardHeight: 220,
    title: 'SlashWipe 斜切转场',
    summary:
      'transitionKey 一变，6 条 45°（// 的角度）斜带从左上到右下错峰盖满，盖满那一刻换内容，再朝同一方向让开；条数与方向可调。每段时长读 --dur-gentle（约 0.5 秒），曲线是 hover 的先快后缓；覆盖面积随进度单调。不用 WebGL，SVG 多边形画。',
    exports: ['SlashWipe'],
    propParts: [{ part: 'SlashWipe' }],
    states: [
      '静止：不画斜带。',
      '盖入（data-transitioning=in）：相邻两条带起步错开单条时长的 0.35。',
      '让开（data-transitioning=out）：新内容已换上。',
      '减少动态效果或标签页隐藏：直接换内容。',
    ],
    donts: [
      '不要用在频繁切换的小块内容上：一次要两段 --dur-gentle。',
      '斜带颜色不要用正文色：盖满时整块变成一种色，用强调色或面板色。',
    ],
    composition: 'SlashWipe\n  div（内容层）\n  svg（aria-hidden，斜带，播放时才有）',
    keys: [],
  },
  ...FX2A_PAGES,
  ...FX2B_PAGES,
  ...FX3A_PAGES,
  ...FX3B_PAGES,
  ...ARC_TOOLS_PAGES,
  ...MARGINAL_PLOT_PAGES,
  ...SHEET_PAGES,
  {
    id: 'aurora-curtain',
    group: 'motion',
    cardHeight: 260,
    title: 'AuroraCurtain 极光背景',
    summary:
      'WebGL2 着色器在内容后面画几条缓缓飘动的光带，可调条数、柔度、亮度、方向与胶片颗粒。适用工作台的空状态、登录页、加载页的底；只当底，不承载数据，内容在它上面。屏外与标签页隐藏时停，WebGL2 不可用时退回 CSS 渐变。',
    exports: ['AuroraCurtain'],
    propParts: [{ part: 'AuroraCurtain' }],
    states: [
      '运行：屏内且标签页可见时每帧画；DPR 封顶 2。',
      '暂停（paused）或屏外：停在当前帧。',
      'WebGL2 不可用：CSS 径向渐变，不动。',
    ],
    donts: [
      '不要在它上面放要读的小字而不加底色：光带亮处对比不够。',
      '不要拿它承载数据或状态：颜色只是氛围，状态用 Led、Badge。',
      '不要在一屏里放很多个：每个占一个 WebGL 上下文。',
    ],
    composition: 'AuroraCurtain\n  div（aria-hidden）\n    canvas\n  div（children）',
    keys: [],
  },
  {
    id: 'gravity-stars',
    group: 'motion',
    cardHeight: 300,
    title: 'GravityStars 引力星空',
    summary:
      'canvas 上的一片星点，缓缓漂移、明暗闪烁，指针像一口引力井，星点被吸过去再带着动量甩出，近处的星更大更快；可连线成星座。适用文档站首页、未连接的占位页；只当底。屏外与标签页隐藏时停。',
    exports: ['GravityStars'],
    propParts: [{ part: 'GravityStars' }],
    states: [
      '运行：每帧步进并重画；窄屏自动减星。',
      '指针在画面里：星点被吸引；离开：回到漂移。',
      '暂停或屏外：停在当前帧。',
      'canvas 不可用：CSS 点阵。',
    ],
    donts: ['不要放进行情区：连线会被读成关联关系。', '不要把 count 开到几百再放多个：每帧都要重算星点与连线。'],
    composition: 'GravityStars\n  div（aria-hidden）\n    canvas\n  div（children）',
    keys: [],
  },
  {
    id: 'liquid-metal',
    group: 'motion',
    cardHeight: 262,
    title: 'LiquidMetal 液态金属',
    summary:
      'WebGL2 着色器画一块流动的金属面（铬、金、水银、油膜四种），指针推动流场；maskText 时把材质裁进字形。金属的明、暗、色调三色由 token 混出，跟主题走。适用会员、高级功能的徽标与标题；不进行情与下单区。',
    exports: ['LiquidMetal'],
    propParts: [{ part: 'LiquidMetal' }],
    states: [
      '面：WebGL2 着色器，屏外停。',
      'maskText：CSS 渐变裁进字形，横向缓扫。',
      'WebGL2 不可用：CSS 圆锥渐变，不动。',
    ],
    donts: [
      '不要拿 maskText 的字当唯一的信息：字形里是渐变，浅色主题下对比不稳。',
      '不要在行情区用：金属反光会抢走涨跌色的注意力。',
    ],
    composition: 'LiquidMetal\n  div（aria-hidden）\n    canvas\n  div（children）',
    keys: [],
  },
  {
    id: 'orb',
    group: 'motion',
    cardHeight: 280,
    title: 'Orb 着色球',
    summary:
      'WebGL2 画的一颗带光照的球，内部是 OkLab 混色的缓慢流动，循环首尾无缝；高光、边缘亮、内部散射、虹彩都可调。适合 AI 思考中、连接中的占位；要表达听与想的状态用 MatrixOrb。读屏看不到它：状态要用文字另外说。',
    exports: ['Orb'],
    propParts: [{ part: 'Orb' }],
    states: ['运行：约 60 帧封顶，离开屏幕就停。', '暂停（paused）：停在当前帧。', 'WebGL2 不可用：一块径向渐变的圆。'],
    donts: ['不要拿它表达数据：颜色只是氛围。', '不要不配文字：画布是 aria-hidden，状态要用文字说。'],
    composition: 'Orb\n  canvas（aria-hidden）',
    keys: [],
  },
  {
    id: 'pixel-flow-field',
    group: 'motion',
    cardHeight: 280,
    title: 'PixelFlowField 像素流场',
    summary:
      'canvas 上一片方、圆或十字的像素格随流场漂，格子取样一个词或一张图：被覆盖的格子亮、强调色、墨色三档，指针划过会推开格子，scatter 加一就把字炸开再聚拢。适用连接中、加载中的占位页；只当底。字在画布里，要读的内容另外放文字。',
    exports: ['PixelFlowField'],
    propParts: [{ part: 'PixelFlowField' }],
    states: [
      '运行：屏内且标签页可见时每帧画；格数封顶 1.4 万。',
      'scatter 变化：格子重新随机散开再聚回。',
      '暂停或屏外：停在当前帧。',
      'canvas 不可用：CSS 点阵。',
    ],
    donts: [
      '不要用它显示要读的字：画布里的字不能被读屏读到、也不能复制。',
      'src 的图要允许跨域读取，读不了就退回 text。',
    ],
    composition: 'PixelFlowField\n  div（aria-hidden）\n    canvas\n  div（children）',
    keys: [],
  },
  {
    id: 'border-beam',
    group: 'motion',
    cardHeight: 142,
    title: 'BorderBeam 边框光束',
    summary:
      '沿元素边框跑一圈带拖尾的彗星光，SVG 描边实现；可多束、反向、悬停暂停、屏外暂停，圆角可用像素或连续圆角。适用「等你处理」的卡片：AI 建议待审批、风控告警未确认；处理完关掉（active=false）。',
    exports: ['BorderBeam'],
    propParts: [{ part: 'BorderBeam' }],
    states: [
      '运行：一圈约 6 秒，beams 束均匀错开。',
      'active=false：光束隐去，只剩一圈细边。',
      '悬停（pauseOnHover）：精细指针下暂停。',
    ],
    donts: [
      '不要同时让几张卡都在跑：谁都在喊就没有谁在被看见。',
      '不要用它代替状态文字：它只提示「有待办」，内容要自己写清。',
    ],
    composition: 'BorderBeam\n  svg（aria-hidden，描边与彗星）\n  children',
    keys: [],
  },
  {
    id: 'cursor-image-trail',
    group: 'motion',
    cardHeight: 245,
    title: 'CursorImageTrail 光标图迹',
    summary:
      '指针在区域里移动，每隔一段距离在光标处放一张图，带随机倾斜，弹出、停留、淡出；移动越快，图越大停得越久。只在有精确指针的设备上启用。适用首页、作品集式的页面；不进盯盘界面。',
    exports: ['CursorImageTrail'],
    propParts: [{ part: 'CursorImageTrail' }],
    states: [
      '指针在区域里：按 distance 放图，循环用 poolSize 张图。',
      '指针离开且图都播完：停掉动画帧。',
      '触屏或无精确指针：不启用，只渲染 children。',
    ],
    donts: [
      '不要放进有操作的区域：图在内容上，会让人以为能点。',
      '每张图都要写 alt（读屏会跳过这层，但是不写会让 lint 报错）。',
    ],
    composition: 'CursorImageTrail\n  children\n  div（aria-hidden）\n    img × poolSize',
    keys: [],
  },
  {
    id: 'drawing-cursor',
    group: 'motion',
    cardHeight: 262,
    title: 'DrawingCursor 光标手绘',
    summary:
      '指针划过留下一条会渐渐消失的线，画布叠在内容上，线宽随速度变细；可选不消退，当作批注，ref 提供 clear 与 toDataURL。只在有精确指针的设备上启用。适用在图表截图上圈一下给同事看；不是正式的绘图工具。',
    exports: ['DrawingCursor'],
    propParts: [{ part: 'DrawingCursor' }],
    states: [
      '指针在区域里：留笔迹，decay 毫秒后消退。',
      '没有笔迹：停掉动画帧。',
      'decay=0：笔迹不消退，直到 clear 或指针离开（clearOnLeave）。',
      '触屏：不启用。',
    ],
    donts: [
      '不要当绘图工具：没有撤销与图层，笔迹只在画布里。',
      '不要盖在可点击的图表上：它不挡指针事件，但划线会让人误以为在操作图表。',
    ],
    composition: 'DrawingCursor\n  children\n  div（aria-hidden）\n    canvas',
    keys: [],
  },
  {
    id: 'emboss-surface',
    group: 'motion',
    cardHeight: 176,
    title: 'EmbossSurface 浮雕面',
    summary:
      '用多层 box-shadow 与 text-shadow 做出压凸、压凹、石膏、金属压印四种浮雕，深度、柔度与光源角度可调，interactive 时光源跟着指针转。适合会员徽章、奖牌卡的面；盘面上的控件用扁平的 token，不要浮雕。',
    exports: ['EmbossSurface'],
    propParts: [{ part: 'EmbossSurface' }],
    states: [
      '静态：光源在 lightAngle，阴影一次算好。',
      'interactive 且有精细指针：光源跟指针转，过渡走 --dur-snappy。',
      '石膏（plaster）：多一层 SVG 高光滤镜。',
    ],
    donts: [
      '不要在行情区用：浮雕让单元格像按钮。',
      '不要用 color 传半透明色：高光与阴影是往里混白、混黑，半透明会发灰。',
    ],
    composition: 'EmbossSurface\n  svg（plaster 才有，aria-hidden，高光滤镜）\n  as（默认 div）',
    keys: [],
  },
  {
    id: 'holographic-foil',
    group: 'motion',
    cardHeight: 204,
    title: 'HolographicFoil 全息箔卡片',
    summary:
      '一张带全息箔的卡：条纹箔层随指针（或设备倾斜）漂移、色相偏转，上面掠过一道柔光，整张卡轻微 3D 倾斜；四种箔（prism、aurora、gold、oil），颜色全由 token 混出。适合年度最佳策略、里程碑这类奖牌卡；不进盯盘界面。',
    exports: ['HolographicFoil'],
    propParts: [{ part: 'HolographicFoil' }],
    states: [
      '无精细指针：箔层静止，只有一道缓慢的掠光。',
      '有精细指针：箔、柔光与卡面按指针偏移，卡倾斜最多 9 度。',
      'useDeviceOrientation：触屏设备按陀螺仪倾斜；iOS 要点 orientationLabel 那个按钮授权。',
    ],
    donts: [
      '不要在卡里放要读的小字而不给底色：箔在内容下面也会透出来。',
      '不要整页铺：每张卡都是一堆混合层，列表里放几十张会掉帧。',
    ],
    composition:
      'HolographicFoil\n  motion.div（卡面，倾斜）\n    div（箔层）\n    div（children）\n    div（掠光、柔光）\n    button（orientationLabel，可选）',
    keys: [],
  },
  {
    id: 'magnetic-field',
    group: 'motion',
    cardHeight: 222,
    title: 'MagneticField 磁场',
    summary:
      '指针靠近时，区域里的元素按弹簧被吸、被推或绕着转，离得越近越强；传 items 时件自己把每个元素放进弹簧容器，也可以给子元素加 data-magnetic。只在有精细指针的设备上启用。适合首页的板块标签云；不进有点击目标的操作区（会让人点不准）。',
    exports: ['MagneticField'],
    propParts: [{ part: 'MagneticField' }],
    states: [
      '指针在 radius 内：元素偏移，距离越近偏得越多。',
      '指针离开：弹簧回位。',
      '触屏或 paused：不启用，元素原位。',
    ],
    donts: ['不要用在按钮、输入框上：它们会跑开，点不到。', '不要给太多元素：每帧要为每个元素算一次。'],
    composition: 'MagneticField\n  items 的每一项 motion.div > element\n  或 children（带 data-magnetic 的子元素）',
    keys: [],
  },
  {
    id: 'parallax-layers',
    group: 'motion',
    cardHeight: 285,
    title: 'ParallaxLayers 视差层',
    summary:
      '多层内容随滚动（可选再随指针）按各自的深度错位移动，每层可加模糊与透明度；container 指向滚动容器时跟它滚。适合首页头图、章节引子；数据、表格不放进去。深度 0 不动，1 动得最多。',
    exports: ['ParallaxLayers'],
    propParts: [{ part: 'ParallaxLayers' }],
    states: ['滚动：每层按 depth 乘以 range 平移，弹簧跟随。', 'pointerParallax：精细指针下再随指针偏移，最多 20px。'],
    donts: ['不要把要读的正文放进最前面的层：它在动，读不稳。', '不要不给容器高度：层是绝对定位，容器高度要自己定。'],
    composition: 'ParallaxLayers\n  div（relative，量滚动进度）\n    motion.div × layers（absolute，各自位移）',
    keys: [],
  },
  {
    id: 'progressive-blur',
    group: 'motion',
    cardHeight: 282,
    title: 'ProgressiveBlur 渐进模糊',
    summary:
      '叠几层带渐变遮罩的背景模糊，从一边向另一边（或由中心向外）模糊越来越重，盖在滚动列表的边缘，提示「下面还有」。模糊层不挡指针，也不进读屏。适用新闻流、日志、侧栏的边缘；表格要读的行不要被它盖住。',
    exports: ['ProgressiveBlur'],
    propParts: [{ part: 'ProgressiveBlur' }],
    states: ['挂载：整叠模糊淡入（fadeIn）。', 'direction 决定向哪一边变重；radial 由中心向外。'],
    donts: [
      '不要盖在需要点击的内容上：它不挡指针，用户看不清却点得到。',
      '层数不要超过 12：每层是一个 backdrop-filter。',
    ],
    composition:
      'ProgressiveBlur\n  div（aria-hidden）\n    div × layers（backdrop-filter 加渐变遮罩）\n  div（children，可选）',
    keys: [],
  },
  {
    id: 'scroll-image-reveal',
    group: 'motion',
    cardHeight: 305,
    title: 'ScrollImageReveal 滚动揭图',
    summary:
      '图片随滚动进度揭开：擦除、帘子、圆形、百叶、缩放五种遮罩，里面的图再做反向视差；once 时揭开后不再合上。适合首页、策略介绍页配图；盘中界面里的图表不用它。必须写 alt。',
    exports: ['ScrollImageReveal'],
    propParts: [{ part: 'ScrollImageReveal' }],
    states: ['滚动进入：遮罩随进度打开，弹簧跟随。', 'once：打开后停在全开。'],
    donts: ['不要揭开需要立刻看到的图：滚到一半时图还是缺的。', 'alt 必填：图是内容，不是装饰。'],
    composition: 'ScrollImageReveal\n  motion.div（clip-path 或 mask）\n    motion.img',
    keys: [],
  },
  {
    id: 'svg-clip-mask',
    group: 'motion',
    cardHeight: 324,
    title: 'SvgClipMask 形状裁切',
    summary:
      '内容按一条 objectBoundingBox 路径（内置 blob、拱、菱形、波浪，或自定义）裁成异形；可循环变形、随滚动换形、悬停换形。变形的路径要有相同的命令结构。适合头像、封面图的异形裁切；数据图表不裁。',
    exports: ['SvgClipMask'],
    propParts: [{ part: 'SvgClipMask' }],
    states: [
      '静态：按 shape 或 path 裁。',
      'morph：在 morphPaths 之间循环插值。',
      'scroll：随滚动进度换下一条。',
      'hover：悬停换成 morphPaths 的第二条（精细指针）。',
    ],
    donts: [
      '不要用结构不同的路径做变形：浏览器按位置插值，结构不同会跳。',
      '被裁掉的部分点不到，也看不到：别把可点的东西放在边角。',
    ],
    composition: 'SvgClipMask\n  svg（aria-hidden）> defs > clipPath > path\n  div（clip-path）> children',
    keys: [],
  },
  {
    id: 'svg-draw-on-scroll',
    group: 'motion',
    cardHeight: 305,
    title: 'SvgDrawOnScroll 滚动描线',
    summary:
      'SVG 路径的笔画长度跟滚动进度走，多条路径依次画；marker 挂在笔尖，位置由路径本身的几何算出。适合策略复盘页的权益曲线入场、引导页的路线图；曲线要读数时用 EquityCurve。',
    exports: ['SvgDrawOnScroll'],
    propParts: [{ part: 'SvgDrawOnScroll' }],
    states: ['滚动：按进度画出路径，弹簧跟随。', 'once：画完停在全长。', 'marker：笔尖的标记点随进度移动。'],
    donts: ['不要拿它读数：画到一半的曲线没有刻度。', 'SVG 是 aria-hidden：曲线说明的内容要另外写成文字。'],
    composition: 'SvgDrawOnScroll\n  svg（aria-hidden）> motion.path × 路径数\n  motion.div（marker，可选）',
    keys: [],
  },
  {
    id: 'ascii-render',
    group: 'motion',
    cardHeight: 254,
    title: 'AsciiRender 字符画',
    summary:
      '把图片或视频按亮度采样成一屏字符，单色（读主题的墨色）或带原图着色；视频按 fps 重画，屏外与暂停时停。读屏读 alt。适合首页的氛围图、加载页的占位；图要允许跨域读取，读不了就退回原图。',
    exports: ['AsciiRender'],
    propParts: [{ part: 'AsciiRender' }],
    states: [
      '图片：画一次。',
      '视频：按 fps 重画，屏外或 paused 时暂停播放。',
      '读取失败（跨域或解码出错）：隐藏字符，显示原图。',
    ],
    donts: ['不要拿它显示要读的图表：字符化后看不出数。', 'columns 不要超过 240：字符越多，每帧越慢。'],
    composition:
      'AsciiRender\n  img 或 video（aria-hidden，取样源）\n  pre（aria-hidden，字符）\n  span.sr-only（alt）',
    keys: [],
  },
  {
    id: 'dither-image',
    group: 'motion',
    cardHeight: 460,
    title: 'DitherImage 抖动图',
    summary:
      '把图片按 Bayer、Atkinson、Floyd-Steinberg 或阈值算法量化成 2 到 8 档，画成像素块；档位色默认取主题的墨色与底色，也可传色阶。progressive 时滚进视口再自上而下擦出。适合首页、文档的像素风配图；图要允许跨域读取。',
    exports: ['DitherImage'],
    propParts: [{ part: 'DitherImage' }],
    states: [
      '加载：先显示原图。',
      '就绪：抖动层淡入盖住原图。',
      'progressive：进入视口前抖动层被裁掉，进入后擦出。',
      '读取失败：一直显示原图。',
    ],
    donts: ['不要拿它显示图表：量化后的数值读不出。', '不要给很大的尺寸：抖动在主线程里算，图越大越久。'],
    composition: 'DitherImage\n  img（原图，alt）\n  motion.canvas（aria-hidden，抖动层）',
    keys: [],
  },
  {
    id: 'pixel-brush-canvas',
    group: 'motion',
    cardHeight: 316,
    title: 'PixelBrushCanvas 像素画板',
    summary:
      '在小网格上画像素画：铅笔、橡皮、填充、直线、矩形，撤销最多 50 步，自带色板与工具条（showTools）。键盘可用：方向键移动，空格落笔，B、E、G 切笔，Ctrl 或 Cmd 加 Z 撤销。所有文案走必填的 labels。适合给头像、策略图标做像素风小图；不是通用绘图工具。',
    exports: ['PixelBrushCanvas'],
    propParts: [{ part: 'PixelBrushCanvas' }],
    states: [
      '空：全部透明。',
      '落笔或拖动：onChange 收到整张像素缓冲的拷贝。',
      '直线与矩形：按下起点、松开终点；键盘用空格设起点再按一次完成。',
    ],
    donts: ['不要当通用绘图工具：只有一层、最多九色、没有缩放。', 'labels 必填：读屏名与播报的文案由调用方给。'],
    composition:
      'PixelBrushCanvas\n  div[role=application]\n    canvas\n    div（光标框）\n    span[aria-live]\n  fieldset（色板）\n  fieldset（工具）',
    keys: [
      ['↑ ↓ ← →', '移动光标格'],
      ['Space', '在光标格落笔（直线、矩形：设起点，再按一次完成）'],
      ['B / E / G', '切到铅笔、橡皮、填充'],
      ['Ctrl / Cmd + Z', '撤销'],
    ],
  },
  // A 股件包（#110，@katana-ui/react/cn）：中国市场才有的概念。文字都由调用方传，cnLabelsZh 是随包的简体中文默认。
  {
    id: 'cn-basics',
    group: 'cn',
    cardHeight: 520,
    title: 'cn 基础：金额、时段、文案',
    summary:
      'A 股件包的第 0 层（纯函数，不带 React）：formatCnAmount 把金额写成万 / 亿；时段轴认 09:15–09:25 竞价、09:30–11:30、13:00–15:00，午休与 09:25–09:30 不占宽度；cnLabelsZh 是随包的简体中文默认文案，可以整份换；取不到的数写「—」并可带原因（readCnValue）。不带数据源与交易日历数据。DataGrid 的列类型 cnAmount 用 formatCnAmount 写金额（靠右、按数排序；format.cnAmount.signed 为真时正数涨色、负数跌色，用于净流入）。',
    exports: [
      'formatCnAmount',
      'CN_SESSIONS',
      'CN_AXIS_MINUTES',
      'CN_LATE_FROM',
      'cnAxisPosition',
      'cnPhaseOf',
      'cnTradingMinutesBetween',
      'formatClock',
      'parseClock',
      'cnLabelsZh',
      'readCnValue',
    ],
    propParts: [
      {
        part: 'formatCnAmount(value, { abbreviate, digits, signed }, units)',
        note: '≥1 亿写「x.xx亿」，≥1 万写「x万」（不到 100 万保留一位小数，之后取整），否则原样；null、NaN 写「—」，不写 0。接口跟 formatQuantity 同一套。',
      },
      {
        part: 'cnAxisPosition(minutes)',
        symbol: 'cnAxisPosition',
        note: '时刻在时间轴上的位置 0–1；早于 09:15、晚于 15:00 返回 null。',
      },
      { part: 'cnPhaseOf(minutes)', symbol: 'cnPhaseOf', note: '集合竞价 / 早盘 / 午盘 / 尾盘（14:30 起）。' },
      {
        part: 'cnTradingMinutesBetween(from, to)',
        symbol: 'cnTradingMinutesBetween',
        note: '两个时刻之间实际交易的分钟数。',
      },
      {
        part: 'parseClock(text) / formatClock(minutes)',
        symbol: 'parseClock',
        note: '「09:31」「09:31:05」与自 0 点起的分钟数互转。',
      },
      {
        part: 'CN_SESSIONS、CN_AXIS_MINUTES、CN_LATE_FROM',
        symbol: 'CN_SESSIONS',
        note: '时段表、时间轴总宽（250 分钟）、尾盘起点常量。',
      },
      {
        part: 'cnLabelsZh',
        symbol: 'cnLabelsZh',
        note: '默认文案；每个件的 labels 属性读它的一段，整份换掉就是别的语言。',
      },
      {
        part: 'readCnValue(value)',
        symbol: 'readCnValue',
        note: '读数：数，或 null，或 { value, reason }；非有限数当作取不到。',
      },
    ],
    states: [
      '金额：≥1 亿「1.23亿」，≥1 万「12.5万」，否则原样；负数带 -，signed 给正数带 +。',
      'cnAmount 列：成交额、封单额、市值写万 / 亿不着色；净流入给 format.cnAmount.signed，正数涨色、负数跌色；取不到写「—」。',
      '时间轴：竞价 10 分钟、上午 120、下午 120，共 250 分钟；落在 09:25–09:30 或午休里的时刻贴到前一段末尾。',
      '取不到：null 写「—」，原因放悬停，不写 0。',
    ],
    donts: [
      '不要在包里放交易日历或数据源：哪天开市、数从哪来由调用方传。',
      '不要把文字写死在调用处：从 cnLabelsZh 取，或整份换成自己的语言。',
    ],
    composition: 'formatCnAmount\ncnAxisPosition · cnPhaseOf · cnTradingMinutesBetween\ncnLabelsZh',
    keys: [],
  },
  {
    id: 'streak-badge',
    group: 'cn',
    cardHeight: 330,
    title: 'StreakBadge 连板徽标',
    summary:
      '首板 / 2板 / 「5天3板」，或晋级口径「一进二」；高度越高越醒目（只靠语义色调升四档，不传色值），涨色跟 data-updown。也是 DataGrid 的列类型 streak，可按板数排序。文字由 labels 给（默认简体中文，可整份换），取不到写「—」并可带原因（悬停）。',
    exports: ['StreakBadge', 'streakColumn', 'normalizeStreak', 'streakLevel', 'streakSortKey', 'streakText'],
    propParts: [
      { part: 'StreakBadge', note: '渲染一个 span，不透传别的属性。' },
      {
        part: 'streakColumn(options)',
        symbol: 'streakColumn',
        note: 'DataGrid 连板列定义：用 StreakBadge 渲染，复制、导出与按板数排序同源。',
      },
      { part: 'StreakValue', note: '连板：{ boards, days?, promotedFrom?, reason? }；也可以直接传数字当板数。' },
      { part: 'streakText(streak, labels, form)', note: '屏幕上的字：首板、2板、5天3板、一进二；取不到「—」。' },
      { part: 'streakLevel(boards)', symbol: 'streakLevel', note: '醒目程度 0–4（0 取不到，4 是四板及以上）。' },
      {
        part: 'streakSortKey(streak)',
        symbol: 'streakSortKey',
        note: '排序值：板数为主、天数为次；取不到 undefined。',
      },
      {
        part: 'normalizeStreak(streak)',
        symbol: 'normalizeStreak',
        note: '数字或对象规整成 StreakValue；小于 1 或非有限数当取不到。',
      },
    ],
    states: [
      '首板：弱灰底；2 板：涨色淡底；3 板：加描边；4 板及以上：更深的底加涨色描边、字加粗。',
      '晋级口径：form="promotion" 且给了 promotedFrom 才写「一进二」，否则退回板数写法。',
      '几天几板：days 大于 boards 才写「5天3板」。',
      '取不到：写「—」，悬停写 reason（没给就写默认文案里的说明）。',
    ],
    donts: ['不要传色值：醒目程度由件按板数定。', '不要在调用处拼「x板」：走 labels，换语言时整份换。'],
    composition: 'StreakBadge',
    keys: [],
  },
  {
    id: 'limit-status',
    group: 'cn',
    cardHeight: 300,
    title: 'LimitStatus 涨跌停状态',
    summary:
      '封板、炸板、回封、一字、竞价涨停、跌停、翘板和止跌状态胶囊。连续跌停天数由调用方传。DataGrid 的 limitStatus 列按状态排序，复制时带上连跌天数。',
    exports: [
      'LimitStatus',
      'limitStatusColumn',
      'LIMIT_STATUS_ORDER',
      'limitStatusText',
      'limitStatusTone',
      'normalizeLimitStatus',
    ],
    propParts: [
      { part: 'LimitStatus', note: '渲染一个 span，不透传别的属性。' },
      {
        part: 'limitStatusColumn(options)',
        symbol: 'limitStatusColumn',
        note: 'DataGrid 涨跌停状态列定义：用 LimitStatus 渲染，按状态次序排序。',
      },
      {
        part: 'LimitStatusValue',
        note: '状态名或 { status, days?, sealAmount?, reason? }。limitDown 的 days 大于 1 时用 labels.consecutiveDown 写连跌天数。priedOpen 为翘板，stopped 为止跌，null 表示取不到。',
      },
      { part: 'limitStatusText(status, labels)', note: '屏幕上的字：「封板」「封板 3.20亿」；取不到「—」。' },
      { part: 'limitStatusTone(status)', symbol: 'limitStatusTone', note: 'up / warn / down。' },
      {
        part: 'normalizeLimitStatus(status)',
        symbol: 'normalizeLimitStatus',
        note: '规整成 { status, sealAmount, reason }。炸板、翘板和止跌忽略封单额。',
      },
      {
        part: 'LIMIT_STATUS_ORDER',
        symbol: 'LIMIT_STATUS_ORDER',
        note: '排序次序为竞价涨停、一字、封板、回封、炸板、跌停、翘板、止跌。',
      },
    ],
    states: [
      '涨停一族与止跌用涨色，炸板与翘板用警示色，跌停用跌色。',
      '带封单额：字后接「3.20亿」，悬停写「封单 3.20亿」；炸板不带封单额。',
      '取不到：写「—」，悬停写 reason。',
    ],
    donts: ['不要只靠颜色区分状态：胶囊里的字就是状态名。', '不要给炸板传封单额：件会忽略。'],
    composition: 'LimitStatus\n  状态名\n  封单额（可选）',
    keys: [],
  },
  {
    id: 'board-mark',
    group: 'cn',
    cardHeight: 480,
    title: 'BoardMark 板块标记',
    summary:
      '主板 / 创业板（20cm）/ 科创板（20cm）/ 北交所（30cm）/ ST。默认只标有特殊涨跌幅限制的写「20cm」「30cm」「ST」，主板不画；display 选写板块名或都写。boardKindOf 从代码（与名称）判断板块。取不到写「—」。也是 DataGrid 的列类型 board：值给板块名、六位代码或 { code, name }，format.boardDisplay 选写法，按涨跌幅限制排序。',
    exports: ['BoardMark', 'boardColumn', 'BOARD_LIMIT_PERCENT', 'boardKindOf'],
    propParts: [
      { part: 'BoardMark', note: '渲染一个 span，不透传别的属性。' },
      {
        part: 'boardColumn(options)',
        symbol: 'boardColumn',
        note: 'DataGrid 板块列定义：用 BoardMark 渲染，按涨跌幅限制排序。',
      },
      {
        part: 'boardKindOf(code, name?)',
        symbol: 'boardKindOf',
        note: 'ST 优先；300/301/302 创业板，688/689 科创板，4/8 开头与 920 北交所，其余主板；不是六位数字返回 null。',
      },
      {
        part: 'BOARD_LIMIT_PERCENT',
        symbol: 'BOARD_LIMIT_PERCENT',
        note: '各板块涨跌幅限制（%）：主板 10、ST 5、创业板与科创板 20、北交所 30。',
      },
    ],
    states: [
      'cm（默认）：创业板、科创板写「20cm」，北交所「30cm」，ST 写「ST」；主板什么都不画。',
      'name：写板块名；both：「创业板 20cm」。',
      '取不到：写「—」。',
      'board 列：默认 cm，主板格子空着；复制、导出的字跟格子上一致。',
    ],
    donts: ['不要把主板也标上：卡片上的标记是为了提醒涨跌幅限制不同。'],
    composition: 'BoardMark',
    keys: [],
  },
  {
    id: 'theme-card',
    group: 'cn',
    cardHeight: 360,
    title: 'ThemeCard 题材卡',
    summary:
      '卡头是序号、题材名与两枚小胶囊（几只涨停、最高几板），一行催化（省略号截断，悬停看全文与来源），成员表（涨停时间、名称、连板徽标），卡脚「查看 n 只涨停」。ThemeCards 把多张卡横排；按涨停家数 / 时间 / 连板 / 涨幅排，由调用方排。可选中（卡头是按钮，选中的卡描边）、可带题材成交额条与成员分时迷你线（#277）。信息结构取自复盘吧的题材异动与寻龙看盘的最强题材卡，样子是 Graphite 的。',
    exports: ['ThemeCard', 'ThemeCards', 'themeCardFigures', 'amountBarPercent'],
    propParts: [
      { part: 'ThemeCard', note: '渲染一个 section；卡头、成员行与卡脚在给了回调时才是按钮。' },
      { part: 'ThemeCards', note: '横排的容器：一行排不下就横向滚动，卡最窄 220px，有空就均分。' },
      {
        part: 'ThemeCardData',
        note: '题材 key、name、members，可选 limitUpCount、highestBoard、catalyst、catalystReason、amount。firstBoardCount 和 brokenCount 单独传入，省略隐藏，null 写 —，零照写。',
      },
      {
        part: 'ThemeMember',
        note: '成员可带 spark、time（首封）、lastSeal（末封）、openCount、sealAmount（元）和 reason。悬停或聚焦成员读详情，Enter 仍触发原选择按钮。',
      },
      {
        part: 'amountBarPercent(amount, share)',
        note: '纯函数：成交额条画多长（0 到 100）；没有成交额是 0，没给占比画满。',
      },
      {
        part: 'themeCardFigures(theme)',
        note: '纯函数：涨停家数（不给就数成员）与最高板（两板以下是 null，不画胶囊）。',
      },
    ],
    states: [
      '催化有内容：一行省略号；悬停或聚焦 300ms 出悬停卡（#434）：全文、来源与时刻（time）；读屏在原位就读到全文与来源。没有：写「—」，悬停写原因。',
      '催化给了 source 与 href：催化行后面常驻来源名链接（新标签页打开，#452），Tab 与触屏直接点到，不靠悬停卡；悬停卡里的来源也是这个链接。只给 source：没有链接，来源名进读屏。',
      '涨停家数取不到（null）：胶囊与卡脚写「—」，不写 0。',
      '最高板不到两板：不画「n板」胶囊。',
      '没有成员：写「暂无涨停成员」。',
      '给了 onOpen：卡脚是按钮；给了 onSelectMember：成员行是按钮，可 Tab、Enter。',
      '给了 onSelect：卡头（序号与题材名）是按钮，aria-pressed 跟 selected；选中的卡 data-selected，边换成粗一档的容器边、底色用可选件的选中色，120ms 过渡。再点选中的卡也回调，取消选中由调用方定。',
      '给了 amount：卡头下一行「成交 x亿」加一根 2px 的条，条长 = 这张卡 ÷ 这一排里最大的（ThemeCards 算）；null 写「成交 —」，条是空的；不给不画这一行。',
      '这张卡里有成员给了 spark：成员行多一列 44×16 的迷你线，线色跟头尾涨跌；没给或不到两个点的那一格写「—」。',
    ],
    donts: ['不要在包里排序：多张卡的次序由调用方给。', '不要传色值或固定卡宽：卡宽跟容器走。'],
    composition:
      'ThemeCards\n  ThemeCard\n    卡头（序号 · 题材名 · 涨停数 · 最高板）\n    成交额（字 · 条）\n    催化\n    成员行（时间 · 名称 · Sparkline · StreakBadge）\n    卡脚',
    keys: [
      ['Tab', '到卡头、成员行与卡脚按钮（给了回调时）'],
      ['Enter / Space', '触发'],
    ],
  },
  {
    id: 'market-pulse',
    group: 'cn',
    cardHeight: 150,
    title: 'MarketPulse 市场全景条',
    summary:
      '一行横条：上涨占比半圆表盘（BreadthDial：上涨、平盘、下跌三段铺满半圆，#434；中间写百分比，下注「上涨占比」）、五个大数（上涨 / 下跌 / 涨停 / 跌停 / 平盘，涨红跌绿，平盘中性）、大数下两行小字读数（涨停池、昨日口径、成交额与主力净流入），最右嵌涨跌分布柱（DistributionBars）。读数只占三行高（小字最多两行，放不下的收进「+n」点开看全部；容器窄于 900px 分布柱移到第二行最右）；取不到写「—」并可带原因（悬停），不写 0。信息结构取自复盘吧的看盘工作台，样子是 Graphite 的。',
    exports: ['MarketPulse', 'pulseShare', 'dialArc'],
    propParts: [
      { part: 'MarketPulse', note: '渲染一个 div（role=group），不透传别的属性。' },
      {
        part: 'MarketPulseCounts',
        note: '五个大数：rising、falling、limitUp、limitDown、flat；各自是数或 { value, reason }。',
      },
      {
        part: 'MarketPulseReadings',
        note: '小字读数，都可选：缺的写「—」。金额单位是元，按万 / 亿写；highestBoard 是板数。',
      },
      { part: 'pulseShare(counts)', note: '纯函数：上涨 /（上涨 + 下跌 + 平盘），任何一项取不到是 null。' },
      { part: 'dialArc(share)', note: '纯函数：半圆表盘的弧路径（viewBox 100×54）。' },
    ],
    states: [
      '给了 previous（#433，复盘吧 Z41 的今昨对比）：每个大数下多一行 caption「昨 x」与带号变化量；同一时刻的口径由调用方给（今天 10:30 对昨天 10:30）；变化量不上涨跌色（下跌家数多了不是涨），昨日取不到写「—」、悬停写原因。',
      'readings 加 avgChange、medianChange（#433，百分数，TSP D05）：带号写两位小数加 %，正涨色负跌色；不给就没有这两项，给 null 写「—」。可用 changeStats 从个股涨跌幅算，停牌不计。',
      '占比由三个家数算；任何一个取不到，表盘不画弧、中间写「—」。也可以直接传 share。',
      '读数取不到：写「—」，悬停写 reason（没给就写默认文案里的说明），不写 0。',
      '主力净流入带正负号，涨色 / 跌色跟 data-updown。',
      '给了 distribution 才在最右画分布柱；不给就不画。',
      'distHeight（#512）：分布柱柱区高，默认 52；"fill" 时柱区填满全景条留给它的高（全景条要有确定的高），最矮 36px，再矮按图表高度档让位。',
      '窄格子（210px）：五个大数整项折行；分布柱柱顶家数按列宽一行、错开两行或不写（见 DistributionBars）。',
    ],
    donts: [
      '不要传色值：涨跌只靠语义色调。',
      '不要在包里取数：数据源由调用方接，这里只摆。',
      '不要加第四行读数：条的高度就是三行，多出的读数进「+n」。',
    ],
    composition:
      'MarketPulse\n  表盘（半圆 · 占比 · 说明）\n  五个大数\n  小字读数 × 2 行\n  涨跌分布（DistributionBars）',
    keys: [],
  },
  {
    id: 'limit-up-timeline',
    group: 'cn',
    cardHeight: 520,
    title: 'LimitUpTimeline 涨停时间线',
    summary:
      '蛇形时刻轴：按分钟聚合封板时刻成站点（时间胶囊），一行放几站跟着容器宽度走（每站最少 136px，perRow 是上限），奇数行左到右、偶数行右到左，行尾拐弯、箭头指向较新的时刻、标「越来越早」；站点下挂小卡（名称、连板徽标、题材、成交额万 / 亿，20cm 等标板块）；站点按时段着色（集合竞价 / 早盘 / 午盘 / 尾盘）。顶上有排序（最新在前 / 最早在前）、时段图例（站数与只数）、题材 chip 筛。站点等距，午休与 09:25–09:30 不占宽度。梯队表用 LimitLadder，不在这里。',
    exports: ['LimitUpTimeline', 'groupStations', 'phaseSummary', 'themeCounts', 'filterByTheme', 'snakeRows'],
    propParts: [
      { part: 'LimitUpTimeline', note: '渲染一个 section；排序与题材筛选都可受控也可不受控。' },
      {
        part: 'TimelineItem',
        note: '一只票：code、name、time（首次封板时刻）、可选 streak、themes、amount（元）、board。',
      },
      {
        part: 'groupStations(items, order)',
        note: '纯函数：同一分钟并成一站，排好序；没有时刻或不在交易时间内的放 untimed。',
      },
      { part: 'phaseSummary(stations)', note: '纯函数：四个时段各自的站数与只数。' },
      { part: 'themeCounts(items)', note: '纯函数：题材 chip，按票数从多到少。' },
      { part: 'filterByTheme(items, theme)', note: '纯函数：按题材筛，null 是全部。' },
      { part: 'snakeRows(stations, perRow)', note: '纯函数：蛇形分行，奇数行 ltr、偶数行 rtl。' },
    ],
    states: [
      '跟 LimitUpWaterfall 联动（#434）：activeMinute 给了，同一桶（waterfallBucketOf，09:30 前并进 09:30）的站点时间胶囊加一圈描边、垫选中底；指针进站点或焦点进小卡回调 onActiveMinuteChange。',
      '最新在前（默认）：第一行从最新的站开始，箭头指向较新的一侧，行尾写「越来越早」；最早在前时反过来写「越来越晚」。',
      '时段图例带计数（n 站 m 只），按当前筛选算；题材 chip 带票数，点一下筛，再点「全部」恢复。',
      '没有封板时刻、或不在 09:15–15:00 的票不上轴，上面一行字报数。',
      '没有票：写空态；成交额取不到写「—」。',
      '给了 onSelect：小卡是按钮，可 Tab、Enter。',
    ],
    donts: [
      '不要按时间比例拉开站点：午休不占宽度，站点等距排。',
      '不要传色值：时段色是 token。',
      '不要在包里取数：封板时刻与成交额由调用方给。',
    ],
    composition:
      'LimitUpTimeline\n  标题与汇总\n  顶栏（排序 ToggleGroup · 时段图例 · 题材 chip）\n  蛇形行\n    站点（时间胶囊 · 轨道 · 小卡）\n      小卡（名称 · StreakBadge · BoardMark · 题材 · 成交额）',
    keys: [
      ['Tab', '到排序、题材 chip、小卡（给了 onSelect 时）'],
      ['Enter / Space', '切换排序与题材，或选中小卡'],
    ],
  },
  {
    id: 'sentiment-gauge',
    group: 'cn',
    cardHeight: 300,
    title: 'SentimentGauge 情绪温度',
    summary:
      '0–100 的读数加五档色带（冰点 / 低迷 / 中性 / 升温 / 高潮，各占 20 分），读数落在哪一档那一档全亮；色带下面是调用方写的口径说明（如「规则评分 · 未历史校准」）；再下面是今昨对比两列（涨停、跌停、封率、开板）。评分怎么算、口径、历史校准都不在包里：分数与说明由调用方给。冰点取跌色、高潮取涨色（跟 data-updown）。',
    exports: [
      'SentimentGauge',
      'sentimentLevel',
      'sentimentLevelRange',
      'sentimentLevelStates',
      'levelSegments',
      'levelShares',
      'sharesOfLevels',
      'wholePercents',
      'historyPercentile',
      'signedChange',
      'deltaText',
      'deltaTone',
      'changeStats',
      'SENTIMENT_EDGES',
      'SENTIMENT_RINGS',
      'PERCENTILE_MIN_SAMPLES',
    ],
    propParts: [
      {
        part: 'sentiment-levels（#433）',
        note: '纯函数，五档共用：sentimentLevelRange(档) 是 [from, to)；levelSegments(分数, 时间) 并出档位段（缺分数的天不出段）；levelShares / sharesOfLevels 近 N 天各档计数与整数占比（最大余数法，相加 100）；sentimentLevelStates(档名, 占比) 是 RegimeStrip 的五个状态；historyPercentile(值, 往日) 是 ≤ 它的往日占比取整、不足 20 天给 null（口径照 TSP pctRank）；changeStats 是平均与中位涨跌（停牌不计）。',
      },
      { part: 'SentimentGauge', note: '渲染一个 section，不透传别的属性。' },
      { part: 'SentimentPastDay', note: '往日一天：label（悬停写的日期）、score（0–100，null 不画）。' },
      { part: 'SentimentReadout', note: '一个小读数：id、label、value（写好的数）、可选 unit 与 tone（up / down）。' },
      {
        part: 'SentimentStats',
        note: '今日或昨日的四项：limitUp、limitDown、sealRate（百分数）、broken；各自是数或 { value, reason }。',
      },
      { part: 'sentimentLevel(score)', note: '纯函数：档位 0–4，每档 20 分；取不到是 null。' },
    ],
    states: [
      '小读数给了 previous / change（#433）：数下面一行 caption 写「昨日 x」与带号变化量，change.value 正涨色、负跌色、零与 null 不上色；变化量用 signedChange、deltaText 算（减号 U+2212，零不带号）。',
      '情绪雷达（#433）：RadarChart 传 level={sentimentLevel(总分)} 与 rings={SENTIMENT_RINGS}，多边形取色带同一档的颜色、刻度环就是档边 20 / 40 / 60 / 80 / 100；见 RadarChart 页。',
      '有评分：读数、档名、色带当前档全亮、标记落在分数位置。',
      '评分取不到：读数写「—」，不画标记、没有当前档，悬停写 reason，不写 0。',
      '给了 basis 才有口径说明；给了 today 或 yesterday 才有今昨对比，缺的格写「—」。',
      '给了 history：色带上方一行往日刻度，一天一根 1px，越早越淡（昨天全亮，往前 80% / 60% / 45% / 30%）；悬停写日期与分数，整行读屏读 historyLabel。',
      '给了 readouts：色带下面一排小读数（名字 caption、数 --text-title 15px、单位小字），tone 给涨跌色。',
      'hero 分量（EmphasisProvider value="hero"）：大读数 --text-display-dense 36px，档名 --text-title；standard 照旧 28px。',
      'framed={false}：不画自己的底色、描边与内距，放进 PanelFrame 时用。',
    ],
    donts: ['不要在包里算评分：口径与校准由调用方负责，basis 里写明。', '不要传色值：档的颜色是语义 token。'],
    composition:
      'SentimentGauge\n  读数 · 档名\n  往日刻度（history）\n  五档色带（含标记）\n  小读数（readouts）\n  口径说明\n  今昨对比表',
    keys: [],
  },
  {
    id: 'seat-table',
    group: 'cn',
    cardHeight: 420,
    title: 'SeatTable 龙虎榜席位',
    summary:
      '一只票上榜当日的买入前五与卖出前五席位，左右并排（容器窄于 560px 上下排）：每行名次、席位名、游资标签（调用方给）、买入额、卖出额、净额（万 / 亿写法，净额正涨负跌跟 data-updown），每侧一行合计，表下一行写买入合计与卖出合计之差。席位清单与金额由调用方给，件只按买入额 / 卖出额取前几名（默认 5）、算净额与合计；取不到写「—」，不写 0。多只票上榜的横向总览用 NetBuyBar。',
    exports: [
      'SeatTable',
      'rankSeats',
      'seatNet',
      'seatTotal',
      'amountTone',
      'seatTagOf',
      'seatTagKinds',
      'seatKindNet',
      'SEAT_TAG_KINDS',
    ],
    propParts: [
      { part: 'SeatTable', note: '渲染一个 section，每侧一张 table；不透传别的属性。' },
      { part: 'Seat', note: '一个席位：name、可选 tag（游资标签）、buy 与 sell（元，取不到是 null）。' },
      {
        part: 'rankSeats(seats, side, limit)',
        note: '纯函数：按一侧金额取前 limit 个，取不到的排最后，同额保持传入次序。',
      },
      { part: 'seatNet(seat)', note: '纯函数：买入 − 卖出；任一方取不到是 null。' },
      { part: 'seatTotal(seats, field)', note: '纯函数：一列的合计，只加有的，全取不到是 null。' },
      { part: 'amountTone(value)', note: '纯函数：正 up、负 down、零或取不到 flat。' },
      {
        part: 'seatTagOf(seat, tags)',
        note: '纯函数（#435）：席位的标签，表里优先，其次席位自带的 tag 当游资；都没有 null。',
      },
      { part: 'seatTagKinds(seats, tags)', note: '按固定次序列出类别与席位数。相同 id 或未传 id 的同一对象只计一次。' },
      { part: 'seatKindNet(seats, kind, tags)', note: '纯函数：某类席位去重后净额之和，全取不到 null。' },
      { part: 'SEAT_TAG_KINDS', note: '类别的固定次序：游资、机构、北向、量化、其他。' },
    ],
    states: [
      '默认：买入前五、卖出前五各一张表，买入侧突出买入列，卖出侧突出卖出列；净额正涨负跌。',
      '席位多于 limit：只留金额最大的前几个；少于就有几个画几个。',
      '金额取不到：写「—」，净额也写「—」（不拿 0 凑）。',
      '没有任何席位：写一行空态文字，不画表。',
    ],
    donts: [
      '不要在包里维护游资名单或席位别名：标签由调用方给。',
      '不要传色值：净额的涨跌只靠语义色调。',
      '不要用它做多只票的总览：用 NetBuyBar。',
    ],
    composition:
      'SeatTable\n  买入侧 section\n    h4 · table（名次 | 席位名 + 标签 | 买入 | 卖出 | 净额）· 合计行\n  卖出侧 section（同上）\n  买入合计与卖出合计之差',
    keys: [],
  },
  {
    id: 'auction-step',
    group: 'cn',
    cardHeight: 360,
    title: 'AuctionStep 集合竞价台阶',
    summary:
      '09:15–09:25 集合竞价的撮合价画成台阶（价格在两个时刻之间不变，到下一个时刻才跳），台阶下是匹配量柱；09:20 起不可撤单画一条竖的虚分界，昨收给了就画横的虚参考线，台阶按最新撮合价对昨收着涨跌色（跟 data-updown，没有昨收不着色）；上方读数是最新撮合价、相对昨收的涨跌幅与匹配量。横轴只有这十分钟。同一套台阶还有迷你版 AuctionStepSpark，DataGrid 的 auctionStep 列类型用它（可按相对昨收的涨跌幅排序）。点由调用方给，不带行情。',
    exports: [
      'AuctionStep',
      'AuctionStepSpark',
      'auctionStepColumn',
      'sampleSteps',
      'auctionSteps',
      'auctionSummary',
      'auctionX',
      'priceDomain',
      'stepPath',
      'volumeBars',
      'AUCTION_FROM',
      'AUCTION_TO',
      'AUCTION_CANCEL_CUTOFF',
    ],
    propParts: [
      { part: 'AuctionStep', note: '渲染一个 figure（role=img），不透传别的属性。' },
      {
        part: 'AuctionStepSpark',
        note: '迷你台阶：一个 16px 高的 svg，只画线；画不出时写「—」。逐笔数据按像素采样（sampleSteps，#434）。',
      },
      {
        part: 'auctionStepColumn(options)',
        symbol: 'auctionStepColumn',
        note: 'DataGrid 集合竞价台阶列定义：用 AuctionStepSpark 渲染，按相对昨收涨跌幅（无昨收按末价）排序。',
      },
      {
        part: 'sampleSteps(steps, columns)',
        note: '纯函数：每个横向像素留首、最低、最高、末四个点（按次序去重），首末点与全局极值都在；点数不多于 2 × 列数时原样返回。性质测试守着。',
      },
      { part: 'AuctionPoint', note: '一个竞价点：time、price、可选 volume；价取不到的点丢掉。' },
      { part: 'auctionSteps(points)', note: '纯函数：丢掉不在 09:15–09:25、价取不到的点，按时刻排序。' },
      {
        part: 'auctionSummary(steps, prevClose)',
        note: '纯函数：最新价、相对昨收的涨跌幅、匹配量与方向；没有昨收方向是 flat。',
      },
      { part: 'stepPath(steps, domain, width, height)', note: '纯函数：台阶折线路径（先横后竖，没有斜线）。' },
      { part: 'volumeBars(steps)', note: '纯函数：量柱的位置、宽度与按最大量归一的高度。' },
      { part: 'priceDomain(steps, prevClose)', note: '纯函数：价格区间，含昨收，上下各留一成。' },
      { part: 'auctionX(minutes)', note: '纯函数：时刻在这十分钟里的位置，0 到 1。' },
      {
        part: 'AUCTION_FROM / AUCTION_TO / AUCTION_CANCEL_CUTOFF',
        note: '常量：09:15、09:25、09:20（自 0 点起的分钟数）。',
      },
    ],
    states: [
      '有昨收：画参考线，读数带涨跌幅，台阶与读数按涨跌着色。',
      '没有昨收：不画参考线，涨跌幅写「—」，线用中性灰。',
      '只有一个点：画一小段横线，免得整条线消失。',
      '一个点都没有：写一行空态文字。',
      '匹配量取不到：对应的量柱不画，读数写「—」。',
    ],
    donts: [
      '不要把盘中分时点塞进来：不在 09:15–09:25 的点会被丢掉。',
      '不要在包里取行情：点由调用方给。',
      '不要传色值：线色只看最新价对昨收的方向。',
    ],
    composition:
      'AuctionStep\n  figure[role=img]\n    读数（撮合价 · 涨跌幅 · 匹配量）\n    svg（昨收线 · 09:20 分界 · 量柱 · 台阶线）\n    横轴两端 09:15 · 09:25',
    keys: [],
  },
  {
    id: 'trading-date-picker',
    group: 'cn',
    cardHeight: 420,
    title: 'TradingDatePicker 交易日选择',
    summary:
      '只能选交易日的日期选择：日期按钮点开日历（沿用 DateTimeInput 的日历皮肤，行为底座是 UI SDK 的 Calendar），休市的日子灰着点不了；两侧的按钮直接跳到上一个 / 下一个交易日（跳过周末与长假）。交易日历由调用方传，可以是一组 YYYY-MM-DD（数组或 Set），也可以是判定函数；包里不带日历数据，也不读时钟。min / max 圈出能选的范围，前后按钮到边界禁用。',
    exports: ['TradingDatePicker', 'tradingDayTest', 'shiftTradingDay', 'latestTradingDayOnOrBefore'],
    propParts: [
      { part: 'TradingDatePicker', note: '渲染一个 span；值是 YYYY-MM-DD 字符串，onValueChange 只会收到交易日。' },
      {
        part: 'tradingDayTest(calendar)',
        note: '纯函数：交易日历（数组、Set 或函数）转成判定函数；写不对的日期不是交易日。',
      },
      {
        part: 'shiftTradingDay(date, calendar, step, range)',
        note: '纯函数：沿一个方向找下一个交易日（不含起点），超出 min / max 或扫了 40 天没找到返回 null。',
      },
      {
        part: 'latestTradingDayOnOrBefore(date, calendar, range)',
        note: '纯函数：不晚于 date 的最近交易日（自己是交易日就是它）。',
      },
    ],
    states: [
      '默认：中间按钮写选中的日期，点开日历；前后按钮跳交易日。',
      '休市的日子：日历里灰色加删除线，点不了，键盘也走不到选中。',
      '选中的日子本身休市（调用方传了休市日）：日期文字灰色加删除线，data-closed 标出。',
      'value 为 null：按钮写占位字；前后按钮禁用。',
      '到 min / max 或再往前往后没有交易日：对应方向的按钮禁用。',
      '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
    ],
    donts: [
      '不要在包里放交易日历数据：日历由调用方按交易所与年份传。',
      '不要用它选任意日期或区间：用 DateTimeInput、DateRangePicker。',
      '不要在 onValueChange 里再校验是不是交易日：休市的日子到不了回调。',
    ],
    composition:
      'TradingDatePicker\n  上一个交易日按钮\n  日期按钮 → Popover\n    Calendar（UI SDK，休市日 unavailable）\n  下一个交易日按钮',
    keys: [
      ['← → ↑ ↓', '在日历里移动日子'],
      ['PageUp / PageDown', '上 / 下一个月'],
      ['Enter / Space', '选中；休市的日子选不中'],
      ['Esc', '关闭日历'],
    ],
  },
  {
    id: 'flow-race',
    group: 'cn',
    cardHeight: 420,
    title: 'FlowRace 板块资金多线图',
    summary:
      '每个板块一条分钟累计净流入线，横轴是 09:30–15:00 的时段轴（午休不占宽度，中间一条竖虚线标 11:30/13:00），0 轴一条虚线；右端按最新值从大到小排成一列标签（名次、名字、带正负号的万 / 亿），标签错开不重叠。线只用语义色调：最新值为正取涨色、为负取跌色（跟 data-updown），第一名的线粗一点；悬停或聚焦某一行标签，对应的线加粗、其余变淡。默认画前 8 名。序列由调用方给，取不到的点断线，不当 0。',
    exports: [
      'FlowRace',
      'flowX',
      'flowLines',
      'rankLines',
      'flowDomain',
      'flowPath',
      'flowY',
      'spreadFlowLabels',
      'FLOW_START',
      'FLOW_MINUTES',
    ],
    propParts: [
      { part: 'FlowRace', note: '渲染一个 section；右端排行是一个 ol，每行可聚焦。' },
      { part: 'FlowSeries', note: '一个板块：key、name 与分钟点 points（时刻与累计净流入，元）。' },
      {
        part: 'flowX(minutes)',
        note: '纯函数：时刻在 09:30–15:00 时段轴上的位置，0 到 1，午休不占宽度；09:30 前返回 null。',
      },
      { part: 'flowLines(series)', note: '纯函数：整理序列（丢掉写不对或早于 09:30 的点、排序、取最新值）。' },
      { part: 'rankLines(lines)', note: '纯函数：按最新值从大到小排名，取不到的排最后。' },
      { part: 'flowDomain(lines)', note: '纯函数：纵轴区间，含 0，上下各留一成。' },
      { part: 'flowPath(line, domain, width, height)', note: '纯函数：折线路径，取不到的点断开。' },
      { part: 'flowY(value, domain, height)', note: '纯函数：值落到纵轴的 y（上小下大）。' },
      {
        part: 'spreadFlowLabels(targets, gap, min, max)',
        note: '纯函数：把挤在一起的标签推开到至少 gap，次序不变，不出界。',
      },
      { part: 'FLOW_START / FLOW_MINUTES', note: '常量：09:30 与一天的 240 个交易分钟。' },
    ],
    states: [
      '默认：前 8 名各一条线，右端按最新值排名，标签自动错开。',
      '悬停或聚焦一行标签：对应的线加粗，其余退到 25%。',
      '最新值为负：线与数值取跌色；零或取不到取中性灰。',
      '某个点取不到：线在这里断开，不连过去也不当 0。',
      '没有序列：写一行空态文字。',
    ],
    donts: [
      '不要按时间比例拉开午休：横轴是 240 个交易分钟。',
      '不要传色值或给每条线单独上色：区分靠右端排行与粗细。',
      '不要在包里取数：累计净流入由调用方算好传。',
    ],
    composition:
      'FlowRace\n  线图 svg（0 轴 · 午休分界 · 每板块一条线）· 纵轴两端读数\n  右端排行 ol（名次 · 名字 · 最新值）\n  横轴 09:30 · 11:30/13:00 · 15:00',
    keys: [['Tab', '在右端排行的行之间移动，聚焦的那一行对应的线加粗']],
  },
  {
    id: 'mini-k-card-grid',
    group: 'cn',
    cardHeight: 460,
    title: 'MiniKCardGrid 选股卡片网格',
    summary:
      '选股结果的卡片网格：一行 2 / 3 / 4 只（columns，默认 3；容器放不下时每张最少 140px，自动少排几列），每张卡是名称与代码、一个小 K 线（包里自带的轻量 SVG 蜡烛，实体加影线、涨红跌绿只用语义色调跟 data-updown）、最新价与涨跌幅。蜡烛、最新价、涨跌幅都由调用方给（涨跌幅不给就用最后两根收盘算，最新价不给取最后一根收盘），取不到写「—」；没有蜡烛写「暂无 K 线」。给了 onSelect 卡片是按钮。',
    exports: [
      'MiniKCardGrid',
      'MiniKline',
      'candleShapes',
      'candleDomain',
      'candleTone',
      'validCandles',
      'lastChange',
      'changeText',
      'gridColumns',
    ],
    propParts: [
      { part: 'MiniKCardGrid', note: '渲染一个 ul；每张卡一个 li。' },
      {
        part: 'MiniKline',
        note: '共用迷你 K 线。表格 custom 列用 inline 固定 18px 高。frame 给独立小图：width/height 定 viewBox（线宽不变）、hitIndex 按位置标命中、label 是整句读屏名、emptyText 是不足两根时的空态。',
      },
      { part: 'MiniKItem', note: '一只票：code、name、candles（从旧到新），可选 price 与 change（百分数）。' },
      { part: 'Candle', note: '一根蜡烛含 open、high、low、close，可选 time、volume。hitTime 匹配 time。' },
      {
        part: 'candleShapes(candles, width, height, gap)',
        note: '纯函数：蜡烛排进框里的几何（影线、实体、方向）；一根不画返回 null。',
      },
      { part: 'candleDomain(candles)', note: '纯函数：价格区间，上下各留 6%。' },
      { part: 'candleTone(candle)', note: '纯函数：收高于开 up、低于开 down、相等 flat。' },
      { part: 'validCandles(candles)', note: '纯函数：丢掉有取不到的数、或最高价低于最低价的蜡烛。' },
      { part: 'lastChange(candles)', note: '纯函数：最后一根相对前一根收盘的涨跌幅（百分数）；不够两根是 null。' },
      { part: 'changeText(change)', note: '纯函数：「+3.21%」「-1.05%」；取不到写「—」。' },
      { part: 'gridColumns(columns)', note: '纯函数：只认 2、3、4，别的取最近的合法值。' },
    ],
    states: [
      '默认：一行 3 只；columns 取 2 或 4 改一行几只，窄容器自动少排几列。',
      '涨跌幅为正取涨色、为负取跌色（跟 data-updown），零或取不到是中性灰。',
      '没有蜡烛：卡里写「暂无 K 线」，价格与涨跌幅写「—」。',
      '给了 onSelect：卡片是按钮，可 Tab、Enter。',
      '没有票：写一行空态文字。',
    ],
    donts: [
      '均线和成交量默认关闭。短序列不补足均线窗口，缺量不补柱。',
      '不要传色值：蜡烛的涨跌只靠语义色调。',
      '不要在包里取行情：蜡烛由调用方给。',
    ],
    composition: 'MiniKCardGrid\n  ul\n    li · 卡（名称 · 代码 | 小 K 线 svg | 最新价 · 涨跌幅）',
    keys: [
      ['Tab', '到下一张卡（给了 onSelect 时）'],
      ['Enter / Space', '选中这张卡'],
    ],
  },
  {
    id: 'formula-panel',
    group: 'cn',
    cardHeight: 380,
    title: 'FormulaPanel 选股公式',
    summary:
      '按名称或分组搜索公式。每行显示命中数、较前日增减与走势。选择后核对条件的实际值、比较符、阈值与结果。示例数据由调用方提供。',
    exports: ['FormulaPanel', 'FormulaConditions'],
    propParts: [
      { part: 'FormulaPanel', note: 'items 按组排列，value 与 onValueChange 控制当前公式。' },
      { part: 'FormulaItem', note: 'id 跨组唯一。count、delta、trend 为命中数、增减和由旧到新的走势。' },
      { part: 'FormulaConditions', note: '可单放在表格展开行或卡片下方。' },
      { part: 'FormulaCondition', note: 'name、actual、operator、threshold 和 status，数值可带单位。' },
    ],
    states: [
      '搜索忽略大小写和首尾空格，保留当前选择。',
      'pass 通过、fail 失败、missing 缺数。零按原值显示。',
      '窄容器下明细移到列表下方。',
    ],
    donts: ['不要用涨跌颜色表示通过和失败。', '不要把缺数当成失败。'],
    composition: 'FormulaPanel\n  Input\n  ListBox · Sparkline\n  FormulaConditions',
    keys: [
      ['↑ / ↓', '移动列表焦点'],
      ['Space', '选择公式'],
    ],
  },
  {
    id: 'move-feed',
    group: 'cn',
    cardHeight: 1500,
    title: 'MoveFeed 异动时间流',
    summary:
      '盘口异动与监控通知的流：一行一条，类型徽记 · 名称（未读点、代码、×N）· 主值 · 附值 · 时间；按时间从新到旧排，新来的那一行底色闪一下（--dur-flash，减少动态效果时不闪）。类型徽记是 Tag：涨跌类读 --k-tone-*（跟 data-updown 换红绿），量是中性，板是 warn，告警（priceAlert）是 info、不染涨跌。方向色只给主值（涨跌幅，或告警的条件），附值（价格、告警的成交价）不上色。顶上一排类型多选筛（带事件数），放不下时横着滚、被截一侧渐隐，窄格里折行。#468（搬自 KATANAview #2849 看板「监控通知」）：merge 同品种同类型合成一行写 ×N、悬停看起止与次数；timeFormat="relative" 写「刚刚 / N 分钟前 / N 小时前」、悬停看钟点；item.unread 画未读点、名称加粗；height="fill" 撑满定高的格子；按内容宽分三档（<420px 收附值，<300px 折两行、收代码）。点行触发 onSelect（联动、标已读由调用方做）。加密市场：条目的 symbol 写币对，传 currentSymbol 多一个「只看当前品种」开关。条目由调用方给，文字走 labels。与 NewsFeed（新闻阅读器）、EventTimeline（公司事件）不同。',
    exports: [
      'MoveFeed',
      'MOVE_TYPE_TONES',
      'moveTone',
      'sortFeed',
      'filterMoves',
      'filterBySymbol',
      'typeCounts',
      'toggleType',
      'moveValue',
      'clockText',
      'freshIds',
      'mergeMoves',
      'ageOf',
      'moveMain',
      'movePrice',
      'moveMoment',
      'moveSubject',
    ],
    propParts: [
      {
        part: 'MoveFeed',
        note: '渲染一个 section；类型筛选可受控也可不受控。宽度跟父级：放进块、grid 格或拉伸的 flex 列，不要放进收缩到内容的 inline-flex（分档用容器查询，内容不撑宽）。',
      },
      {
        part: 'MoveItem',
        note: '一条异动：id、time、name、type，可选 code、symbol、value 与 unit（percent / amount / price）；#468 加 at（毫秒，相对时间与排序用）、detail（主值写字，告警的条件，不上涨跌色）、price（附值）、unread。',
      },
      { part: 'MoveTypeDef', note: '自定义类型：key、label、tone（up / down / volume / board / alert）。' },
      {
        part: 'MoveRow',
        note: '流里的一行：key、item（最近一次）、first（最早一次）、count、ids（全部 id，新的在前）、unread。onSelect 的第二个参数。',
      },
      { part: 'moveTone(type, defs)', note: '纯函数：类型的色调；自定义表优先，不认识的按 volume。' },
      {
        part: 'sortFeed(items)',
        note: '纯函数：按时间从新到旧排（有 at 按 at，否则按钟点），同一时刻后传入的在上，写不对的时刻沉底。',
      },
      {
        part: 'mergeMoves(items, merge)',
        note: '纯函数：排成行；merge 时同品种（moveSubject）同类型合成一行，记最早一次、次数、全部 id 与有没有未读。',
      },
      {
        part: 'ageOf(at, now)',
        note: '纯函数：不到一分钟是 now，一小时内按分钟，再往上按小时；事件比 now 晚也算 now。',
      },
      {
        part: 'moveMain(item) / movePrice(price)',
        note: '纯函数：主值的字与方向（detail 优先）；附值写千分位、两到八位小数，取不到是 null（不画）。',
      },
      { part: 'filterMoves(items, selected)', note: '纯函数：按选中的类型筛，一个都没选是全部。' },
      {
        part: 'filterBySymbol(items, symbol)',
        note: '纯函数：只留属于这个品种的行（symbol，再 code，再 name），不分大小写；symbol 为空不筛。',
      },
      { part: 'typeCounts(items, defs)', note: '纯函数：各类型的事件数（不是合并后的行数），没出现的不列。' },
      { part: 'toggleType(selected, type)', note: '纯函数：切换一个类型的选中状态。' },
      { part: 'moveValue(item)', note: '纯函数：数值的字与方向；取不到写「—」。' },
      { part: 'clockText(time)', note: '纯函数：时刻写成 HH:MM:SS。' },
      {
        part: 'freshIds(previous, items)',
        note: '纯函数：这一轮新出现的 id；首次渲染没有。合并行看它最近一次是不是新的。',
      },
      { part: 'MOVE_TYPE_TONES', note: '随包类型的色调表（#468 加 resealed、sectorSurge、priceAlert）。' },
    ],
    states: [
      '默认：全部类型，一条一行，按时间从新到旧排；顶上写总条数。',
      '选了类型：只列选中的（可多选），按钮标按下，条数是筛后的。',
      '新条目进来：排到该在的位置，那一行底色闪一下（--dur-flash 600ms，从 --k-selectable-bold-background 淡掉）；合并行又来了一次也闪；首次渲染不闪。',
      '数值：主值百分数带正负号与涨跌色，金额写万 / 亿，取不到写「—」；附值不上色，没有就不画。告警的主值是条件（detail），用普通墨色、不染涨跌（方向色只给涨跌幅），最宽 10em、再长省略号、全文在 title。',
      'merge：同品种同类型合成一行，名称后写 ×N（读屏读 labels.times），行上是最近一次的值与时刻，悬停写 labels.merged（「09:40:12 起，最近一次 09:55:03，共 2 次」）；筛选与总条数仍按事件数。',
      'timeFormat="relative"：时间一栏写 labels.ago（刚刚 / N 分钟前 / N 小时前），悬停与 <time dateTime> 是绝对时刻；没给 now 时件每 15 秒读一次钟（跳点对齐整 15 秒）；条目没有 at 或 labels.ago 缺省时写钟点。',
      '未读：名称前一个 6px 的点（中性亮墨 --k-content-primary-foreground，不用强调橙：红涨绿跌下会读成「涨」；读屏名 labels.unread）、名称加粗；粗体用伪元素占位，标已读时名称框不变宽、后面的代码与 ×N 不挪。',
      '宽 ≥ 420px（按内容宽，不算自身内距）：五列，徽记 · 名称 · 主值 · 附值 · 时间，列宽各行共用（subgrid），对齐成五列。',
      '宽 < 420px：附值收起，其余不变。',
      '宽 < 300px：一行折两行（上：徽记、未读点、名称、×N；下：主值、时间），代码收起；徽记按自然宽度放（最宽 12em），截断让给名称；筛选改成行内块折行、最多两行，再多在筛选区里竖着滚、被截的一边渐隐 8px，总条数浮在右上角。',
      '名称太长：代码先整个让掉（不截成「6004…」），名称再省略号。类型名太长（英文的 Limit-up broken）：徽记最宽 10em（300–420px 一行布局时 7em，不到 300px 两行布局时 12em），省略号，全名在 title。',
      'height="fill"：撑满定高的外框，列表在里面滚；给数字是列表的最大高（默认 320）。',
      '给了 onSelect 行是按钮（第二个参数是整行，标已读用 row.ids）；selectedId 那一行（合并行里任何一条的 id 都算）高亮并标 aria-pressed。没给 onSelect 时列表本身可聚焦，键盘能滚。',
      '给了 currentSymbol 顶栏多一个「只看当前品种」勾选：勾上只列这个品种的行，类型条数与总条数都按筛后的算。',
      '没有条目：写一行空态文字。',
      '按下类型胶囊：走共用的按下规格（k-press-flat）：下沉 2px，按下用 --press-dur 跟手，松开走 snappy 弹回（gamefeel.md §2）。',
      'framed={false}：不画自己的底色、描边与内距，放进 PanelFrame 时用。',
    ],
    donts: [
      '不要拿它读新闻或公告：用 NewsFeed；公司事件用 EventTimeline。',
      '不要传色值：类型徽记只靠 tone；告警类给 alert（info），不要给 up / down。',
      '不要把价格放进主值来上色：价格是附值（price），方向色只给涨跌幅或条件。',
      '不要在包里取数或轮询：条目由调用方推进来；已读状态也在调用方。',
      '不要放进收缩到内容宽的容器（inline-flex、浮动）：分档按容器宽，内容撑不开它。',
    ],
    composition:
      'MoveFeed\n  顶栏（总条数 · 类型多选筛（横滚 + 渐隐 / 窄格折行）· 只看当前品种（可选））\n  ul（grid，五列）\n    li（subgrid）\n      Tag 类型徽记 · 名称（未读点、代码、×N）· 主值 · 附值 · 时间',
    keys: [
      ['Tab', '到类型筛选按钮与行（给了 onSelect 时）'],
      ['Enter / Space', '切换类型、勾选「只看当前品种」，或选中一行'],
    ],
  },
  {
    id: 'range-scrubber',
    group: 'cn',
    cardHeight: 260,
    title: 'RangeScrubber 区间时间轴',
    summary:
      '一条 09:30–15:00 的交易时段轴（午休不占宽度，中间一条竖虚线是 11:30/13:00，每半小时一根刻度），在上面拖出一个时段，调用方拿它去算板块与个股的区间涨幅、净额、强度并排序（功能参照开盘啦「区间统计」，交互照 TradingView 图表底部的区间选择）。按住选区中间整段平移，按两端改起止，按在选区外近的那个把手跳过去；「近 N 分钟」快捷钮从现在往回数交易分钟；口径切换（涨幅 / 净额 / 强度，键名由调用方给）。「现在」之后的时段盖一层斜纹、选不进去。背景柱（每分钟成交额之类）可不给，选区里的亮、外面的暗。回调给的是时刻：起点正好在午休那一点写 13:00，终点写 11:30。',
    exports: [
      'RangeScrubber',
      'scrubIndex',
      'scrubClock',
      'scrubNow',
      'scrubRange',
      'scrubRangeOf',
      'shiftRange',
      'presetRange',
      'scrubBars',
      'SCRUB_TICKS',
      'SCRUB_LUNCH',
    ],
    propParts: [
      {
        part: 'RangeScrubber',
        note: '渲染一个 section：读数行（时段 · 快捷钮 · 口径）、轴、刻度。时段可受控也可不受控。',
      },
      { part: 'ScrubPoint', note: '一根背景柱：time（这一段的起点时刻）与 value（取不到是 null）。' },
      {
        part: 'scrubIndex(clock)',
        note: '纯函数：时刻 → 轴上第几个交易分钟（0 到 240），午休贴到 11:30，竞价与盘后返回 null。',
      },
      { part: 'scrubClock(index, side)', note: '纯函数：交易分钟 → HH:MM；午休那一点起点写 13:00、终点写 11:30。' },
      { part: 'scrubNow(now)', note: '纯函数：「现在」在轴上的位置；不给是全天。' },
      {
        part: 'scrubRange(range, now) / scrubRangeOf(value, now)',
        note: '纯函数：两端排好、夹在 0 到 now 之间；后者从时刻读。',
      },
      { part: 'shiftRange(range, delta, now)', note: '纯函数：整段平移，宽度不变，撞边就停。' },
      { part: 'presetRange(minutes, now)', note: '纯函数：从 now 往回数 N 个交易分钟，不早于 09:30。' },
      { part: 'scrubBars(points)', note: '纯函数：背景柱的位置与相对高度，每根画到下一个点。' },
      {
        part: 'SCRUB_TICKS / SCRUB_LUNCH',
        note: '常量：每半小时一根的刻度（整点与午休是大刻度）与午休那一点（120）。',
      },
    ],
    states: [
      '默认：开盘到现在整段选中；读数写起止时刻与交易分钟数。',
      '拖把手：改起点或终点，两把手不交叉；拖选区中间：整段平移。',
      '按在选区外：近的那个把手跳到这里，接着拖。',
      '给了 now：之后的时段盖斜纹，把手与选区都过不去。',
      '选区正好等于某个「近 N 分钟」：那个快捷钮标按下。',
      '没给 presets / metrics：读数行只有时段。',
    ],
    donts: [
      '不要按钟表时间拉开午休：轴是 240 个交易分钟。',
      '不要在包里算区间涨幅、净额或强度：口径与排序由调用方做，件只给时段与口径键。',
      '不要拿它选日期：跨日用 TradingDatePicker 或 DateRangePicker。',
    ],
    composition:
      'RangeScrubber\n  读数行（起止 · 分钟数）· 快捷钮 ToggleGroup · 口径 ToggleGroup\n  轴（背景柱 · 午休虚线 · 未到斜纹 · 选区 · 两个 role=slider 把手）\n  刻度（每半小时，整点写字）',
    keys: [
      ['← →', '把手移一分钟'],
      ['PageUp / PageDown', '把手移十分钟'],
      ['Home / End', '把手去 09:30 / 现在'],
      ['Tab', '在把手、快捷钮、口径之间移动'],
    ],
  },
  {
    id: 'auction-bar-cell',
    group: 'cn',
    cardHeight: 300,
    title: 'AuctionBarCell 竞价量比条',
    summary:
      '表格里的一格（放进 DataGrid 列的 cell）：一条细轨，实心段是今日竞价额，一根竖刻度是昨日同期竞价额（量比的分母，实心过了刻度就是比昨天多），轨下一条涨色细线是涨停委买额；右边写量比（两位小数，≥ 1 加亮）。09:25 撮合之前（09:15–09:25 是虚拟匹配）整格变淡、字写「未出结果」。满刻度 max 给一列共用的一把，行与行就能比长短；不给按这一格里最大的。功能参照开盘啦「竞价」与「竞价涨停委买」，条的画法是我们定的。',
    exports: ['AuctionBarCell', 'auctionRatio', 'auctionPending', 'auctionBarShares'],
    propParts: [
      { part: 'AuctionBarCell', note: '渲染一个 span（role=img，读屏名写全竞价额、昨日同期、量比与涨停委买）。' },
      { part: 'auctionRatio(amount, previous)', note: '纯函数：量比；昨日取不到或不是正数返回 null。排序用它。' },
      { part: 'auctionPending(time)', note: '纯函数：时刻早于 09:25 返回 true。' },
      {
        part: 'auctionBarShares(amount, previous, limitBid, max)',
        note: '纯函数：三段长度（0 到 1），取不到的是 null。',
      },
    ],
    states: [
      '结果出了：量比两位小数；≥ 1（比昨日同期多）加亮加粗。',
      '09:25 之前：整格变淡，字写「未出结果」，读屏名前面补一句。',
      '给了 limitBid：轨下画一条涨色细线（跟 data-updown）。',
      '昨日取不到：量比写「—」，不画刻度。',
    ],
    donts: [
      '不要一行一把满刻度去比行与行：一列传同一个 max。',
      '不要拿它画竞价价格：价格怎么走用 AuctionStep 或 DataGrid 的 auctionStep 列。',
      '不要在包里取竞价数据：金额由调用方给。',
    ],
    composition: 'AuctionBarCell\n  轨（今日竞价额实心段 · 昨日同期刻度 · 涨停委买细线）\n  量比读数 / 未出结果',
    keys: [],
  },
  {
    id: 'threshold-gap',
    group: 'cn',
    cardHeight: 300,
    title: 'ThresholdGap 异动阈值差读数',
    summary:
      '一只票一行：上面是 Meter 的条（累计偏离值的绝对值对阈值，阈值是硬限红线、预警线是琥珀细线，越线条跟着变色），名字后面跟偏离口径的小字；下面是档位标签（监控中 / 临近 / 已触发 / 监管期结束）与「差 0.04%」「超出 1.20%」，末尾可放一句备注（监管期到哪天）。功能参照开盘啦「异动提醒」：列表显示离阈值差多少、已触发、监管期结束分开标。阈值与预警线是交易所规则与调用方的口径，包里不带；偏离值由调用方算好（百分点，可正可负，按绝对值比）。',
    exports: ['ThresholdGap', 'thresholdGap', 'thresholdState'],
    propParts: [
      { part: 'ThresholdGap', note: '渲染一个 div：Meter（role=meter）加底行。' },
      { part: 'thresholdGap(value, threshold)', note: '纯函数：阈值 − |偏离值|；正数是还差，负数是超出。排序用它。' },
      { part: 'thresholdState(value, threshold, warnAt, ended)', note: '纯函数：档位；偏离值取不到返回 null。' },
    ],
    states: [
      '监控中：条是中性灰，写「差 x%」。',
      '临近（达到预警线）：条与「差 x%」转琥珀，标签「临近」。',
      '已触发（达到阈值）：条转红，写「超出 x%」。',
      '监管期结束（ended）：不再按线变色，阈值只留一根刻度，标签描边。',
      '偏离值取不到：写「暂无数据」，不出档位标签。',
    ],
    donts: ['不要在包里写死阈值：各板块规则不同，由调用方传。', '不要用它显示涨跌幅本身：它只说离规则阈值还差多少。'],
    composition:
      'ThresholdGap\n  Meter（名字 · 偏离口径 · 偏离值，阈值红线 · 预警线）\n  底行（档位 Tag · 差 x% / 超出 x% · 备注）',
    keys: [],
  },
  {
    id: 'intraday-series',
    group: 'cn',
    cardHeight: 360,
    title: 'IntradaySeries 盘中分钟线',
    summary:
      'A 股交易时段的分钟序列图（#260）：时间轴 09:30–15:00（集合竞价 09:15–09:25 可选，auction），午休 11:30–13:00 压成一道细缝，不按分钟占宽；多条序列共用 X 轴，单位不同的放左右两轴；每条折线可叠「昨日同时段」同色虚线；十字光标（移动鼠标，或聚焦后 ← → 一格、Shift 三格、Home / End、Esc）一次读出全部序列在这一分钟的值；缺分钟留空，线不连过去。序列可选折线或柱（量能，轴自动包进 0）。时段边界与分钟换算复用 cn/session，不另写。数据与文字都由调用方给：包里不带数据源、不带交易日历，默认文案是英文。用在：市场温度、炸板率、涨跌家数趋势、昨日涨停 / 连板 / 破板的分时表现与量能。',
    exports: [
      'IntradaySeries',
      'defaultIntradayLabels',
      'INTRADAY_SEAM',
      'intradayX',
      'intradayPoints',
      'intradayRuns',
      'intradayTicks',
    ],
    propParts: [
      {
        part: 'IntradaySeries',
        note: 'series 是 IntradaySeriesItem[]：{ key, name, points: { time: "09:31", value }[], previous?, axis?: left | right, kind?: line | bar, format? }。',
      },
      {
        part: 'intradayX(minutes, { auction })',
        note: '纯函数：时刻（自 0 点起的分钟数）在轴上的位置 0–1；缝里的时刻贴到前一段末尾，不在轴上返回 null。',
      },
      {
        part: 'intradayRuns(points, gapMinutes)',
        note: '纯函数：折线分段；值取不到或隔了超过 gapMinutes 个交易分钟（默认 1）就断开。',
      },
      {
        part: 'intradayPoints / intradayTicks / INTRADAY_SEAM',
        note: '整理序列、轴下刻度，以及缝宽常量（占整条轴的 1.2%，待定：没有出处，按约 700px 宽时 8px 取）。',
      },
    ],
    states: [
      '缺分钟：两点之间隔了超过 gapMinutes 个交易分钟（默认 1，缺一分钟就留空）、或值是 null，线在这里断开；午休前后相邻两分钟（11:30、13:01）不算缺。5 分钟线给 gapMinutes=5。',
      '午休缝：轴上 11:30 与 13:00 之间一道固定宽的浅色窄带（画竞价时 09:25 与 09:30 之间也有一道），刻度写成一个「11:30/13:00」。',
      '昨日同时段：同色虚线、淡一档，只有折线有；十字光标窗里多一行「xx · 昨日同时段」。',
      '单位不同：axis: "right" 的序列用右轴（刻度字在绘图区右边的留白里），左右轴各自取整刻度；网格画左轴的（没有左轴画右轴的）。',
      '柱（kind: "bar"）：从 0 画起，轴包进 0；一分钟一根 3 单位宽（viewBox）的柱。',
      '十字光标：落在全部序列出现过的分钟上（鼠标取最近的一分钟）；窗里每条序列一行，缺的写「—」。',
      '没有数据（没有序列，或每条都没有有限值）：写 empty 的字，不画样本。',
    ],
    donts: [
      '不要把午休的 90 分钟按钟点占宽：这是一道缝，交易分钟才占宽。',
      '不要用涨跌色画线：线是名字（series-1..7），不是涨跌；要读涨跌看数。',
      '不要拿它画日线以上的序列：日序列图用 SeriesExplorer、BrushChart 一类。',
      '不要在包里取分钟线或判断开市日：数据与交易日历由调用方给。',
    ],
    composition:
      'IntradaySeries\n  图例（钥匙 · 名字 · 最新值 · 昨日虚线钥匙）\n  绘图区（svg：网格 · 缝 · 折线 / 柱 / 昨日虚线；左轴字 · 右轴字 · 十字线 · LCD 悬停窗）\n  时间轴（09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00）',
    keys: [
      ['← / →', '十字光标走一分钟（没选中时先落到最新一分钟）'],
      ['Shift + ← / →', '一次三格'],
      ['Home / End', '到最早 / 最晚一分钟'],
      ['Esc', '清掉十字光标'],
    ],
  },
  {
    id: 'intraday-chart',
    group: 'cn',
    cardHeight: 300,
    title: 'IntradayChart 个股分时',
    summary:
      '一只股票一天的价格分时（#536，搬自 KATANAview #2986 个股预览的分时与 #2981 自选的分时小图，两处合成一个件）：昨收虚线做基准，纵轴以昨收为轴心上下对称（给了 limits 时至少到涨跌停，数据跑出带外跟着放大，不裁线）；价格线到基准之间的面积，基准以上涨色、以下跌色；均价线；底下逐分钟量柱按前一分钟涨跌着色；上下沿各留一条带写上沿价与涨幅、下沿价与跌幅，线不进带。横轴是 A 股时段轴（复用 IntradaySeries 的 cn/session：午休压成细缝，09:15–09:25 有竞价点才画竞价段），首尾刻度贴边、午休写成「11:30/13:00」。悬停或聚焦后 ← → 出竖线、吸附点与读数框，读数框在光标的另一半边。variant="compact" 是表格行内的一档（24–32px）：不画刻度、量柱、上下沿的字，不能悬停，昨收线、涨跌停线、竞价段照画，价格线按末点相对昨收着色。按容器实际宽度出图（ResizeObserver），不拉伸 viewBox。数据与文字都由调用方传，包里没有文案。',
    exports: ['IntradayChart'],
    propParts: [
      {
        part: 'IntradayChart',
        note: 'minutes 是 IntradayMinute[]：{ time: "09:31", close: number | null, avg?, volume? }，close 为 null 的分钟线在那里断开；base 是昨收；limits 是 { up, down } 涨跌停价；labels 必填（chart、price、average、volume，empty 可选）；format 的 price / percent / volume / time 都有不带文字的默认。',
      },
    ],
    states: [
      'default 高 240：刻度行 16px；价格区上下各一条 14px 的带写字（上沿涨色、下沿跌色，字号 num-sm 10px）；量柱区占绘图区 22%，与价格区隔 6px；上下两条网格线 chart-grid。',
      '颜色：价格线主文字色 1.25px，末端 2.5px 实心点；均价线 series-5（金）1px；昨收 chart-bench 3-3 虚线；面积是 --pnl-up / --pnl-down 的 14%，量柱 60%，涨跌停线 55% 的 2-3 虚线；跟 data-updown 换红涨或绿涨。',
      '纵轴：半幅取价与均价离昨收最远的那一边；给了 limits 时至少到涨跌停（涨跌停对称轴）；全天压在昨收上（一字板）时给 ±1% 的带，线不贴边。',
      '悬停 / 聚焦：竖线 chart-crosshair 2-2 虚线，吸附点 3px 带底色描边；读数框是图表共用的 LCD 窗，写时刻、价 + 涨跌幅（着色）、均价、量；光标在右半边时框放左边，反之放右边，不挡光标附近的线。',
      '盘中：线只画到最后一分钟，右边留空；有 09:30 前的点时左边多一段竞价段（浅底），竞价段与 09:30 之后的线不连。',
      '缺值：close 为 null 或缺分钟（隔一分钟以上），线、面积在那里断开；整天没有有价的点画空态：昨收位置一条虚线，default 中间写 labels.empty。',
      '点比像素多（秒级一万个点）：价格线与均价线按像素列 M4 降采样，量柱按列合并，画出来跟不降采样一样。',
      '横轴刻度：09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00，有竞价段时头上是 09:15；首尾贴边写；绘图区不到 360px 只留头、午休、尾三个。',
      'compact（默认 28px，行内建议 24–32px）：上下各留 2px，不画刻度、量柱、上下沿的字与网格，不能悬停、不进 Tab；读屏名是「名字 价 最新价 涨跌幅」整句。',
      '不加动效：行情面一秒刷几次，线与数直接换。',
    ],
    donts: [
      '不要拿它画指数宽度、涨停家数这类多条序列：那是 IntradaySeries。',
      '不要在包里取分钟线、算均价或判断交易日：数据由调用方给。',
      '不要为了填满格子拉伸 SVG：件自己按容器宽度出图。',
    ],
    composition:
      'IntradayChart\n  绘图区（svg：竞价段 · 午休缝 · 网格 · 涨跌停线 · 昨收线 · 上涨 / 下跌面积 · 均价线 · 价格线 · 末点 · 量柱 · 竖线；上下沿的字 · LCD 读数框）\n  刻度行（09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00）',
    keys: [
      ['← / →', '读数走一分钟（没选中时先落到最后一分钟）'],
      ['Shift + ← / →', '一次三分钟'],
      ['Home / End', '到第一 / 最后一分钟'],
      ['Esc', '收起读数'],
    ],
  },
  {
    id: 'candle-chart',
    group: 'cn',
    cardHeight: 300,
    title: 'CandleChart 日 K',
    summary:
      '一只股票的日 K（#536，搬自 KATANAview #2986 个股预览的日 K 与 #2981 自选的日 K 小图）：蜡烛涨跌按收盘对开盘，一字板（开 = 收）按前一根收盘定；均线默认 5 / 10 / 20 日，按全部历史算；图上方一行写均线读数（悬停时写那一根的）；区间最高、最低价标在那一根的影线端外；底下量柱按蜡烛涨跌着色。整像素排：左沿取整、实体取奇数宽、影线在实体正中一列；根数多于放得下的（一万根）只画最后能放下的那些（每根至少 3px），count 可以再限。悬停或聚焦后 ← → 出竖线与读数框（日期、开高低收、相对前一根的涨跌幅、量）。variant="compact" 是表格行内的一档：只画蜡烛。蜡烛的纵轴映射复用 cn 的 candleShapes。数据与文字都由调用方传。',
    exports: ['CandleChart'],
    propParts: [
      {
        part: 'CandleChart',
        note: 'candles 是 CandleBar[]：{ time, open, high, low, close, volume? }，从旧到新；价格取不到的那根丢掉、不占位（停牌）。averages 默认 [5, 10, 20]，给 [] 不画；labels 必填（chart、open、high、low、close、volume、average(period)，empty 可选）。',
      },
    ],
    states: [
      'default 高 240：均线读数一行 16px；价格区上下各一条 14px 的带（区间最高最低价写在带里）；量柱区占绘图区 22%，与价格区隔 6px。',
      '蜡烛：涨 --pnl-up、跌 --pnl-down、平（开收与前收都相等）平色，影线 1px 与实体同色；量柱同色 60%。',
      '宽度：每格最宽 16px（compact 8px），实体是格宽七成取奇数、至少给相邻两根留 1px；根数不够铺满时靠右排（最新在右）。',
      '均线颜色依次 series-2（蓝）、series-5（金）、series-4（紫），避开涨跌的红绿；读数行同色写「名字 值」，不够根数的写「—」。',
      '区间最高最低：标在那一根的影线端外（最高往上、最低往下），那根在左半边往右写、在右半边往左写；字在影线端之外，不压任何一根蜡烛。',
      '悬停 / 聚焦：竖线 chart-crosshair；读数框是共用的 LCD 窗，收盘一行写价与相对前一根的涨跌幅（着色），光标在右半边时框放左边；均线读数行跟着写那一根的值。',
      '一万根：只排最后 floor(宽 ÷ 3) 根（480px 是 160 根），均线、窗口第一根的涨跌幅都用窗口外的历史算。',
      '空：没有有效蜡烛时画上下两条网格线，default 中间写 labels.empty。',
      'compact（默认 28px）：只画蜡烛，上下各留 2px，不画均线、量柱、标注，不能悬停。',
      '不加动效：数直接换。',
    ],
    donts: [
      '不要拿它当可缩放拖动的主图：那是图表包的活，它是预览与行内小图。',
      '不要在包里算复权或补停牌的那根：数据由调用方给。',
    ],
    composition:
      'CandleChart\n  均线读数行（MA5 · MA10 · MA20）\n  绘图区（svg：网格 · 蜡烛（影线 · 实体） · 均线 · 量柱 · 竖线；区间最高 / 最低价 · LCD 读数框）',
    keys: [
      ['← / →', '读数走一根（没选中时先落到最新一根）'],
      ['Shift + ← / →', '一次三根'],
      ['Home / End', '到最早 / 最新一根'],
      ['Esc', '收起读数'],
    ],
  },
  {
    id: 'breadth-dial',
    group: 'cn',
    cardHeight: 170,
    title: 'BreadthDial 上涨占比表盘',
    summary:
      '上涨、平盘、下跌三段首尾相接铺满一个半圆（默认，96px 宽）或整环（shape="ring"，96px 见方），上涨从起点（半圆左端、整环正上方）开始，中间大数是上涨占比（一位小数）。弧 7px 平头，段间 1° 的缝从段里扣、不挪段的起止，非零的段最短画 1.5°（差额从最长段借，#452）；上涨 --pnl-up、下跌 --pnl-down（跟 data-updown 换红绿），平盘中性色，底轨是轨道色。showCounts 在下面写三个家数（带色点）。MarketPulse 的表盘就是它。功能取自复盘吧看盘工作台首屏（只看功能，#434），样子是我们的。行情面：数变了直接画新弧，不加动效。',
    exports: ['BreadthDial', 'breadthSegments', 'breadthArc', 'breadthPoint', 'breadthPercent', 'BREADTH_ORDER'],
    propParts: [
      { part: 'BreadthDial', note: '渲染一个 div（role=img），读屏名是占比与三个家数。' },
      { part: 'BreadthCounts', note: '{ rising, flat, falling }：各自是数或 { value, reason }。' },
      {
        part: 'breadthSegments(counts)',
        note: '纯函数：三段的比例区间（首尾相接、铺满 [0,1]、长度正比于家数）与上涨占比；任何一个取不到、为负或总数为 0 → 没有段、占比 null。性质测试守着。',
      },
      {
        part: 'breadthArc(from, to, shape, gap)',
        note: '纯函数：一段弧的 path；段比两道缝还短就返回空串不画；整环满一圈拆成两个半弧。',
      },
    ],
    states: [
      '三段：家数为 0 的段不画（缝也不留）；只有一段时不扣缝，画满。',
      '取不到（任何一个家数是 null 或带原因）：只剩底轨，中间写「—」，悬停写原因。',
      'share 可以盖掉中间的数（比如调用方另有口径），三段照旧按家数画。',
    ],
    donts: [
      '不要拿它画别的占比（仓位、胜率）：三段的颜色是涨 / 平 / 跌。',
      '不要给弧加过渡动画：行情面一秒刷几次，弧跟着跳就是对的。',
      '不要在包里算家数：调用方给。',
    ],
    composition: 'BreadthDial\n  表盘（底轨 · 上涨 / 平盘 / 下跌三段 · 中间占比 · 说明）\n  三个家数（可选）',
    keys: [],
  },
  {
    id: 'limit-up-waterfall',
    group: 'cn',
    cardHeight: 300,
    title: 'LimitUpWaterfall 涨停瀑布图',
    summary:
      '按分钟累计涨停家数（含炸板回落）：横轴 09:30–15:00（午休压成一道缝，同 IntradaySeries），每个有事件的分钟一根浮柱——从上一分钟的在板家数起，封板往上加（涨色），炸板往下落（跌色）——台阶线连着每分钟收尾时的在板家数，给了 now 一直画到现在。每只票一个状态机：重复的封板、没封过的炸板不计，在板数永远 ≥ 0；09:30 前的竞价封板并进 09:30，午休里的时刻并进 11:30，时刻写错或不在交易时间内的丢掉并在读数行报数。跟 LimitUpTimeline 联动：activeMinute（自 0 点起的分钟数）两边共用，悬停或聚焦后 ← → 走桶会回调。图表契约：加载 / 空 / 出错盖在绘图区上，变矮三档（compact 藏图例、minimal 再藏轴与读数），图例三项可点显隐。功能取自复盘吧看盘工作台的涨停瀑布图（只看功能，#434），样子是我们的。',
    exports: ['LimitUpWaterfall', 'limitUpWaterfall', 'waterfallBucketOf', 'waterfallLevelPath', 'nearestBucket'],
    propParts: [
      {
        part: 'LimitUpWaterfall',
        note: 'events 是 { code, time, kind: seal | break }[]（回封写 seal），次序随意；另有图表契约的 loading / emptyText / error。',
      },
      {
        part: 'limitUpWaterfall(events)',
        note: '纯函数：桶（before / sealed / broken / after / top）、收尾在板数、峰值、计入与不计的次数。性质测试守着逐桶守恒（after = before + 封 − 炸，下一桶接上一桶）与收尾 = 独立数出的在板票数。',
      },
      { part: 'waterfallBucketOf(minutes)', note: '纯函数：时刻归到哪一桶；LimitUpTimeline 的联动高亮也用它。' },
    ],
    states: [
      '悬停一桶：画一根十字竖线，下面一行读数「10:14 封板 +3 炸板 −1 在板 28」；同一分钟在 LimitUpTimeline 里的站点描边。',
      '空列表：盖空态（默认文字「暂无涨停」，emptyText 可换）；出错盖出错，不画柱。',
      '丢掉的事件（时刻写错、早于 09:15、晚于 15:00）：读数行右边写「n 条事件时刻取不到，没上轴」。',
      '变矮：外框 < 160px 藏图例，< 50px 只剩柱与台阶线。',
    ],
    donts: [
      '不要把它当成封板时刻的列表：每只票在哪一分钟封的看 LimitUpTimeline。',
      '不要给柱子加进场动画：盘中一分钟来几次新事件。',
      '不要在包里取涨停池：事件由调用方从自己的涨停池里拿。',
    ],
    composition:
      'LimitUpWaterfall\n  标题行（标题 · 汇总 · 图例）\n  绘图区（网格 · 午休缝 · 封板柱 / 炸板柱 · 在板台阶线 · 十字竖线 · 纵轴字）\n  时间轴\n  读数行',
    keys: [
      ['← / →', '走到前一桶 / 后一桶（没选中时先落到最晚一桶）'],
      ['Shift + ← / →', '一次三桶'],
      ['Home / End', '最早 / 最晚一桶'],
      ['Esc', '清掉'],
    ],
  },
  {
    id: 'limit-up-seal-chart',
    group: 'cn',
    cardHeight: 260,
    title: 'LimitUpSealChart 逐股封板时段图',
    summary:
      '每只股票一行，横轴从 09:25 到 15:00，11:30 与 13:00 重合。空心点标首封，实线画已确认的封板段。开过板时，首封到末封之间用虚线表示时刻未知。功能参考 XartLab/KATANAview PR 2741。',
    exports: ['LimitUpSealChart'],
    propParts: [
      {
        part: 'LimitUpSealChart',
        note: 'rows 按传入顺序展示，now 为数据截止时刻，默认收盘。小于 520px 时名字和板数另起一行。',
      },
      {
        part: 'LimitUpSealRow',
        note: 'code 唯一，name 为简称，status 取 sealed、broken 或 null。time 是首封，lastSeal 是末封，openCount 是开板次数。可带 theme、streak、sealAmount（元）和 reason。',
      },
    ],
    states: [
      '封住且开板零次画到截止时刻。开过且已回封从末封开始画实线。',
      '炸板只留首封点。缺首封不上轴，回封缺末封或次数未知只标已知首封并写缺数据。',
    ],
    donts: ['不要根据开板次数推算开板时刻。每分钟在板家数用 LimitUpWaterfall。'],
    composition: 'LimitUpSealChart\n  折叠时轴\n  股票行（名称 · 板数 · 封板段 · 状态）',
    keys: [['Tab', '逐行查看封板详情']],
  },
  {
    id: 'turnover-forecast',
    group: 'cn',
    cardHeight: 150,
    title: 'TurnoverForecast 预测成交读数',
    summary:
      '两市成交额今天对昨天同一时刻，外推全天：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面「较昨日同时刻 +12.3% · +1,234.56亿」（多涨色、少跌色）；右边预测全天与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天）；最下一行写用了哪种外推与截至时刻。口径（#434 定）：有昨日数时用同时刻比法（预测 = 昨日全天 × 今 ÷ 昨同刻，日内成交是 U 形，按同一时刻比早盘不会被放大）；没有时退到时间比法（今 ÷ 已走过的交易时间比例，早盘偏高，件上写明）；09:30 前没有预测，15:00 起预测就是今日成交。功能取自复盘吧看盘工作台首屏的「两市成交额 / 预测成交」（只看功能，它没写口径）。',
    exports: ['TurnoverForecast', 'turnoverForecast', 'sessionProgress'],
    propParts: [
      {
        part: 'TurnoverForecast',
        note: 'today、yesterdaySameTime、yesterdayTotal（元）、time（「10:42」）、minElapsed（至少走过几个交易分钟才出预测，默认 5，同时约束同时刻比法与时间比法；不传 time 时不知道走了多久，不判这道门槛：昨日同时刻与昨日全天有效就照旧按同时刻比出数，没有昨日数不出）。',
      },
      {
        part: 'TurnoverForecastPoint',
        note: 'series 每点给 time、today、forecast，可带 yesterdaySameTime 和 note。只读交易时段内快照，按时间排序，同刻取最后一条。昨日全天 yesterdayTotal 画成水平虚线。',
      },
      {
        part: 'turnoverForecast(input)',
        note: '纯函数：forecast、ratio（今 ÷ 昨同刻）、diff、method（sameTime / elapsed / closed）、progress。性质测试守着：同时刻比法对今日成交线性、比 = 1 时预测 = 昨日全天、预测不小于今日、收盘后预测 = 今日。',
      },
      { part: 'sessionProgress(time)', note: '纯函数：已走过的交易时间占全天的比例（午休不走）。' },
    ],
    states: [
      '传 series 后只读外部预测。空数组或预测缺失写 —，null 断线。拖动锁定时刻，追加数据仍停在原时刻。双击或点回到最新恢复跟随。',
      '没有昨日数：时间比法，脚注写「按时间比例外推（早盘偏高）」。',
      '开盘头 minElapsed（默认 5）个交易分钟：两种算法都不出预测，写「—」，脚注「暂无数据」；比与差照算（#452）。',
      '不传 time：只能用同时刻比法，昨日数有效就出预测，脚注不写「截至」；没有昨日数写「—」（#455）。',
      '开盘前：没有预测，写「—」；比与差照算（昨同刻是 0 时比写「—」）。',
      '昨日同一时刻比昨日全天还大（数据错了）：不外推。',
      '今日取不到：全写「—」，脚注「暂无数据」。',
    ],
    donts: ['不要拿它预测个股成交：口径是两市合计的日内形状。', '不要给大数加滚动动效：行情面。'],
    composition:
      'TurnoverForecast\n  今日已成交（大数 · 较昨日同时刻 % 与差额）\n  预测全天（数 · 昨日全天 · 进度条）\n  脚注（外推方法 · 截至时刻）',
    keys: [
      ['← / →', '前后一个快照，按住 Shift 走三个'],
      ['Home', '最早快照'],
      ['End / Esc', '回到最新'],
    ],
  },
  {
    id: 'auction-tier-filter',
    group: 'cn',
    cardHeight: 380,
    title: 'AuctionTierFilter 竞价评分分档',
    summary:
      '竞价评分分档的药丸：一档一个（从高到低，常见五档），写档名与只数，前面一个强度格（几格亮就是第几档，最高档全亮），多选，点了按档筛竞价表；没落档的（未评分）给了 none 就多一个药丸。就是 ChipGroup（同一套按下态、方向键、超长截断），加了 lead。档名、下限、每行的分数都由调用方给，包里不带评分算法；分档与计数用纯函数 auctionTierOf / auctionTierCounts / filterByTier。竞价表本身是 DataGrid：auctionStep 列是迷你台阶（逐笔按像素采样，sampleSteps），点行看大图用 onOpen 加 renderSubRow 展开 AuctionStep。功能取自复盘吧「竞价牛」的信号分档与「全市场竞价强度」的竞价走势列（只看功能，#434）。',
    exports: [
      'AuctionTierFilter',
      'auctionTierOf',
      'auctionTierCounts',
      'filterByTier',
      'auctionTierLevel',
      'AUCTION_TIER_NONE',
    ],
    propParts: [
      {
        part: 'AuctionTierFilter',
        note: 'tiers（{ key, label, min }[]）、counts（每档只数）、none（未评分只数，可选）、value / onValueChange（受控）。',
      },
      {
        part: 'auctionTierOf(score, tiers)',
        note: '纯函数：从高到低找第一个 min ≤ 分数的档；分数取不到或比最低档还低是 null（不硬塞进最低档）。性质测试守着：落档唯一、单调、计数是一个划分。',
      },
      {
        part: 'auctionTierCounts / filterByTier',
        note: '纯函数：每档几只加没落档的；按选中的档筛（没选是全部），保持原次序。',
      },
    ],
    states: [
      '没选是全部；选了几档只留那几档的行；清除钮（「全部」）一次清空。',
      '档名超长：药丸最宽 16em，省略号截断，全名在 title 与读屏名里；只数不缩。',
      '某档 0 只：照样显示（写 0），可以选，选了表是空的。',
    ],
    donts: [
      '不要按档上红绿：分数高低不是涨跌，强度格只用明暗。',
      '不要在包里算竞价评分：口径由调用方定并写在自己的页上（复盘吧也写「规则评分 · 未历史校准」）。',
    ],
    composition: 'AuctionTierFilter（ChipGroup）\n  药丸 × 档数（强度格 · 档名 · 只数）\n  未评分（可选）\n  清除钮',
    keys: [
      ['← / →', '在药丸间走'],
      ['Enter / Space', '选中 / 取消这一档'],
    ],
  },
  {
    id: 'grouped-table',
    group: 'blocks',
    cardHeight: 560,
    title: 'GroupedTable 分组表',
    summary:
      'DataGrid 加上分组（#260），不另造表：按 groupBy 把行分进组，每组一个可收起的组头（点三角，或聚焦后 ← 收起、→ 展开、Enter 切换），组头写这组的行数与汇总（晋级 k/n、合计金额…，groupSummary），按列的组内汇总（groupAggregates，如成交额合计）对齐在各列下面；组按汇总数排序（groupMetric，默认行数，默认大的在前）；没分进组的行放最后一组「其他」（otherLabel）。点列头排序时组头不动、行在组内排；表尾合计只算数据行。底下是 DataGrid 的分节（rowSection、sectionSummary、sectionAggregates），列、密度、右键菜单、导出等 DataGrid 的能力都在。调用方的列函数与回调只会收到自己的行，组头是合成的、从不会传给它们。用在：连板梯队、新高按板块、龙虎榜按概念、竞价龙头分组。',
    exports: ['GroupedTable', 'buildGroups', 'flattenGroups', 'countPassed'],
    propParts: [
      {
        part: 'GroupedTable',
        note: '除了 rows、rowId、columns 是调用方自己的行，其余同 DataGrid；分组的属性是 groupBy、groupHeading、otherLabel、groupMetric、groupOrder、groupSummary、groupAggregates、collapsed。',
      },
      {
        part: 'buildGroups(rows, { groupBy, metric, order })',
        note: '纯函数：分组并排序；没有组键（null、undefined、空白）的行进尾部 key 为 null 的「其他」组。',
      },
      { part: 'flattenGroups(groups)', note: '纯函数：摊平成「组头 + 行」的列表，DataGrid 的分节认它。' },
      { part: 'countPassed(rows, passed)', note: '纯函数：{ k, n }，n 是组内行数，k 是满足条件的行数（晋级 k/n）。' },
    ],
    states: [
      '组头：三角 · 标题 · 行数 · 汇总（右端）；收起时三角转向、只留组头，行数照写。',
      '组的次序：按 groupMetric 从大到小（groupOrder: "asc" 反过来）；没写 groupMetric 按行数；metric 返回 null 的组排在有数的后面；同数保持首次出现的次序。',
      '「其他」：groupBy 返回 null、undefined 或空白的行；永远在最后，不参与排序；没有这样的行就没有这一组。',
      '按列排序：组头与组的次序不动，行在组内排；表尾合计（summary）只算数据行，不算组头。',
      '收起：collapsed（组键的集合，「其他」的键是空串）受控，给了它收起展开只经 onCollapsedChange 通知；不给就自己记，defaultCollapsed 是一开始收起的组。',
    ],
    donts: [
      '不要为分组另做一张表：要分节、要汇总，用它或 DataGrid 的 rowSection。',
      '不要在列函数里假设会收到组头：它们只会收到调用方自己的行。',
      '不要把组的排序数写进 groupSummary 的字里再解析：排序用 groupMetric 给数。',
    ],
    composition:
      'GroupedTable\n  DataGrid\n    表头\n    组头行（三角 · 标题 · 行数 · 汇总 · 按列的组内汇总）\n    数据行 × 组内行数\n    …（每组一段，「其他」在最后）\n    表尾合计',
    keys: [
      ['←', '在组头上：收起这一组'],
      ['→', '在组头上：展开这一组'],
      ['Enter', '在组头上：切换收起 / 展开'],
    ],
  },
  {
    id: 'matrix-heat',
    group: 'quant',
    cardHeight: 520,
    title: 'MatrixHeat 矩阵热力',
    summary:
      '行 × 列的格子按值着色（#260）：格内写数，悬停或聚焦一格出值与原因（空格出为什么空）；点列头把行按这一列排（降 → 升 → 取消），点行头把列按这一行排，空格永远排最后；空格写「—」、不着色，零也不着色。色阶两种：顺序（sequential，默认，计数、晋级率这类非负量：中性前景色的五档浓度，档位 = ⌊(值 − 0) / (最大值 − 0) × 5⌋，封顶 4，规则同 ThemeHeatMatrix）与发散（diverging，涨跌、净额：正数涨色、负数跌色，档位按两端绝对值较大的一边，红涨还是绿涨由根上的 data-updown 定）。ThemeHeatMatrix 的一般形：行、列、值、文字、原因都由调用方给。用在：连板区间对比（板位 × 交易日）、题材连榜（题材 × 交易日）。',
    exports: [
      'MatrixHeat',
      'defaultMatrixLabels',
      'matrixShade',
      'nextMatrixSort',
      'sortRowsByColumn',
      'sortColumnsByRow',
    ],
    propParts: [
      {
        part: 'MatrixHeat',
        note: 'columns 是 { id, label }[]，rows 是 { id, label, cells }[]，cells 跟 columns 一一对应：{ value, text?, reason? }，空格给 null 或 value: null。',
      },
      {
        part: 'matrixShade(value, scale, domain)',
        note: '纯函数：一个值的底色档 { level: 0–4, tone }；空格、零（顺序色阶里 ≤ 下界）返回 null。',
      },
      {
        part: 'sortRowsByColumn / sortColumnsByRow',
        note: '纯函数：行按某一列排、列按某一行排（返回原列序号的新次序）；空格永远最后，稳定。',
      },
      {
        part: 'nextMatrixSort(current, axis, key)',
        note: '纯函数：点表头的循环：没排 → 降序 → 升序 → 不排；点别的表头从降序起。',
      },
    ],
    states: [
      '空格：value 为 null、不是有限数或整格没给：格内写 labels.empty（默认「—」），不着色；悬停窗只写调用方给的 reason。',
      '零：顺序色阶里值不大于下界（默认 0）不着色，跟空格一样是容器底色，但格内照写 0；发散色阶里 0 不着色。',
      '字色：顺序色阶 0–2 档主文字色，3–4 档换深色字；发散色阶读主文字色（颜色封顶 64% 混透明，待浏览器 axe 实测对比度）。',
      '排序：点列头 = 行按这一列排，点行头 = 列按这一行排；一次只有一个排序；表头带 aria-sort 与小箭头；sort 受控，sortable=false 表头是普通的字。',
      '悬停与聚焦：悬停窗在格子上方（格子在右半边时窗靠左），聚焦的格子也出窗；选中的格子内描 1px 主文字色。',
    ],
    donts: [
      '不要拿涨跌色画计数：计数用顺序色阶（中性浓度），涨跌色只给有正负的量。',
      '不要在包里写原因的文字：reason 由调用方给（口径、样本数、为什么空）。',
      '不要用饼图或把矩阵拆成许多小图：行列一眼对比就是它的用处。',
    ],
    composition:
      'MatrixHeat\n  grid\n    表头行：角 | 列头按钮 × N\n    行：行头按钮 | 格 × N（数 · 悬停窗）\n  图例：低 | 五档 | 高（发散：跌五档 · 空 · 涨五档）',
    keys: [
      ['← / → / ↑ / ↓', '在格子之间走（Tab 只停一个格子）'],
      ['Home / End', '到这一行的第一格 / 最后一格'],
      ['Enter / Space', '选中这一格（onSelect）'],
    ],
  },
  {
    id: 'heat-terrain',
    group: 'quant',
    cardHeight: 520,
    title: 'HeatTerrain 热力地形',
    summary:
      '行 × 列的一份计数，两种看法（#554）：平面是写着数的热力图，立体是能转的柱子地形。两者用同一个镜头，切换时压平或立起来。拖动转视角，点一根柱子推近并选中，悬停时同行同列留着、其余压暗。换数据时柱子从旧高度走到新高度。用在：题材 × 交易日的涨停只数、连板高度 × 交易日的只数。',
    exports: ['HeatTerrain', 'defaultTerrainLabels'],
    propParts: [
      {
        part: 'HeatTerrain',
        note: 'columns、rows 的形状同 MatrixHeat；只收非负的计数，空格给 null。高度默认 320px，用 className 改。颜色用 --k-ht-color 改。',
      },
    ],
    states: [
      '平面（plane，默认）：格子铺满，格内写数，放不下就不写。',
      '立体（terrain）：柱高按这张图里最大的值算；0 和空格是一块地砖。',
      '选中：描边；立体里镜头推近到 1.7 倍，再点一次、点空白或 Esc 放开。',
      '转过或推近过，右上角出「复位」。',
      '减少动态效果：镜头、柱高、压暗都直接到位。',
    ],
    donts: [
      '不要给有正负的量用：涨跌、净额用 MatrixHeat 的发散色阶。',
      '不要只给立体：近的柱子会挡住远的，要读准每个数时让人能切回平面。',
      '不要放几百行：先筛到前十几二十行。',
    ],
    composition: 'HeatTerrain\n  画布（柱子 · 行名 · 列名）\n  浮窗 | 复位\n  图例：少 | 色带 | 多\n  读屏用的表格',
    keys: [
      ['← / → / ↑ / ↓', '在格子之间走'],
      ['Enter / Space', '选中这一格，再按一次放开'],
      ['Shift + 方向键', '转视角（立体）'],
      ['+ / −', '推近 / 拉远'],
      ['Esc', '放开选中，镜头复位'],
    ],
  },
  {
    id: 'percentile-band',
    group: 'quant',
    cardHeight: 480,
    title: 'PercentileBand 分位带',
    summary:
      '一条序列叠上它自己的历史分位带（#260）：曲线背后铺历史分位带（默认 20 / 50 / 80 分位，percentiles 可配）：带是中性前景色的浓度，由低到高越来越深，不用涨跌色（估值高低不是涨跌，也不是好坏）；分位线是细虚线（中位线实线），右边标「分位 · 估值」；当前点（最后一个有值的点）标「估值 · P分位」；移动鼠标或聚焦后 ← → 逐点读（时间、估值、这个值在整段历史里的分位）。分位的口径：按传进来的整段历史算（含当前点，线性插值），不是滚动窗口，也不剔除极端值；要看近五年就只传近五年。缺值（null）断线，不当 0，也不进分位；亏损的市盈率没有意义，调用方给 null。用在：A / 港 / 美股指数与品种的估值历史，也可以是价差、比率这类任意序列。跟 ValuationBand 估值带的区别：ValuationBand 画价格线、背后是按 PE / PB 倍数折出来的价格带（multiples）；PercentileBand 画序列本身、背后是这条序列自己的历史分位（points）。',
    exports: ['PercentileBand', 'defaultPercentileBandLabels', 'percentileLevels', 'percentileRank'],
    propParts: [
      {
        part: 'PercentileBand',
        note: 'points 是 { time, value }[]（旧在前），value 为 null 是缺值；percentiles 默认 [20, 50, 80]。',
      },
      {
        part: 'percentileLevels(points, percentiles)',
        note: '纯函数：各分位线的 { p, value }（线性插值，只收 0–100 之间的有限数、升序去重）。',
      },
      {
        part: 'percentileRank(points, value)',
        note: '纯函数：一个值在历史里的分位名次 0–100：历史里不大于它的点占的百分比（含自己）。',
      },
    ],
    states: [
      '分位带：n 条分位线隔出 n + 1 块，由低到高越来越深；区间上下沿取整成好看的刻度。',
      '当前点：最后一个有值的点，标强调色圆点与「值 · P分位」；在图右半边时标在点左边。',
      '十字光标：悬停窗写时间、值与分位名次；落在缺值点上写「—」。',
      '缺值：线在缺值处断开；缺值不进分位，也不当 0。',
      '没有数据（没有有限值）：写 empty 的字，不画样本。',
    ],
    donts: [
      '不要用涨跌色或红绿给高低上色：高估值不是涨，也不是坏。',
      '不要在包里取历史数据：数据由调用方给；窗口（近 3 年、5 年、10 年）也由调用方截。',
      '不要把分位当成预测：它只说当前值在这段历史里的位置。',
    ],
    composition:
      'PercentileBand\n  绘图区（svg：分位带 · 网格 · 分位线 · 序列曲线；左轴字 · 右侧分位标注 · 当前点 · 十字线 · LCD 悬停窗）\n  时间轴（首 · 中 · 末）',
    keys: [
      ['← / →', '十字光标走一个点（没选中时先落到最新一个点）'],
      ['Shift + ← / →', '一次三个点'],
      ['Home / End', '到第一个 / 最后一个点'],
      ['Esc', '清掉十字光标'],
    ],
  },
  {
    id: 'layout-rules',
    group: 'layout-primitives',
    cardHeight: 560,
    title: '排版 · 四条规则',
    summary:
      '排版（结构、表现形式）的四条规则：数字用等宽数字；数字右对齐、文字左对齐；块与块之间靠细线和留白、不加框；字号随分量走、不随位置乱改。后面六个排版原语（Stack、Cluster、Sidebar、Switcher、Grid、Reel）管「放在哪、隔多远」，分量（EmphasisProvider）管「这一块多重」，这四条管剩下的细节。',
    exports: [],
    propParts: [
      {
        part: '四条规则',
        note: '没有属性：这一页是规则，不是组件。每条都配了一个小样，样子都是用本页之后的件与 token 摆出来的。',
      },
    ],
    states: [
      '等宽数字：数字列、读数、价格都开 tabular-nums（件里已经开了），自己写的数字也要开。',
      '对齐：表里数字列靠右、文字列靠左，列头跟着本列；卡片里的读数单列，靠左。',
      '分组：块与块之间用 Stack、Cluster 的 gap 留白，必要时一条 1px 细线（--line-100），不套框、不上底色。',
      '字号：由 EmphasisProvider 的分量决定（hero 用 display 档，standard 用 data 档，compact 降一档），不因为它摆在哪一格而改。',
    ],
    donts: [
      '不要给原语加边框或底色去「分块」：要分就加间距，或一条细线。',
      '不要用比例数字写数字列：位数对不齐，读串价位。',
      '不要居中对齐数字列，也不要把文字列靠右。',
      '不要在件外面单独写 font-size 去放大或缩小它：调分量。',
    ],
    composition: 'Stack\n  四条规则各一段（标题、小样、一句说明）',
    keys: [],
  },
  {
    id: 'stack',
    group: 'layout-primitives',
    cardHeight: 220,
    title: 'Stack 竖排',
    summary:
      '竖排：子节点自上而下，之间留同一个间距。间距只收间距刻度名（space-1、space-3 …），不收数字。只管位置与间距，不画边框、不带底色。模式借自 Every Layout 的 Stack，代码自己写。什么时候用：一个面板里的几块、表单的几行、一列读数。',
    exports: ['Stack'],
    propParts: [{ part: 'Stack', note: '其余属性（className、style、aria-*）透传给渲染出的元素。' }],
    states: ['默认：间距 space-3（12px）。', 'as 换成 ul、ol、section 等语义元素。'],
    donts: ['不要给它加边框或底色：它只管位置与间距。', '不要传数字间距：只收刻度名。'],
    composition: 'Stack\n  任意子节点',
    keys: [],
  },
  {
    id: 'cluster',
    group: 'layout-primitives',
    cardHeight: 200,
    title: 'Cluster 横排换行',
    summary:
      '横排，放不下就换行，行与行、块与块用同一个间距。align 管同一行里上下对齐（居中、基线……），justify 管左右分布（靠左、居中、靠右、两端）。什么时候用：一排标签、一排按钮、一排筛选芯片、标题加读数。只管位置与间距。',
    exports: ['Cluster'],
    propParts: [{ part: 'Cluster', note: '其余属性透传给渲染出的元素。' }],
    states: [
      '默认：间距 space-3，纵向居中，靠左。',
      'justify 为 between 时首尾贴边、中间均分（两个子节点就是左右各一个）。',
    ],
    donts: ['不要用它做整页的栅格：等宽的格用 Grid。', '不要给它加边框或底色。'],
    composition: 'Cluster\n  任意子节点',
    keys: [],
  },
  {
    id: 'sidebar',
    group: 'layout-primitives',
    cardHeight: 410,
    title: 'Sidebar 一窄一宽',
    summary:
      '一窄一宽并排，放不下时上下叠。恰好两个子节点：side 是 start 时第一个是窄的，是 end 时最后一个是窄的。窄的固定一个宽度（sideWidth），宽的拿走剩下的；宽的不到 contentMin（容器的一半，起始值）就整体叠成上下两块。sideWidth 收间距刻度名或像素数：刻度最大才 32px，放不下一块侧栏，所以也收数字。预览里的框右下角能拖宽窄。',
    exports: ['Sidebar'],
    propParts: [{ part: 'Sidebar', note: '其余属性透传给渲染出的元素。子节点恰好两个。' }],
    states: [
      '放得下：窄的在 side 指的那一边，宽的占满其余。',
      '放不下（宽的不到 contentMin）：两块各占一整行，上下叠。',
      '默认窄的 240px、contentMin 50%：都是待定的起始值，看 KATANAview 样板时量。',
    ],
    donts: ['不要放两个以上的子节点：多的块要自己包一层。', '不要用它做三栏：嵌两层 Sidebar，或用 Grid。'],
    composition: 'Sidebar\n  窄的一块\n  宽的一块',
    keys: [],
  },
  {
    id: 'switcher',
    group: 'layout-primitives',
    cardHeight: 360,
    title: 'Switcher 并排或竖排',
    summary:
      '一行放几块；容器窄于 threshold（px）时整体变成竖排，不是一块一块地往下掉：要么全在一行，要么全竖着。靠的是容器宽度，不是视口宽度，所以放在窄边栏里也对。什么时候用：两三张并列的卡、一对图表。预览里的框右下角能拖宽窄。',
    exports: ['Switcher'],
    propParts: [{ part: 'Switcher', note: '其余属性透传给渲染出的元素。' }],
    states: [
      '容器宽于 threshold：子节点平分一行。',
      '容器窄于 threshold：子节点各占一行，上下叠。',
      '默认 threshold 480px：待定的起始值，看 KATANAview 样板时量。',
    ],
    donts: ['不要拿它做块数很多的网格：多了用 Grid。', '不要把 threshold 当视口断点：它量的是容器。'],
    composition: 'Switcher\n  两个或更多子节点',
    keys: [],
  },
  {
    id: 'grid',
    group: 'layout-primitives',
    cardHeight: 410,
    title: 'Grid 等宽格',
    summary:
      '等宽格：每格至少 min 宽（默认 240，照 KATANAview 的「面板最小 240」），放得下几列就几列；最后一行不够也保持同宽。容器比一格还窄时一列、不溢出。什么时候用：一排题材卡、一组指标卡。预览里的框右下角能拖宽窄。',
    exports: ['Grid'],
    propParts: [{ part: 'Grid', note: '其余属性透传给渲染出的元素。' }],
    states: ['宽的时候多列，窄的时候少列，最窄一列。', '格数不是列数的整数倍：最后一行靠左，格宽不变。'],
    donts: ['不要拿它做表格：对齐靠列的是 DataGrid。', '不要给格子写死宽度：宽度由 min 与容器定。'],
    composition: 'Grid\n  任意子节点（一个一格）',
    keys: [],
  },
  {
    id: 'reel',
    group: 'layout-primitives',
    cardHeight: 140,
    title: 'Reel 横向滚动',
    summary:
      '一行横向滚动：子节点不缩、不换行，放不下就滚。滚动条照 KATANAview 已定的 4px、平时不可见，悬停或键盘聚焦时才显出来。自己是可聚焦的滚动区（方向键能滚），所以要用 aria-label 给它一个名字。什么时候用：一排题材卡、一排报价卡。预览里的框右下角能拖宽窄。',
    exports: ['Reel'],
    propParts: [{ part: 'Reel', note: '其余属性透传给渲染出的元素；tabIndex 默认 0。' }],
    states: [
      '放得下：不滚，没有滚动条。',
      '放不下：横向滚动，滚动条 4px，悬停或聚焦才显出。',
      '焦点：键盘聚焦时画焦点环，方向键滚动。',
    ],
    donts: ['不要给它写死高度去裁内容。', '不要嵌套横向滚动：里面再放一个 Reel 滚不动。'],
    composition: 'Reel\n  任意子节点（每个不缩）',
    keys: [
      ['Tab', '聚焦滚动区，画焦点环'],
      ['← →', '横向滚动'],
    ],
  },
  {
    id: 'emphasis',
    group: 'layout-primitives',
    cardHeight: 1520,
    title: 'Emphasis 分量',
    summary:
      '分量：同一个组件放在看板顶上当主角、放在中间当正文、放在边栏当一行，该画成什么样。三档：hero（主角：大数用 display 档，配迷你线；一个区里最多一处）、standard（正文，默认：完整的表、图、列表，数据用 data 档）、compact（一行：标签加读数并排，表只留前几行且不出表头，列表一行一条）。用 EmphasisProvider 包一层，里面的件各自读 useEmphasis()，往下继承，里层盖住外层。分量只改字号档、显示多少、要不要表头；不改颜色，不改密度（密度仍由 data-density 管）。现在认分量的：QuoteCard、PriceTag、GaugeBar、DataGrid、NewsFeed、LimitLadder、RangeScrubber、Scrubber、TurnoverForecast（后四个只认 compact，给看板小格子用）；别的件照 standard 画。',
    exports: ['EmphasisProvider', 'useEmphasis'],
    propParts: [
      { part: 'EmphasisProvider', note: '只渲染 context，不渲染元素。' },
      {
        part: 'useEmphasis',
        note: '钩子：读最近一层 EmphasisProvider 给的分量（hero、standard 或 compact），没有就是 standard。',
      },
    ],
    states: [
      'hero：QuoteCard、PriceTag、GaugeBar 的数用 display 档（QuoteCard 的迷你图加高）；DataGrid、NewsFeed 内容不变、字上一档。',
      'standard：不包 Provider 时的样子。',
      'compact：QuoteCard 名字、价格、涨跌并排，不画迷你图与下面一行；GaugeBar 只留名字、数、档位词；DataGrid 不出表头、只留排好序之后的前 5 行，表下面写「另有 N 行」（文案由宿主 texts.moreRows 给，不静默截断），列只留名称与主数两列（列声明标 compact: true 的列；一列都没标就留前两个可见列），名称列吃掉剩下的宽度、超长省略号截断；NewsFeed 一行一条（时间加标题），不画标题行、频道、搜索、过滤、来源、品种、快捷操作。',
    ],
    donts: [
      '不要在一个区里放两个 hero：主角只有一个。',
      '不要用分量去改颜色或密度：颜色看语义 token，密度看 data-density。',
      '不要给件单独传「小一点」之类的样式：包一层 EmphasisProvider。',
    ],
    composition: 'EmphasisProvider（value）\n  认分量的件（读 useEmphasis）\n  EmphasisProvider（里层盖住外层）',
    keys: [],
  },
  {
    id: 'emphasis-guide',
    group: 'decisions',
    cardHeight: 310,
    title: '这一块用哪档分量',
    summary:
      '三档分量各什么时候用：hero 给这个区里用户第一眼要看的那一个数（一个区最多一处），standard 给区里读、比、点的主体内容（拿不准就用它），compact 给看一眼就走的边角（边栏、列表项里）。选档看这一块在这个区里的重要程度，不看它摆在哪个位置。表里的件名链到各自的组件页；档位的具体样子见 Emphasis 分量页。',
    exports: [],
    propParts: [{ part: '三档', note: '没有属性：这一页是选法，不是组件。用法见 Emphasis 分量页。' }],
    states: [
      'hero：指数、账户权益、当前品种的价。一个区里最多一处。',
      'standard：完整的表、图、列表；不确定时用它，也是不包 Provider 时的样子。',
      'compact：边栏、列表项里、卡片的角落：标签加读数并排、表前几行、列表一行一条。',
    ],
    donts: [
      '不要把所有块都设成 hero：什么都是主角就没有主角。',
      '不要因为「空间小」就把应该读的表设成 compact：compact 的表只有前几行、没有表头、只剩两列。',
      '不要为了换个样子去改件的字号：改分量。',
    ],
    composition:
      'EmphasisProvider（hero，一个区一处）\nEmphasisProvider（standard，默认）\nEmphasisProvider（compact，边栏里的一行）',
    keys: [],
  },
  {
    id: 'positions-table',
    group: 'blocks',
    cardHeight: 380,
    title: 'PositionsTable 持仓表',
    summary:
      '账户四件之一（#104，#103 持仓监控的表）：一行一个持仓，列出品种、方向（多 / 空，文字）、数量、开仓均价、标记价、强平价、强平距离（% 加进度条）、未实现盈亏（金额与 %）、保证金与杠杆；行内「平仓」「止盈止损」只发回调；表尾合计。强平距离近于调用方给的阈值（liquidationWarnPct）时整格换警示色并带图标，再近一半是危险档。同页的 PositionsOrdersTabs 把持仓表与委托表摆进同一个页签外壳。件不认识交易所，不下单。',
    exports: [
      'PositionsTable',
      'PositionsOrdersTabs',
      'liquidationDistance',
      'liquidationFill',
      'liquidationRisk',
      'positionTotals',
      'unrealizedPercent',
    ],
    propParts: [
      { part: 'PositionsTable', note: '持仓 Position 见类型；强平价与盈亏由调用方给，件只算强平距离、风险档与合计。' },
      { part: 'PositionsOrdersTabs', note: 'positions 与 orders 两组属性原样传给两张表。' },
      {
        part: 'liquidationDistance',
        note: '纯函数：多头 (标记价 − 强平价) / 标记价，空头反过来，百分数；无强平价为 null。',
      },
      { part: 'liquidationFill', note: '纯函数：距离在进度条上的填充，0 到 1。' },
      { part: 'liquidationRisk', note: '纯函数：≤ danger 危险、≤ warn 警告、其余安全。' },
      { part: 'positionTotals', note: '纯函数：表尾合计。' },
      { part: 'unrealizedPercent', note: '纯函数：盈亏占保证金的百分比。' },
    ],
    states: [
      '强平距离：安全是灰色进度条；≤ 警示阈值是警告色加三角图标；≤ 阈值一半是危险色加粗；已越过强平价也是危险。无强平价写「—」。',
      '盈亏：金额带正负号，百分比跟在后面；颜色跟 data-updown。',
      '没传 onClose / onSetTpsl 时对应按钮不画；空表写 labels.empty。',
    ],
    donts: [
      '不要在件里下单：平仓全部还是部分、要不要确认，都在调用方回调里做。',
      '不要让件算强平价：各家维持保证金规则不同，由调用方给。',
      '不要只靠颜色表示风险：图标有读屏名，距离是文字。',
    ],
    composition: 'PositionsOrdersTabs\n  Tabs\n  PositionsTable\n    DataGrid\n    表尾合计\n  OrdersTable',
    keys: [
      ['Tab', '在行内按钮之间移动'],
      ['Enter / Space', '触发当前按钮'],
    ],
  },
  {
    id: 'orders-table',
    group: 'blocks',
    cardHeight: 320,
    title: 'OrdersTable 委托表',
    summary:
      '账户四件之一（#104）：一行一张在途委托：品种、方向（买 / 卖，文字）、类型（限价 / 市价 / 条件）、价格、数量、已成交（数量加进度条）、状态、时间；行内「撤单」；价格旁铅笔进入行内改价：回车提交 onAmend(order, price)，Esc 或失焦取消；表上方「全部撤单」发 onCancelAll(还能撤的单)。市价单与撤单中的单不能改价。件不下单，只发回调。',
    exports: ['OrdersTable', 'amendDecision', 'canAmend', 'canCancel', 'cancellable', 'fillRatio', 'parseAmendPrice'],
    propParts: [
      { part: 'OrdersTable', note: '委托 Order 见类型；status 是调用方归好的四档。' },
      { part: 'amendDecision', note: '纯函数：回车时提交、只关框还是留在框里。' },
      { part: 'canAmend', note: '纯函数：能否改价。' },
      { part: 'canCancel', note: '纯函数：能否撤单。' },
      { part: 'cancellable', note: '纯函数：「全部撤单」的范围。' },
      { part: 'fillRatio', note: '纯函数：已成交占比，0 到 1。' },
      { part: 'parseAmendPrice', note: '纯函数：改价框文字转正的有限数。' },
    ],
    states: [
      '改价：点铅笔，价格格换成输入框并全选；Enter 提交（价格没变只关框），Esc 或失焦取消，非法输入标红。',
      '撤单中：状态标签变警告色，撤单按钮进行中（Button pending：满 300ms 出转圈、再按无效、字与宽不变，不再置灰），没有铅笔。',
      '没传 onCancel / onAmend / onCancelAll 时对应控件不画；空表写 labels.empty。',
    ],
    donts: ['不要在件里等交易所回报：发出回调后由调用方改状态。', '不要做成点一下就提交的改价：回车才提交。'],
    composition:
      'OrdersTable\n  统计与「全部撤单」\n  DataGrid\n    行：品种 | 买卖 | 类型 | 价格 | 数量 | 已成交 | 状态 | 时间 | 撤单',
    keys: [
      ['Enter', '改价框里：提交新价'],
      ['Esc', '改价框里：取消'],
      ['Tab', '在行内按钮之间移动'],
    ],
  },
  {
    id: 'account-equity',
    group: 'blocks',
    cardHeight: 420,
    title: 'AccountEquity 账户权益概览',
    summary:
      '账户四件之一（#104）：总权益、可用、已用保证金、未实现盈亏四个读数，下面是保证金率风险条：安全、警告、危险三段按调用方给的阈值切开（direction 默认越高越危险，维持保证金率那种越低越危险写 lower），指针标当前位置，档位同时写成文字；保证金率不传就按已用保证金 / 总权益算。可选 curve 画迷你权益曲线。',
    exports: ['AccountEquity', 'marginLevel', 'marginRatioOf', 'riskBands', 'riskPosition'],
    propParts: [
      { part: 'AccountEquity', note: '读数都是调用方算好的数；阈值与方向见 MarginThresholds。' },
      { part: 'marginLevel', note: '纯函数：保证金率落在哪一档，阈值上的值算更危险的一档。' },
      { part: 'marginRatioOf', note: '纯函数：已用保证金 / 权益，百分数。' },
      { part: 'riskBands', note: '纯函数：风险条的三段。' },
      { part: 'riskPosition', note: '纯函数：指针位置，0 到 1。' },
    ],
    states: [
      '安全 / 警告 / 危险：指针落在对应段，数字与档位标签同色。',
      '越界：超出刻度时指针贴端点；权益不是正数时写「—」，不画指针。',
      '没传 curve 或点数不足两个，不画曲线。',
    ],
    donts: ['不要在件里定阈值：各家口径不同，warn 与 danger 由调用方传。', '不要把档位只画成颜色：档位标签是文字。'],
    composition: 'AccountEquity\n  Lcd × 4\n  风险条（三段 + 指针 + 档位）\n  曲线（可选）',
    keys: [],
  },
  {
    id: 'funding-rate',
    group: 'blocks',
    cardHeight: 360,
    title: 'FundingRate 资金费率',
    summary:
      '账户四件之一（#104）：当前费率（带符号、正负着色，旁边写谁付谁）、预测费率、下次结算倒计时（HH:MM:SS，到点写 labels.due）、历史费率小柱状图（零线居中，按历史最大绝对值归一，悬停出时间与费率）。结算时间由调用方传，件里只算倒计时；now 可注入，不传就每秒读一次系统时钟。费率是百分数。',
    exports: ['FundingRate', 'countdownTo', 'formatCountdown', 'formatRate', 'fundingBars', 'rateTone'],
    propParts: [
      { part: 'FundingRate', note: '费率与历史点都是百分数；nextSettlement 与 now 是毫秒时间戳。' },
      { part: 'countdownTo', note: '纯函数：到结算还剩多少，过点给 0。' },
      { part: 'formatCountdown', note: '纯函数：写成 HH:MM:SS。' },
      { part: 'formatRate', note: '纯函数：费率写成带符号的百分数。' },
      { part: 'fundingBars', note: '纯函数：历史柱归一高度。' },
      { part: 'rateTone', note: '纯函数：费率方向。' },
    ],
    states: [
      '图表契约（#291）：历史小图改画在 viewBox 里，柱宽占一格的 80%，宽随柱数（每格约 30px，至少按 8 格算），最多撑满卡片。三种状态只盖小图，上面三个读数照常；小图矮于 90px 时盖层只写一行标题与行内重试钮。',
      'thresholds：零线常在；极值线、交易所上限画成点阈值（虚线，悬停变实线，右端写数值），可见范围外的在上下沿留带三角的记号、不撑大纵轴。默认 56px 高只放得下一个数值字，要标两条以上把 historyHeight 加到 90px 以上。',
      '缺数据：history 里 rate 为 null（或 NaN）的那次结算留空格，不挤掉、不连。悬停或 ←→ 出 LcdTooltip（formatTime 给了写时间，否则用 labels.bar）；linkGroup：别的图在走时画线并在左上角写那一刻的费率。annotations 挂在小图下，横轴首末各外扩半格，圆点落在柱的正中。',
      '正费率涨色、负费率跌色、零不着色；旁边的文字写谁付谁。',
      '倒计时每秒走一格；传了 now 就不走；到点后写 00:00:00 与 labels.due。',
      '没有预测费率写「—」；没有历史不画小柱图。',
    ],
    donts: [
      '不要在件里读交易所结算时间表：由调用方算好传。',
      '不要拿历史柱高度当绝对值比较：它按这段历史归一，悬停才是真值。',
    ],
    composition: 'FundingRate\n  Lcd × 3\n  历史小柱状图',
    keys: [],
  },
  {
    id: 'derivatives-board',
    group: 'blocks',
    cardHeight: 520,
    title: 'DerivativesBoard 交易数据看板',
    summary:
      '永续合约的「交易数据」（OKX 永续页，XartLab/KatanaUI#245）：六张卡的网格，每张自己的标题、信息提示与周期按钮。持仓量及成交量（成交量柱在左轴、持仓量线在右轴，两轴共用一套网格）、资金费率（柱按正负着色，零线居中，周期近 7 / 14 天）、主动买卖量（买入在零线上、卖出镜像在零线下）、多空账户比与精英多空趋向（多空 100% 堆叠柱，加多空比折线在右轴）、合约基差（上面合约价与指数价两条线，下面基差柱）。数据按卡由调用方给（时间戳加数值的序列），缺哪张就显示那张的空态，不画假数；没有数的点留缺口，不当零画。周期可受控（period）也可不受控（defaultPeriod），切换只发 onPeriodChange(kind, period)，换数据是调用方的事。悬停或 ← → 扫读出悬停窗。卡可以单独用：DerivativesCard 一个 kind 一张。文字走 labels（必填，包里不带语言；演示用的简体中文那份在 gallery/usage/derivatives-labels-zh.ts）。',
    exports: [
      'DerivativesBoard',
      'DerivativesCard',
      'DERIVATIVES_KINDS',
      'DEFAULT_PERIODS',
      'hasData',
      'alignedAxes',
      'symmetricAxis',
      'longShare',
      'longShortRatioOf',
      'basisOf',
      'signedBars',
    ],
    propParts: [
      {
        part: 'DerivativesBoard',
        note: '渲染一个 section；data、periods、period、defaultPeriod 都按 kind 给。kinds 选画哪几张与次序。',
      },
      {
        part: 'DerivativesCard',
        note: 'kind 决定画法，data 的形状跟着 kind 走（见下面各点的类型）；onPeriodChange 带上 kind。',
      },
      {
        part: 'DerivativesLabels',
        note: '必填。卡名与信息提示、周期按钮的字、序列名、空态、读屏名与读数之间的分隔符（separator）；包里不带语言，整份由调用方传。',
      },
      { part: 'OpenInterestVolumePoint', note: '{ time, openInterest, volume }；缺的值写 null，留缺口。' },
      { part: 'FundingRatePoint', note: '{ time, rate }；rate 是百分数，0.01 就是 0.01%。' },
      { part: 'TakerVolumePoint', note: '{ time, buy, sell }；两个都是非负数，卖出由卡镜像到零线下。' },
      { part: 'LongShortPoint', note: '{ time, long, short }；账户数或持仓量都行，只画比例，多空比是 long / short。' },
      { part: 'BasisPoint', note: '{ time, contract, index }；基差是两者之差，有一个缺就没有基差柱。' },
      { part: 'hasData(kind, points)', note: '纯函数：卡有没有东西可画；空、缺、全是缺失值都是没有。' },
      {
        part: 'alignedAxes(left, right, count, lockLeft)',
        note: '纯函数：左右双轴取同样个数的刻度，右轴的字落在左轴的网格线上；lockLeft 时左轴不动（百分比轴不能长过 100）。',
      },
      { part: 'symmetricAxis(values, count)', note: '纯函数：以零为中心、盖住最大绝对值的轴，给带符号的柱用。' },
      { part: 'longShare(point)', note: '纯函数：多头占比 0 到 1；缺值、负数或两边都是零给 null。' },
      { part: 'longShortRatioOf(point)', note: '纯函数：多空比；空头不是正数给 null。' },
      { part: 'basisOf(point)', note: '纯函数：合约价减指数价；缺一个给 null。' },
      { part: 'signedBars(values)', note: '纯函数：带符号的柱：序号、值与方向；缺失值没有柱。' },
      { part: 'DERIVATIVES_KINDS', note: '六种 kind，次序同 OKX。' },
      { part: 'DEFAULT_PERIODS', note: '每种卡默认给的周期 id；字由 labels.periods 给。' },
    ],
    states: [
      '图表契约（#291）三种状态：loading、error 按卡给（看板上 loading 可以是 true 或按 kind 的表），盖在同高的绘图区上，网格照画、不画数据；空态的字仍是 labels.empty（emptyDescription 加一行说明）。',
      '联动：看板默认自带一个组，组名是「组 + 周期」，只有同一周期的卡互相联动（切了周期的那张自动退出）；linkGroup 给 null 关掉，给字符串当看板的组（别的图按 `${linkGroup}:${周期}` 入组）。单卡的 linkGroup 可以是函数 (period) => 组名。联动的一方画线并在左上角写那一刻的全部读数，不出浮窗。',
      '图例：labels.legend 给了文字就换成共用图例（方块色块），点一项隐去那条量、不进提示框与读数，纵轴不跟着重算（免得其余的量跳位），至少留一条；不给照旧是静态的一行。提示框只有 shared（多空比的多、空、比值缺一不可），不设 nearest。',
      'thresholds 叠在第一块面板（基差卡是价格那块）；annotations 挂在横轴下（轨名在左侧留白里，跟左轴同宽）；gaps 只管线（柱缺一格就是空一格）。卡的绘图区固定高（chartHeight），不设 fill，变矮三档不适用。',
      '左右轴字留白默认 48px，最长的刻度字（8 位小数的币价）放不下就按字宽加宽；超过 200 根柱时柱之间不留缝（每根不到一像素，留缝会出摩尔纹）。',
      '周期：每张卡自己一组按钮，选中项高亮；资金费率默认近 7 / 14 天，别的卡 5 分钟 / 1 小时 / 1 天（待核对 OKX 的实际档位，用 periods 改）。',
      '空态：没给 data、空序列、序列里全是缺失值，这张卡写 labels.empty，高度与有图时一样，别的卡不受影响。',
      '缺值：折线断开、柱不画，不当零；悬停窗里写「—」。',
      '悬停或 ← → 扫读：竖线加悬停窗，写时间与这一格各序列的值；Home / End 到头尾，Esc 清掉。',
      '涨跌色：正资金费率、买入、多头、升水读 --pnl-up，反之读 --pnl-down，随 data-updown 互换；图例与悬停窗写字，不只靠颜色。',
    ],
    donts: [
      '不要在件里取数或轮询：数据与周期由调用方按 onPeriodChange 换。',
      '不要把缺失值补成 0：传 null。',
      '不要拿它画单品种的 K 线：用图表包。',
    ],
    composition:
      'DerivativesBoard\n  DerivativesCard × 6（article）\n    标题 · 信息钮（Tooltip）· 周期按钮（ToggleGroup）\n    图例\n    图（面板 × 1–2 · 左右轴 · 十字线与悬停窗 · 时间轴）或 空态',
    keys: [
      ['Tab', '到信息钮、周期按钮、图（图是一个停靠点）'],
      ['← / →', '图上扫读一格；Shift 一次三格'],
      ['Home / End', '图上到头尾'],
      ['Esc', '清掉扫读'],
    ],
  },
  {
    id: 'options-surface',
    group: 'blocks',
    cardHeight: 520,
    title: 'OptionsSurface 期权波动率曲面',
    summary:
      '到期日按行、行权价按列。参考 Elia Kuratli 的期权矩阵，选中两腿时联动展示调用方给出的净成本、风险指标与到期损益。',
    exports: ['OptionsSurface'],
    propParts: [
      {
        part: 'OptionsSurface',
        note: '到期日按行、行权价按列。参考 Elia Kuratli 的期权矩阵，选中两腿时联动展示调用方给出的净成本、风险指标与到期损益。',
      },
    ],
    states: ['方向键走格，Shift + 左右键扩选，回车或空格确认。', '空数据展示调用方提供的空态。'],
    donts: ['不要把预览当作下单。缺值显示破折号，不触发选中。'],
    composition: 'OptionsSurface\n  期权波动率曲面与联动读数',
    keys: [['键盘', '方向键走格，Shift + 左右键扩选，回车或空格确认。']],
  },
  {
    id: 'latency-distribution',
    group: 'blocks',
    cardHeight: 360,
    title: 'LatencyDistribution 回报耗时分布',
    summary: '按场所比较回报耗时，箱体用四分位数，须线到最小值和最大值。',
    exports: ['LatencyDistribution'],
    propParts: [{ part: 'LatencyDistribution', note: '每一行传入同一种时间单位的观测值。' }],
    states: ['无观测值显示空态。'],
    donts: ['不把缺回报算零。'],
    composition: 'LatencyDistribution',
    keys: [['回车', '选择场所。']],
  },
  {
    id: 'ai-insight-card',
    group: 'ai',
    cardHeight: 590,
    title: 'AiInsightCard 指标洞察',
    summary: '把一项读数、对照走势和影响项放在一起。数据版本变化时停止旧解读，点问题可以在原处追问。',
    exports: ['AiInsightCard'],
    propParts: [
      {
        part: 'AiInsightCard',
        note: '把一项读数、对照走势和影响项放在一起。数据版本变化时停止旧解读，点问题可以在原处追问。',
      },
    ],
    states: ['方向键查看时点，回车选择。聚焦影响项时标出图上对应的点。'],
    donts: ['异步解读必须带上数据版本，切换账户后不能沿用上一条结果。'],
    composition: 'AiInsightCard\n  指标洞察',
    keys: [['键盘', '方向键查看时点，回车选择。聚焦影响项时标出图上对应的点。']],
  },
  {
    id: 'data-link',
    group: 'blocks',
    cardHeight: 768,
    title: 'useDataLink 数据联动',
    summary:
      '在 LinkGroupProvider 声明一次 dataLink，图表、时序、分支、回放和洞察自动联动。表格识别业务列，图上的点保留交易坐标。',
    exports: ['useDataLink', 'bindData', 'dataField', 'dataPoint', 'linkedRows', 'nextDataSelection'],
    propParts: [
      {
        part: 'dataLink',
        note: 'SortableTable、AiInsightCard、Beeswarm、EventTimeline、BranchGraph 和 AgentHandoffs 共用。传组名，或传 { group, fields } 指定异名列。派生节点可用 link: dataset.point(row)。',
      },
      {
        part: 'useDataLink(group)',
        note: '同组共享选择，传 null 则只在本件生效。返回的 bind(rows, fields?) 提供 onSelect(row) 和 visible(except?)，clear() 清除全部选择。',
      },
      {
        part: 'bindData(rows, fields?)',
        note: '在整个数据源辨认列名，默认忽略冲突的维度。按字段映射后用 point(row) 或 rows(selection) 取得规范坐标和结果。时间范围含开始、不含结束。',
      },
    ],
    states: ['用上方品种按钮改变选择，表格和合计同步刷新。'],
    donts: ['订单号有歧义时显式映射。联动选择只供查看，不发送委托。'],
    composition: 'useDataLink\n  数据联动',
    keys: [['键盘', '用上方品种按钮改变选择，表格和合计同步刷新。']],
  },
  {
    id: 'beeswarm',
    group: 'quant',
    cardHeight: 512,
    title: 'Beeswarm 蜂群图',
    summary: '每个点保留一条观测的身份。变更指标或拆分场所时，原来的点移到新位置。',
    exports: ['Beeswarm'],
    propParts: [{ part: 'Beeswarm', note: '每个点保留一条观测的身份。变更指标或拆分场所时，原来的点移到新位置。' }],
    states: ['键盘进入点列后可选择记录；也能在图内拖选数值区间。'],
    donts: ['缺少时间戳的回报不计为零毫秒。'],
    composition: 'Beeswarm\n  蜂群图',
    keys: [['键盘', '键盘进入点列后可选择记录；也能在图内拖选数值区间。']],
  },
  {
    id: 'agent-handoffs',
    group: 'quant',
    cardHeight: 460,
    title: 'AgentHandoffs 交接回放',
    summary: '沿节点间的曲线回放交接。前向和返回分开绘制，拖动时间轨道可检查每次交接。',
    exports: ['AgentHandoffs'],
    propParts: [
      { part: 'AgentHandoffs', note: '沿节点间的曲线回放交接。前向和返回分开绘制，拖动时间轨道可检查每次交接。' },
    ],
    states: ['空格操作播放按钮，方向键调整时间。'],
    donts: ['缺少可验证的交接时间时用事件列表。'],
    composition: 'AgentHandoffs\n  交接回放',
    keys: [['键盘', '空格操作播放按钮，方向键调整时间。']],
  },
  {
    id: 'branch-graph',
    group: 'quant',
    cardHeight: 546,
    title: 'BranchGraph 分支图',
    summary: '由稳定的节点与父节点编号画出分支和合并。筛选与重排时保留节点身份。',
    exports: ['BranchGraph'],
    propParts: [{ part: 'BranchGraph', note: '由稳定的节点与父节点编号画出分支和合并。筛选与重排时保留节点身份。' }],
    states: ['用方向键浏览节点，回车选择。'],
    donts: ['不能用同名标签推断父子关系。'],
    composition: 'BranchGraph\n  分支图',
    keys: [['键盘', '用方向键浏览节点，回车选择。']],
  },
  {
    id: 'sortable-table',
    group: 'blocks',
    cardHeight: 450,
    title: 'SortableTable 排序表',
    summary: '按列排序，选择保持在同一条记录上。重排过程中保留行的位置变化和选中标记。',
    exports: ['SortableTable'],
    propParts: [
      { part: 'SortableTable', note: '按列排序，选择保持在同一条记录上。重排过程中保留行的位置变化和选中标记。' },
    ],
    states: ['用回车或空格操作列头和可选择的行。'],
    donts: ['金额、百分比和时长都按原值排序。'],
    composition: 'SortableTable\n  排序表',
    keys: [['键盘', '用回车或空格操作列头和可选择的行。']],
  },
  {
    id: 'comparison-matrix',
    group: 'blocks',
    cardHeight: 662,
    title: 'ComparisonMatrix 比较矩阵',
    summary: '逐行比对多个方案，折叠分组或仅看不同项。在窄屏上按列切换。',
    exports: ['ComparisonMatrix'],
    propParts: [{ part: 'ComparisonMatrix', note: '逐行比对多个方案，折叠分组或仅看不同项。在窄屏上按列切换。' }],
    states: ['在列头选中方案，焦点可移动到分组和差异开关。'],
    donts: ['按原值判断差异，未知、未包含和零有各自的含义。'],
    composition: 'ComparisonMatrix\n  比较矩阵',
    keys: [['键盘', '在列头选中方案，焦点可移动到分组和差异开关。']],
  },
  {
    id: 'sunburst',
    group: 'blocks',
    cardHeight: 520,
    title: 'Sunburst 旭日图',
    summary: '参考 UIArc Sunburst，按非负金额逐层分解，点扇区或图例同步筛选，点圆心返回。',
    exports: ['Sunburst'],
    propParts: [
      {
        part: 'Sunburst',
        note: '参考 UIArc Sunburst，按非负金额逐层分解，点扇区或图例同步筛选，点圆心返回。',
      },
    ],
    states: ['方向键切换同级和父子节点，回车或空格下钻，Esc 或退格返回。', '空数据展示调用方提供的空态。'],
    donts: ['扇区只表示非负份额，正负偏差用标注。'],
    composition: 'Sunburst\n  旭日图与联动读数',
    keys: [['键盘', '方向键切换同级和父子节点，回车或空格下钻，Esc 或退格返回。']],
  },
  {
    id: 'streamgraph',
    group: 'quant',
    cardHeight: 520,
    title: 'Streamgraph 流图',
    summary: '参考 UIArc Streamgraph，居中堆叠各系列。切换图例时保留时间轴，按可见系列重新计算高度。',
    exports: ['Streamgraph'],
    propParts: [
      {
        part: 'Streamgraph',
        note: '参考 UIArc Streamgraph，居中堆叠各系列。切换图例时保留时间轴，按可见系列重新计算高度。',
      },
    ],
    states: ['滑条用左右键读数，图例用空格切换。', '空数据展示调用方提供的空态。'],
    donts: ['只传非负贡献值。比较绝对总量时用 zero 基线。'],
    composition: 'Streamgraph\n  流图与联动读数',
    keys: [['键盘', '滑条用左右键读数，图例用空格切换。']],
  },
  {
    id: 'options-chain',
    group: 'blocks',
    cardHeight: 520,
    title: 'OptionsChain 期权 T 型报价',
    summary:
      '账户四件之一（#104）：行权价居中，左认购右认沽；每翼的列可配（买价、卖价、最新、IV、Delta、持仓量），认购翼镜像排，第一个字段两翼都贴着行权价；离标的价最近的行权价是平值行，整行加亮并标「平值」，认购在平值之下、认沽在平值之上是实值区，铺淡底；上方是到期日切换（选项由调用方传，rows 由调用方换）；点任一格回调 onQuoteSelect(strike, side, field)。认购认沽靠位置区分，不用涨跌色。',
    exports: ['OptionsChain', 'atmStrike', 'isItm', 'sortedRows', 'wingFields'],
    propParts: [
      { part: 'OptionsChain', note: '行 OptionRow 与每侧 OptionQuote 见类型；iv 是百分数。' },
      { part: 'atmStrike', note: '纯函数：离标的价最近的行权价，一样近取低的。' },
      { part: 'isItm', note: '纯函数：实值判定。' },
      { part: 'sortedRows', note: '纯函数：按行权价从低到高排，不改输入。' },
      { part: 'wingFields', note: '纯函数：一翼的列次序，认购翼镜像。' },
    ],
    states: [
      '平值行：整行加亮并写「平值」；标的价变了平值跟着换。',
      '实值区：认购在平值之下、认沽在平值之上的格子铺淡底。',
      '没有值的格子写「—」，点了不发回调。',
      '没有行时写 labels.empty。',
    ],
    donts: ['不要在件里定价：IV、Delta、买卖价都由调用方给。', '不要用涨跌色区分认购认沽：靠左右位置与表头。'],
    composition: 'OptionsChain\n  到期日切换 + 标的价\n  grid\n    表头\n    行 × n：认购格 | 行权价 | 认沽格',
    keys: [
      ['↑ ↓ ← →', '在格子间移动'],
      ['Enter / Space', '选中当前格'],
    ],
  },
  // #104 对照 Salt 补的七件（docs/salt-map.json 里原来是「没有」或「部分」的几项）。
  {
    id: 'pill',
    group: 'forms',
    cardHeight: 200,
    title: 'Pill 胶囊',
    summary:
      '单个可点、可关的小胶囊：本体是一个按钮（主动作，如点开改条件），给了 onDismiss 末尾多一个 × 钮只做「去掉」；24 高（sm 20）、圆角 pill、actionable 的底与边，与 ChipGroup 的芯片同一套数值。selected 时是开关，选中画法同分段切换。照 Salt Pill（Apache-2.0，只取结构）。',
    exports: ['Pill'],
    propParts: [
      {
        part: 'Pill',
        note: 'className 给外层 span；其余属性透传给本体 button（本体只在有 onClick 或 selected 时是 button，否则是纯文字）。给了 onDismiss 必须给 dismissLabel。',
      },
    ],
    states: [
      '默认：actionable 底与 7% 白边，悬停提亮，按下整颗下沉 2px（k-press-host）。',
      'selected：aria-pressed，底换 --seg-on-bg、字 --seg-on-ink、700 粗（同 ChipGroup 选中的芯片）。',
      '可关：本体右内距收到 2px，后面一个 20 见方的 ×（点按区外扩到 24 见方），悬停换 subtle 底；焦点在本体上按 Backspace / Delete 也关。',
      'sm：20 高、caption 字号，× 16 见方；md（默认）24 高。',
      '禁用：整颗 35% 不透明度，两个按钮都不响应。',
      '焦点：本体聚焦时焦点环套住整颗，× 聚焦时只套 ×。',
    ],
    donts: [
      '不要拿它做不可交互的标记：只展示用 Tag。',
      '一组互相关联的开关筛选用 ChipGroup，不要摆一排 selected 的 Pill。',
      '不要整颗点了就删（Salt 例子的写法）：改和删分开，× 只做删。',
      '× 的读屏名要说清删的是哪一条（「去掉条件 P/E < 20」），不要只写「关闭」。',
    ],
    composition: 'Pill（span）\n  本体（button | span）\n    图标（可选）\n    文字\n  ×（button，有 onDismiss 时）',
    keys: [
      ['Tab', '先到本体，再到 ×'],
      ['Enter / Space', '本体：主动作；×：去掉'],
      ['Backspace / Delete', '焦点在本体上时去掉这颗（有 onDismiss 时）'],
    ],
  },
  {
    id: 'system-status',
    group: 'feedback',
    cardHeight: 300,
    title: 'SystemStatus 全站消息条',
    summary:
      '贴在应用顶上、占满宽的系统消息：维护、断线重连、数据延迟、新功能。最低 36 高，语气色 10% 叠在实底上、底下 1px 语气色的边；图标、可选的粗体标题、一两行字、末尾动作、可选的关闭钮。照 Salt SystemStatus（Apache-2.0，只取结构）。',
    exports: ['SystemStatus'],
    propParts: [
      {
        part: 'SystemStatus',
        note: '其余属性透传给 div；children 是消息正文。给了 onDismiss 必须给 dismissLabel。',
      },
    ],
    states: [
      'tone：info（默认，蓝）、ok、warn、danger、neutral；图标形状各不同（信息 i、对勾、三角感叹、八角感叹，neutral 同 info），不只靠颜色。',
      'role 默认按语气：warn、danger 是 alert，其余是 status；页面一打开就在的传 role="note"。',
      '底是语气色叠在 container-primary 的实底上：吸顶时下面的内容不会透上来。',
      '有动作时动作靠右；容器窄到放不下时动作换到下一行仍靠右，关闭钮固定在右上。',
      'icon={null} 不画图标；传别的节点换掉默认图标。',
    ],
    donts: [
      '只管全站的事：跟当前任务有关的提示用 Alert，要打断操作的用 Dialog，一次性的结果用 Toast。',
      '一屏只放一条：多条同时来时由调用方挑最要紧的一条，其余收进通知中心。',
      '不要放长段落：一两行字，详情放进动作里的链接。',
      '关掉以后要不要再出现，是调用方记、调用方定；件不记。',
    ],
    composition:
      'SystemStatus（div）\n  图标（span，aria-hidden）\n  内容\n    标题（strong，可选）\n    正文\n  动作（div，可选）\n  关闭（button，有 onDismiss 时）',
    keys: [['Tab', '走到动作与关闭钮']],
  },
  {
    id: 'calendar',
    group: 'forms',
    cardHeight: 300,
    title: 'Calendar 月历',
    summary:
      '单独摆在页上的月历：选一天、翻月，非交易日用 unavailable 灰掉并加删除线。样子与 DateTimeInput 弹层里的日历同一套（.k-cal*），外面多一圈 container 的边与底；今天字提亮加下划线。行为底座是 UI SDK 的 Calendar，日期一律 YYYY-MM-DD 字符串。',
    exports: ['Calendar'],
    propParts: [
      {
        part: 'Calendar',
        note: '月份名、星期名按 locale 由 UI SDK 写；两个翻页钮的读屏名由 labels 给。value 传空字符串表示没选。',
      },
    ],
    states: [
      '选中：selectable bold 的底、字 600 粗。',
      '今天（没选中时）：字提到 primary、600 粗、下划线。',
      'min / max 之外：降色、点不了，翻页钮到头变禁用。',
      'unavailable 返回 true 的日子：降色加删除线、点不了（休市、周末）。',
      'weekStart：mon（默认）或 sun 开头。',
      '禁用：整张 45% 不透明度。',
      '事件点与洞察（可选，#226）：传 events（按 YYYY-MM-DD 的表或查询函数）后，有事件的格子下画 4px 的小点（最多 3 个，按语气着色，选中格上改成选中前景）；一天超过 3 件事时只画 2 个点，第 3 个位置换成「+」；悬停或键盘聚焦在这格上，日历脚的读数行（固定一行高，放不下的截断，悬停的 title 给全文）写出当天的事，没有悬停时读选中日（区间日历读起点）；实心底的格子（单月选中格、区间起止两头）上点换成选中前景，区间中段保留语气色。传 insight 后脚上多一行「图标加一句话」。两样都不传，DOM 与样子与原来一致。',
    ],
    donts: [
      '要输入框加弹层的用 DateTimeInput，选区间的用 DateRangePicker；这一件只给页面上常驻的日历。',
      '不要在件里写交易日历：哪天休市由调用方给 unavailable。',
      '不要只靠降色说不可选：删除线是件自带的，别用 className 去掉。',
    ],
    composition: 'Calendar（UI SDK Calendar）\n  头部：上个月 | 月份标题 | 下个月\n  日格表（grid）',
    keys: [
      ['← → ↑ ↓', '按天、按周移动焦点'],
      ['PageUp / PageDown', '上一月 / 下一月'],
      ['Shift + PageUp / PageDown', '上一年 / 下一年'],
      ['Home / End', '到这一周的头 / 尾'],
      ['Enter / Space', '选中焦点所在的那天'],
    ],
  },
  {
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
  },
  {
    id: 'link',
    group: 'layout',
    cardHeight: 110,
    title: 'Link 文字链接',
    summary:
      '行内文字链接：下划线一直在（颜色 separable-primary、偏移 3px），悬停字提亮、下划线换成字色；external 时新窗口打开、末尾一个 12px 外链图标并让读屏另读 externalLabel。数值与 Button 的 link 变体一样。照 Salt Link（Apache-2.0，只取结构）。',
    exports: ['Link'],
    propParts: [
      {
        part: 'Link',
        note: '其余属性透传给 a；external 时 target 默认 _blank、rel 默认 noopener noreferrer。asChild 把样子交给唯一的子元素（路由库的 Link），不加外链图标。',
      },
    ],
    states: [
      'primary（默认）：primary 字色；secondary：secondary 字色（脚注、说明）。',
      '悬停：字 primary、下划线换成字色。',
      'external：末尾外链图标，读屏多读一句 externalLabel。',
      '焦点：2px 焦点环贴着字。',
    ],
    donts: [
      '不要拿它做动作（提交、删除）：动作用 Button，链接只做跳转。',
      '不要去掉下划线：正文里只靠颜色认不出链接（WCAG 1.4.1）。',
      '外链要给 externalLabel，告诉读屏会开新窗口。',
    ],
    composition: 'Link（a | 子元素）\n  文字\n  外链图标（external 时）',
    keys: [
      ['Tab', '聚焦'],
      ['Enter', '跳转'],
    ],
  },
  {
    id: 'card',
    group: 'layout',
    cardHeight: 330,
    title: 'Card 卡片',
    summary:
      '通用卡片容器：圆角 --radius-control、1px container-subtle 边、内距 12；头部（标题、说明、右上角动作）、内容、底部几个部件。四档底：secondary（默认）、primary、tertiary、ghost（无底无边）。interactive 配 asChild 让整张卡就是一个链接或按钮。部件划分取自 shadcn/ui（MIT），变体照 Salt Card（Apache-2.0）。',
    exports: [
      'Card',
      'CardHeader',
      'CardTitle',
      'CardDescription',
      'CardAction',
      'CardContent',
      'CardFooter',
      'cardVariants',
    ],
    propParts: [
      { part: 'Card', note: '其余属性透传给 div（asChild 时给子元素）。' },
      {
        part: 'CardHeader / CardTitle / CardDescription / CardAction / CardContent / CardFooter',
        symbol: 'CardHeader',
        note: '都是 div。CardHeader 里有 CardAction 时自动排成两栏，动作在右上角。',
      },
      { part: 'cardVariants', note: '返回类名的函数，给不是 Card 的元素画成卡。' },
    ],
    states: [
      'variant：secondary（默认）、primary（最亮）、tertiary、ghost（透明、无边，只用来排版）。',
      'interactive：悬停换 actionable 的 hover 底、边提到 container-bold，按下下沉 2px（k-press-flat），键盘焦点画焦点环。',
      '标题 600 粗 primary 色，说明 caption、secondary 色。',
    ],
    donts: [
      '指标与读数用 MetricCard，工作台面板用 PanelFrame；这一件只是通用的框。',
      '可点的卡用 asChild 包一个 a 或 button：不要在 div 上挂 onClick。',
      '可点的卡里不要再放按钮或链接：整张卡已经是一个目标。',
    ],
    composition:
      'Card\n  CardHeader\n    CardTitle\n    CardDescription\n    CardAction（可选）\n  CardContent\n  CardFooter',
    keys: [],
  },
  {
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
  },
  {
    id: 'rule-builder',
    group: 'blocks',
    cardHeight: 760,
    title: 'RuleBuilder 规则构建器',
    summary:
      '告警、风控、选股条件、自动化触发共用的「条件树 + 动作」编辑器。WHEN：每条条件是字段（分组下拉）、运算符（随字段类型变：数值有 > ≥ < 区间 上穿 下穿，枚举有 是 / 任一 / 都不是，文本有 包含）、值（数字带单位、区间、选项、多选成标签；数值运算符可用链接钮换成另一个字段，如「收盘价 上穿 MA20」）；条件可组成组，组内 And / Or 点连线上的小标签切，最多嵌套 3 层（schema.maxDepth 改）；调用方可给锁定的起始条件（锁图标，不能删、不能拖，只改值），含锁定条件的组整组也删不掉（删除钮灰着并说明原因）；换字段时口径（类型 / 单位 / 选项）不同的值清空重填。THEN：动作分「若为真 / 若为假」两段，动作是类型加若干参数（每个参数有自己的类型与校验，如下单草稿 = 方向 + 数量 + 价格类型），是否必填看 schema.requireActions（默认不必填，选股规则可以只有 WHEN）；「只出草稿」的动作（下单草稿）行上带草稿标，件本身不下任何单。拖把手换序只在自己那一组或那一段里（拖到别处松手不动），Alt+↑↓ 同样；撤销重做存整份快照。值校验：必填、数值范围、区间次序、选项存在、引用、空组、动作缺参数，错的行红框、原因写在行下并接 aria-describedby。顶行把整棵规则回读成一句话，模板由调用方给；有问题时顶行状态是按钮，点了全部标红并把焦点移到第一个出错的格子。受控 value 换成另一份规则时撤销栈与「改过的行」清零。整份规则是纯 JSON `{ when, ifTrue, ifFalse }`（受控 value / onValueChange；键不叫 then / else，带 then 方法的对象会被当成 thenable），纯函数 ruleToText、validateRule 与件共用同一套逻辑。字段、运算符、动作全由 schema 传，件里不带行情与语言。交互与信息结构借自 Jamie Merrill 的「规则构建器」「高级规则构建器」（x.com/Jamie_Merrill，2026-11-24 读两张图，只借交互，皮肤是 Graphite）。评估过 react-querybuilder（MIT）：借了它「组 = 组合方式 + 子节点」的模型形状，代码没引（核心带 redux，缺锁定、引用字段、动作段、组内换序）。演示数据是示例。',
    exports: ['RuleBuilder', 'ruleToText', 'validateRule'],
    propParts: [
      {
        part: 'RuleBuilder',
        note: 'value 受控或 defaultValue 不受控，每次改动 onValueChange 回整份新规则；showIssues 默认只显示改过的行的问题，"all" 全显；headingLevel 设 WHEN / THEN 标题层级（默认 4）。',
      },
      { part: 'ruleToText', note: '纯函数：按调用方的模板把整棵规则回读成一句话；没填的值写 blank。' },
      {
        part: 'validateRule',
        note: '纯函数：返回所有问题（id、code、part，动作参数的问题还带 key）；组件的红框读的就是它。',
      },
    ],
    states: [
      '锁定条件：锁图标代替把手，字段与运算符是文字，只有值能改，没有删除钮。',
      '含锁定条件的组：删除钮 40% 不透明、aria-disabled，名字与 title 写原因，点与 Delete 都不动（Delete 播报原因）。',
      '顶行状态：没问题是 ok 色文字「Ready」；有问题是 warn 色带下划线的按钮，点了全部显示并把焦点放到第一个出错的格子。',
      '出错的行：红边，行下一行 danger 色字写原因；出错的格子（动作的某个参数也一样，按 key 单独标）aria-invalid 并 aria-describedby 指向那一行。',
      '拖动中：被拖的行 50%，目标缝一条焦点色线；拖出所在的组 / 段，光标变 not-allowed，松手不动。',
      '组只有一个成员时没有 And / Or 标签；成员多于一个才画竖线与标签。',
      '没有动作定义（schema.actions 为空）时整个 THEN 不出现。',
      '窄于 520px：连线槽从 44px 缩到 36px，行内的格子换行。',
    ],
    donts: [
      '不要用它做一行平铺、全是「且」的过滤：用 FilterBar。',
      '不要拿它编排有先后的流程（触发 → 动作 → 分支）：用 FlowBuilder。',
      '不要指望它下单：「下单草稿」只是一种动作类型，真下单要调用方在确认后走 OrderTicket。',
    ],
    composition:
      'RuleBuilder\n  头（回读一句话（有名字的 group） · 状态（有问题时是按钮） · Button 撤销 · Button 重做）\n  WHEN（role=group，标题 headingLevel）\n    组：（嵌套组头：把手 · 标题 · 删除）· 树（ul 行 li：把手 / 锁 · 字段 Select · 运算符 Select · 值 · 删除；行下写错误）· And / Or 按钮 · Button 加条件 · Button 加组\n    值：数字框（单位）/ 区间两个数字框 / 选项 Select / 标签 + 勾选列表 / 文字框 / 引用字段 Select 与链接钮\n  THEN（role=group，有动作定义才出现）\n    若为真 / 若为假：标签 · 动作行（把手 · 类型 Select · 各个参数（连接词 + Select / 数字框 / 文字框）· 草稿标 · 删除）· Button 加动作\n  键位说明（aria-describedby）· 播报',
    keys: [
      ['Tab', '依次走把手、字段、运算符、值、删除，再到每组的「加条件」「加组」'],
      [
        'Alt+↑ / Alt+↓',
        '行内任一格上（含下拉触发器：只挪行，不开下拉）：在自己那一组（或那一段）里上挪 / 下挪；锁定条件前面挪不进去',
      ],
      [
        'Delete / Backspace',
        '在把手上：删这一行，焦点去它前面那一行（没有就到「加条件」）；锁定条件没有把手；含锁定条件的组不动并播报原因',
      ],
      ['Enter / Space', '在 And / Or 上：切组合方式；在下拉与「加」上：打开列表'],
      ['↑ ↓', '在数字框里：按步长改值（Shift 十倍）；在下拉列表里：移动'],
      ['Ctrl+Z / ⌘+Z', '撤销上一次改动（在文字框里让位给浏览器自己的撤销）'],
      ['Ctrl+Shift+Z / ⌘+Shift+Z / Ctrl+Y', '重做'],
      ['Esc', '拖动中：取消；下拉里：关'],
    ],
  },
  {
    id: 'agent-drawer',
    group: 'ai',
    cardHeight: 700,
    title: 'AgentDrawer Agent 档案抽屉',
    summary:
      '一个 Agent 本身的档案，侧抽屉（放进 Sheet）或停靠面板都能放：头是名字与一句说明；属性区是状态（在跑 / 暂停 / 停用，图标加词）、标签（多个）、触发（定时 / 事件 / 上传 / 手动，带图标，可附「交易日 08:30」这类细节）、负责人（头像加名字）、创建时间；下面三个页签「用量 / 配置 / 历史」，配置与历史的内容是调用方给的槽（没给的页签不出现）。用量页内置三块：顶上两张指标卡（节省时间、本月花费，数值与环比徽章由调用方写好）、活动热力格（最近 N 周每天跑了几次，带月份与星期标签）、最近运行列表（触发源或人、结果、时长、相对时间，点一行只回调运行 id，可接 AgentRunDetail）。底部 footer 槽放「通知我」「暂停」，件自己不做动作。Agent 列表不新建件：用 DataGrid 的 custom 列加 onOpen，点一行打开抽屉，演示见页上。「在跑」不用强调色（Graphite 下是橙，色弱下与失败红分不出，#211），用中性亮色加转圈图标与状态词。件不取时间，时间与时长由调用方格式化。信息结构与交互借自 Jamie Merrill 公开的 Agent 抽屉与 Agent tracker 截图（2026-11-24 读，只取结构与交互），样子是 KatanaUI 的，热力格是中性灰不是蓝；实现原创。演示数据是示例。',
    exports: [
      'AgentDrawer',
      'AgentActivity',
      'initialsOf',
      'ACTIVITY_LEVELS',
      'ACTIVITY_PAGE_WEEKS',
      'activityGrid',
      'activityLevel',
      'activityCuts',
      'activityLevelByCuts',
      'activityMax',
      'activityTotal',
      'agentStatusTone',
      'moveActivity',
      'recentFrom',
      'runResultTone',
    ],
    propParts: [
      {
        part: 'AgentDrawer',
        note: '放进 Sheet 时 renderTitle、renderDescription 接 SheetTitle、SheetDescription，对话框才有名字。',
      },
      { part: 'AgentActivity', note: '单独用也行：给每日次数，格子与读数行自己排。' },
      { part: 'activityLevel', note: '纯函数：固定上限的线性档位，0 次是 0 档，跑过的按占 max 的比例分 1 到 5 档。' },
      { part: 'activityCuts', note: '纯函数：分位数档位的切点（跑过的日子的 20 / 40 / 60 / 80 分位，升序去重）。' },
      { part: 'activityLevelByCuts', note: '纯函数：按切点分档，0 次是 0 档，跑过的是 1 加严格大于的切点个数。' },
      { part: 'activityGrid', note: '纯函数：把每日次数排成一列一周、一行一个星期。' },
      { part: 'activityMax', note: '纯函数：单日最大次数。' },
      { part: 'activityTotal', note: '纯函数：总次数。' },
      { part: 'ACTIVITY_LEVELS', note: '常量：非 0 的档数（5）。' },
      { part: 'ACTIVITY_PAGE_WEEKS', note: '常量：PageUp / PageDown 一次跳几周（4）。' },
      { part: 'agentStatusTone', note: '纯函数：状态的语气，在跑是 progress，暂停 warn，停用 neutral。' },
      { part: 'runResultTone', note: '纯函数：运行结果的语气。' },
      {
        part: 'moveActivity',
        note: '纯函数：方向键、PageUp / PageDown、Home / End 之后焦点去哪一格，没有格子返回 null。',
      },
      { part: 'recentFrom', note: '纯函数：到某天为止最近 N 周的起点日期。' },
      { part: 'initialsOf', note: '纯函数：名字缩写（两个词取首字母，中文名取前两字）。' },
    ],
    states: [
      '在跑：状态字与图标中性亮色（--k-content-primary-foreground），图标转圈；不用 accent（#211：橙与失败红在色弱下只差 ΔE 0.09）。',
      '暂停：warn 色与底，图标是暂停。停用：neutral，图标是斜线圆。',
      '运行结果：成功 ok、失败 danger、在跑中性亮色加转圈、已取消 neutral；图标与词一起写，不单靠颜色。',
      '热力格：0 次是空格（--k-heat-0），跑过的分 5 档（--k-heat-1…5，越多越亮），中性灰不用蓝；悬停格有亮边，焦点有焦点环。',
      '分档默认按跑过的日子的次数分位数（20 / 40 / 60 / 80 分位，同 CalendarHeatmap 的 80 分位做法）：一天重放跑了 300 次不会把其余日子压成同一档，每天都只跑 1 次也不会全是最亮；全是同一个次数时全落 1 档。给了 max（如每日计划上限）才是线性，几个 Agent 的格子才比得了。',
      '热力格上方是月份（monthLabels，首月只剩一两列时不画），左边是星期（weekdayLabels，写周一三五，每一行都有读屏名）；格子最小 10px，周数多放不下时整张图横向滚动并停在最新一端。',
      '没有运行：最近运行一栏写 noRuns 的虚线框。指标卡没给就不画。',
      '窄于 280px：指标卡由两张并排改成一列。',
    ],
    donts: [
      '不要拿它看一次运行的过程：用 AgentRunDetail。',
      '不要拿它看几个并行的主 Agent：用 AgentFleet。',
      '不要在件里读时钟或写文案：时间、时长、状态词都由调用方给。',
      '不要新建 Agent 表格件：用 DataGrid 的 custom 列。',
    ],
    composition:
      'AgentDrawer（section）\n  header（h2 名字 · 一句说明）\n  dl 属性区（状态 · 标签 · 触发 · 负责人 · 创建时间）\n  Tabs（line）\n    TabsContent 用量\n      ul 指标卡（Tag 环比）\n      AgentActivity（role=grid，一行一个星期）\n      ul 最近运行（button 行）\n    TabsContent 配置 / 历史（调用方的槽）\n  footer（调用方的动作）',
    keys: [
      ['Tab', '页签、热力格（一个停点）、最近运行各行、底部动作'],
      ['← →', '页签间切换；在热力格里前一周 / 后一周（同一个星期几，残缺的首尾周取最近的一行）'],
      ['↑ ↓', '在热力格里前一天 / 后一天（到头不动）'],
      ['PageUp / PageDown', '热力格里前 4 周 / 后 4 周（夹在区间内）'],
      ['Home / End', '热力格里这一行（星期几）的第一周 / 最后一周'],
      ['Ctrl+Home / Ctrl+End', '热力格的第一天 / 最后一天'],
      ['Enter / Space', '打开最近运行的这一行（回调运行 id）'],
    ],
  },
  ...SOURCED_NUMBER_PAGES,
  // #485 操作反馈三件（来自 KATANAview 1083262 的数据集操作与数据体检，同一作者，以 MIT 收进来）。
  {
    id: 'op-status',
    group: 'feedback',
    cardHeight: 150,
    title: 'OpStatus 操作状态行',
    summary:
      '一个操作的就地状态行：一句话写进行到哪、做完的结果或失败原因；进行中且知道总数时下面一条 2px 细进度条。高 20px（caption 一行 16px + 2px 间隔 + 2px 条），五种语气一样高，空闲不给字也占着，按钮与下面的内容不跳。搬自 KATANAview 1083262 的 src/ui/OpStatus.tsx。',
    exports: ['OpStatus'],
    propParts: [
      {
        part: 'OpStatus',
        note: '文字由调用方写好整句（「正在扩展 · 第 3 / 12 个月」），件只管排版与语气；progress 只在 tone 为 busy 且 total > 0 时画条，负数与 NaN 当 0，done > total 画满。label 是进度条的读屏名。',
      },
    ],
    states: [
      'idle：次级墨色（--k-content-secondary-foreground）；不给 text 时是空行，照样占 20px。',
      'busy：主墨色；给了 progress 且 total > 0 时下面出 2px 条（neutral 填充，宽度变化走 Progress 的 --dur-snappy），没给就只有字。',
      'ok：主墨色，不染绿——A 股红涨绿跌（data-updown="cn"）下绿色是跌，成功又是常态，字写「完成」就够；状态色不随 data-updown 对调。',
      'warn：--k-status-warn-foreground，完成但有缺口这类。',
      'danger：--k-status-danger-foreground，写失败原因与下一步（「60 秒后再试」）；红色在 cn 下也是涨色，所以字里一定写「失败」。',
      '长文本一行截断加省略号，真被截断时才补 title（全文），放得下不冒提示；读屏读的是全文（role=status 里是整句）。',
    ],
    donts: [
      '不要只靠颜色说好坏：每句都以「完成」「失败」这类词开头。',
      '不要把它条件挂载（{msg && <OpStatus/>}）：挂着才占位，换语气才不挪位。',
      '不要用它报要用户处理的错（填错的字段）：用 FieldError 放在出错的控件下面。',
      '不要在里面放按钮：重试放在触发它的按钮旁边，状态行只说话。',
    ],
    composition:
      'OpStatus（div[data-tone]）\n  文字（span role=status，单行截断）\n  Progress（2px，不在时 visibility: hidden）',
    keys: [],
  },
  {
    id: 'inline-confirm',
    group: 'feedback',
    cardHeight: 200,
    title: 'InlineConfirm 就地确认',
    summary:
      '不开对话框的二次确认：在按钮下面展开一块，标题一句、影响逐条、末尾一句能不能恢复，最后「取消」「确认」。左边 2px 危险色细线，不加框。展开时焦点落在取消上，Esc 等于取消，关上后焦点回到打开前的按钮。搬自 KATANAview 1083262 的 src/ui/InlineConfirm.tsx。',
    exports: ['InlineConfirm'],
    propParts: [
      {
        part: 'InlineConfirm',
        note: '一直挂着、切 open 才有测量高度的展开与收起（Collapsible 那一套）；条件挂载（{show && <InlineConfirm/>}）也行，只是直接出现。按钮文案、标题、条目都由调用方给，包里没有字。focusOnOpen 只给文档这类不是用户点开的展示关掉。',
      },
    ],
    states: [
      '展开：高度从 0 长到内容高（--dur-snappy），内容晚 40ms 淡入并从上方 4px 落到位；收起走 --dur-exit；键盘（Tab 到触发按钮按 Enter、在块里按 Esc 或 Enter）触发的直接到位。',
      '左边 2px 细线 --k-status-danger-foreground，细线到字 12px；标题 data 档 600 主墨色，条目次级墨色、圆点列表、行距 2px，末句 caption 档 warn 色。',
      '按钮：sm 档，取消在前（默认外观）、确认在后（danger）；窄了换行，左对齐。',
      '超长标题、无空格的网址按字断行（overflow-wrap: anywhere），不截断：确认前每个字都要读得到。',
    ],
    donts: [
      '不要用它确认能撤销的动作：直接做，再给一条带撤销的 Toast。',
      '不要把确认按钮写成「确定」：写动作和数量（「清除 41,280 根」）。',
      '不要在块里放输入框（要输入名字才能删的那种）：那是 AlertDialog。',
      '确认之后的结果不要写在块里：块收起，结果交给旁边的 OpStatus 或 Toast。',
    ],
    composition:
      'InlineConfirm（Collapsible 根，data-slot=inline-confirm）\n  CollapsibleContent（bare，测量高度）\n    div role=alertdialog（aria-labelledby 标题，aria-describedby 条目与末句）\n      标题（p）\n      影响（ul）\n      末句（p）\n      Button 取消 · Button 确认（danger）',
    keys: [
      ['（打开时）', '焦点落在「取消」上，误按 Enter 不会执行'],
      ['Tab / Shift+Tab', '在取消与确认之间走'],
      ['Esc', '取消（只关这一块，不往外冒）'],
    ],
  },
  {
    id: 'batch-progress',
    group: 'feedback',
    cardHeight: 120,
    title: 'BatchProgress 批量进度条',
    summary:
      '带进度的批量操作：左边标题与「第几条 / 共几条」，中间细进度条，右边按钮，下面一行小结。计数是等宽数字、按总数的位数占位，9 → 10、999 → 1000 时进度条与按钮不挪。窄了自动折成两行。搬自 KATANAview 1083262 的 src/ui/BatchProgress.tsx。',
    exports: ['BatchProgress'],
    propParts: [
      {
        part: 'BatchProgress',
        note: 'done 夹在 0 到 total，负数与 NaN 当 0；tone 只换进度条的填充色，好坏另写在 summary 里。progressLabel 同时是整组与进度条的读屏名。',
      },
    ],
    states: [
      '进行中：tone neutral（默认），计数「37 / 120」次级墨色、已完成那个数主墨色；进度条宽度变化走 Progress 的 --dur-snappy。',
      '完成：默认留 neutral，小结写几条好了、几条没好（文档站的演示都这样）；tone ok 的绿条在 cn（红涨绿跌）下就是跌色，只在 intl 的界面里用。有失败时给 danger，小结写失败几条与原因。',
      '计数占位：「第几条」与 n 个 0（n = total 的位数，lib/room 的 digitRoom）叠在同一格、右对齐，数字长一位时后面不动。',
      '标题一行截断，真被截断时补 title；小结按字断行。',
      '容器窄于 320px 时两行：标题独占一行，计数、条、按钮在下一行；按钮从不单独掉一行。宽时挤了先缩进度条（到 80px 为止），再轮到标题截断。',
    ],
    donts: [
      '不要拿它表示单个操作：一个按钮等一次请求用 Button 的 pending，一步一步的单个操作用 OpStatus。',
      '不要只给颜色：失败几条写进 summary。',
      '不要在 summary 里每条都列出来：几条好、几条没好、原因一句；明细另开列表。',
    ],
    composition:
      'BatchProgress（div role=group）\n  头一行\n    标题（span，单行截断）\n    计数（span：占位叠读数 / 总数）\n    Progress\n    actions（调用方的按钮）\n  小结（div role=status）',
    keys: [],
  },
  ...CONTRIBUTION_PAGES,
]

export const pageById = (id: string): DocPage | undefined => PAGES.find((page) => page.id === id)
