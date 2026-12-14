// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2710,
  id: 'gooey-popover',
  group: 'motion',
  cardHeight: 260,
  title: 'GooeyPopover 软糖弹出层',
  summary:
    '圆钮点开，一块「液体」从圆钮里长出来变成内容面板，收起时缩回去；SVG goo 滤镜只画形状，文字在滤镜上层不糊。装饰件：适用首页、营销页的小彩蛋式入口；交易主界面的弹层用 Popover。',
  exports: ['GooeyPopover'],
  propParts: [{ part: 'GooeyPopover' }],
  states: ['收起：一个圆钮。', '展开：形状从圆钮长到面板大小，内容在 57% 处淡入。', '点外面或按 Esc：缩回。'],
  donts: ['不要放进交易主界面：圆钮到面板的形变没有语义。', '不要放要填的长表单：面板靠点外面收起。'],
  composition:
    'GooeyPopover\n  svg（goo 滤镜）\n  div（滤镜层）\n  button（圆钮）\n  motion.div（面板）\n  div（隐藏镜像，量高度）',
  keys: [],
  guidance: {
    aliases: ['Gooey menu', 'Blob popover', 'Liquid popover'],
    use: ['首页或营销页里的小彩蛋式入口。'],
    avoid: ['交易主界面的弹层用 popover。'],
    a11y: [
      '圆钮是 button，带 aria-expanded，名字取自 triggerLabel；Esc 与点外面关闭。',
      'goo 滤镜层 aria-hidden，面板在滤镜上层，文字不糊。',
    ],
  },
} satisfies DocPage
