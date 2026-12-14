// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 220,
  id: 'rolling-text',
  group: 'readouts',
  cardHeight: 116,
  title: 'RollingText 滚动数字',
  summary:
    '里程表式的数字滚动：变了的那几位像里程表一样把中间的数字依次转过去（7 到 9 会看到 8 掠过），涨往上、跌往下，整串闪一下涨色或跌色。转得越远用得越久，最远 300ms。',
  exports: ['RollingText', 'rollSlots', 'rollStrip'],
  propParts: [
    {
      part: 'RollingText',
      note: '旧字只在样式里画，不进文本：复制、读屏拿到的只有当前的完整数字。ramp（并入 SmoothUI rolling-text 的做法）让品种代码这类字母位转过几个中间字再落下，默认 0 不转。stagger（SmoothUI price-flow）让变了的位从个位起一位一位错开；boxed（number-flow）给每一位一格带边的小窗；resize（digit-roll）让位数变了时变了的位淡入，三者默认都关。',
    },
    { part: 'rollSlots', note: '纯函数 (text, from, rolling)：每一位的当前字，和滚出去的旧字。' },
    {
      part: 'rollStrip',
      note: '纯函数 (char, out, direction, ramp)：一位从旧字转到新字时转轮上经过的字（一行一个）与格数；9 到 0 走一格；不是数字的位默认只走一格，给了 ramp 的字母位会再转过 ramp 个中间字。',
    },
  ],
  states: [
    '值没变：静止。',
    '值变了：变了的那几位滚动，涨往上、跌往下，整串闪一下涨色或跌色。',
    'stagger：个位先转，十位、百位依次晚一拍。',
    'resize：位数变了（999 到 1,000），变了的位淡入并从涨跌方向滑一小段。',
  ],
  donts: [
    '值没变时不要滚；价格、盈亏的变化只用它给的一次闪，不再加别的动效。',
    '十字线在看历史时传 animate=false：回看的数不是新到的，不滚不闪。',
    '不要把千分位、小数位交给它算：text 由调用方格式化好，value 只用来判涨跌方向。',
  ],
  composition: 'RollingText',
  keys: [],
} satisfies DocPage
