// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1880,
  id: 'symbol-galaxy',
  group: 'blocks',
  cardHeight: 807,
  title: 'SymbolGalaxy 品种星系',
  summary:
    '持仓、自选、筛选结果按行业、市场、因子分位或状态聚成一团团的圆：面积是市值或仓位，圆面用发散色 div-*：正负各两档，-200 只给涨跌幅绝对值在前 20% 的点，中点灰，涨跌色不上面积；团名放在团的外接圆上方的留白里。上面一排切换分组方式，点在团间平滑迁移；悬停读详情，点击选中；Tab 在团间走、方向键在团内走。点多时自动改画 canvas。布局用 d3-hierarchy 的 pack，同样的数据永远同样的位置。功能参照 Arc Customer galaxy，实现原创。',
  exports: ['SymbolGalaxy', 'layoutGalaxy', 'hitNode', 'stepNode'],
  props: [
    {
      part: 'SymbolGalaxy',
      note: '文字全由 props 传：团名取自每个点 groups 里的值，一个点与一团的整句在 describe 与 groupText 里，包里没有文案。每团是一个 Tab 停靠点（role=group）；SVG 与 canvas 两种画法的键盘与读屏一样（团的圈、标签与标记都是 SVG）。',
      rows: [
        {
          name: 'nodes',
          type: 'GalaxyNode[]',
          desc: '{ id, label, size, change, groups: { 分组方式 id: 团名 } }；size 不是正的有限数的点不画；change 是涨跌幅（小数），null 用中性色。',
        },
        { name: 'groupings', type: '{ id, label }[]', desc: '可切换的分组方式，每个点的 groups 里要有这些 id。' },
        {
          name: 'groupBy / defaultGroupBy / onGroupByChange',
          type: 'string',
          desc: '当前分组方式；不给 groupBy 就是不受控。',
        },
        { name: 'label / groupingLabel', type: 'string', desc: '整张图与分组开关的读屏名（必填）。' },
        { name: 'describe', type: '(node) => string', desc: '一个点的整句详情（读数行）。' },
        { name: 'groupText', type: '(group, count) => string', desc: '一团的读屏名，含个数。' },
        { name: 'legendText', type: '(step: number) => string', desc: '色例每一档（-2 到 +2）写的字。' },
        {
          name: 'tooltip',
          type: '(node) => { title, rows }',
          desc: '悬停时的 LCD 提示（标题与「名字 / 数值」几行）；不给就只有读数行。涨跌色只许上数字。',
        },
        {
          name: 'onSelect / selectedId',
          type: '(node) => void / string | null',
          desc: '点击或 Enter 选中；selectedId 画一圈强调色的标记。',
        },
        {
          name: 'canvasFrom',
          type: 'number',
          default: '2000',
          desc: '点数达到它就改画 canvas。2000 出自 issue #1918 的设想，没有实测依据，待测量（测量票 #1923）。',
        },
        { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
      ],
    },
    {
      part: 'layoutGalaxy(nodes, groupBy, frame) / hitNode / stepNode',
      note: '布局：先按团做圆堆积、团内的点也按大小做圆堆积（输入按大小与 id 定序，不用随机），返回各团的圆与每个点的位置；hitNode 找包含某个坐标的最小的圆；stepNode 在一团里按方向键挑最近的点。',
      rows: [],
    },
  ],
  states: [
    '默认：一团一个虚线圈，圈上方写团名，圈里是各点的圆，面积跟大小成正比。',
    '悬停一个点：描一圈，读数行写它的详情；点击选中后留一圈强调色。',
    '切换分组方式：点在团间平滑迁移（SVG 用 CSS 过渡，canvas 自己插值，时长同 --dur-snappy）。',
    '点数达到 canvasFrom：点改画在 canvas 上，团的圈、标签与标记仍是 SVG。',
    '键盘聚焦一团：圈加粗成焦点环，团内当前点描一圈，读数行写它的详情。',
  ],
  donts: [
    '不要拿它比精确的数：面积与位置只给一个大概，要读数看读数行或表格。',
    '不要放没有分组意义的数据：分组方式切到只有一团时它就是一个普通的圆堆。',
    '不要把 canvasFrom 调得很大还指望流畅：SVG 每点一个节点，点多了迁移会卡。',
  ],
  composition:
    'SymbolGalaxy\n  ToggleGroup（分组方式）\n  div\n    canvas（点多时，aria-hidden）\n    svg role=group\n      circle（一个点，SVG 画法）\n      g role=group tabindex=0（一团：圈 · 团名）\n      circle（选中 / 键盘 / 悬停的标记）\n  ol（色例，七档）\n  output（读数行）',
  keys: [
    ['Tab', '在团间走（每团一个停靠点）'],
    ['← ↑ ↓ →', '在团内跳到那个方向最近的点，那一侧没有点就不动'],
    ['Enter / Space', '给了 onSelect 时选中团内当前点'],
  ],
  guidance: {
    aliases: ['Bubble cluster', 'Packed bubbles', 'Cluster map', 'Universe map'],
    use: ['看一批品种按行业、风格等分成团，谁大谁小。', '切换分组方式，看点在团间迁移。'],
    avoid: ['要读精确的数，用 data-grid 或 treemap。', '只有一个分组，没有分团的意义。'],
    a11y: [
      '外层与每一团都是 role=group，读屏名取自 label 与团名加计数。',
      '键盘聚焦一团后，读数行写当前点的详情。',
      '画面里的 tooltip、图例与 canvas 对读屏隐藏，数据看读数行或表格视图。',
    ],
  },
} satisfies DocPage
