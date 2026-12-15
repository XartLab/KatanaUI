// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3009,
  id: 'title-card',
  group: 'motion',
  cardHeight: 380,
  title: 'TitleCard 字卡',
  summary:
    '黑底字卡：明朝特粗压扁到 62%（TV 版标题卡），wide 拉宽到 1.45（剧场版）；英文副行用 Archivo 宽度 62% 的窄体全大写。card 有竖排话数、两行标题、底部英文，字号随卡宽（容器查询单位）走；header 是一行压扁的标题压一条线；wide 居中拉宽。',
  exports: ['TitleCard'],
  propParts: [
    {
      part: 'TitleCard',
    },
  ],
  states: [
    '入场（默认 enter）：每 4 帧（332ms）硬切一次：先只有竖排话数，再一行行标题，最后英文行；loop 放完停 36 帧再来。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    '卡宽变化：card 与 wide 的字号跟着卡宽等比（cqw）；header 是固定字号 64px。',
  ],
  donts: ['不要把压扁的明朝用在正文：只给标题与字卡。', '标题不要超过两行、每行不超过 6 个字：62% 压扁后仍很宽。'],
  composition: 'TitleCard\n  span.kicker（card，竖排）\n  div.title：span × 行\n  div.caption',
  keys: [],
  guidance: {
    aliases: ['title-card', 'EVA title card', 'Episode card', 'Mincho title', '字卡'],
    use: [
      '字体 --font-eva（Shippori Mincho B1 800；字体包 @katana-icons/fonts 的 eva 排法，仓库里还没接这个包），压扁 scaleX(.62)、字距 −0.06em；wide 是 scaleX(1.45)。',
      'card 4:3：标题 23.4cqw、行高 1.16，竖排话数 14.4cqw 压到 .78，英文 4cqw（canvas-reference 640 宽的卡量的）。',
      '英文副行 --font-eva-caps（Archivo）700、font-stretch 62%、+0.02em、全大写。',
      '字色 --k-monitor-title-foreground，底 --k-monitor-background。',
    ],
    avoid: ['用 CSS 压扁不另造字体：scaleX 不改排版宽度，压扁的那一行右边会留空，这是有意的。'],
    a11y: ['文字是真实文字，读屏照读；scaleX 只改外观。', '标题按页面结构要用标题元素时，在外面套 h1–h3。'],
  },
} satisfies DocPage
