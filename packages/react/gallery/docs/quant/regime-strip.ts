// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 870,
  id: 'regime-strip',
  group: 'quant',
  cardHeight: 219,
  title: 'RegimeStrip 市场状态带',
  summary:
    '市场状态带：状态模型把历史分成几种状态，画成无缝色带叠在任何时间轴下，配图例；颜色是类别（series-1…7）不是好坏；RegimeBand 只画带。',
  exports: ['RegimeBand', 'RegimeStrip'],
  props: [
    {
      part: 'RegimeStrip',
      note: '带加图例；RegimeBand 的属性全部适用。分状态收益表不在本件里，由调用方用表格摆在下面。',
      rows: [
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
        },
        { name: 'linkGroup', type: 'string | null', desc: '只跟随：同组的图在走时画竖线、图例里那一刻的状态加粗。' },
        { name: 'title', type: 'ReactNode', desc: '图例上方的标题行。' },
        { name: 'current', type: 'string', desc: '当前所处状态的 id。' },
        {
          name: 'labels',
          type: '{ current?, estimate? }',
          desc: "「当前」的字（给了 current 就要给）、有估算段时图例末尾的字（默认 'est.'）；旧名 currentText / estimateText 留一个版本。",
        },
        {
          name: 'onSelect',
          type: '(state: RegimeState | null) => void',
          desc: '给了图例每项就是按钮：点选高亮，再点同一项取消（传 null）；旧名 onPickState（给 id）留一个版本。',
        },
      ],
    },
    {
      part: 'RegimeBand',
      note: '只画带。宽度与时间的对应由调用方传 scale，把它放在跟上面时间轴同宽的容器里。',
      rows: [
        {
          name: 'segments',
          type: 'readonly { from, to, state, estimated? }[]',
          desc: '状态段；时间单位由调用方定，跟 scale 一致。',
        },
        {
          name: 'states',
          type: 'readonly { id, name, color, detail? }[]',
          desc: 'color 是 1 到 7（series-N）；≤ 6 态，挑色距大的（1、2、4、7）。',
        },
        {
          name: 'scale',
          type: '(time: number) => number',
          desc: '时间到 0–1 的位置；不给就在最早与最晚之间线性排。',
        },
        { name: 'activeState', type: 'string | null', desc: '高亮某状态，其余变淡到 25%。' },
        { name: 'describe', type: '(segment, state) => string', desc: '每段的悬停与读屏文字；不给只写状态名。' },
        { name: 'label', type: 'string', desc: '整条带的读屏名。' },
      ],
    },
  ],
  states: [
    'state.level（#433）：给了 0–4 就取情绪温度色带同一档的颜色，盖掉 color 与 tone；sentimentLevelStates 生成五档状态。',
    '图表契约（#291）：linkGroup 只跟随不发布（带上没有扫读）：同组的图在走时，带上画竖线，图例里那一刻所处的状态名加粗；时刻与段同单位（scale 一致）。三种状态盖在带上（14px，一行的矮档）。',
    '图例是状态的高亮开关（onSelect），不是隐去，不换成共用图例；带是类别色块，不设阈值、提示框模式与缺数据画法（没识别出的时段就是没有段，留底色）。',
    '平常：14px 无缝色带，图例里每个状态一个色块加名字。',
    '高亮：选中的状态保持，其余变淡。',
    '估算段（样本外最后一段常见）：带上叠斜纹，图例末尾写估算字。',
    '当前状态：图例里它后面写「当前」。',
  ],
  donts: [
    '不要用涨跌色或 signal 色：危机也是 series 色，颜色是类别不是好坏。',
    '不要超过 6 个状态。',
    '不要只靠颜色认状态，图例里一定有名字。',
  ],
  composition: 'RegimeStrip\n  RegimeBand\n  图例（色块 + 名字 + 小字）',
  keys: [['Enter / Space', '给了 onSelect 时，图例项点选或取消高亮']],
  guidance: {
    aliases: ['Regime band', 'Market regime', 'State timeline', 'Hidden Markov states'],
    use: ['在权益线或价格图下标出牛熊、高低波动等状态段。', '回测报告里看策略在哪个状态下赚钱。'],
    avoid: ['需要表示好坏时用涨跌语义的件，状态色是类别。', '状态超过 6 个时合并后再画。'],
    a11y: [
      '色带是 role="img" 加读屏名，图例逐个写出状态名。',
      '图例按钮用 aria-pressed 报高亮状态。',
      '估算段叠斜纹并在图例写「估算」，不只靠颜色。',
    ],
  },
} satisfies DocPage
