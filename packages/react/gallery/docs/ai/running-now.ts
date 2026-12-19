// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2390,
  id: 'running-now',
  group: 'ai',
  cardHeight: 120,
  title: 'RunningNow 正在跑',
  summary:
    '标题栏或状态栏上的一颗胶囊，写「3 个在跑 · 2 个要你」（有要你的前面的点是 warn 色）；点开是任务清单，每行写进度环、标题、当前步与「第几 / 共几步」，一个图标钮：在跑的暂停、暂停的继续、要你的打开；点行本身也打开。行的次序不跟着状态变、行固定 52px；底下可选「打开任务」。很窄时胶囊只写数字（读屏名仍是全文）。弹层是我们的 Popover。功能参照 affectUI 的 Running Now（affectui.com/components/running-now，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['RunningNow', 'runningCounts'],
  propParts: [
    { part: 'RunningNow', note: '弹层开合受控或不受控（open / defaultOpen）；暂停、继续、打开都是给了回调才出钮。' },
    { part: 'runningCounts', note: '纯函数：各状态的个数。' },
  ],
  states: [
    '有要你的：胶囊前的点 warn 色，那一行进度环 warn 色、右上一个小点。',
    '没有任务：点是灰的，写 summary 给的空闲文字。',
    '完成：进度环 ok 色、满圈，没有钮。',
    '很窄（容器窄于 360px）：胶囊只写 short。',
  ],
  donts: [
    '不要把它当任务管理页：清单只是一眼看；全部任务给 onOpenAll。',
    '不要拿它看几个 Agent 的分工：用 AgentLanes。',
  ],
  composition:
    'RunningNow\n  button 胶囊（点 · 全文 · 数字版）\n  Popover（ul：每行 button（进度环 · 标题与当前步 · 步数）· 图标 Button）· 底栏 Button\n  播报',
  keys: [
    ['Enter / Space / ↓', '在胶囊上：打开清单并聚焦第一行'],
    ['↑ ↓', '行与行之间'],
    ['Home / End', '第一行 / 最后一行'],
    ['Tab', '这一行的钮，再到下一行'],
    ['Esc', '关上，焦点回胶囊'],
  ],
  guidance: {
    aliases: ['Running Now', 'Background tasks', 'Activity pill', '后台任务', '正在跑'],
    use: ['标题栏或状态栏上放一颗胶囊，告诉人后台有几个任务在跑、几个要他。'],
    avoid: ['完整的任务管理放到另一页，用 onOpenAll 过去。', '几个 Agent 的分工用 AgentLanes。'],
    a11y: [
      '胶囊的读屏名是完整摘要，带 aria-haspopup 与 aria-expanded（Popover 给）。',
      '每行读标题、状态、当前步与步数；图标钮的名字带任务标题。',
      '要你与完成的变化在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
