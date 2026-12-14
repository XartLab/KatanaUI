// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2060,
  id: 'depth-chart',
  group: 'blocks',
  cardHeight: 380,
  title: 'DepthChart 深度图',
  summary:
    '买卖累计量的阶梯面积图：买盘在中间价左边、卖盘在右边，中间价一条虚线分界，买卖价差处留空。可用 rangePct 把横轴限制在中间价上下各 x%（深处的大单不再把图压扁，纵轴跟着重新取整）。悬停读价格、累计量与距中间价的百分比（带符号），读数框贴着光标，靠右时翻到左边；键盘聚焦后左右方向键一档一档走，Esc 清掉。累计量按整数算，档位次序不限。只吃 props。',
  exports: ['DepthChart'],
  propParts: [{ part: 'DepthChart', note: '档位与 OrderBook 同一个形状（{ price, size }），同一份数据可以喂两个件。' }],
  states: [
    '图表契约（#291）三种状态：盖在绘图区上，网格照画、不画面积；不给 emptyText 时没档位照旧写 labels.empty 一行。height="fill" 时按外框三档：<160px 不写中间价字，<50px 只画面积（不画轴字、右侧不留轴宽）。',
    '纵轴字留白默认 56px，最长的刻度字放不下（量上亿）就按字宽加宽，不截字；横轴价格字按绘图区宽度每「最长价格字 + 16px」放一个（2 到 5 个），8 位小数的币价在窄图里不叠字；中间价离左右边不到 15% 就靠那一边对齐。',
    '不接：十字线联动与标注轨道（横轴是价格不是时刻）、提示框模式（同一价位只有一侧有量）、缺数据画法（量为 0 的档当没有）、图例（两侧靠中间价虚线、颜色与提示框里的「买盘 / 卖盘」）、阈值（纵轴是累计量；价位标记要竖线，待定）。',
    '默认：横轴是最远买价到最远卖价，纵轴取到刚好放下最大累计量的整齐刻度。',
    'rangePct：横轴限制在中间价 ±x%，范围外的档不画，纵轴最大值按范围内的重算。',
    '悬停 / 方向键：十字线、曲线上的圆点与读数框（价格、累计量、距中间价）；读屏从 role=status 读同一句。',
    '只有一侧或一档：横轴留一点宽度，不会宽为 0；一侧都没有写 labels.empty。',
  ],
  donts: [
    '不要在件外把档位累加成累计量再传：传原始档位，累计在 model 里按整数算。',
    '不要用它读精确的下单价：读数落在鼠标位置的价上，要点价下单用 OrderBook 的 onPriceSelect。',
    'rangePct 要选合理：太小买卖两侧都画不出来，写 labels.empty 之外不会补假数据。',
  ],
  composition:
    'DepthChart\n  plot（role=group，可聚焦）\n    svg：网格 · 买卖面积与描边 · 中间价虚线\n    纵轴刻度 · 中间价标注\n    十字线 · 圆点 · LcdTooltip（读数）\n  横轴价格\n  role=status 读数（视觉隐藏）',
  keys: [
    ['← →', '读数在档位价上一档一档走（先聚焦图）'],
    ['Esc', '清掉读数'],
  ],
  guidance: {
    aliases: ['Depth chart', 'Market depth', 'Cumulative depth', 'Depth map', '深度图'],
    use: [
      '看买卖累计量的形状：哪边有大单墙、两边是否对称。',
      '横轴用 rangePct 限制在中间价上下几个点，免得极远处的挂单把图压扁。',
      '悬停读某个价位吃到多少量、离中间价多远。',
      '距中间价的百分比保留两位小数，绝对值不超过 0.005% 时显示 0.00%。',
      '强平价、挂单价这类传 markers（price、label、severity）：每条一根虚线、悬停变实线，字在底边往上一行；横轴范围外的在那一边边缘写带箭头的字。',
    ],
    avoid: ['要逐档点选价格用 order-book。', '看资金随时间的变化不是它：深度图只有当下一个快照。'],
    a11y: [
      '绘图区是可聚焦的 group，左右方向键读数、Esc 清掉；读数同时写进 role=status（视觉隐藏）。',
      '买卖用曲线形状（左右分居中间价）与读数里的「买盘 / 卖盘」文字区分，不只靠颜色。',
    ],
  },
} satisfies DocPage
