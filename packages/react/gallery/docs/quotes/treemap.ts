// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1440,
  id: 'treemap',
  group: 'quotes',
  cardHeight: 400,
  title: 'Treemap 矩形树图',
  summary:
    '一格一项，面积按大小，颜色按涨跌分七档（跟涨跌配色走），格子够大才写名字和数；点组头下钻，底部是色例。排布用 d3-hierarchy 的 squarify。从应用的分析视图提来。',
  exports: ['Treemap', 'layoutTreemap', 'colorStep', 'TREEMAP_W', 'TREEMAP_H'],
  propParts: [
    {
      part: 'Treemap',
      note: '排布由调用方先用 layoutTreemap 算好再传 blocks；工具条（下拉、返回钮）从 toolbar 传。点格子 onSelect（旧名 onItem）。',
    },
    {
      part: 'layoutTreemap(items, grouped)',
      symbol: 'layoutTreemap',
      note: 'items 是 { data, size, group }；size 不是正数的项不画；grouped 为 false 整张一块。colorStep(change, limit) 返回 −3 到 3 或 null。',
    },
  ],
  states: [
    '默认：一格一项，面积按大小，颜色七档。',
    '分组下钻：点组头只剩那一组，工具条里自己放返回钮。',
    '格子太小时只留色块，不写字。',
    '没有涨跌数的格子用中性色。',
    '格子上的字按底色明暗选黑或白（oklch 亮度 0.565 为界，relative color 从底色算）：七档在八个主题与两种涨跌配色下都 ≥ 4.5:1（2026-11-18 修，原来一律白字压在亮绿亮红上只有 1.5 到 4.4:1）；色例同理。',
  ],
  donts: [
    '不要用于项目数很多又没法下钻的场景，小格会糊成一片。',
    '不要用 classes 把格子的字色写死成白色：底色最亮的几档会掉到 4.5:1 以下。',
    '不要把排布放进渲染里重算：先用 layoutTreemap 排好再传 blocks。',
  ],
  composition:
    'Treemap\n  div（工具条）\n  div（画布）\n    div（一组）\n      button（组头）\n      div（一格：名字 · 数）\n  ol（色例，五档）',
  keys: [
    ['Tab', '到可点的格子与组头'],
    ['Enter', '点开格子（组头是原生按钮，Enter / Space 都行）'],
  ],
  guidance: {
    aliases: ['Heatmap', 'Market map', 'Squarified treemap', 'Block chart'],
    use: [
      '看一个板块或持仓里谁大谁涨谁跌。',
      '需要从组下钻到组内成员。',
      '数据实时变时：颜色线性渐变，换位与改大小平滑过渡，涨跌方向翻了的格子闪一次；传 cellKey 让格子认得自己。',
      '加载、空、出错传 loading / emptyText / error：盖在格子区上，色例照画。',
      '悬停或聚焦一格出提示框（名字与数），小到不写字的格子也读得到。',
    ],
    avoid: ['带涨停、连板的热力格用 market-heatmap。', '项目很少时用 attribution-bars。'],
    a11y: [
      '给了 onSelect 的格子是 role=button，读屏名为「名字 数」。',
      '色例对读屏隐藏，涨跌要靠格内文字读出。',
      '格内字色按底色明暗自动选黑或白（oklch 亮度 0.565 为界），七档在所有主题下 ≥ 4.5:1；不要用 classes 盖成固定白字。',
      '组头是原生按钮。',
    ],
  },
} satisfies DocPage
