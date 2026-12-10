// SPDX-License-Identifier: MIT
import { HoloDepth, type HoloDepthLabels, type HoloDepthSnapshot } from '../../src/index'

// Three made-up moments, oldest first; sizes are per level, not cumulative.
const snapshots: HoloDepthSnapshot[] = [
  { mid: 403.18, bid: [120, 90, 160, 80], ask: [110, 140, 70, 90] },
  { mid: 403.21, bid: [130, 100, 150, 90], ask: [100, 150, 260, 80] },
  { mid: 403.24, bid: [110, 120, 140, 70], ask: [90, 160, 310, 100] },
]

// Every visible string comes from you; the package ships no language.
export const HOLO_DEPTH_LABELS: HoloDepthLabels = {
  title: 'HOLO · DEPTH',
  simBadge: 'SIM',
  note: 'NOT MARKET DATA',
  feed: 'FEED',
  book: 'BOOK',
  bidSize: 'BID SIZE',
  askSize: 'ASK SIZE',
  imbalance: 'IMBALANCE',
  mid: 'MID',
  depth: 'DEPTH',
  levels: 'LEVELS',
  snapshots: 'SNAPSHOTS',
  wall: 'WALL',
  tape: 'TAPE',
  last: 'LAST',
  empty: 'No snapshots to draw.',
}

export function HoloDepthUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <HoloDepth
        snapshots={snapshots}
        levels={4}
        walls={[{ side: 'ask', level: 3, label: 'ASK WALL · L3' }]}
        symbol="600519.XSHG"
        labels={HOLO_DEPTH_LABELS}
        feed={[['SOURCE', 'SIMULATED']]}
      />
    </div>
  )
}
