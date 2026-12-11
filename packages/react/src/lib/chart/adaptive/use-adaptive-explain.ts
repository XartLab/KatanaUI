// SPDX-License-Identifier: MIT
// 图表自适应解释的钩子（实验，#396）：默认关闭；开了以后每类图一份偏好存在用户本地（同 use-persisted-state，默认 localStorage），不回传。
// 用户明确的操作当场生效（这次挂载里的覆盖，不存）；学到的只决定下次打开时的默认档。
// 硬约束（变矮三档）压在两者上面；这一档不画标注时反馈不记（用户看不到标注，也就没在对它表态）。
import { useCallback, useMemo, useState } from 'react'
import type { ChartTierParts } from '../chart-kit/use-chart-tier.ts'
import { usePersistedState, type StorageLike } from '../../use-persisted-state.ts'
import { DENSITIES, explain, type Density, type ExplainLevel, type Explanation } from './explain-model.ts'
import {
  constrain,
  DEFAULT_DENSITY,
  DEFAULT_LEVEL,
  emptyPreference,
  isPreference,
  learn,
  learned,
  type Preference,
  type Signal,
} from './learner.ts'
import type { ChartSemantics } from './semantics.ts'

/** 存档版本：偏好的形状变了就加一，旧的当没学过。 */
export const ADAPTIVE_STORE_VERSION = 1
export const adaptiveStoreKey = (kind: string) => `katana-ui:adaptive-explain:${kind}`

export type AdaptiveExplainOptions = {
  semantics: ChartSemantics
  values: readonly (number | null)[]
  /** 这一档画哪几样（useChartTier 给的）。 */
  parts: ChartTierParts
  /** 实验开关；关着时永远是默认档，反馈不记。 */
  enabled?: boolean
  storage?: StorageLike
}

export type AdaptiveExplain = {
  explanation: Explanation
  /** 压了硬约束、实际在画的档。 */
  level: ExplainLevel
  density: Density
  record: (signal: Signal) => void
  /** 清掉这类图学到的东西。 */
  reset: () => void
  /** 记过几次反馈（给设置页显示）。 */
  samples: number
}

const stepDensity = (d: Density, step: 1 | -1): Density =>
  DENSITIES[Math.min(DENSITIES.length - 1, Math.max(0, DENSITIES.indexOf(d) + step))]!

export function useAdaptiveExplain({
  semantics,
  values,
  parts,
  enabled = false,
  storage,
}: AdaptiveExplainOptions): AdaptiveExplain {
  const initial = useMemo(() => emptyPreference(), [])
  const [pref, setPref, reset] = usePersistedState<Preference>(adaptiveStoreKey(semantics.kind), initial, {
    version: ADAPTIVE_STORE_VERSION,
    storage,
    validate: isPreference,
  })
  const [override, setOverride] = useState<{ level?: ExplainLevel; density?: Density }>({})
  const fallback = enabled ? learned(pref) : { level: DEFAULT_LEVEL, density: DEFAULT_DENSITY }
  const current = { level: override.level ?? fallback.level, density: override.density ?? fallback.density }
  const { level: currentLevel, density: currentDensity } = current
  const { level, density } = constrain(current, parts)
  const explanation = useMemo(() => explain(semantics, values, level, density), [semantics, values, level, density])
  const record = useCallback(
    (signal: Signal) => {
      if (!enabled || !parts.annotations) return
      setPref((previous) => learn(previous, signal, { level: currentLevel, density: currentDensity }))
      if (signal.type === 'setLevel') setOverride((o) => ({ ...o, level: signal.level }))
      else if (signal.type !== 'keep')
        setOverride((o) => ({ ...o, density: stepDensity(currentDensity, signal.type === 'more' ? 1 : -1) }))
    },
    [enabled, parts.annotations, setPref, currentLevel, currentDensity],
  )
  const clear = useCallback(() => {
    setOverride({})
    reset()
  }, [reset])
  return { explanation, level, density, record, reset: clear, samples: Math.round(pref.n) }
}
