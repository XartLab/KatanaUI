// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2530,
  id: 'sequence-nav',
  group: 'layout',
  cardHeight: 200,
  title: 'SequenceNav 序列导航',
  summary:
    '「列表名 ‹ 第 n / N 只 ›」：在一串有序的东西里前后切（品种详情按自选此刻的顺序切上一只 / 下一只）。到头停住、那一边的钮变灰，不循环。caption 字号，钮 24 见方。搬自 KATANAview #2722。',
  exports: ['SequenceNav', 'sequenceAt'],
  propParts: [
    {
      part: 'SequenceNav',
      note: '件只管第几个（从 1 数）、一共几个，onChange 给新位置，调用方换成自己的东西。文字全在 labels：count(position, total) 写计数，position 为 null 表示当前这只不在序列里。快捷键（如 [ 与 ]）由调用方接，提示文字放 labels.previousHint / nextHint。',
    },
    { part: 'sequenceAt', note: '位置在 1..total 里就原样返回，否则（含空序列、小数）是 null。' },
  ],
  states: [
    '中间：两个钮都能点，计数是主墨色、等宽数字。',
    '第一只：上一只变灰（35% 不透明度、不响应指针），仍能聚焦，焦点不会掉；最后一只同理。',
    '只有一只、空序列、位置越界：两个钮都变灰，计数写 labels.count(null, total)。',
    '列表名放不下时省略号截断，悬停看全名（title）。',
    '计数格按「位置与总数同位数」的最宽写法预留宽度（隐形叠一份 count(total, total)）：从 9 到 10、99 到 100，钮的位置不动，连点不落空。',
  ],
  donts: [
    '不要首尾循环：到头停住，用户看得出已经到底。',
    '要列页码、跳到任意页的用 Pagination。',
    '不要给计数加动效：连按时它每下都变。',
  ],
  composition:
    'SequenceNav（nav）\n  列表名（span，可选）\n  Button（上一只）\n  计数（span，aria-live=polite）\n  Button（下一只）',
  keys: [
    ['Tab', '走到上一只、下一只'],
    ['Enter / Space', '切到上一只或下一只；到头的钮按了不动'],
  ],
  guidance: {
    aliases: ['Previous / next', 'Stepper nav', 'Record navigator', 'Pager', '上一只下一只'],
    use: [
      '在一串有序的东西里一个一个往前往后看：品种详情按自选此刻的顺序（排序、筛选之后）切上一只 / 下一只，复盘按交易日切。',
      '放在面板头上一条细行：左边列表名（放不下省略），右边「‹ 第 n / N 只 ›」；文字全由 labels 给，计数怎么写由调用方定。',
      '计数宽度按总数的位数预留，从 9 到 10 钮不跳；count 的写法里位置与总数要都用数字，件才量得准。',
      '快捷键（KATANAview 用 [ 与 ]，方向键留给滚动）由调用方在自己那一格里接，提示文字写进 previousHint / nextHint。',
    ],
    avoid: ['要看见页码、跳到任意一页的，用 pagination。', '切并列视图用 tabs。'],
    a11y: [
      'nav 的读屏名由 labels.nav 给（「在「自选」里切换品种」）；两个钮的读屏名是 labels.previous / next。',
      '到头的钮是 aria-disabled 不是 disabled：键盘连按到最后一只时焦点留在钮上，不掉到页面开头；按了不动。',
      '计数是 aria-live="polite"：切过去以后读屏读一遍「第 4 / 48 只」。',
      '钮 24 见方，满足 WCAG 2.5.8 的最小点按区。',
    ],
  },
} satisfies DocPage
