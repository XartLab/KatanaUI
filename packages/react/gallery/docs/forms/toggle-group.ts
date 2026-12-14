// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 70,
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
} satisfies DocPage
