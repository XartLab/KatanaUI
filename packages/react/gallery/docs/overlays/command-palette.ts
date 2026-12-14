// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 600,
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
  guidance: {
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
} satisfies DocPage
