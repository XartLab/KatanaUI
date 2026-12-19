// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3590,
  id: 'limit-up-seal-chart',
  group: 'cn',
  cardHeight: 260,
  title: 'LimitUpSealChart 逐股封板时段图',
  summary:
    '每只股票一行，横轴从 09:25 到 15:00，11:30 与 13:00 重合。空心点标首封，实线画已确认的封板段。开过板时，首封到末封之间用虚线表示时刻未知。功能参考 XartLab/KATANAview PR 2741。',
  exports: ['LimitUpSealChart'],
  propParts: [
    {
      part: 'LimitUpSealChart',
      note: 'rows 按传入顺序展示，now 为数据截止时刻，默认收盘。小于 520px 时名字和板数另起一行。',
    },
    {
      part: 'LimitUpSealRow',
      note: 'code 唯一，name 为简称，status 取 sealed、broken 或 null。time 是首封，lastSeal 是末封，openCount 是开板次数。可带 theme、streak、sealAmount（元）和 reason。',
    },
  ],
  states: [
    '封住且开板零次画到截止时刻。开过且已回封从末封开始画实线。',
    '炸板只留首封点。缺首封不上轴，回封缺末封或次数未知只标已知首封并写缺数据。',
  ],
  donts: ['不要根据开板次数推算开板时刻。每分钟在板家数用 LimitUpWaterfall。'],
  composition: 'LimitUpSealChart\n  折叠时轴\n  股票行（名称 · 板数 · 封板段 · 状态）',
  keys: [['Tab', '逐行查看封板详情']],
  guidance: {
    aliases: ['逐股封板', '回封', '炸板时段', 'Seal chart'],
    use: ['盘中传 now 截止时刻和同一时刻的股票状态。看开板后是否回封，读虚线之后的实线。'],
    avoid: ['虚线没有标出每次开板的时间，不能拿来算实际开板时长。'],
    a11y: ['Tab 聚焦任一行可读股票全名与封板详情。行尾用文字区分状态。'],
  },
} satisfies DocPage
