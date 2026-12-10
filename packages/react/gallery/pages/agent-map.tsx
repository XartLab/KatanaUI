// SPDX-License-Identifier: MIT
// AgentMap 的文档页（#373 模块 B）：模拟一夜的自动化（固定种子 7，实时开关打开时每 1.2 秒走一步），和一组最坏情况。
// 单独一个文件，不跟「动效」分组的其它页挤在 motion-effects.tsx 里（模块 A 同时在改那个文件）。
import { GitCommitHorizontal, Plus, RefreshCw, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AgentMap, type AgentMapCounter, type AgentMapLabels } from '../../src/index.ts'
import { LiveToggle } from '../LiveToggle.tsx'
import {
  advanceAgentMapSim,
  SIM_COLS,
  SIM_ROWS,
  SIM_SEED,
  startAgentMapSim,
  WORST_ACTIVITY,
  WORST_COLS,
  WORST_COUNTERS,
  WORST_ROWS,
  worstAgents,
  worstCells,
} from '../agent-map-sim.ts'
import { useLiveTicker } from '../live-sim.ts'
import { Row } from './parts.tsx'

/** 示例标题在上、件在下（Row 把标题放左边，会把件挤窄）。 */
function Case({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="gal-stack" style={{ gap: 6, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      {children}
    </div>
  )
}

const LIVE_LABELS = { group: '数据刷新', live: '实时', paused: '暂停' }

export const AGENT_MAP_LABELS: AgentMapLabels = {
  title: 'Automation map',
  activity: 'Recent activity',
  states: { idle: 'idle', running: 'running', changed: 'changed', error: 'error' },
  more: (count) => `+${count}`,
  empty: 'No cells to draw.',
}

const ICONS: Record<string, ReactNode> = {
  fixes: <RefreshCw />,
  additions: <Plus />,
  errors: <TriangleAlert />,
}
const withIcons = (counters: readonly AgentMapCounter[]) => counters.map((c) => ({ ...c, icon: ICONS[c.id] }))

function AgentMapLive() {
  const { state } = useLiveTicker(() => startAgentMapSim(), advanceAgentMapSim, { intervalMs: 1200, seed: SIM_SEED })
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <div className="gal-stack" style={{ gap: 8 }}>
      <AgentMap
        cells={state.grid}
        cols={SIM_COLS}
        rows={SIM_ROWS}
        agents={state.agents}
        counters={withIcons(state.counters)}
        activity={state.activity}
        maxActivity={3}
        selected={selected}
        onSelectedChange={setSelected}
        labels={AGENT_MAP_LABELS}
      />
      <span className="gal-note" data-testid="agent-map-selected">
        选中：{selected ?? '—'}
      </span>
    </div>
  )
}

const WORST_AGENTS = worstAgents()
const WORST_CELLS = worstCells()

export function AgentMapDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="agent-map" style={{ width: '100%', gap: 16 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <span className="gal-note">
          模拟一夜的自动化（固定种子 7）：在跑的参与者走 1 到 3 格、身后留下新改动，计数往上，新动态推到最前。Tab
          在参与者之间走，回车选中；悬停或聚焦时其余变暗。
        </span>
      </Row>
      <Case name="模拟（44 × 30，8 个参与者，固定种子 7）">
        <AgentMapLive />
      </Case>
      <Case name="最坏情况：20 个挤在左上 4 × 4 格、超长名字、10 亿与负数的计数、9 条超长动态；空数据；坐标是 NaN">
        <div data-gallery-worst="" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
          <AgentMap
            cells={WORST_CELLS}
            cols={WORST_COLS}
            rows={WORST_ROWS}
            agents={WORST_AGENTS}
            counters={withIcons(WORST_COUNTERS)}
            activity={WORST_ACTIVITY}
            maxActivity={4}
            labels={AGENT_MAP_LABELS}
          />
          <AgentMap cells={[]} agents={[]} labels={AGENT_MAP_LABELS} />
          <AgentMap
            cells={[]}
            cols={20}
            rows={8}
            agents={[{ id: 'nan', name: 'bad coords', x: Number.NaN, y: 1, state: 'error' }]}
            counters={[{ id: 'c', value: Number.NaN, label: 'missing', icon: <GitCommitHorizontal /> }]}
            labels={AGENT_MAP_LABELS}
          />
        </div>
      </Case>
    </div>
  )
}
