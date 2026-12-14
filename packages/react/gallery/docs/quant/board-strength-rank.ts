// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 430,
  id: 'board-strength-rank',
  group: 'quant',
  cardHeight: 300,
  title: 'BoardStrengthRank 板块强度排名（A 股）',
  summary:
    '开盘啦「板块强度」对照（#11）：DataGrid 一行一个板块，按调用方给的强度从高到低（同分保持传入次序）：名次（粗体）与名次变化（▲n 升、▼n 降、新上榜，跟上一期名次比）、板块名、强度数值、行内强度线（Sparkline line 画法、96 × 20、不交互）、涨停只数、涨跌幅。强度口径不在件里。',
  exports: ['BoardStrengthRank'],
  propParts: [
    {
      part: 'BoardStrengthRank',
      note: '板块 BoardStrength { id, name, strength, series?, prevRank?, limitUps?, change? }；名次与变化由件按 strength 排出。',
    },
  ],
  states: [
    '名次变化：升 --k-tone-up、降 --k-tone-down（跟 data-updown），持平与新上榜次要灰；文字带 ▲ / ▼，不只靠颜色。',
    '强度线颜色按头尾涨跌（Sparkline 默认），少于两个点写「—」。',
    '选中：selected 那一行左侧强调条（DataGrid 的 isOpened）。',
    'limit：只显示前 n 名。',
    'trend="heat"：走势列换成行内热力条（HeatStrip，格宽 5px、12px 高），所有行共用一个刻度上限（heatMax，不给取所有行的最大），行与行可比；悬停一格写 labels.heatCell。',
    'renderDetail：行首 ▸，点行或 → 展开当日成员这类明细，再点或 ← 收起；高度 0 ↔ 内容高走 snappy 弹簧，收起播完才拆子行，▸ 同一条弹簧转 90°；明细底色退一档。',
    '窄时先收强度列，涨跌幅与走势最后收（列优先级）。',
  ],
  donts: [
    '不要在件里合成强度（权重表现 + 涨停数怎么加权由调用方定并写成可检验的规则）。',
    '行内强度线不要开交互，一行一根时扫读归表格。',
  ],
  composition:
    'BoardStrengthRank\n  DataGrid（presorted；有 renderDetail 时是 treegrid）\n    行：▸ | 名次 + 变化 | 板块 | 强度 | Sparkline 或 HeatStrip | 涨停 | 涨跌幅\n    子行：明细（renderDetail）',
  keys: [
    ['↑ / ↓', '在行间移动（DataGrid）'],
    ['Enter', '打开当前行（onSelect；有明细时同时展开或收起）'],
    ['→ / ←', '展开 / 收起明细（有 renderDetail 时）'],
  ],
  guidance: {
    aliases: ['板块强度', 'Sector strength', 'Industry ranking', '板块排行'],
    use: ['盘中看哪些板块最强、名次在升还是在降。', '配合题材热度矩阵：点板块联动个股。'],
    avoid: ['板块涨跌幅的面积分布用 market-heatmap。', '多日的强度对比用 theme-heat-matrix。'],
    a11y: [
      '名次变化是文字（▲2、▼1、新），颜色只是重复方向。',
      '每根强度线有调用方写的读屏名。',
      '表的键盘照 DataGrid：上下键走行，Enter 打开。',
    ],
  },
} satisfies DocPage
