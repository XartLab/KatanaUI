// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 100,
  id: 'tooltip',
  group: 'overlays',
  cardHeight: 152,
  title: 'Tooltip 提示',
  summary: '悬停或聚焦时出现的短说明，从触发处轻升；悬停停 500ms 才出，出了以后 400ms 内移到邻居立即出。',
  exports: ['Tooltip', 'TooltipContent', 'TooltipProvider', 'TooltipTrigger', 'tooltipContentClass'],
  propParts: [
    {
      part: 'TooltipProvider',
      note: '悬停时间在这里统一：delayDuration 默认 500，skipDelayDuration 默认 400（导出为 TOOLTIP_DELAY_MS、TOOLTIP_SKIP_MS）；其余属性透传给 Radix Tooltip.Provider。',
    },
    { part: 'Tooltip', note: '其余属性透传给 Radix Tooltip.Root。' },
    { part: 'TooltipTrigger', note: '其余属性透传给 Radix Tooltip.Trigger。用 asChild 套在按钮上。' },
    { part: 'TooltipContent', note: '其余属性透传给 Radix Tooltip.Content。' },
    { part: 'tooltipContentClass', note: '提示的皮肤类名，应用里自己定位的提示（图表悬停）借它长一个样。' },
  ],
  states: [
    '触发器静止；悬停停满 500ms 浮出提示；聚焦立即浮出。',
    '出过提示以后 400ms 内移到邻居：立即出、原地换字；离开超过 400ms 再进，重新等 500ms。按下触发器就收，指针离开前不再出。',
    '浮出：最深底 + 1px 分隔线色边 + --k-overlay-tooltip-shadow，没有小箭头。',
    '内容里有键帽（.k-kbd）：压成实心浅色块，字用最深底色。',
    '移开或 Esc：直接消失，不播退场动画（#1849）。',
  ],
  donts: ['提示里不放可点的东西，要放用 Popover。', '重要的信息不要只放在提示里。'],
  composition: 'TooltipProvider\n  Tooltip\n    TooltipTrigger\n    TooltipContent',
  keys: [
    ['Tab', '聚焦触发器时出现'],
    ['Esc', '收起'],
  ],
  guidance: {
    aliases: ['Tip', 'Hint', 'Title attribute', 'Popup label'],
    use: ['给图标按钮补一句名字或快捷键。', '解释一个缩写、截断的文字。'],
    avoid: ['里面要放链接或按钮用 popover。', '想补充一小块信息用 hover-card。', '必须读到的内容直接写在页面上。'],
    a11y: [
      'UI SDK Tooltip（#263 从 Radix 换来），浮层是 role=tooltip，触发器靠 aria-describedby 指向它。',
      '聚焦触发器也会出现，不等延迟。',
      '悬停停 500ms 才出；出了以后 400ms 内移到邻居立即出、原地换字；离开超过 400ms 再进，重新等 500ms。按下触发器就收。首个延迟在 TooltipProvider（TOOLTIP_DELAY_MS），件里不另写；「邻居立即出」的时长由 UI SDK 自己管（skipDelayDuration 只留名字，不再起作用）。出处：kubai Vibe Design Tips 025。',
      '触屏没有悬停，别只放在这里；本库是桌面工作台，没有触屏方案。',
      '离触发器 8px、离视窗四边与吸顶 / 吸底栏 ≥ 16px；打开时按偏好 side → 对面 → 两个侧轴选第一个放得下的（都放不下选可见面积最大的），偏了的沿边平移。arrow 打开后平移时箭头仍对准触发器中心（浮层避让，照 vibedesign 026，见「设计决策 · 浮层避让」）。',
    ],
  },
} satisfies DocPage
