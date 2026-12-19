// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3080,
  id: 'message-bubble',
  group: 'motion',
  cardHeight: 220,
  title: 'MessageBubble 消息气泡',
  summary:
    '对话气泡：圆角矩形加一条两段三次贝塞尔的尾巴，合成一条外轮廓，实色、玻璃（背景模糊 14px）、描边三种材质共用它。出现时从尾尖弹出——transform-origin 就在尾尖（盒外 7px、贴底），从 0.4 倍放大到原大（snappy 令牌曲线），不透明度先到（hover）；同一组里第 i 条晚 i 个 --stagger，写成动效描述经驱动层放，可定格、可审核。连续消息（first / middle / last）尾巴一侧挨着的圆角从 16 收到 4，只有最后一条带尾巴。',
  exports: ['MessageBubble'],
  propParts: [
    {
      part: 'MessageBubble',
      note: '其余属性透传给根 div。轮廓按实际尺寸量（ResizeObserver），没量到前退回 border-radius。',
    },
  ],
  states: [
    '弹出（data-appear）：挂上时播一次，换 key 重播；still 给定一帧（0–1）不播。',
    '分组：first 下角小、middle 上下角小、last 上角小且带尾巴、single 四角都是 16 且带尾巴；tail=false 不画尾巴。',
    '材质：solid 对方用 container-primary、自己用 actionable-bold；glass 半透明加模糊；outline 只描 1px 线（自己那侧是 --accent）。',
    '减少动态效果：直接出现，不弹。',
  ],
  donts: ['不要把很长的段落塞进一个气泡：最宽 36ch，长内容用卡片。', '玻璃材质不要放在纯色底上：看不出模糊，用实色。'],
  composition:
    'MessageBubble\n  div.k-bubble-fill（aria-hidden，clip-path 轮廓）\n  svg.k-bubble-line（aria-hidden，玻璃与描边）\n  div.k-bubble-body（children）',
  keys: [],
  guidance: {
    aliases: ['Chat bubble', 'iMessage bubble', 'vibedesign.tips 消息气泡'],
    use: [
      '对话、评论、AI 回复：对方 side=start，自己 side=end；同侧连续几条按 first / middle / last 排，只有最后一条带尾巴。',
      '组内传 index（0、1、2…）让弹出错峰；整段对话重播换 key。',
      '背后有图或纹理时用 glass，纯色底用 solid。',
    ],
    avoid: ['系统通知、状态提示不用气泡（用 Toast 或 Callout）。'],
    a11y: [
      '气泡是普通 div，读屏读里面的文字；谁说的要由外层（列表项的标签或可见的名字）交代。',
      '轮廓、描边都是 aria-hidden；弹出只动 scale 与 opacity，减少动态效果时不弹。',
    ],
  },
} satisfies DocPage
