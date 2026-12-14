// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 620,
  id: 'combobox',
  group: 'forms',
  cardHeight: 104,
  title: 'Combobox 可搜索下拉',
  summary:
    'Popover 加 Command 拼出来：触发器跟单选下拉一个样，打开后焦点在搜索框，打字过滤，回车选中。单选选了就收（受控 open），多选不收；每行用 selected 画勾。',
  exports: [
    'Combobox',
    'ComboboxContent',
    'ComboboxEmpty',
    'ComboboxGroup',
    'ComboboxInput',
    'ComboboxItem',
    'ComboboxList',
    'ComboboxTrigger',
  ],
  propParts: [
    { part: 'Combobox', note: '其余属性透传给 Radix Popover.Root。open、onOpenChange 受控。' },
    { part: 'ComboboxContent', note: '其余属性透传给 Radix Popover.Content。宽跟触发器一样（最窄 220）。' },
    {
      part: 'ComboboxItem',
      note: '同 CommandItem，另加三个可选属性：selected 画勾；prefix 是文字前的节点（头像、图标，纯装饰，读屏不读）；description 是文字下的第二行说明（带它时行自己长高，不带还是 30 高）。带 prefix 或 description 时 value 默认取主文字（children 是字符串时），说明不进搜索、onSelect 收到的也是主文字；要按说明搜就把它放进 keywords，children 不是字符串时一定要自己传 value。',
    },
    {
      part: 'ComboboxTrigger / ComboboxInput / ComboboxList / ComboboxEmpty / ComboboxGroup',
      symbol: 'ComboboxTrigger',
    },
  ],
  states: [
    '关闭：触发器 role=combobox，aria-expanded=false。',
    '打开：焦点在搜索框，列表可过滤。',
    '单选：选中后收起；多选：点一项不收，触发器写已选个数。',
    '已选的行 data-checked 且前面有勾。',
    '带 prefix / description：前缀在勾与文字之间，说明在文字下一行，行长高到放得下两行。',
  ],
  donts: [
    '要在输入框里带标签的多选，用 TagCombobox，不要拿触发器写已选个数硬凑。',
    '不要少于十来项就用它，少的用 Select。',
    '不要忘了给搜索框与列表传 label。',
    '行的 aria-selected 是高亮不是已选，已选用 selected。',
  ],
  composition:
    'Combobox\n  ComboboxTrigger\n  ComboboxContent\n    ComboboxInput\n    ComboboxList\n      ComboboxEmpty\n      ComboboxItem',
  keys: [
    ['Enter / Space / ↓', '在触发器上打开；焦点落在搜索框'],
    ['打字', '过滤'],
    ['↑ ↓', '移动高亮'],
    ['Enter', '选中'],
    ['Esc', '收起，焦点回触发器'],
  ],
  guidance: {
    aliases: ['Autocomplete', 'Combobox (Salt / Radix)', 'Searchable select', '可搜索下拉', '代码搜索框'],
    use: [
      '选标的、账户、策略这类上十项并需要搜索的列表。',
      '多选并想边搜边勾。',
      '行要带头像、图标或一句说明时传 prefix 与 description（都可选，不传行还是 30 高的一行）。',
    ],
    avoid: ['少量固定选项用 Select。', '纯文本自由输入用 Input。', '要在输入框里看到已选的标签用 TagCombobox。'],
    a11y: [
      '触发器 role=combobox，带 aria-expanded。',
      '搜索框与列表必须各传 label，否则读屏读不出名字。',
      '行的 aria-selected 只表示高亮；已选状态用 selected，画勾并写 data-checked。',
      '无匹配时 ComboboxEmpty 的文字会被读出。',
      'prefix 对读屏隐藏（纯装饰），名字要写在行的文字里；description 是行文字的一部分，会跟着读出。',
      '带 prefix 或 description 时 value 默认取主文字（children 是字符串），说明不被搜到；要搜说明放 keywords；children 不是字符串时一定要传 value。',
    ],
  },
} satisfies DocPage
