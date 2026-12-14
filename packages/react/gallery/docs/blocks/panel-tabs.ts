// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2010,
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
} satisfies DocPage
