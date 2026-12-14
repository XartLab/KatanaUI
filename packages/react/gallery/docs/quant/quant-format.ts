// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 520,
  id: 'quant-format',
  group: 'quant',
  cardHeight: 120,
  title: 'format 格式化函数',
  summary:
    '价格、涨跌幅、数量的写法（纯函数，不带 React；另有 @katana-ui/react/quant/format 出口给画布与 Worker）。小数位由调用方传，不在这里猜。',
  exports: [
    'AUTO_SIZE',
    'compactParts',
    'decimalsOfTick',
    'formatCompact',
    'formatCount',
    'formatPercentChange',
    'formatPrice',
    'formatQuantity',
    'formatVolume',
    'compactNumber',
    'formatCompactNumber',
    'stepDecimal',
    'toneOf',
  ],
  propParts: [
    {
      part: 'formatPrice(value, { precision, tick, fallback })',
      symbol: 'formatPrice',
      note: '千分位固定 en-US；不是有限数写 —。',
    },
    {
      part: 'decimalsOfTick(tick)',
      symbol: 'decimalsOfTick',
      note: '1e-8 在 String() 里是科学计数，拆开尾数与指数数位。',
    },
    {
      part: 'formatPercentChange(value, digits) / toneOf(value, digits)',
      symbol: 'formatPercentChange',
      note: '都先四舍五入再定符号与方向。',
    },
    {
      part: 'formatQuantity / formatCount / formatCompact / compactParts / AUTO_SIZE',
      symbol: 'formatQuantity',
      note: '数量的缩写（K / M / B）与千分位；单位 base 是币量、usd 带 $。',
    },
    {
      part: 'formatVolume(value)',
      note: '列表里的量与金额（照 TradingView 涨幅榜页，2026-11-15 读）：835.49 K、2.95 M、7.29 B，两位小数、数字与单位之间空一格；不到 1,000 取整；不带币种符号。',
    },
    {
      part: 'compactNumber(value, { locale, digits }) / formatCompactNumber',
      symbol: 'compactNumber',
      note: '跟 locale 走的缩写（#90，DataGrid 的 compact 列用它）：en-US 是 Intl.NumberFormat 的 compact 记数法 K / M / B / T，两位小数，数字与缩写字之间空一格，不到第一档照写、不补零；zh-CN 就是 formatCnAmount 的写法（「1.23亿」「4.6万」，#158），中文金额直接用 cnAmount 列。',
    },
  ],
  states: [
    'formatPrice：定了小数位就恒写这么多位；不是有限数写 —。',
    'formatPercentChange 与 toneOf 先舍入再定符号与方向：舍入成 0 的小负数是「平」。',
  ],
  donts: ['不要在格式化函数里猜品种的精度，由调用方传 precision 或 tick。', '不要自己拼千分位。'],
  composition:
    'formatPrice\n  decimalsOfTick\nformatPercentChange\ntoneOf\nformatQuantity\n  formatCount\nformatCompact\n  compactParts\nformatVolume',
  keys: [],
  guidance: {
    aliases: ['Number formatter', 'Intl.NumberFormat', 'Price formatter', 'Tick size format'],
    use: ['表格、图表、画布与 Worker 里统一价格、涨跌幅、数量的写法。', '回测报告输出前统一小数位。'],
    avoid: [
      '要显示盈亏颜色时用 pnl-text 或 change-text，它们读 toneOf 的方向。',
      '币种与语言不在这里猜，小数位由调用方传。',
    ],
    a11y: ['不是有限数时写 —，读屏读到的是明确的缺失而不是 NaN。', '舍入成 0 的小负数当「平」，不带负号。'],
  },
} satisfies DocPage
