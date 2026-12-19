// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2590,
  id: 'rich-popover',
  group: 'overlays',
  cardHeight: 200,
  title: 'RichPopover 富提示',
  summary:
    '点触发器弹出的一张小卡：标题（可带外链）、一段说明、一枚元信息小标和一个主动作，带小尖角；入场是模糊加缩放一起收敛。品种悬停预览用 HoverCard，需要带动作、要点开的用它。',
  exports: ['RichPopover'],
  propParts: [{ part: 'RichPopover' }],
  states: [
    '关闭：只有触发器。',
    '打开：卡从触发处收敛进场，指向触发器的尖角。',
    '没有 actionLabel：不画主动作；没有 meta：左边留空。',
  ],
  donts: [
    '不要放表单：它是预览卡加一个动作。',
    '不要用它代替 Tooltip：一句话的提示用 Tooltip。',
    '不要放需要读屏读到的唯一信息：重要信息在页面里另有一份。',
  ],
  composition:
    'RichPopover\n  Radix Popover.Root\n    Popover.Trigger（你的元素）\n    Popover.Content\n      标题 · 说明 · meta · Button\n      Popover.Arrow',
  keys: [
    ['Enter / Space', '在触发器上打开'],
    ['Esc', '关闭'],
  ],
  guidance: {
    aliases: ['Rich tooltip', 'Info card', 'Preview popover'],
    use: ['点一个品种代码，弹出名称、一句说明、财报时间和「打开图表」。', '需要一个主动作的轻量卡片。'],
    avoid: ['只读的悬停预览用 hover-card。', '一句话提示用 tooltip。', '要填表单用 popover 或 dialog。'],
    a11y: ['基于 Radix Popover：触发器带 aria-expanded，Esc 关闭并回到触发器。', '外链图标的读屏名由 hrefLabel 给。'],
  },
} satisfies DocPage
