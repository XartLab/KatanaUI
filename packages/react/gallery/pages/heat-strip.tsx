// SPDX-License-Identifier: MIT
// HeatStrip 行内热力条的文档站演示：数据都是编的，不是行情。顺序 / 共用刻度 / 对数 / 发散 / 最坏情况。
import { HeatStrip } from '../../src/quotes'
import { HeatStripUsage } from '../usage/HeatStripUsage.tsx'

const ROWS: readonly { name: string; days: readonly (number | null)[] }[] = [
  { name: '示例机器人', days: [0, 1, 0, 2, 3, 2, 4, 6, 5, 8, 7, 9, 6, 8, 11, 10, 12, 9, 13, 14] },
  { name: '示例算力', days: [6, 8, 7, 9, 10, 8, 6, 5, 7, 6, 4, 5, 3, 4, 6, 5, 7, 8, 6, 9] },
  { name: '示例军工', days: [5, 6, 4, 3, 2, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1] },
]
const DAILY = [1.2, -0.8, 2.6, 3.1, -2.2, -0.4, 0, 0.9, 4.8, -3.6, 1.1, -1.5, 0.3, 2.2, -0.2, 5.1, -4.4, 0.7, 1.9, 3.4]
// 最坏情况：一格上千、零、缺、单格、空。
const WORST = [0, 1, 1200, 3, null, null, 0, 5, 980, 2, 0, 0, 1, 4, 3, 6, 2, 0, 1, 1500]

export function HeatStripDemo() {
  return (
    <div className="gal-stack">
      <p className="gal-note">
        示例数据：编出来的，不是行情。一格一天，最右是今天（顶上一道标记）；空心格是没数据，不是 0。
      </p>
      <HeatStripUsage />
      <p className="gal-note">几行共用一个 max（14）才可比：</p>
      <div data-testid="heat-strip-shared" className="gal-stack">
        {ROWS.map((row) => (
          <span key={row.name} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ width: 80 }}>{row.name}</span>
            <HeatStrip values={row.days} max={14} label={`${row.name} 近 20 日涨停热度，今天 ${row.days.at(-1)} 只`} />
          </span>
        ))}
      </div>
      <p className="gal-note">发散（mode="diverging"）：每日涨跌，正负各三档，跟 data-updown 换红绿：</p>
      <HeatStrip values={DAILY} mode="diverging" label="近 20 日每日涨跌，今天 +3.4%" />
      <p className="gal-note">最坏情况：一格上千、零、连续缺两天；线性（上）一格独亮，对数（下）分得出低值：</p>
      <div data-testid="heat-strip-worst" className="gal-stack">
        <HeatStrip values={WORST} label="线性刻度，今天 1500" />
        <HeatStrip values={WORST} log label="对数刻度，今天 1500" />
        <HeatStrip values={[7]} label="只有一天，7" />
        <HeatStrip values={[]} label="没有数据" />
      </div>
    </div>
  )
}
