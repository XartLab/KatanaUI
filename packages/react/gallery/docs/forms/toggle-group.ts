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
  guidance: {
    aliases: [
      'Segmented control',
      'Toggle button group (MUI)',
      'ToggleButtonGroup (Salt)',
      '分段切换',
      'TradingView 周期切换',
    ],
    use: [
      'K 线周期、买卖方向、视图模式这类二到五项的互斥切换。',
      '设置页里少量选项并排摆开。',
      '2 到 5 个短选项、互斥、各有名字：用分段，选项一直看得见，不藏进下拉。例：下单面板的保证金模式（全仓 / 逐仓，改错代价大）（kubai Vibe Design Tips 020）。',
      '例外：下单面板的计量方式（按金额 / 数量 / 风险）保持下拉：它嵌在数量框的标签位里，一行放不下分段；切换会清空数量，藏在一次点击后面反而合适。',
      '尺寸用 size：md（默认，设置页：有边框、按钮 24 高）与 sm（工具条：无边框、选中块滑动）。原来叫 variant="default | sm"，体检认定那是尺寸，改名 size；variant 留一个版本（G1，2026-11-18）。',
    ],
    avoid: ['选项多于五个用 Select。', '切换页面内容用 Tabs。'],
    a11y: [
      '整组 role=group，每个按钮是 aria-pressed 的开关，读屏读「已按下 / 未按下」。',
      '键盘：Tab 只停在组里一个按钮上，方向键在按钮间走（UI SDK ToggleGroup，照 WAI-ARIA 的 toolbar 模式；以前每个按钮都是 Tab 停靠点，用户 2026-11-27 接受这个变化，#263），空格选中。',
      '整组的名字要传 aria-label；仅图标的按钮各自传 aria-label。',
      '禁用项读作「不可用」，仍可被读屏浏览到。',
    ],
  },
} satisfies DocPage
