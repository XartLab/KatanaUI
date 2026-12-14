// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3450,
  id: 'sentiment-gauge',
  group: 'cn',
  cardHeight: 300,
  title: 'SentimentGauge 情绪温度',
  summary:
    '0–100 的读数加五档色带（冰点 / 低迷 / 中性 / 升温 / 高潮，各占 20 分），读数落在哪一档那一档全亮；色带下面是调用方写的口径说明（如「规则评分 · 未历史校准」）；再下面是今昨对比两列（涨停、跌停、封率、开板）。评分怎么算、口径、历史校准都不在包里：分数与说明由调用方给。冰点取跌色、高潮取涨色（跟 data-updown）。',
  exports: [
    'SentimentGauge',
    'sentimentLevel',
    'sentimentLevelRange',
    'sentimentLevelStates',
    'levelSegments',
    'levelShares',
    'sharesOfLevels',
    'wholePercents',
    'historyPercentile',
    'signedChange',
    'deltaText',
    'deltaTone',
    'changeStats',
    'SENTIMENT_EDGES',
    'SENTIMENT_RINGS',
    'PERCENTILE_MIN_SAMPLES',
  ],
  propParts: [
    {
      part: 'sentiment-levels（#433）',
      note: '纯函数，五档共用：sentimentLevelRange(档) 是 [from, to)；levelSegments(分数, 时间) 并出档位段（缺分数的天不出段）；levelShares / sharesOfLevels 近 N 天各档计数与整数占比（最大余数法，相加 100）；sentimentLevelStates(档名, 占比) 是 RegimeStrip 的五个状态；historyPercentile(值, 往日) 是 ≤ 它的往日占比取整、不足 20 天给 null（口径照 TSP pctRank）；changeStats 是平均与中位涨跌（停牌不计）。',
    },
    { part: 'SentimentGauge', note: '渲染一个 section，不透传别的属性。' },
    { part: 'SentimentPastDay', note: '往日一天：label（悬停写的日期）、score（0–100，null 不画）。' },
    { part: 'SentimentReadout', note: '一个小读数：id、label、value（写好的数）、可选 unit 与 tone（up / down）。' },
    {
      part: 'SentimentStats',
      note: '今日或昨日的四项：limitUp、limitDown、sealRate（百分数）、broken；各自是数或 { value, reason }。',
    },
    { part: 'sentimentLevel(score)', note: '纯函数：档位 0–4，每档 20 分；取不到是 null。' },
  ],
  states: [
    '小读数给了 previous / change（#433）：数下面一行 caption 写「昨日 x」与带号变化量，change.value 正涨色、负跌色、零与 null 不上色；变化量用 signedChange、deltaText 算（减号 U+2212，零不带号）。',
    '情绪雷达（#433）：RadarChart 传 level={sentimentLevel(总分)} 与 rings={SENTIMENT_RINGS}，多边形取色带同一档的颜色、刻度环就是档边 20 / 40 / 60 / 80 / 100；见 RadarChart 页。',
    '有评分：读数、档名、色带当前档全亮、标记落在分数位置。',
    '评分取不到：读数写「—」，不画标记、没有当前档，悬停写 reason，不写 0。',
    '给了 basis 才有口径说明；给了 today 或 yesterday 才有今昨对比，缺的格写「—」。',
    '给了 history：色带上方一行往日刻度，一天一根 1px，越早越淡（昨天全亮，往前 80% / 60% / 45% / 30%）；悬停写日期与分数，整行读屏读 historyLabel。',
    '给了 readouts：色带下面一排小读数（名字 caption、数 --text-title 15px、单位小字），tone 给涨跌色。',
    'hero 分量（EmphasisProvider value="hero"）：大读数 --text-display-dense 36px，档名 --text-title；standard 照旧 28px。',
    'framed={false}：不画自己的底色、描边与内距，放进 PanelFrame 时用。',
  ],
  donts: ['不要在包里算评分：口径与校准由调用方负责，basis 里写明。', '不要传色值：档的颜色是语义 token。'],
  composition:
    'SentimentGauge\n  读数 · 档名\n  往日刻度（history）\n  五档色带（含标记）\n  小读数（readouts）\n  口径说明\n  今昨对比表',
  keys: [],
} satisfies DocPage
