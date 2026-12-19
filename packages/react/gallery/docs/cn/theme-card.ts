// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3420,
  id: 'theme-card',
  group: 'cn',
  cardHeight: 360,
  title: 'ThemeCard 题材卡',
  summary:
    '卡头是序号、题材名与两枚小胶囊（几只涨停、最高几板），一行催化（省略号截断，悬停看全文与来源），成员表（涨停时间、名称、连板徽标），卡脚「查看 n 只涨停」。ThemeCards 把多张卡横排；按涨停家数 / 时间 / 连板 / 涨幅排，由调用方排。可选中（卡头是按钮，选中的卡描边）、可带题材成交额条与成员分时迷你线（#277）。信息结构取自复盘吧的题材异动与寻龙看盘的最强题材卡，样子是 Graphite 的。',
  exports: ['ThemeCard', 'ThemeCards', 'themeCardFigures', 'amountBarPercent'],
  propParts: [
    { part: 'ThemeCard', note: '渲染一个 section；卡头、成员行与卡脚在给了回调时才是按钮。' },
    { part: 'ThemeCards', note: '横排的容器：一行排不下就横向滚动，卡最窄 220px，有空就均分。' },
    {
      part: 'ThemeCardData',
      note: '题材 key、name、members，可选 limitUpCount、highestBoard、catalyst、catalystReason、amount。firstBoardCount 和 brokenCount 单独传入，省略隐藏，null 写 —，零照写。',
    },
    {
      part: 'ThemeMember',
      note: '成员可带 spark、time（首封）、lastSeal（末封）、openCount、sealAmount（元）和 reason。悬停或聚焦成员读详情，Enter 仍触发原选择按钮。',
    },
    {
      part: 'amountBarPercent(amount, share)',
      note: '纯函数：成交额条画多长（0 到 100）；没有成交额是 0，没给占比画满。',
    },
    {
      part: 'themeCardFigures(theme)',
      note: '纯函数：涨停家数（不给就数成员）与最高板（两板以下是 null，不画胶囊）。',
    },
  ],
  states: [
    '催化有内容：一行省略号；悬停或聚焦 300ms 出悬停卡（#434）：全文、来源（ThemeCatalyst.href 给了就是新标签页打开的链接）与时刻（time）；读屏在原位就读到全文与来源。没有：写「—」，悬停写原因。',
    '涨停家数取不到（null）：胶囊与卡脚写「—」，不写 0。',
    '最高板不到两板：不画「n板」胶囊。',
    '没有成员：写「暂无涨停成员」。',
    '给了 onOpen：卡脚是按钮；给了 onSelectMember：成员行是按钮，可 Tab、Enter。',
    '给了 onSelect：卡头（序号与题材名）是按钮，aria-pressed 跟 selected；选中的卡 data-selected，边换成粗一档的容器边、底色用可选件的选中色，120ms 过渡。再点选中的卡也回调，取消选中由调用方定。',
    '给了 amount：卡头下一行「成交 x亿」加一根 2px 的条，条长 = 这张卡 ÷ 这一排里最大的（ThemeCards 算）；null 写「成交 —」，条是空的；不给不画这一行。',
    '这张卡里有成员给了 spark：成员行多一列 44×16 的迷你线，线色跟头尾涨跌；没给或不到两个点的那一格写「—」。',
  ],
  donts: ['不要在包里排序：多张卡的次序由调用方给。', '不要传色值或固定卡宽：卡宽跟容器走。'],
  composition:
    'ThemeCards\n  ThemeCard\n    卡头（序号 · 题材名 · 涨停数 · 最高板）\n    成交额（字 · 条）\n    催化\n    成员行（时间 · 名称 · Sparkline · StreakBadge）\n    卡脚',
  keys: [
    ['Tab', '到卡头、成员行与卡脚按钮（给了回调时）'],
    ['Enter / Space', '触发'],
  ],
} satisfies DocPage
