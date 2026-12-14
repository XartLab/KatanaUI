// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2050,
  id: 'order-book',
  group: 'blocks',
  cardHeight: 520,
  title: 'OrderBook 订单簿',
  summary:
    '买卖挂单的阶梯：买卖并列（卖在上买在下，中间一行是最新价与价差）、只看买、只看卖三种模式；档位按 tick 合并（选项由调用方给，合并在 model 里按整数算：买盘向下取整、卖盘向上取整，同档的量十进制精确相加，不会出现 0.30000000000000004）；每行底下一条累计量深度条；底部买卖占比条（买量 /（买 + 卖），保留一位小数，两个数相加恒为 100）；点一行回调 onPriceSelect(价, 买或卖)，下单面板拿去回填价格，件不认下单面板。变了量的档位闪一下涨跌色（共用层 live.ts）。只吃 props，快照与增量由调用方合并好整份传，不连交易所。',
  exports: ['OrderBook'],
  propParts: [
    {
      part: 'OrderBook',
      note: 'priceDecimals / sizeDecimals 由调用方按品种给，价格与数量按它换成整数再算。模式与档位都可受控（mode / tick）也可不受控（defaultMode / defaultTick）。',
    },
  ],
  states: [
    '买卖并列：卖盘最远的在上、最优价贴着中间行，买盘最优价紧接在下；每侧 depth 行（默认 10）。',
    '只看买 / 只看卖：行数翻倍，中间行贴着那一侧的最优价；底部占比仍只数并列模式能看到的前 depth 行，数不随模式跳。',
    '合并档位：切到 0.5 时卖盘价都是 0.5 的整数倍（向上取整），买盘向下取整；行数随之变少。',
    '深度条：这一行累计量占显示行里最大累计量的比例，买盘走涨色、卖盘走跌色。',
    '占比条：买占比与卖占比各占条宽的一部分，写一位小数；买卖都没有量时不画。',
    '没给 onPriceSelect：行不是按钮，不可点。没有任何档位：画 labels.empty。',
  ],
  donts: [
    '不要在件里拼价格字符串或做数量加法：合并、累计、占比都用 model 的整数算法，要换写法传 formatPrice / formatSize。',
    '不要把增量一条条塞进来：调用方先合并成当前整簿再传，量为 0 的档就是已经撤光。',
    '点价回调只说「点了哪个价、哪一侧」，不要在回调里假设这是买单还是卖单：点卖盘可以是想买（吃单）也可以是想挂卖。',
  ],
  composition:
    'OrderBook\n  ToggleGroup（模式）· ToggleGroup（合并档位）\n  列头（价格 | 数量 | 累计）\n  卖盘 list：行（深度条 + 价 + 量 + 累计）\n  中间行：FlashPrice（最新价）· 价差\n  买盘 list：行\n  占比条（买 | 卖）',
  keys: [
    ['Tab', '在模式、档位切换与可点的行之间走'],
    ['Enter / 空格', '点选聚焦的行（回调 onPriceSelect）'],
  ],
  guidance: {
    aliases: ['Order book', 'DOM', 'Depth of market', 'Level 2', 'Ladder', '盘口', '买卖盘'],
    use: [
      '看买卖挂单的分布与价差，点一档把价格交给下单面板（onPriceSelect 回填，件不耦合下单面板）。',
      '价位密的品种合并档位看大格局（0.1 / 0.5 / 1 / 10 由调用方给）；合并在整数上做，买盘向下、卖盘向上取整。',
      '底部买卖占比条看一眼多空倾向；只数并列模式能看到的前几行，单侧模式放大行数时这个数不变。',
      '调用方把快照与增量合并成整簿再传；量变了的档位会闪一下。',
    ],
    avoid: [
      '要看整条曲线的形状与大单墙，用 depth-chart。',
      '逐笔成交流水用 trade-tape，不是订单簿。',
      '要排序、改列、几千行的表格用 data-grid。',
    ],
    a11y: [
      '整个件是 role=group，卖盘与买盘各是一个 list；可点的行是 button，不可点时是普通行。',
      '模式与合并档位是两组 aria-pressed 的按钮，组名取 labels.modes.group 与 labels.tick。',
      '占比条是 role=img，读屏文字取 labels.share；买卖色之外价格列还按侧分列（卖在上、买在下），不只靠颜色。',
    ],
  },
} satisfies DocPage
