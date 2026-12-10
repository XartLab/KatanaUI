// SPDX-License-Identifier: MIT
import { DataGridSelectionDemo } from '../pages/data-grid-selection'
import type { Pattern } from './types'

const pattern: Pattern = {
  id: 'bulk-actions',
  title: '批量操作',
  summary:
    '表里选中几行后对它们一起做一件事（撤单、删除、加自选）：表头原地换成「N 已选」+ 批量操作 + 清除，表体不动，清空后退回表头。',
  Demo: DataGridSelectionDemo,
  use: [
    '同一类动作要对多行做（批量撤单、批量删除条件单、把几只股票加进自选分组）：DataGrid 的 selectionActions',
    '动作只对选中的行生效、做完选择就清空的场景',
  ],
  avoid: [
    '只对一行做的动作：放行快捷按钮（rowActions）或右键菜单，不要等用户先选中',
    '没有表头的表（hideHeader、compact 分量）：选中栏要盖在表头上，没有表头就不出栏；改用右键菜单',
    '表外另起一条工具栏、在表体上面插一行放操作：表体会下移，光标底下的行被挪走',
  ],
  parts: [
    { page: 'data-grid', role: 'selectionActions(selected) 返回批量操作；选中、Esc、Ctrl+A 全选都由表管' },
    { page: 'button', role: '批量操作按钮：size="sm" 加 h-5（20px），删除类 variant="danger"' },
  ],
  rules: [
    '出现条件：给了 selectionActions、有表头、行可选，且是「有意的多选」：选了 2 行以上，或者用 Ctrl / ⌘ 点、Shift 连选、Ctrl+A 选的（只选 1 行也出栏）。普通点一行、↑↓ 移动是导航（联动面板、开详情），不出栏、不盖表头（Gmail、Linear 的做法）。',
    '几何：选中栏绝对定位在表头的位置，高度等于表头高（default 档 26px，含 1px 底边线），宽度等于滚动区可视宽；表体与第一行的 top 不变，列宽不变。',
    '排布：「N 已选」在左，批量操作与「清除」靠右，间距 8px（操作之间 4px）；计数用 tabular-nums 并至少留 6em，从 9 变 10 时右边的按钮不挪。',
    '放不下时批量操作先让（裁掉溢出），计数与「清除」永远在；批量操作名尽量 2–6 个字。',
    '动效：栏与表头交叉淡入淡出；进场 --dur-hover / --ease-hover，栏从上方 2px 落到位（乘 --k-motion，减少动态效果时只淡）；退场 --dur-exit / --ease-exit；只动 opacity 与 translate。',
    '收起时栏里停在最后一次的计数淡出，不闪「0 已选」；收起后 inert；选中时表头只淡到 0、读屏照旧有列头，Tab 进表头时表头浮到栏上面显出来，焦点不落在看不见的地方。',
    '键盘：Esc 清空选择、栏退回表头（在表上或栏里按都行）；栏收起时焦点若在栏里，交回表格；Ctrl / ⌘+A 全选。',
    '读屏：选中栏是 group，名字就是「N 已选」；多于 1 行时隐藏的 role=status 照旧读 labels.selectedRows。',
    '文案经 DataGridHost 的 labels 传：selectedCount(n)（省略时复用 selectedRows）、clearSelection（默认 Clear）。',
    '做完批量动作由调用方删行或刷新；被删掉的行自动从选择里去掉，选择空了栏就收起。',
  ],
}
export default pattern
