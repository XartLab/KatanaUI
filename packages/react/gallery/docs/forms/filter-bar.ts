// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1180,
  id: 'filter-bar',
  group: 'forms',
  cardHeight: 520,
  title: 'FilterBar 过滤条',
  summary:
    '选股器的顶部过滤行：一行可换行的胶囊，每个胶囊是一个字段；点开浮层有标题与垃圾桶（把这个过滤从条上拿掉）、搜索框、预设条件列表（主文字加灰色副标题）、底部「手动设置」（运算符加值）。最后是「+」（按分组列出所有字段，进组再选）与「⋯」（重置全部条件）。照 TradingView 选股器（主会话 2026-11-15 登录态实测），实现原创。字段、运算符、预设与文字都由调用方定义；条件受控，件不过滤数据，调用方用 applyFilters 或自己的方式过滤。',
  exports: ['FilterBar', 'ViewSwitcher', 'applyFilters', 'conditionText', 'matchCondition'],
  props: [
    {
      part: 'FilterBar',
      rows: [
        {
          name: 'fields',
          type: 'FilterField[]',
          desc: '{ key, label, group?, input?（number / text）, operators: {value,label}[], presets?: {key,label,hint?,op,value}[], shown? }。',
        },
        {
          name: 'value',
          type: 'FilterCondition[]',
          desc: '{ id, field, op, value, label? }；同一字段只留最后设的一条。',
        },
        {
          name: 'onValueChange',
          type: '(next: FilterCondition[]) => void',
          desc: '条件变了（设、清除、移除字段、重置、撤销、重做）。旧名 onChange 留一个版本（@deprecated）。',
        },
        {
          name: 'labels',
          type: 'FilterBarLabels',
          desc: '全部文字，由调用方传。传了 undo 与 redo 两个读屏名，条的最左多一对撤销 / 重做按钮（件自己记它改过的条件快照，最多 50 步；从外面换掉条件不进栈）。',
        },
        {
          name: 'defaultShown',
          type: 'string[]',
          desc: '条上一开始有哪些字段；不给取 shown 为真的，再没有取前 6 个。',
        },
      ],
    },
    {
      part: 'ViewSwitcher',
      note: '标题位置的「已保存的视图」下拉（选股器标题的保存的筛选、新闻流标题的 Full feed）；件不存视图，列表与当前项由调用方传。',
      rows: [
        { name: 'views', type: 'ViewOption[]', desc: '{ key, label }；下拉里按这个顺序列。' },
        { name: 'value', type: 'string', desc: '当前视图的键。' },
        { name: 'onValueChange', type: '(key: string) => void', desc: '选了另一个视图。' },
        {
          name: 'onSave',
          type: '() => void',
          desc: '给了，列表底部多一项「另存为」（文字 labels.save）；命名对话框与存哪里归调用方。',
        },
        { name: 'labels', type: 'ViewSwitcherLabels', desc: '{ trigger, save? }：读屏名与「另存为」文字。' },
      ],
    },
    {
      part: 'applyFilters / matchCondition',
      note: '纯函数；约定的运算符名：gt、gte、lt、lte、eq、neq、between（值写成「下限..上限」）、contains、in（逗号分隔）。别的运算符名调用方自己匹配。',
      rows: [
        {
          name: 'applyFilters(rows, conditions, getCell)',
          type: 'Row[]',
          desc: '所有条件都满足（且）；getCell 按字段键取这一行的值。',
        },
      ],
    },
  ],
  states: ['设了条件的胶囊：底色加深，字提亮并带条件文字。', '字段被移除：从条上拿掉，它的条件一并清除。'],
  donts: ['不要把过滤逻辑写进件：件只出条件，数据由调用方过滤。', '字段很多时别全摆在条上：用「+」加。'],
  composition:
    'FilterBar\n  胶囊 × n（Popover：标题 + 垃圾桶、搜索、预设列表、手动设置）\n  「+」（Popover：搜索、分组列表带计数）\n  「⋯」（重置）',
  keys: [
    ['Tab', '在胶囊、「+」、「⋯」间移动'],
    ['Enter', '打开浮层或选中预设'],
  ],
  guidance: {
    aliases: ['Filter builder', 'Screener filters', 'Filter pills', '选股器过滤条', 'TradingView Screener'],
    use: ['选股器顶部，按市值、涨幅、换手等字段筛。', '字段多、条件要随时增减的表格视图。'],
    avoid: ['只有三五个固定筛选用 ChipGroup。', '单个字段的值域选择用 RangeHistogramSlider。'],
    a11y: [
      '整条 role=group，名字取 labels.bar。',
      '每个字段胶囊打开的浮层以字段名为读屏名。',
      '撤销、重做、「+」「⋯」、移除钮都是带读屏名的图标按钮，图标 aria-hidden。',
      '已在条上的字段在「+」列表里 aria-disabled。',
    ],
  },
} satisfies DocPage
