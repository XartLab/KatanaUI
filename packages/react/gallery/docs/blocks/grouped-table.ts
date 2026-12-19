// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3620,
  id: 'grouped-table',
  group: 'blocks',
  cardHeight: 560,
  title: 'GroupedTable 分组表',
  summary:
    'DataGrid 加上分组（#260），不另造表：按 groupBy 把行分进组，每组一个可收起的组头（点三角，或聚焦后 ← 收起、→ 展开、Enter 切换），组头写这组的行数与汇总（晋级 k/n、合计金额…，groupSummary），按列的组内汇总（groupAggregates，如成交额合计）对齐在各列下面；组按汇总数排序（groupMetric，默认行数，默认大的在前）；没分进组的行放最后一组「其他」（otherLabel）。点列头排序时组头不动、行在组内排；表尾合计只算数据行。底下是 DataGrid 的分节（rowSection、sectionSummary、sectionAggregates），列、密度、右键菜单、导出等 DataGrid 的能力都在。调用方的列函数与回调只会收到自己的行，组头是合成的、从不会传给它们。用在：连板梯队、新高按板块、龙虎榜按概念、竞价龙头分组。',
  exports: ['GroupedTable', 'buildGroups', 'flattenGroups', 'countPassed'],
  propParts: [
    {
      part: 'GroupedTable',
      note: '除了 rows、rowId、columns 是调用方自己的行，其余同 DataGrid；分组的属性是 groupBy、groupHeading、otherLabel、groupMetric、groupOrder、groupSummary、groupAggregates、collapsed。',
    },
    {
      part: 'buildGroups(rows, { groupBy, metric, order })',
      note: '纯函数：分组并排序；没有组键（null、undefined、空白）的行进尾部 key 为 null 的「其他」组。',
    },
    { part: 'flattenGroups(groups)', note: '纯函数：摊平成「组头 + 行」的列表，DataGrid 的分节认它。' },
    { part: 'countPassed(rows, passed)', note: '纯函数：{ k, n }，n 是组内行数，k 是满足条件的行数（晋级 k/n）。' },
  ],
  states: [
    '组头：三角 · 标题 · 行数 · 汇总（右端）；收起时三角转向、只留组头，行数照写。',
    '组的次序：按 groupMetric 从大到小（groupOrder: "asc" 反过来）；没写 groupMetric 按行数；metric 返回 null 的组排在有数的后面；同数保持首次出现的次序。',
    '「其他」：groupBy 返回 null、undefined 或空白的行；永远在最后，不参与排序；没有这样的行就没有这一组。',
    '按列排序：组头与组的次序不动，行在组内排；表尾合计（summary）只算数据行，不算组头。',
    '收起：collapsed（组键的集合，「其他」的键是空串）受控，给了它收起展开只经 onCollapsedChange 通知；不给就自己记，defaultCollapsed 是一开始收起的组。',
  ],
  donts: [
    '不要为分组另做一张表：要分节、要汇总，用它或 DataGrid 的 rowSection。',
    '不要在列函数里假设会收到组头：它们只会收到调用方自己的行。',
    '不要把组的排序数写进 groupSummary 的字里再解析：排序用 groupMetric 给数。',
  ],
  composition:
    'GroupedTable\n  DataGrid\n    表头\n    组头行（三角 · 标题 · 行数 · 汇总 · 按列的组内汇总）\n    数据行 × 组内行数\n    …（每组一段，「其他」在最后）\n    表尾合计',
  keys: [
    ['←', '在组头上：收起这一组'],
    ['→', '在组头上：展开这一组'],
    ['Enter', '在组头上：切换收起 / 展开'],
  ],
  guidance: {
    aliases: ['分组表', '连板梯队', '分节表', 'Grouped table', 'Row grouping'],
    use: [
      '榜单按某个维度分组看：连板梯队按连板数、新高按板块、龙虎榜按概念；组头一眼看到行数与汇总。',
      '组的次序用 groupMetric 给数（合计金额、晋级率）：想看谁最强就让最大的组在最上面。',
      '没分进组的行不要丢，放在最后的「其他」里，数得出来。',
    ],
    avoid: [
      '只是想给表加几个手动分节（自选表的分组）用 DataGrid 的 rowSection：那是人拖的，不是按列算的。',
      '分组超过几十个就别分了：组头比行还多，换成筛选或排行。',
    ],
    a11y: [
      '表是 treegrid（DataGrid 的分节本来就是）：组头行带 aria-expanded，键盘落在组头上 ← 收起、→ 展开、Enter 切换。',
      '组头的三角钮读「Collapse section / Expand section」，文案由 DataGrid 的宿主传；行数与汇总是文字。',
      '收起的组仍在读屏的行数里算上（组头写着个数）。',
    ],
  },
} satisfies DocPage
