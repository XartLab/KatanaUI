// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1070,
  id: 'status-bar',
  group: 'blocks',
  cardHeight: 280,
  title: 'StatusBar 状态栏',
  summary:
    '顶栏、底栏的分段模型：左 / 中 / 右三段，每段一组项（点阵键名、值、状态灯、可点）；项由数据声明，宽度不够时按优先级收进「…」。实盘项有琥珀框、不可收起。',
  exports: ['StatusBar', 'collapsedItems'],
  props: [
    {
      part: 'StatusBar',
      rows: [
        { name: 'left / center / right', type: 'StatusItem[]', desc: '三段各一组项。' },
        { name: 'label', type: 'string', desc: '状态栏的名字（读屏念）。' },
        { name: 'labels', type: '{ more }', desc: '「…」按钮的名字（旧名 moreLabel 留一个版本）。' },
      ],
    },
    {
      part: 'StatusItem',
      note: '一项的数据。',
      rows: [
        { name: 'id', type: 'string', desc: '稳定的 id。' },
        { name: 'label / value', type: 'string / ReactNode', desc: '点阵键名（灰）与等宽的值（亮）。' },
        {
          name: 'tone / ledLabel',
          type: 'SeverityExt / string',
          desc: '前面状态灯的语气（灯由 ledOf 取，accent 是点亮的强调色）与它的名字（给了灯就必须给名字）；旧名 led（LedState）留一个版本。',
        },
        { name: 'onClick', type: '() => void', desc: '给了整项是按钮（QUOTE → 数据源）。' },
        { name: 'priority', type: 'number', default: '0', desc: '越大越晚被收起。' },
        { name: 'pinned / live', type: 'boolean', desc: '永不收起；live 另外画琥珀内描边（实盘账户）。' },
        { name: 'hidden', type: 'boolean', desc: '隐藏（宿主「无事则隐藏」算出的结果），不占位。' },
      ],
    },
    {
      part: 'collapsedItems(items, available, gap, moreWidth)',
      note: '收起哪些项的纯函数，StatusBar 内部用，自己排版时也能拿去。',
      rows: [],
    },
  ],
  states: [
    '宽度够：所有项都在条上，段与段交替 bg-400 / bg-200，斜切叠接。',
    '宽度不够：先收优先级最低的（同级收靠后的）进「…」弹层，pinned 与 live 不收。',
    '项可点：悬停提亮，是按钮；不可点是纯读数。',
    '实盘项：琥珀内描边，不能被隐藏策略收掉。',
    '灯：项给 tone（Severity，加 off / accent），灯由 ledOf 取——neutral、off 不亮，accent 是点亮的强调色（实盘项用它）；旧的 led（LedState）留一个版本。',
  ],
  donts: [
    '段不要超过 8 个，更多进运行中心。',
    '整条栏亮灯不超过两盏（时钟不算）。',
    '不要把键名与值写成一个长句，键名用短大写词。',
  ],
  composition: 'StatusBar\n  group（左 / 中 / 右）\n    StatusItem：Led · 键名 · 值\n  Popover（「…」收起的项）',
  keys: [
    ['Tab', '依次到可点的项与「…」'],
    ['Enter / Space', '触发项；「…」打开收起的项'],
  ],
  guidance: {
    aliases: ['Footer bar', 'Status line', 'Info bar', 'Bottom bar'],
    use: [
      '窗口底部常驻的连接、时钟、实盘等读数。',
      '宽度不够时按优先级把次要项收进「…」；每项宽度按字体预先算，不渲染量尺。',
      '数值变了闪涨跌色；灯的状态或文字变了（断线、重连）整项闪一次：变坏警示色，变好涨色。',
    ],
    avoid: ['需要提醒用户的事件，用 toast 或 alert。', '要放大量指标，用 system-monitor。'],
    a11y: [
      '外层是 role=group，读屏名取自 label。',
      '可点的项是 button，纯读数不是控件。',
      '「…」按钮的读屏名取自 moreLabel。',
    ],
  },
} satisfies DocPage
