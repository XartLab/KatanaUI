// SPDX-License-Identifier: MIT
import { AgentMap, type AgentMapLabels } from '../../src/index'

// A 12 × 8 field, row-major; unlisted rows are idle.
const I = 'idle' as const
const R = 'running' as const
const C = 'changed' as const
const E = 'error' as const
const cells = [
  [I, I, C, C, I, I, I, I, I, I, I, I],
  [I, R, R, R, I, I, I, C, I, I, I, I],
  [I, R, R, R, I, I, I, I, I, E, I, I],
  [I, R, R, R, I, I, C, I, I, I, I, I],
  [I, I, I, I, I, I, I, I, R, R, R, I],
  [I, I, C, I, I, I, I, I, R, R, R, I],
  [I, I, I, I, I, I, I, I, R, R, R, I],
]

// Every visible or spoken string comes from you; the package ships no language.
const labels: AgentMapLabels = {
  title: 'Automation map',
  activity: 'Recent activity',
  states: { idle: 'idle', running: 'running', changed: 'changed', error: 'error' },
  more: (count) => `+${count}`,
  empty: 'No cells to draw.',
}

export function AgentMapUsage() {
  return (
    <AgentMap
      cells={cells}
      rows={8}
      pitch={10}
      agents={[
        { id: 'grid', name: 'grid-mm', x: 2, y: 2, state: 'running' },
        { id: 'risk', name: 'risk-guard', x: 9, y: 2, state: 'error' },
        { id: 'basis', name: 'basis-arb', x: 9, y: 5, state: 'running' },
      ]}
      counters={[
        { id: 'fixes', value: 1896, label: 'fixes' },
        { id: 'additions', value: 2550, label: 'additions' },
      ]}
      activity={[
        { id: 'a2', who: 'basis-arb', verb: 'tuned', what: 'ETH basis curve', at: '02:15' },
        { id: 'a1', who: 'risk-guard', verb: 'halted at', what: 'risk limit v3', at: '02:14' },
      ]}
      labels={labels}
    />
  )
}
