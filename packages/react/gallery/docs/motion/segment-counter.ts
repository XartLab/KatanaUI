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
  guidance: {
    aliases: ['segment-counter', 'Seven segment', 'Fourteen segment', 'LED digits', 'Split-flap counter'],
    use: [
      '计数、计时、短代号：七段画数字、- _ : .；十四段再加 A–Z 与 + / *。',
      '七段字宽 0.63、段厚 0.2、前倾 tan 10° = 0.176、缝 0.025、字距 0.04（type.ef-segment-counter）；没亮的段透明度 0.08。',
      '变值只切差异段：8→9 只灭 e 一段。cut 同一帧切完；sequential 第 i 个差异段晚 i × --stagger（30ms）。',
      '百叶 slats 13 条、每条挡 0.35，是终末地计数器的样子；默认不加。',
      'EVA 读数预设（#488，design-pipeline 模板库 type.eva-segment-readout 量的）：shape="lcd" 灰底（--k-monitor-lcd-background）黑段，字宽 0.55、竖段 0.138、横段 0.102、字距 0.087、前倾 0.75°；shape="emissive" 黑底绿段（--k-monitor-emissive-foreground），字宽 0.82、字距 0.37。原片没量到光晕，不加。',
    ],
    avoid: ['不做连续插值的滚动数字：要滚动用 RollingText。', '每秒变几次的值用 cut，不用 sequential。'],
    a11y: [
      '读屏读 sr-only 里的真实文字；live="polite" 时变值会播报，默认不播。',
      '段是 aria-hidden 的 svg；颜色是 currentColor，跟字色走。',
      '减少动态效果时 --stagger 为 0，sequential 也同一帧切完。',
    ],
  },
} satisfies DocPage
