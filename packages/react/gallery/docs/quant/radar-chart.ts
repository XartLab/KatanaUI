// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1690,
  id: 'radar-chart',
  group: 'quant',
  cardHeight: 1500,
  title: 'RadarChart 雷达图',
  summary:
    'N 根轴（至少 3 根）从正上方顺时针排，0 到 max 的多边形刻度环，一条读数多边形，可叠一条虚线对照多边形（昨日、N 日均值）。每根轴的名字下面直接写读数，不用悬停也读得出；悬停或方向键聚焦一根轴，轴线与顶点加亮、读数行写整句。中心插槽放调用方的内容（总分与档位）。缺数的轴画虚线、写「—」，多边形在它两边断开、不填色，不拿 0 充数。容器窄于 240px 或轴少于 3 根时改画条形读数。画法参照 tick-stock-panel 的 EmotionRadar（MIT），实现原创。',
  exports: ['RadarChart', 'radarHasValue', 'radarLabelAnchor', 'radarAngle', 'radarPoint', 'radarRatio', 'radarShape'],
  props: [
    {
      part: 'RadarChart',
      note: '文字全由 props 传。图是一个 role=group，每根轴一个带整句名的 role=img；窄格的条形读数每行带同一句（读屏可见）。',
      rows: [
        {
          name: 'level',
          type: '0 | 1 | 2 | 3 | 4 | null',
          desc: '#433 情绪雷达：多边形取 SentimentGauge 色带同一档的颜色，盖掉 tone；配 rings={SENTIMENT_RINGS}（20 / 40 / 60 / 80 / 100）让刻度环就是档边，中心放总分与档名，compare 叠昨日。',
        },
        {
          name: 'axes',
          type: 'RadarAxis[]',
          desc: '{ key, label, value }；value 为 null 是缺数。按顺序从正上方顺时针排。',
        },
        { name: 'label', type: 'string', desc: '整张图的读屏名。' },
        { name: 'max', type: 'number', default: '100', desc: '刻度上限，读数按 [0, max] 映射到半径，越界按边。' },
        {
          name: 'rings',
          type: 'number[]',
          default: 'max 的 25/50/75/100%',
          desc: '刻度环（值），沿正上方那根轴写刻度数。',
        },
        { name: 'compare', type: '{ label, values }', desc: '对照多边形：按轴的 key 取值，虚线、不填色。' },
        { name: 'seriesLabel', type: 'string', desc: '主多边形的名字；和 compare 都给了才出图例。' },
        {
          name: 'center',
          type: 'ReactNode',
          desc: '中心插槽（如总分与档位）；圆心下垫一块半透明底，窄格时放在条形上面。',
        },
        {
          name: 'tone',
          type: "'accent' | 'up' | 'down' | 'flat' | 'warn'",
          default: "'accent'",
          desc: '多边形的颜色（语义 token）。',
        },
        { name: 'formatValue', type: '(value) => string', default: '取整', desc: '读数与刻度怎么写。' },
        { name: 'missingText', type: 'string', default: "'—'", desc: '缺数的轴写什么。' },
        {
          name: 'describe',
          type: '(axis, compare) => string',
          desc: '一根轴的整句；默认「轴名 读数（对照名 读数）」。',
        },
        { name: 'idle', type: 'ReactNode', desc: '给了才有读数行：没有悬停与聚焦时写它。' },
        { name: 'note', type: 'ReactNode', desc: '图下一句说明（如为什么没叠对照）。' },
        {
          name: 'loading / error / emptyText',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约）；全部轴缺数算没数据。',
        },
        { name: 'actionLabels / tableLabel / tableHead', type: 'ChartViewProps', desc: '都给了才有表格视图钮。' },
      ],
    },
    {
      part: 'radarShape(values, max, cx, cy, r) / radarPoint / radarAngle / radarRatio / radarLabelAnchor',
      note: 'radarShape 全部有值时返回一个闭合多边形，有缺数时按环形顺序切成几段连续有值的折线（跨过末尾的那段不断开）。',
      rows: [],
    },
  ],
  states: [
    '全部有值：填色多边形（tone 色，16% 透明度）加 1.75 线宽描边。',
    '有缺数：缺的那根轴画虚线、轴名下写「—」，多边形断成几段折线、不填色。全缺算没数据，给了 emptyText 盖空态。',
    '对照：虚线（4 3）、中性墨色、不填色，画在主多边形下面。',
    '悬停或聚焦一根轴：轴线换十字线色、顶点从 2.75 放大到 4、轴名变亮，读数行写整句。',
    '轴名放不下时中间截断，全名在 <title> 与读屏名里。',
    '容器窄于 240px（推导：两侧轴名各约 56px 加最小半径 64 × 2）或轴少于 3 根：条形读数，一行「轴名 · 条 · 读数」，对照值是条上一道竖线。',
  ],
  donts: [
    '轴多于 8 根时轴名挤在一起，改用条形或表格。',
    '不同量纲的数别直接放一张雷达上：先归一到同一个 0–max（件不替你归一）。',
    '别拿面积比大小：雷达的面积随轴的顺序变，比的是各轴的读数。',
  ],
  composition:
    'RadarChart\n  图例 · ChartActions（给了才有）\n  中心插槽（HTML，叠在圆心）\n  svg role=group\n    刻度环 · 刻度数 · 轴线\n    对照多边形（虚线）· 主多边形 · 圆心底 · 顶点\n    g role=img（每根轴：命中扇形 · 轴名与读数）\n  条形读数（窄格）\n  output（读数行）· 说明 · 来源',
  keys: [
    ['→ / ↓', '下一根轴（顺时针，到头绕回）'],
    ['← / ↑', '上一根轴'],
    ['Home / End', '第一根 / 最后一根轴'],
  ],
  guidance: {
    aliases: ['Radar chart', 'Spider chart', 'Web chart', 'Star plot', '情绪雷达'],
    use: [
      '几个同为 0–100 的子分一起看（情绪的六个维度、策略的多项评分），中心写总分。',
      '跟昨日或 N 日均值比形状：对照多边形是虚线，不填色。',
    ],
    avoid: [
      '轴多于 8 根改用条形或表格。',
      '量纲不同的数先归一到同一个 0–max 再放。',
      '高频刷新的面不加过渡动画：数变了直接重画。',
    ],
    a11y: [
      '每根轴是一个带整句名的 role=img，方向键在轴间走，聚焦即读。',
      '读数直接写在轴名下，不靠悬停；缺数写「—」，多边形断开，不靠颜色区分。',
      '窄格的条形读数每行带同一句读屏文字；给了表格视图的标签就有表格视图。',
    ],
  },
} satisfies DocPage
