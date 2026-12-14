// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3130,
  id: 'icon-motion-card',
  group: 'motion',
  cardHeight: 220,
  title: 'IconMotionCard 图标动效卡',
  summary:
    '一张可选的工具卡，图标由调用方给（任意描边 SVG）。挂上时、悬停或聚焦时图标描边绘入：每条几何的 stroke-dasharray = getTotalLength()，dashoffset 从长度降到 0，gentle 令牌曲线，第 i 条晚 0.25 段；写成动效描述经驱动层（GSAP）放，可定格、可审核。点一下切换选中（aria-pressed）：描边换 --accent、底换 selectable-selected、右上角出勾（--dur-hover 淡入、snappy 放大）。outline、solid、ghost 三种底；draw 选 mount / hover / both / none。按下走 k-press-flat。',
  exports: ['IconMotionCard'],
  propParts: [
    { part: 'IconMotionCard', note: '根是 button（type=button）；selected 受控，或 defaultSelected 不受控。' },
  ],
  states: [
    '绘入（data-draw=run）：先瞬间藏起再画，错峰 0.25 段。',
    '悬停：底提亮、边变 --line-200，draw 含 hover 时重画一遍。',
    '选中（aria-pressed=true）：--accent 边、图标变强调色、角标出现。',
    '减少动态效果：不绘入，图标直接画完。',
  ],
  donts: [
    '图标要是描边的：纯填充的图标没有描边可画，只会直接出现。',
    '不要一屏放几十张都在 hover 时重画：扫过去满屏在动。',
  ],
  composition:
    'IconMotionCard（button[aria-pressed]）\n  span.k-icon-card-icon（aria-hidden，icon）\n  span.k-icon-card-text\n    span.k-icon-card-label\n    span.k-icon-card-desc\n  svg.k-icon-card-check（aria-hidden）',
  keys: [
    ['Enter', '切换选中'],
    ['Space', '切换选中'],
  ],
  guidance: {
    aliases: ['Icon card', 'Tool card', 'IconMCP card', 'designeer.xyz Dash IconMCP'],
    use: [
      '工具箱、模板、集成这类「从几项里挑一项」的卡片网格；单选时由外层管 selected。',
      '图标用描边风格（lucide 之类），1.5–2px 线宽绘入最清楚。',
    ],
    avoid: ['导航菜单项不用（用 SideNav）；只要一个图标按钮时用 Button size=icon。'],
    a11y: [
      '根是 button，aria-pressed 表示选中；读屏名是标题加说明，图标 aria-hidden。',
      '聚焦时和悬停一样重画；减少动态效果时不绘入。',
    ],
  },
} satisfies DocPage
