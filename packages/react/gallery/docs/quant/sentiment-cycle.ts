// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 400,
  id: 'sentiment-cycle',
  group: 'quant',
  cardHeight: 380,
  title: 'SentimentCycle 情绪周期读数（A 股）',
  summary:
    '开盘啦「市场情绪」对照（#11）：左上大号情绪分（28px 600 无衬线、tabular-nums）与昨日差（涨跌 tone）、当前阶段（语气色方块 + 名字）；右上 0–100 刻度仪表（Meter gauge，语气取当前阶段的 tone）；中间近 N 日走势线（ink 主色 1.5px，50 分处一根虚中线），线下叠阶段带与图例（RegimeStrip，阶段色取状态语气 --k-status-*：Graphite 的油画颜料信号色，不用偏艳的类别色；今天的阶段标「当前」）；底下一排小线图（SmallMultiples，同步十字线，每项自己的写法，线与值都是中性前景色，不用品牌橙）。A 股面板在根上设 data-updown="cn"，文档站这一组的演示与组件截图都按 cn（红涨绿跌）。情绪分、阶段的划分与阈值都由调用方算好传，件里不带口径。',
  exports: ['SentimentCycle', 'stageStats'],
  propParts: [
    {
      part: 'SentimentCycle',
      note: '数据形状 SentimentDay、SentimentStage、SentimentMetric 见类型；文字全在 labels。',
    },
  ],
  states: [
    'stats（#433，TSP E06 / E07）：阶段名下一行 caption 写 labels.streak（本段第几天）、labels.average（窗口里这阶段几段、平均与最长段长）、本段比平均长时警示色的 labels.overAverage、labels.next 后列往常之后转去的前三个阶段与比例；阶段带图例每项写这阶段占的天数比例（整数，相加 100）。六个阶段与每天落在哪个由调用方判，件不带规则（stageStats）。',
    '图表契约（#291）：走势线可扫读（悬停或 ←→，提示框写日期、情绪分、阶段）；走势线、阶段带与下面那排小线图共用一个十字线（件内自带一个联动组），给了 linkGroup 与 times 就入那个组跟别的图联动，组外的图带来的时刻在走势区左上角写读数。',
    'thresholds 叠在走势线上（如冰点 0–20、过热 80–100 的区间带），中线 50 照旧；情绪分为 NaN 的那天线断开、孤点补圆点。三种状态盖在整块上；不给 emptyText 时没有天照旧写 labels.empty。走势区默认固定高 64px，变矮三档不适用。',
    'fill：放进定高的格子（看板、工作台面板）时传 fill，整块撑满父容器的高，走势区吃掉读数与小线图以外的高（不低于 64px，viewBox 跟着量出来的高走，线宽与阈值文字不拉伸），小线图从 32px 长到 48px；不传照旧是 64px 的小组件。',
    '默认：读数、仪表、走势、阶段带、分项五块都在；分项不传就不画那一排。',
    '昨日差：涨取 --k-tone-up、跌取 --k-tone-down（根上 data-updown="cn" 时红涨绿跌），取整后为 0 不着色；不够两天写「—」。',
    '分项小线图的线与值统一主文字色：涨停数、亏钱数这类不是涨跌，不按序列方向着色，线也不用 SmallMultiples 默认的 series-1 橙（#50：橙只给焦点角括号）。',
    '选阶段：给了 onStageSelect，图例每项是开关，选中后带上别的阶段降到 25% 不透明。',
    '空：days 为空数组时只画一行空态文字。',
  ],
  donts: [
    '不要在件里算情绪分或判阶段；口径由调用方定并写明依据（[T] 的 75/25 是第三方示例，不能当口径）。',
    '阶段色只用状态语气（neutral / ok / warn / danger），不用类别色，也不用涨跌色表示「好坏」（cn 下涨跌色会对调，状态色不会）。',
    '情绪分按 0 到 100 传：仪表刻度固定 0 / 25 / 50 / 75 / 100。',
  ],
  composition:
    'SentimentCycle\n  读数（role=status）：名字 | 情绪分 + 昨日差 | 阶段\n  Meter（gauge）\n  走势：标题与起止日 | 折线 + 末点 | RegimeStrip（带 + 图例）\n  SmallMultiples（分项）',
  keys: [['← / →', '在分项小线图上逐日扫读（SmallMultiples）']],
  guidance: {
    aliases: ['情绪温度', 'Market sentiment', 'Sentiment cycle', '赚钱效应'],
    use: [
      'A 股盘中、复盘看当日情绪分与近 20 日处在周期的哪一段。',
      '分项（涨停数、连板高度、亏钱数、封板率）一起看，十字线同步对日。',
      'A 股面板在根上设 data-updown="cn"：昨日差红涨绿跌。',
      '阶段语气按演示的划分：冰点 neutral（灰）、修复 warn（镉黄）、发酵 ok（铬绿）、高潮 danger（玫瑰茜红，过热即风险）；口径与划分由调用方定。',
      '分项小线图与主走势线一样用主文字色，不用 series-1 橙。',
    ],
    avoid: ['只看一个读数用 meter 或 lcd。', '状态模型的长历史用 regime-strip 叠在净值图下。'],
    a11y: [
      '读数块是 role="status"，分数与阶段名都是文字。',
      '阶段不只靠颜色：图例写名字，今天的阶段标「当前」。',
      '仪表是 role="meter"，有 aria-valuenow 与 aria-valuetext。',
    ],
  },
} satisfies DocPage
