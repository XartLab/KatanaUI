// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3000,
  id: 'segment-counter',
  group: 'motion',
  cardHeight: 220,
  title: 'SegmentCounter 段码计数',
  summary:
    '七段或十四段数码，不用字体：每段是一个多边形，前倾 tan 10°（0.176），没亮的段留 0.08 的淡影，可加横向百叶。值变了只切换亮灭不同的段：cut 同一帧切完，sequential 按 --stagger（30ms）一段一段切；不做连续插值。十四段多了 A–Z 与 + / *。',
  exports: ['SegmentCounter'],
  propParts: [{ part: 'SegmentCounter', note: '读屏读真实文字（sr-only，live 可设 polite）；svg 是 aria-hidden。' }],
  states: [
    '静止：亮段不透明，暗段透明度 ghost。',
    '变值（cut）：差异段同一帧切换，其余段不动。',
    '变值（sequential）：第 i 个差异段晚 i × 30ms 切换；减少动态效果时 --stagger 为 0，同一帧切完。',
    '画不出的字符：那一格全暗。',
  ],
  donts: [
    '不要用它显示长句：十四段的字母只适合短代号。',
    '每秒变好几次的值不要用 sequential：一轮还没切完下一轮就来了。',
  ],
  composition: 'SegmentCounter\n  span.sr-only（aria-live 可选）\n  svg（aria-hidden）\n    path.k-seg × 段数',
  keys: [],
} satisfies DocPage
