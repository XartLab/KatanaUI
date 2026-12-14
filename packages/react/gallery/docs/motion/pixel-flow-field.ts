// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3230,
  id: 'pixel-flow-field',
  group: 'motion',
  cardHeight: 280,
  title: 'PixelFlowField 像素流场',
  summary:
    'canvas 上一片方、圆或十字的像素格随流场漂，格子取样一个词或一张图：被覆盖的格子亮、强调色、墨色三档，指针划过会推开格子，scatter 加一就把字炸开再聚拢。适用连接中、加载中的占位页；只当底。字在画布里，要读的内容另外放文字。',
  exports: ['PixelFlowField'],
  propParts: [{ part: 'PixelFlowField' }],
  states: [
    '运行：屏内且标签页可见时每帧画；格数封顶 1.4 万。',
    'scatter 变化：格子重新随机散开再聚回。',
    '暂停或屏外：停在当前帧。',
    'canvas 不可用：CSS 点阵。',
  ],
  donts: [
    '不要用它显示要读的字：画布里的字不能被读屏读到、也不能复制。',
    'src 的图要允许跨域读取，读不了就退回 text。',
  ],
  composition: 'PixelFlowField\n  div（aria-hidden）\n    canvas\n  div（children）',
  keys: [],
  guidance: {
    aliases: ['pixel-flow-field', 'Pixel text', 'Dot matrix background'],
    use: [
      '连接中、加载中的占位页：一个词（text）或一张图（src）化成会流动的像素。',
      '点「重播」同款的 scatter 加一，字炸开再聚拢。',
    ],
    avoid: ['不要用它显示要读的字：画布里的字读不到也复制不了。'],
    a11y: ['整层 aria-hidden：词本身要在页面上另有真文字。', '屏外停；paused 定格。'],
  },
} satisfies DocPage
