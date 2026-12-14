// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3260,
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
  guidance: {
    aliases: ['drawing-cursor', 'Cursor drawing', 'Scribble'],
    use: ['在图表截图上圈一下给同事看：decay=0 时笔迹留着，ref.clear() 清掉。', 'ref.toDataURL() 取走画布。'],
    avoid: ['不是正式的绘图工具：没有撤销与图层。', '不要盖在可点击的图表上。'],
    a11y: ['画布 aria-hidden，不挡指针；只在有精细指针的设备上启用，触屏与键盘没有对应操作。'],
  },
} satisfies DocPage
