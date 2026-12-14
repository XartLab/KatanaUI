// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3770,
  id: 'funding-rate',
  group: 'blocks',
  cardHeight: 360,
  title: 'FundingRate 资金费率',
  summary:
    '账户四件之一（#104）：当前费率（带符号、正负着色，旁边写谁付谁）、预测费率、下次结算倒计时（HH:MM:SS，到点写 labels.due）、历史费率小柱状图（零线居中，按历史最大绝对值归一，悬停出时间与费率）。结算时间由调用方传，件里只算倒计时；now 可注入，不传就每秒读一次系统时钟。费率是百分数。',
  exports: ['FundingRate', 'countdownTo', 'formatCountdown', 'formatRate', 'fundingBars', 'rateTone'],
  propParts: [
    { part: 'FundingRate', note: '费率与历史点都是百分数；nextSettlement 与 now 是毫秒时间戳。' },
    { part: 'countdownTo', note: '纯函数：到结算还剩多少，过点给 0。' },
    { part: 'formatCountdown', note: '纯函数：写成 HH:MM:SS。' },
    { part: 'formatRate', note: '纯函数：费率写成带符号的百分数。' },
    { part: 'fundingBars', note: '纯函数：历史柱归一高度。' },
    { part: 'rateTone', note: '纯函数：费率方向。' },
  ],
  states: [
    '图表契约（#291）：历史小图改画在 viewBox 里，柱宽占一格的 80%，宽随柱数（每格约 30px，至少按 8 格算），最多撑满卡片。三种状态只盖小图，上面三个读数照常；小图矮于 90px 时盖层只写一行标题与行内重试钮。',
    'thresholds：零线常在；极值线、交易所上限画成点阈值（虚线，悬停变实线，右端写数值），可见范围外的在上下沿留带三角的记号、不撑大纵轴。默认 56px 高只放得下一个数值字，要标两条以上把 historyHeight 加到 90px 以上。',
    '缺数据：history 里 rate 为 null（或 NaN）的那次结算留空格，不挤掉、不连。悬停或 ←→ 出 LcdTooltip（formatTime 给了写时间，否则用 labels.bar）；linkGroup：别的图在走时画线并在左上角写那一刻的费率。annotations 挂在小图下，横轴首末各外扩半格，圆点落在柱的正中。',
    '正费率涨色、负费率跌色、零不着色；旁边的文字写谁付谁。',
    '倒计时每秒走一格；传了 now 就不走；到点后写 00:00:00 与 labels.due。',
    '没有预测费率写「—」；没有历史不画小柱图。',
  ],
  donts: [
    '不要在件里读交易所结算时间表：由调用方算好传。',
    '不要拿历史柱高度当绝对值比较：它按这段历史归一，悬停才是真值。',
  ],
  composition: 'FundingRate\n  Lcd × 3\n  历史小柱状图',
  keys: [],
  guidance: {
    aliases: ['Funding', 'Perpetual funding', '资金费', '永续费率'],
    use: ['永续合约的当前费率、预测费率与下次结算倒计时。', '回放或测试时传 now 固定时钟。'],
    avoid: ['不要在件里读结算时间表，nextSettlement 由调用方传。', '历史柱按这段历史归一，不当绝对值比较。'],
    a11y: ['费率正负靠符号与文字，不只靠颜色。', '倒计时不做 aria-live 播报，避免每秒打扰。'],
  },
} satisfies DocPage
