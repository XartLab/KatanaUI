// SPDX-License-Identifier: MIT
// #391 第三批 fx（B）的「怎么用 / 无障碍」；出处 vibedesign.tips 005 / 024。
import type { GuidanceMap } from './types'

const fx3b: GuidanceMap = {
  'drag-ripple': {
    aliases: ['Sortable list', 'Drag to reorder', 'Reorderable list', 'vibedesign.tips 005 drag ripple'],
    use: [
      '用户自己排先后的短列表：收藏、标签页、停靠栏图标、待办、仪表板卡片的顺序。',
      '行里还有按钮或链接、或要在触屏上排：给 labels.handle，每行出一个抓手。',
      '竖排给卡片与行（A 用默认 8px），横排给图标与标签（A 传 10）；gap 不小于 0.3 × A，涟漪时项不会互相压住。',
      '几百项时放进有 max-height 的滚动框；拖动时不自动滚，挪远的用键盘 Home / End：有抓手时直接挪到头尾，没有抓手时先按空格拿起。',
    ],
    avoid: [
      '按数值排序的表不用（用 DataGrid 的行序，排序列开着时会关掉挪行）。',
      '跨两个列表的拖放（看板换列）不用：它只管一条轴上的重排。',
    ],
    a11y: [
      '根是 role=list、aria-label 是 label；项是 role=listitem；没有抓手时整列一个 Tab 停点，方向键换焦点。',
      '没有抓手时的键盘：空格拿起、方向键挪、空格或 Enter 放下、Esc 取消；拿起、挪动、放下、取消都经 role=status 播报「第几 / 共几」，文案走 labels。',
      '有抓手时每个抓手是一个 Tab 停点，读屏名带第几位；方向键挪一格，Home / End 挪到头尾，不用先按空格拿起；挪完在 role=status 播报。',
      '减少动态效果时涟漪归零，只留落点线；落点线只是提示，位置也会播报。',
    ],
  },
  'image-loading': {
    aliases: ['AI image placeholder', 'Generation loading', 'Halftone reveal', 'vibedesign.tips 024 image loading'],
    use: [
      '生成图、上传后处理这类要等几秒、结果是一张图的框；框要先有图的比例，等的时候不跳版。',
      '一处用一对（默认 fbm 配半调）；同一屏多张一起等时，各自的出图时刻由调用方错开（024 给的 3 × 3：0、560、220、820、380、1040、120、700、300ms）。',
      '出错时 status=error，点阵停住，说明与重试按钮放在框下面。',
    ],
    avoid: [
      '几十毫秒就回来的图不用（它会自己跳过点阵，但没必要挂）。',
      '颜色只用 token：点是正文色，框底是 surface-sunken；不拿状态色给点上色。',
    ],
    a11y: [
      '根是 role=img、aria-label 是 alt；等待时 aria-busy=true，画布与原图 aria-hidden / alt 空。',
      '减少动态效果：图案不动，出图直接淡入、不放大。',
    ],
  },
}

export default fx3b
