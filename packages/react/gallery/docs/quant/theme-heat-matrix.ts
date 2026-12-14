// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 410,
  id: 'theme-heat-matrix',
  group: 'quant',
  cardHeight: 300,
  title: 'ThemeHeatMatrix 题材热度矩阵（A 股）',
  summary:
    '开盘啦「题材库 / 板块强度」对照（#11）：行是题材、列是近 5 到 10 个交易日（最新一列的日期主文字色），格内大字写涨停只数、右上角 9px 写当日名次；底色是五档（分档与 CalendarHeatmap 换手视图同一条规则：档位 = ⌊只数 / 全表最大 × 5⌋，封顶 4），颜色是主文字色 10% / 20% / 34% / 52% / 74% 混透明的中性浓度，不用品牌橙（#50：橙只给焦点角括号；tokens 里的 seq-* 是橙系，没有不含橙的顺序档），0 只与没有数据不着色。表格手感照 TradingView 列表：28px 格高、2px 格距、tabular-nums。题材次序、只数、名次都由调用方给，件不排序、不算热度。',
  exports: ['ThemeHeatMatrix'],
  propParts: [
    {
      part: 'ThemeHeatMatrix',
      note: '一行是 ThemeHeatRow { id, name, cells }，cells 跟 dates 一一对应，没有数据给 null。',
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在矩阵的位置上；色例换成共用色标图例（五档顺序，最少 · 一半 · 最多的只数，两端仍是「少 / 多」）；题材名放不下出省略号、悬停出全名；件宽不到 480px 时不画角上的名次（读屏名里仍有）。',
    '字色按档换：0–2 档主文字色，3–4 档（浅灰底）换深色字（selectable-bold-foreground-selected），Graphite 与 Console 都过 4.5:1。',
    '悬停：格子内描 1px 分隔粗线；选中：内描 1px 主文字色；键盘焦点：外描 1px，偏移 1px。',
    '没有数据的格不写字，读屏读调用方写的「没有数据」句子。',
    '空：rows 或 dates 为空时画空态文字。',
  ],
  donts: [
    '不要用涨跌色或品牌橙给只数上底色：大小用中性浓度，涨跌色只给方向，橙只给焦点。',
    '不要把名次当只数排序依据塞进件里，次序由调用方定。',
  ],
  composition:
    'ThemeHeatMatrix\n  grid\n    列头行：题材 | 日期 × N\n    行：题材名（rowheader）| 格 × N（只数 + 名次）\n  图例：少 | 五档 | 多',
  keys: [
    ['← → ↑ ↓', '在格子间移动'],
    ['Home / End', '到这一行的第一天 / 最新一天'],
    ['Enter / Space', '选中当前格（onSelect）'],
  ],
  guidance: {
    aliases: ['题材轮动', 'Theme heatmap', 'Sector rotation matrix', '板块热度'],
    use: [
      '复盘看近一到两周哪些题材持续有涨停、哪些退潮。',
      '点格子联动板块与个股列表（onSelect 给题材与第几天）。',
      '底色：主文字色 10% / 20% / 34% / 52% / 74% 混透明五档。tokens 里只有品牌橙系的 seq-*，没有不含橙的语义顺序档，先用中性浓度；要不要加一组语义顺序 token（如 --k-heat-1…5）待定。',
    ],
    avoid: ['一年的逐日格用 calendar-heatmap。', '市场全景的面积图用 market-heatmap。'],
    a11y: [
      '整张是 role="grid"，题材名是 rowheader，日期是 columnheader。',
      '每格的读屏句子由调用方写（含只数与名次），颜色之外有字。',
      'Tab 只停一个格子，方向键走格（APG Grid）。',
    ],
  },
} satisfies DocPage
