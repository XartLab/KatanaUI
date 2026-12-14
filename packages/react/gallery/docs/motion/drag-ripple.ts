// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3170,
  id: 'drag-ripple',
  group: 'motion',
  cardHeight: 300,
  title: 'DragRipple 拖拽重排',
  summary:
    '可拖拽重排的一列（竖排）或一行（横排），做法照 vibedesign.tips 005。按住挪过 4px 起拖：被拖项跟手，竖排往旁边让 16px 并缩到 0.9，横排往上抬自身高度的 0.6；原槽位收起，后面的项前移「它到下一项」的距离。落点 = 剩下各项原来的中线有几条在被拖项中心之前；落点线 2px、文字色 15%，从中间长出来，换缝时滑过去，落回原处不画。线两侧的项涟漪让位：离线第 n 项位移 A × 0.7^n（A 默认 8px，图标用 10），线前的往前、线后的往后，晚 n 个 --stagger，--dur-snappy / --ease-snappy（令牌）。松手：只挪被拖项，其余用 FLIP 从看到的位置弹到新位置（--dur-reorder / --ease-snappy）；Esc 或放到框外（四周放宽一个交叉轴长度）取消，全部弹回。',
  exports: ['DragRipple'],
  propParts: [
    {
      part: 'DragRipple',
      note: '泛型：value / defaultValue / onValueChange 是项的数组，getKey 给稳定的 key，renderItem 画每一项。项里的按钮、链接、输入框上按下不起拖。',
    },
  ],
  states: [
    '静止：每项可聚焦（一个 Tab 停点，方向键在项之间走），指针是抓手。',
    '拿起（data-lifted=pointer / keyboard）：被拖项浮起跟手；键盘拿起时停在落点线上，挪动走 --dur-snappy。',
    '涟漪：落点线两侧的项按 A × 0.7^n 让开，近的先动；落点就是原处时没有线、没有涟漪。',
    '放下：顺序改了调 onValueChange，各项弹到新位置；aria-live 播报新位置。',
    '取消：Esc、松手在框外、键盘拿起后焦点离开，都弹回原样。',
    '减少动态效果：涟漪位移乘 --k-motion 归零，只留落点线；被拖项照样跟手。',
  ],
  donts: [
    '不要用在会自己按数值排序的表上（行情、排行榜）：排序列开着时挪不动，用 DataGrid 的行序。',
    '项里不要放整块可点区域：按下就起拖，单击会被吃掉；可点的部分用 button。',
    '触屏不起拖（会抢走滚动），触屏上要重排就提供上移 / 下移按钮。',
  ],
  composition:
    'DragRipple（div[role=list]，aria-label=label）\n  div.k-drag-ripple-item[role=listitem] × 项（tabIndex 轮转）\n    renderItem(项)\n  span.k-drag-ripple-line（aria-hidden，落点线）\n  span.sr-only（键盘说明，aria-describedby）\n  span.sr-only[role=status]（播报）',
  keys: [
    ['Space', '拿起；拿起后放下'],
    ['↑ / ↓（横排 ← / →）', '没拿起时换焦点；拿起后挪落点'],
    ['Home / End', '到第一个 / 最后一个'],
    ['Enter', '拿起后放下'],
    ['Esc', '取消，放回原处'],
  ],
} satisfies DocPage
