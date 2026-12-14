// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 440,
  id: 'net-buy-bar',
  group: 'quant',
  cardHeight: 400,
  title: 'NetBuyBar 龙虎榜净买居中条（A 股）',
  summary:
    '开盘啦「实时 / 深度龙虎榜」对照（#11）：一行一只上榜票：徽标与代码、涨跌幅、零轴居中的净买条（净买往右、净卖往左，6px 高）、净买额（带正负号）、买入与卖出合计，行下一行小字写上榜原因；点开一行摊开席位对照：左买入前几、右卖出前几，每席一根 4px 条（按这只票的席位最大额）与金额，机构席位带「机构」描边 Tag。零轴条与对称刻度照 AttributionBars 的模型（刻度 = 最大 |净买| 向上取到一位有效数字）。',
  exports: ['NetBuyBar'],
  propParts: [
    {
      part: 'NetBuyBar',
      note: '上榜个股 DragonTigerItem、席位 DragonSeat 见类型；净买额由调用方给（买入 − 卖出），件不重算。',
    },
  ],
  states: [
    '颜色：净买与买入席位 --k-tone-up，净卖与卖出席位 --k-tone-down；根上 data-updown="cn" 时就是买红卖绿。条用 60% 混透明，数字实色。',
    '展开：行底换选中色、左侧 2px 主文字色竖条，aria-expanded 报状态；没有席位数据的行点了不展开。',
    '刻度说明写在列头中间（labels.scale），只写一处。',
    '空：items 为空时画空态文字。',
  ],
  donts: ['买卖颜色不要写死红绿，走 tone（data-updown 切）。', '不要把席位排序塞进件里，席位次序照调用方给的。'],
  composition:
    'NetBuyBar\n  列头：名称 | 涨跌幅 | 刻度说明 | 净买 | 买入 | 卖出\n  list\n    行（button，aria-expanded）：徽标 + 代码 + 名称 | 涨跌幅 | 零轴条 | 净买 | 买入 | 卖出\n    上榜原因\n    席位对照：买入前五 | 卖出前五（席位名 + 机构 Tag | 条 | 金额）',
  keys: [
    ['Tab', '在行间移动'],
    ['Enter / Space', '展开或收起这一行的席位'],
  ],
} satisfies DocPage
