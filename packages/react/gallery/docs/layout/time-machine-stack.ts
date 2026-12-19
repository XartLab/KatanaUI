// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2640,
  id: 'time-machine-stack',
  group: 'layout',
  cardHeight: 330,
  title: 'TimeMachineStack 时间机器叠层',
  summary:
    '一摞面板按深度排开，只有最前一张可读；滚轮、拖动、方向键往后翻，前一张飞过观众、后一张补上。回看策略版本史：最前是当前版本，往后是更早的。',
  exports: ['TimeMachineStack'],
  propParts: [{ part: 'TimeMachineStack' }],
  states: [
    '静止：最前一张完整，后面的缩小、上移、往后推。',
    '翻页：最前一张飞出，下一张升到最前；往回翻则从前面落下。',
    '到头：滚轮交还给页面。',
    '读屏：aria-live 播报位置。',
  ],
  donts: [
    '不要放需要同时对比的东西：只有最前一张可读（要对比用 ExpandableCards）。',
    '不要放超过几十项：每次只挂 visibleCount 张，但翻起来要很多下。',
  ],
  composition: 'TimeMachineStack\n  div role=listbox\n    motion.div role=option（一张面板）\n  div aria-live',
  keys: [
    ['↓ / ↑', '往后 / 往前翻一张'],
    ['Home / End', '到最前 / 最后一张'],
    ['滚轮 / 拖动', '翻页'],
  ],
  guidance: {
    aliases: ['Card stack', 'History stack', 'Version stack'],
    use: ['回看版本史：最前是当前，往后是更早；每次只读一张。'],
    avoid: ['要并排对比，用 expandable-cards 或表格。'],
    a11y: [
      'role=listbox，面板是 option，aria-activedescendant 指向最前一张；位置由 aria-live 播报（status 回调给文字）。',
      '键盘 ↑ ↓ Home End；到头时滚轮还给页面，不拦截。',
    ],
  },
} satisfies DocPage
