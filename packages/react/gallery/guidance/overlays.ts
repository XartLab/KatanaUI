// SPDX-License-Identifier: MIT
// 浮层组的「怎么用 / 无障碍」（照 Salt 组件页）。
import { CASCADE_TIMING as T, SAFE_BAND } from '../../src/primitives/cascade-model'
import type { GuidanceMap } from './types'

const overlays: GuidanceMap = {
  tooltip: {
    aliases: ['Tip', 'Hint', 'Title attribute', 'Popup label'],
    use: ['给图标按钮补一句名字或快捷键。', '解释一个缩写、截断的文字。'],
    avoid: ['里面要放链接或按钮用 popover。', '想补充一小块信息用 hover-card。', '必须读到的内容直接写在页面上。'],
    a11y: [
      'UI SDK Tooltip（#263 从 Radix 换来），浮层是 role=tooltip，触发器靠 aria-describedby 指向它。',
      '聚焦触发器也会出现，不等延迟。',
      '悬停停 500ms 才出；出了以后 400ms 内移到邻居立即出、原地换字；离开超过 400ms 再进，重新等 500ms。按下触发器就收。首个延迟在 TooltipProvider（TOOLTIP_DELAY_MS），件里不另写；「邻居立即出」的时长由 UI SDK 自己管（skipDelayDuration 只留名字，不再起作用）。出处：kubai Vibe Design Tips 025。',
      '触屏没有悬停，别只放在这里；本库是桌面工作台，没有触屏方案。',
      '离触发器 8px、离视窗四边与吸顶 / 吸底栏 ≥ 16px；打开时按偏好 side → 对面 → 两个侧轴选第一个放得下的（都放不下选可见面积最大的），偏了的沿边平移。arrow 打开后平移时箭头仍对准触发器中心（浮层避让，照 vibedesign 026，见「设计决策 · 浮层避让」）。',
    ],
  },
  'rule-tip': {
    aliases: ['Rule card', 'Rich tooltip', 'Formula tooltip', '规则徽记', '规则说明'],
    use: [
      '规则徽记、筛选标签上悬停看规则全文：名字、原文、出处、口径四样各占一行，原文等宽可原样复制进筛选。',
      '延时同 Tooltip：悬停停 500ms 出，键盘聚焦立即出；默认在下方、左边对齐，放不下自动换边。',
      '原文用 caption 字号等宽、任意处折行，卡最宽 360px（窄视窗时减去两边各 16px）。',
    ],
    avoid: ['一句话的名字或快捷键用 tooltip。', '卡里要点链接、按按钮用 rich-popover 或 hover-card。'],
    a11y: [
      '浮层是 role=tooltip，触发元素靠 aria-describedby 指向它；卡上的 aria-label 把四段用逗号连起来读，不把几段粘成一串。',
      '触发元素自己要有读屏名并能聚焦：Tag 这种 span 要加 tabIndex={0}。',
      '卡里的内容可以错过：规则名要在触发元素上。',
    ],
  },
  popover: {
    aliases: ['Popup', 'Dropdown panel', 'Floating panel', 'Flyout'],
    use: [
      '点开一小块可操作的内容（筛选项、设置）。',
      '菜单、选择器等需要同一块材质的浮层底座。',
      '压在一表格数字上的数据卡写 material="solid"（#469）：Graphite 的玻璃（72% 不透明 + 24px 模糊）换成浮层面的实色 --k-surface-overlay-background、不模糊，边、内高光、阴影照旧；Console 本来是实色，不变。不要在应用里写选择器盖主题的玻璃。',
    ],
    avoid: [
      '只读的补充说明用 tooltip 或 hover-card。',
      '要打断用户裁决用 dialog 或 alert-dialog。',
      '一串命令用 dropdown-menu。',
    ],
    a11y: [
      'UI SDK Popover（渲染在浏览器顶层，不进 Portal），内容是 role=dialog，打开后焦点进入，关闭还给触发器；对外仍是 Radix 的写法（asChild、onOpenAutoFocus、onEscapeKeyDown、onPointerDownOutside 等）。',
      '用 PopoverTitle 给它名字。',
      '点外面或按 Esc 收起。',
      '离触发器 8px、离视窗四边 ≥ 16px；放不下先翻转、再平移、再限高内部滚动，被截断的一边渐隐；触发器滚进吸顶栏下面时同步隐藏（浮层避让，见「设计决策 · 浮层避让」）。',
    ],
  },
  dialog: {
    aliases: ['Modal', 'Lightbox', 'Overlay'],
    use: ['需要用户填写或多步操作的事（改设置、填表）。', '必须打断当前操作时。'],
    avoid: [
      '不能撤回、只要选「做 / 不做」的确认用 alert-dialog。',
      '不需要打断的内容用 popover 或 sheet。',
      '只是通知用 toast 或 alert。',
    ],
    a11y: [
      'UI SDK Dialog（原生 <dialog>，开着时在顶层），role=dialog、aria-modal，名字取 DialogTitle，说明取 DialogDescription。',
      '焦点锁在里面，关闭后回到触发器，没有触发器（代码打开）回到打开前拿着焦点的元素。',
      '右上角关闭钮的读屏名由 closeLabel 传。',
      '上下左右各留 16px；标题栏与操作行固定，正文超长自己滚，滚进标题下面才出现标题底下的 1px 分隔线（浮层避让，照 vibedesign 026）。',
    ],
  },
  'alert-dialog': {
    aliases: ['Alert dialog', 'Confirm dialog', 'Confirmation', 'Destructive confirm'],
    use: ['平仓、撤单、删除这类不能撤回的事，做之前要用户明确选一个。', '一句话说得清的用 size="sm"。'],
    avoid: ['能撤回的直接做并给撤销。', '要填表、多步的用 dialog。', '按钮不要写「确定」「是」，写动作本身。'],
    a11y: [
      'UI SDK AlertDialog，role=alertdialog、aria-modal，名字取 AlertDialogTitle，说明取 AlertDialogDescription。',
      '打开时焦点落在 AlertDialogCancel；点背板不关，只有取消、确认与 Esc 能关。',
      'Esc 只触发 onOpenChange(false)，不点取消钮：取消要做的事写在 onOpenChange 里，不要只写在取消钮的 onClick 里。',
    ],
  },
  'dropdown-menu': {
    aliases: ['Menu', 'Action menu', 'Overflow menu', 'Select menu'],
    use: [
      '一组相关动作收进一个触发器。',
      '带勾选、单选或二级菜单的设置项。',
      '工具条上的单个图标按钮（「更多」）用 morph：菜单从按钮本身长出来、盖住按钮，收起缩回按钮；带文字的按钮、表格里一排的按钮照常从下面弹出（连续性，基础 · 时长与动效）。',
      '菜单开着时触发按钮停在按下那一档的底色上，菜单从触发器那一侧长出来、收回去（位移朝向触发器，按 data-side）。',
      `二级菜单悬停打开：停在父项上 ${T.openDelay}ms 开，离开取消；触摸点一下立即开；拖着东西经过父项 ${T.dragOpenDelay}ms 才开。`,
      `斜着移向二级走安全三角：顶点是最近两次 pointermove 里较早的那个点、随每次移动更新（不冻结在离开触发器那一刻：冻结的三角在指针往下走时过宽，经过的行该切不切），连到二级近边的上下两角（二级翻到左边用右边缘）；指针还在父菜单靠二级一侧 min(${SAFE_BAND.max}px, max(${SAFE_BAND.min}px, 父宽 ${Math.round(SAFE_BAND.ratio * 100)}%)) 内时，经过的行不亮、不开自己的二级。`,
      `停在三角里的某一行最多护 ${T.safeWindow}ms（每 ${T.safeRecheck}ms 复查），离开三角或满 ${T.safeWindow / 1000}s 才切换到那一行；指针进了二级，保护全部解除。`,
      `指针落到不属于三角的普通行上：那一行马上亮，但开着的二级要满 ${T.openDelay}ms 才收（和父项同一个延时），这期间回到父项、进了二级或离开这一行都取消；落到另一个父项上，旧的 ${T.openDelay}ms 收、新的同一刻开。`,
      `指针滑出父项、所有层与安全区 ${T.closeDelay}ms 后才收二级，回来就取消；点菜单外面立即关。`,
      '行的高亮由状态驱动：亮 = 焦点（data-highlighted），父项展开 = data-state=open，被安全三角跳过 = data-k-cascade="skipped"；菜单行上不写 :hover，经过的行不会闪。',
      '出处：kubai《999 个小技巧》002 级联菜单（vibedesign.tips/002-cascade-menu，2026-11-26），数值照原文，时间都在 primitives/cascade-model.ts 的 CASCADE_TIMING；以前（#1832）是 Radix 默认的 100ms 开、300ms 斜移缓冲。调试：根节点写 data-cascade-debug，画出三角（蓝 16% 填充）与保护带（虚线框），不画 220 / 1200 的倒计时。尺寸、配色、两层上限、键盘规则不变。',
    ],
    avoid: ['项很多要搜索用 command。', '选一个值填表单用 select。', '右键触发用 context-menu。'],
    a11y: [
      '离触发器 8px、离视窗四边与吸顶 / 吸底栏 ≥ 16px；放不下先翻转、再平移、再限高内部滚动，截断的一边渐隐；非模态时（modal={false}）菜单外一滚页面菜单即刻收起（浮层避让，照 vibedesign 026）。二级菜单离父菜单仍是 2px（级联的两层接在一起）。',
      'Radix 菜单：role=menu，项是 menuitem、menuitemcheckbox、menuitemradio。',
      '打开后焦点进菜单，关闭回触发器。',
      '禁用项用 aria-disabled，仍留在读屏序列里。',
      `二级菜单的延时只管指针；键盘 → / Enter / Space 立即开、← 关并回父项、Esc 收一级，不受 ${T.openDelay}ms 影响。`,
    ],
  },
  'context-menu': {
    aliases: ['Right-click menu', 'Shortcut menu', 'Popup menu', 'Contextual menu'],
    use: [
      '图表、行等区域上的二级动作。',
      '给高级用户的快捷入口。',
      '二级菜单的悬停时间与安全三角同 dropdown-menu 一份（menu-parts 共用）。',
    ],
    avoid: ['唯一入口不要放右键里，同样的动作要有按钮。', '项很多用 command。', '按钮触发用 dropdown-menu。'],
    a11y: [
      'Radix 菜单：role=menu，项同下拉菜单。',
      '可由菜单键或 Shift+F10 在焦点处打开。',
      '关闭后焦点回到打开前的位置。',
    ],
  },
  sheet: {
    aliases: ['Drawer', 'Side panel', 'Slide-over', 'Offcanvas'],
    use: ['从边上滑出的详情、设置或筛选面板。', '需要看着主页面又要操作的内容。'],
    avoid: [
      '要用户裁决的事用 dialog 或 alert-dialog。',
      '一小块内容用 popover。',
      '常驻的侧栏用 side-nav 或 splitter。',
    ],
    a11y: [
      'UI SDK Dialog，role=dialog，名字取 SheetTitle，说明取 SheetDescription，必须带。',
      '焦点锁在里面，关闭回到触发器。',
      '关闭钮的读屏名由 closeLabel 传。',
    ],
  },
  'hover-card': {
    aliases: ['Preview card', 'Peek', 'Link preview', 'Rich tooltip'],
    use: [
      '悬停一个品种、用户名时预览补充信息。',
      '内容比 tooltip 长、但不需要操作。',
      '卡里是一组数、压在表格上时写 material="solid"：不透的实色底，下面的数不会透上来（#469，同 Popover）。',
    ],
    avoid: ['需要点里面的东西用 popover。', '一句话用 tooltip。', '重要信息直接写在页面。'],
    a11y: [
      'UI SDK HoverCard，只面向有指针的用户，读屏不会朗读卡里的内容，所以别把独有信息放这里。',
      '键盘聚焦触发器也会打开，Esc 收起。',
      '离触发器 8px、离视窗四边 ≥ 16px，放不下先翻转、再平移、再限高内部滚动；触发器滚走卡片同步隐藏（浮层避让，见「设计决策 · 浮层避让」）。',
    ],
  },
  'command-palette': {
    aliases: ['Quick search', 'Command palette with recent', 'Spotlight', '快速搜索'],
    use: [
      '全局命令搜索（照 TradingView 的 Ctrl/Cmd+K 快速搜索）：CommandDialog 加「最近」分组，选过的命令放最前、去重、最多 5 条（recentLimit）。',
      '「最近」只在没输入时出现；一输入就按全部命令过滤，同一条不会出现两次；删掉的命令不在最近里显示。',
      '最近记录：受控（recent / onRecentChange）、recentKey 存 localStorage（usePersistedState，版本 1），都不给只记在页内存里。',
      '选中一条：先关面板、清掉搜索词，再执行；打开它的键一般用 useHotkeys 登记 Mod+K（allowInInput）。',
      '行可带前缀图标、主文字后的灰色说明（description，数值与文字由调用方写，12px 次要色，超宽截断）、元信息徽标（meta，Tag 的中性色）；带 steps 的命令没写 meta 就画 labels.steps(n)（「2 步」）。',
      '多步命令（#194，交互借 Jamie Merrill 的 Command menu，只借交互）：命令声明 steps，选中后面板不关、进第一步；一步是一页，页上筛选框过滤本步选项；每页的主操作是「下一步」，最后一页是 runLabel 或 labels.steps.run，调 onRun(命令 id, { 步 id: 选中的 id 串 }) 后关面板、记进最近。',
      '头部是一句话：命令名，后接每一步的 joiner 与已选标签（「批量导出 从 [美股][港股] 含 [开高低收]」），随勾选实时更新；每步最多 3 个标签，其余折成「+N」。标签是中性 Tag，不用蓝色、紫色。',
      '内置一种步，多选清单：全选行在最前（三态，筛选时只动可见的行）、每行勾选框加主文字加灰色说明；其余内容用 kind: "custom" 自己画，值同样是 id 串。',
      '脚栏：左「已选 N 项」（role=status，读屏会念变化），右「返回」与主操作；这一步 required（默认）而一项没选，主操作禁用。',
      '退路：Backspace（输入为空，按住连发不算）或「返回」退一步，离开的这一步的选择清掉、更早几步的留着；第一步退回命令列表、选择清空。Esc 在步骤页里也是直接关面板，不是退一步。',
    ],
    avoid: ['选一个表单值用 combobox。', '品种搜索带市场页签与过滤，用 SymbolSearch（另一个模块）。'],
    a11y: [
      '同 command：输入框是 combobox、列表是 listbox、行是 option，焦点留在输入框里。',
      '「最近」是带标题的 group，读屏会念组名。',
      'Esc 关闭，焦点回打开前的元素（Dialog 的行为）。走完多步命令后面板关闭，焦点同样回到打开前的元素。',
      '步骤页不用 cmdk 的行：cmdk 的行总是 role=option、aria-selected 说的是高亮，表达不了「已选」。清单步用 APG 的「输入框加多选 listbox」：筛选框是 combobox（aria-expanded、aria-controls 指 listbox、aria-activedescendant 指高亮行），列表是 aria-multiselectable 的 listbox，行是 option，aria-selected 就是「已选」（高亮靠 aria-activedescendant 与 data-active 的底色，两件事不混）；全选行是 option 加 aria-checked=mixed 表示部分。',
      '为什么不选「checkbox 加 roving tabindex」：aria-activedescendant 只有在 combobox 上，读屏（NVDA、VoiceOver）才可靠地念高亮行的变化，普通 textbox 加兄弟节点里的 checkbox 往往不念；多选 listbox 里 option 读成「已选 / 未选」，是读屏用户熟悉的样子；焦点留在筛选框里，边打字边筛边用 ↑↓ 走，不用在输入框与行之间来回切焦点。代价是行不能各自 Tab。',
      '读屏实测：这一条还没在 NVDA 或 VoiceOver 上实测（写这条时没有读屏环境），只过了 axe 与 e2e 对 ARIA 属性的断言；实测结果出来再补在这里。',
      '步骤页的筛选框用 aria-describedby 指向头部句子（命令名加已选标签）与本步标题，聚焦时读屏会念「批量导出 从 美股 港股 …」；custom 步没有清单，它是普通文本框，同样带这个说明。',
      '换步时 CommandSteps 不重新挂载，焦点已在筛选框上，读屏不会播报；所以每页有一个 role=status 的视觉隐藏文字，内容是 labels.steps.stepOf(第几步, 共几步, 标题)（如「第 2 步，共 2 步：选择字段」），换步时文字变化被念出来；只有一步的命令不画它。字由调用方传。',
      '键盘归属：步骤页内的 Enter、Home、End、↑↓（与 Ctrl+N/J/P）不再冒到 cmdk（它对这些键一律 preventDefault：按钮按 Enter 不会点击、输入框 Home / End 移不了光标、多行框 Enter 不换行）；custom 步里调用方的控件键盘自己管。Ctrl+K 不拦，照常冒到 document，登记在那里的 Mod+K 收得到。',
      '步骤页换步、从第一步退回列表时焦点都回到筛选框，不落到 body。',
    ],
  },
  command: {
    aliases: ['Command palette', 'Command menu', 'Spotlight', 'Quick switcher'],
    use: ['全局搜命令、跳页面、切品种。', '很长的可搜索列表。'],
    avoid: ['选一个表单值用 combobox 或 select。', '少量固定动作用 dropdown-menu。'],
    a11y: [
      '底座是 cmdk：输入框是 combobox，列表是 listbox，行是 option。',
      '名字取 Command 的 label，CommandDialog 取标题。',
      'aria-selected 表示高亮，不是已选。',
      '焦点始终留在输入框里。',
      'cmdk 在可用的行上也写 data-disabled="false"：行的禁用样式只认 data-disabled="true"（以前按属性存在判断，每行都被画成禁用、对比度 2.67:1，G1 修）。',
      '分隔线是 role="none" 的装饰线，不用 cmdk 的 Separator（它写死 role="separator"，listbox 里不许有，axe aria-required-children）；有搜索词时照样隐去，alwaysRender 留着。',
    ],
  },
}

export default overlays
