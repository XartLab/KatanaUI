// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1200,
  id: 'column-set-tabs',
  group: 'blocks',
  cardHeight: 520,
  title: 'ColumnSetTabs 列集标签行',
  summary:
    '表上方的一行页签（概览、估值、分红…），点一个就把 DataGrid 的列换成这一套。照 TradingView 选股器的列组标签（主会话 2026-11-15 实测）；与 ColumnPicker 里的列集芯片是同一份数据与同一个纯函数。不存状态：哪个亮着由看得见的列恰好等于它的列推出来，手动改过列之后没有页签亮着。',
  exports: ['ColumnSetTabs'],
  props: [
    {
      part: 'ColumnSetTabs',
      rows: [
        { name: 'layout / onLayoutChange', type: 'GridColumnLayout[]', desc: 'DataGrid 的列摆法，受控。' },
        { name: 'sets', type: 'ColumnSet[]', desc: '{ id, label, columns: 列 id[] }。' },
        { name: 'label', type: 'string', desc: '整行的读屏名。' },
        { name: 'children', type: 'ReactNode', desc: '右侧按钮位（刷新、全屏）。' },
      ],
    },
  ],
  states: ['选中：白底黑字小胶囊。', '手动改过列：没有页签选中。'],
  donts: [
    '不要自己存「当前列集」：它由列推出来。',
    '不要拿它代替 ColumnPicker：页签只套整套列，单列的显隐与次序在 ColumnPicker 里改。',
    '页签不要超过一行能放下的数量（约 8 个）；更多的套用放进 ColumnPicker 的列集芯片。',
  ],
  composition: 'ColumnSetTabs\n  tablist\n    tab × n\n  右侧按钮位',
  keys: [
    ['Tab', '在页签间移动'],
    ['Enter', '套用这一套列'],
  ],
  guidance: {
    aliases: ['Column presets', 'View tabs', 'Saved views', 'Column layout tabs'],
    use: ['表头上一排预设列集，一键切换常用的列组合。', '和 data-grid 配合，当前列集由列推出来。'],
    avoid: ['逐列自定义，用 data-grid 的列选择器（ColumnPicker）。', '切换无关的视图，用 tabs。'],
    a11y: [
      'role=tablist，每个集是 role=tab，选中项带 aria-selected。',
      '读屏名取自列集名，整行的名字取自 label。',
      '手动改过列后没有标签选中。',
    ],
  },
} satisfies DocPage
