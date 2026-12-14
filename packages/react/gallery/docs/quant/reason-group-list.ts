// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 420,
  id: 'reason-group-list',
  group: 'quant',
  cardHeight: 360,
  title: 'ReasonGroupList 涨停原因分组（A 股）',
  summary:
    '复盘啦「涨停原因」对照（#11）：顶上一排原因芯片（ChipGroup，多选，不选是全部，芯片写家数）；下面是 DataGrid（treegrid）：组头行（展开箭头、粗体原因、次要灰的家数与「最高 N 板」，底色 selectable 组底色），展开后是组内个股（徽标 + 代码 + 名称、连板、涨跌幅、首封、封单、成交额、其他原因 Tag）。分组与次序照调用方给的，件不归类、不排序。',
  exports: ['ReasonGroupList'],
  propParts: [
    {
      part: 'ReasonGroupList',
      note: '分组 ReasonGroup { id, reason, items }，个股 ReasonStock 见类型；金额写法 formatAmount 由调用方传（亿 / 万）。',
    },
  ],
  states: [
    '展开 / 收起：点组头或在组头上按 Enter；箭头朝右是收起，展开转 90°（snappy 弹簧）；组头带 aria-expanded。',
    '筛选：选了芯片只留这些原因的组；清除钮在有选中时出现。',
    '涨跌幅走 ChangeText（跟 data-updown 换红绿）；没有封单、成交额写「—」。',
    '空：筛完没有组时画空态文字。',
  ],
  donts: [
    '不要在件里按原因归类个股；一只票属于几个原因由调用方定，别的原因放 tags。',
    '金额不要写死「亿」，由 formatAmount 传。',
  ],
  composition:
    'ReasonGroupList\n  ChipGroup（原因筛选）\n  DataGrid（treegrid，presorted）\n    组头行（level 1）：箭头 | 原因 | 家数 | 最高板\n      个股行（level 2）：徽标 + 代码 + 名称 | 连板 | 涨跌幅 | 首封 | 封单 | 成交额 | 其他原因',
  keys: [
    ['↑ / ↓', '在行间移动（DataGrid）'],
    ['Enter', '组头：收起 / 展开；个股：打开（onSelect）'],
    ['← / →', '在芯片间移动（ChipGroup）'],
  ],
} satisfies DocPage
