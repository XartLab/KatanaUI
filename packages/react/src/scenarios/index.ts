// SPDX-License-Identifier: MIT
// @katana-ui/react/scenarios：带种子的确定性行情场景（#347 S1）。给文档站演示、组件截图、性质检查共用；全是编出来的数据，不是行情。
//
//   import { scenario, scenarioIds } from '@katana-ui/react/scenarios'
//   const s = scenario('cn-limit-up-seal', { seed: 7 })   // s.bars、s.events、s.instrument

import { SCENARIOS, scenario } from './build.ts'
import type { ScenarioBar, ScenarioId } from './types.ts'

export { scenario }
export { checkScenario } from './check.ts'
export { fromTicks, limitBand, makeRng, toTicks, type Rng } from './rules.ts'
export type * from './types.ts'

/** 全部场景的 id，顺序就是文档站下拉的顺序。 */
export const scenarioIds = Object.keys(SCENARIOS) as ScenarioId[]

/** 场景目录：id、标题、一句话说明，给下拉与文档用（不生成数据）。 */
export const scenarioCatalog = scenarioIds.map((id) => ({ id, title: SCENARIOS[id].title, note: SCENARIOS[id].note }))

/** 换成小 K 线等件要的蜡烛：停牌的根丢掉（这些件把缺值当「不画」）。 */
export function toCandles(s: { bars: readonly ScenarioBar[] }) {
  return s.bars.flatMap((bar) =>
    bar.open === null || bar.high === null || bar.low === null || bar.close === null
      ? []
      : [
          {
            open: bar.open,
            high: bar.high,
            low: bar.low,
            close: bar.close,
            time: new Date(bar.time * 1000).toISOString(),
          },
        ],
  )
}
