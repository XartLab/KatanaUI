// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1780,
  id: 'walk-forward-matrix',
  group: 'quant',
  cardHeight: 840,
  title: 'WalkForwardMatrix 步进窗口矩阵',
  summary:
    '步进（Walk-Forward）优化的窗口表：每个窗口一行——样本内与样本外区间、这个窗口里选中的参数、样本外收益、通过与否，行首一条共用时间轴的小条（灰是样本内、亮而高是样本外），锚定模式样本内条都从同一处起，滚动模式整条后移。底部汇总通过窗口、样本外盈利占比、样本内与样本外年化与步进效率（样本外年化 ÷ 样本内年化；年化取各窗口的平均，不把重叠的样本内区间复利）。锚定与滚动各一套窗口由调用方给，件里切换；「通过」的判据是调用方的策略。新做。',
  exports: ['WalkForwardMatrix', 'summarizeWindows', 'annualize'],
  props: [
    {
      part: 'WalkForwardMatrix',
      note: '件只汇总调用方给的每窗口结果，不切窗口、不优化。',
      rows: [
        {
          name: 'modes',
          type: '{ rolling?: WalkForwardWindow[]; anchored?: WalkForwardWindow[] }',
          desc: '两种模式的窗口集；只给一种就不显示切换。窗口：{ id, inStart, inEnd, outStart, outEnd, params, inReturn, outReturn, passed }。',
        },
        {
          name: 'mode / onModeChange',
          type: "'rolling' | 'anchored'",
          desc: '当前模式；不给用内部状态（有锚定先显示锚定）。',
        },
        {
          name: 'formatDate / formatPercent / formatRatio',
          type: 'function',
          desc: '区间端点、收益、占比与效率的写法。',
        },
        { name: 'labels', type: 'WalkForwardMatrixLabels', desc: '表头、通过与否、汇总各项与空态的文字。' },
      ],
    },
  ],
  states: [
    '默认：表头加每窗口一行；通过用对勾加「通过」，没通过用叉加「未通过」，不只靠颜色。',
    '样本外收益的涨跌色只给这一格的字。',
    '样本内年化不为正：步进效率没有意义，写 noValue。',
    '没有窗口：写 empty。',
  ],
  donts: [
    '不要在件里定「通过」的判据：它是策略的判断，由调用方给 passed。',
    '不要拿首尾相接复利代替各窗口年化的平均：锚定模式的样本内区间重叠。',
    '不要拿步进效率单独当结论：和稳健性门的其他判定一起看。',
  ],
  composition:
    'WalkForwardMatrix\n  头（锚定/滚动开关 · 图例）\n  table（窗口 · 时间轴小条 · 样本内 · 样本外 · 选中参数 · 样本外收益 · 结果）\n  汇总（窗口数 · 通过 · 盈利占比 · 样本内年化 · 样本外年化 · 步进效率）\n  来源行',
  keys: [['Tab', '进表后按表格语义读；开关用方向键切换']],
  guidance: {
    aliases: ['Walk-Forward Optimizer', 'WFO table', 'Rolling windows', 'Anchored windows'],
    use: [
      '看步进优化每个窗口选了什么参数、样本外表现如何。',
      '用步进效率判断样本内的好成绩有多少带到了样本外。',
      '加载、出错传 loading / error：表格的位置换成 160px 的框盖状态层；样本外收益缺（NaN）写 labels.noValue。',
    ],
    avoid: ['单次样本内外切分用普通回测报告。', '步进效率单独不够，配稳健性门一起看。'],
    a11y: [
      '用 table 语义；通过与否有对勾、叉加文字。',
      '时间轴小条是辅助（aria-hidden），区间日期写在文字里。',
      '汇总用 dl 列出每一项。',
    ],
  },
} satisfies DocPage
