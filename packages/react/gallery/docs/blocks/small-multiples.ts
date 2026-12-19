// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 910,
  id: 'small-multiples',
  group: 'blocks',
  cardHeight: 600,
  title: 'SmallMultiples 小图阵列',
  summary:
    '自选、组合里多个品种并排各一张小折线，同一个十字线：指针在任一张上移动，所有张的竖线与读数一起走；每张标题写名字与那一格的值。功能参照 Arc 的 Small multiples。',
  exports: ['SmallMultiples'],
  props: [
    {
      part: 'SmallMultiples',
      note: '一行放几张由容器宽与 minWidth 定。各张点数应当相同，短的张在超出的格上不画竖线。',
      rows: [
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
        },
        {
          name: 'linkGroup / times',
          type: 'string | null / number[]',
          desc: '联动组与每点的毫秒时刻；不给时阵列里各张照旧共用一个十字线。',
        },
        {
          name: 'gaps',
          type: "'break' | 'connect' | { maxGap }",
          default: "'break'",
          desc: 'values 里 null 的画法。',
        },
        { name: 'items[].thresholds', type: 'ChartThresholdSpec[]', desc: '这一张的阈值。' },
        { name: 'items', type: '{ key, label, values }[]', desc: '每张一个品种：名字与从旧到新的值。' },
        { name: 'label', type: 'string', desc: '整个阵列的读屏名（必填）。' },
        {
          name: 'formatValue',
          type: '(value: number) => string',
          desc: '标题右边的值写成什么字：没选中写最新值，选中后写那一格。',
        },
        { name: 'formatX', type: '(index: number) => string', desc: '读数行写第几个点是什么时间；不给没有读数行。' },
        {
          name: 'yScale',
          type: "'each' | 'shared'",
          default: "'each'",
          desc: 'each：每张用自己的上下范围（看形状）；shared：所有张同一把（可比）。',
        },
        { name: 'minWidth', type: 'number', default: '160', desc: '每张的最小宽（px）。' },
        { name: 'height', type: 'number', default: '56', desc: '折线区高（px）。' },
        {
          name: 'onSelect',
          type: '(key: string) => void',
          desc: '给了标题就是按钮（可聚焦），点了拿到这一张的 key。',
        },
        {
          name: 'actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen',
          type: 'Partial<SeriesTableViewProps>',
          desc: '给齐前三个才有右上三件与表格视图（一行一个横轴位置、一列一张）；单独用时要给，嵌在自带工具条的积木里（SentimentCycle）可以不给。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#291）：同步十字线改走 use-chart-crosshair，阵列里各张仍共用一个选中格；指针下那一张出浮窗，别的张画线、标题行换成那一刻的数（以前每张都出浮窗，窄格里互相压住），键盘扫读时浮窗在第一张。',
    'linkGroup 加 times：跟同组的别的图联动，别的图在走时每张画线、标题行写那一刻的数，不出浮窗。values 可含 null（按 gaps 画，孤点画成 4px 圆点）；全是同一个数的平线放在中间。items[].thresholds 每张自己的阈值。三种状态盖在整个阵列上（一张小图高加标题行的框）。',
    '名字中间截断（末尾留 4 个字，全名在 title）：同一阵列里的名字常只在末尾不同。小图矮于 48px 不出浮窗（浮窗比图还高），标题行的数与读数行就是读数。每张一条线，不设图例与提示框模式；小图定高，不设 fill，不挂标注轨道。',
    '默认：每张画一条线（series-1，不按涨跌着色），标题的值按头尾比上涨跌色，标题写最新值。',
    '扫读：所有张同一格画竖线与点，标题的值换成那一格。',
    '某张没数据：线不画，值写「—」。',
  ],
  donts: [
    '不要在 each 时比较不同张的高低：每张的上下范围不一样，要比用 shared。',
    '不要放几十张：每张都是一个 svg，量大用 HorizonChart 或表格里的迷你图。',
    '不要在包里写品种名或单位：名字与值的写法都由调用方传。',
  ],
  composition:
    'SmallMultiples\n  右上三件（给了 actionLabels 才有）\n  div[role=group]（网格；表格视图时换成表）\n    每张：标题（名字 · 值；可点时是 button）· 折线区（svg 折线 · 竖线与点）\n  读数行（aria-live）',
  keys: [
    ['← →', '选中前后一格；没选中时先落到最新一格'],
    ['Shift + ← →', '一次三格'],
    ['Home / End', '第一格 / 最后一格'],
    ['Esc', '清掉选中'],
    ['Tab / Enter', '可点时到标题、触发 onSelect'],
  ],
  guidance: {
    aliases: ['Trellis chart', 'Facet grid', 'Panel chart', 'Sparkline grid'],
    use: ['同一类曲线放一排，扫一眼看谁不一样。', '用 shared 刻度时直接比各张的高低。'],
    avoid: ['几十张以上，用 horizon-chart 或表格里的 sparkline。', '只有一条曲线，用 equity-curve。'],
    a11y: [
      '外层是 figure，格阵是 role=group，读屏名取自 label。',
      '每张的标题是按钮，读屏名取自标题文字。',
      '扫读的读数行是 aria-live=polite，会念当前格的值。',
      'svg 本身对读屏隐藏。',
    ],
  },
} satisfies DocPage
