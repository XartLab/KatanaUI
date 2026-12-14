// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3370,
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
} satisfies DocPage
