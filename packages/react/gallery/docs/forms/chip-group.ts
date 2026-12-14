// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 80,
  id: 'chip-group',
  group: 'forms',
  cardHeight: 135,
  title: 'ChipGroup 芯片组',
  summary:
    '分面筛选用的一排可开关小标签：多选或单选，可带命中数与清除钮。筛选器、自选分组的快速过滤用它。功能参照 Arc，实现原创。',
  exports: ['ChipGroup'],
  props: [
    {
      part: 'ChipGroup',
      note: '每个芯片是 aria-pressed 的开关，整组 role=group；底座是 UI SDK ToggleGroup。受控：value 与 onValueChange。',
      rows: [
        {
          name: 'items',
          type: '{ value: string; label: string; count?: number; disabled?: boolean }[]',
          desc: '芯片：count 是命中数，写在字右边（等宽数字），由调用方算好。',
        },
        { name: 'value', type: 'string[]', desc: '选中的 value。' },
        { name: 'onValueChange', type: '(value: string[]) => void', desc: '选中项变了。' },
        { name: 'label', type: 'string', desc: '整组的读屏名。' },
        {
          name: 'selection',
          type: "'multiple' | 'single'",
          default: "'multiple'",
          desc: 'single 最多选一个，点已选的就取消（取消 = 不筛）。',
        },
        {
          name: 'labels',
          type: 'ChipGroupLabels',
          desc: '{ clear? }：给了 clear，有选中项时末尾出现清除钮，读屏名与提示用它。旧名 clearLabel 留一个版本（@deprecated）。',
        },
      ],
    },
  ],
  states: [
    '芯片前的小记号（ChipItem.lead，#434）：强度格、色点这类装饰，读屏不读；标签照旧截断。',
    '未选：3% 白底 7% 白边（同按钮的 actionable）。',
    '选中：实心浅底深字（同分段切换）。',
    '禁用：降到 35% 不透明度。',
    '有选中项且给了 labels.clear：末尾出现 ×。',
    '超长标签：芯片最宽 16em（12px 字约 16 个汉字，--k-chip-max-width 可改），也不超过一排的宽；字省略号截断，数量不缩，悬停 title 与读屏名都是全名。',
  ],
  donts: [
    '不要拿它当导航：它筛数据，不换页面。',
    '选项很多（几十个）时用 MultiSelect 或 Combobox，别摆成一面芯片墙。',
    '命中数由调用方算：件不碰数据。',
  ],
  composition: 'ChipGroup\n  ToggleGroup（UI SDK，multiple）\n    Item × n（字 + 命中数）\n  button.k-chip-clear',
  keys: [
    ['← →', '在芯片间移动焦点'],
    ['Space / Enter', '切换焦点所在的芯片'],
    ['Tab', '进出整组（组内只停一个）'],
  ],
  guidance: {
    aliases: ['Filter chips (MUI)', 'Toggle chip', 'Pill filter', '标签筛选'],
    use: ['自选分组、选股结果的快速分面筛选。', '选项在十个以内，需要一眼看到全部并带命中数。'],
    avoid: ['选项很多时用 MultiSelect 或 Combobox。', '互斥的几项用 ToggleGroup。'],
    a11y: [
      '整组 role=group，名字取 label 属性。',
      '每个芯片是 aria-pressed 的开关；组内只有一个停靠点，方向键在芯片间走。',
      '清除钮的读屏名取 labels.clear，图标本身 aria-hidden。',
    ],
  },
} satisfies DocPage
