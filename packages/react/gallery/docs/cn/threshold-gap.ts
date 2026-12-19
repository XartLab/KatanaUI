// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3550,
  id: 'threshold-gap',
  group: 'cn',
  cardHeight: 300,
  title: 'ThresholdGap 异动阈值差读数',
  summary:
    '一只票一行：上面是 Meter 的条（累计偏离值的绝对值对阈值，阈值是硬限红线、预警线是琥珀细线，越线条跟着变色），名字后面跟偏离口径的小字；下面是档位标签（监控中 / 临近 / 已触发 / 监管期结束）与「差 0.04%」「超出 1.20%」，末尾可放一句备注（监管期到哪天）。功能参照开盘啦「异动提醒」：列表显示离阈值差多少、已触发、监管期结束分开标。阈值与预警线是交易所规则与调用方的口径，包里不带；偏离值由调用方算好（百分点，可正可负，按绝对值比）。',
  exports: ['ThresholdGap', 'thresholdGap', 'thresholdState'],
  propParts: [
    { part: 'ThresholdGap', note: '渲染一个 div：Meter（role=meter）加底行。' },
    { part: 'thresholdGap(value, threshold)', note: '纯函数：阈值 − |偏离值|；正数是还差，负数是超出。排序用它。' },
    { part: 'thresholdState(value, threshold, warnAt, ended)', note: '纯函数：档位；偏离值取不到返回 null。' },
  ],
  states: [
    '监控中：条是中性灰，写「差 x%」。',
    '临近（达到预警线）：条与「差 x%」转琥珀，标签「临近」。',
    '已触发（达到阈值）：条转红，写「超出 x%」。',
    '监管期结束（ended）：不再按线变色，阈值只留一根刻度，标签描边。',
    '偏离值取不到：写「暂无数据」，不出档位标签。',
  ],
  donts: ['不要在包里写死阈值：各板块规则不同，由调用方传。', '不要用它显示涨跌幅本身：它只说离规则阈值还差多少。'],
  composition:
    'ThresholdGap\n  Meter（名字 · 偏离口径 · 偏离值，阈值红线 · 预警线）\n  底行（档位 Tag · 差 x% / 超出 x% · 备注）',
  keys: [],
  guidance: {
    aliases: ['异动提醒', '异常波动', '偏离值', 'Abnormal fluctuation', 'Threshold gap'],
    use: [
      '盯可能触发异常波动的票：离阈值还差多少、到了预警线没有、触发后监管期结束没有。',
      '一只票一行，多只票按 thresholdGap 从小到大排，最近触发的在上面。',
    ],
    avoid: ['不要在包里写死阈值：各板块规则不同，由调用方传。', '涨跌幅本身用 ChangeText。'],
    a11y: [
      '条是 Meter（role=meter），读屏值写偏离值，后面接「阈值 x%」「预警线 x%」。',
      '档位是文字标签，不只靠颜色；「差 x%」「超出 x%」也是文字。',
    ],
  },
} satisfies DocPage
