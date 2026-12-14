// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 480,
  id: 'rating-text',
  group: 'quotes',
  cardHeight: 140,
  title: 'RatingText 五档评级',
  summary:
    '分析师评级、技术评级结论的单元格写法：图标加文字，强力买入双上箭头、买入单上箭头、中性等号、卖出单下箭头、强力卖出双下箭头；买入档取涨色、卖出档取跌色（跟 data-updown），中性不着色。照 TradingView 选股器「分析师评级」列（主会话 2026-11-15 登录态实测），实现原创。放进 DataGrid 的 custom 列里用（见 FilterBar 页的选股器）。',
  exports: ['RatingText'],
  props: [
    {
      part: 'RatingText',
      note: '其余属性透传给 span。',
      rows: [
        { name: 'level', type: "'strong-sell' | 'sell' | 'neutral' | 'buy' | 'strong-buy'", desc: '五档。' },
        { name: 'children', type: 'string', desc: '档名，由调用方传（包里不带语言）。' },
      ],
    },
  ],
  states: [
    '买入、强力买入：涨色；卖出、强力卖出：跌色；中性：继承周围字色。',
    '方向不只靠颜色：图标一至两层箭头表示强弱。',
  ],
  donts: [
    '不要自己拼箭头字符着色；用这个件，涨跌色才会跟 data-updown。',
    '不要只写档名不给图标：方向与强弱靠箭头层数，不只靠颜色。',
    '不要拿它写涨跌幅：那是 ChangeText。',
  ],
  composition: 'RatingText（内部：lucide 图标）；放在 DataGrid 的 custom 列 cell 里',
  keys: [],
  guidance: {
    aliases: ['Analyst Rating', 'Recommendation', 'Rating badge', 'Consensus rating'],
    use: ['选股器里的分析师评级列。', '技术评级的单元格结论。'],
    avoid: ['要同时看分数、买卖计数与指标明细时用 technical-rating。', '表示必要条件是否满足用 consensus-block。'],
    a11y: ['档位写在文字里，图标是装饰（aria-hidden）。', '强弱靠一或两层箭头，不只靠颜色。'],
  },
} satisfies DocPage
