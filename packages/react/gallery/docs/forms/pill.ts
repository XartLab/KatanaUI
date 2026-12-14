// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// #104 对照 Salt 补的七件（docs/salt-map.json 里原来是「没有」或「部分」的几项）。
export default {
  order: 3800,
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
} satisfies DocPage
