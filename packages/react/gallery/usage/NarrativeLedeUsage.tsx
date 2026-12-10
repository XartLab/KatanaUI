// SPDX-License-Identifier: MIT
import { NarrativeLede } from '../../src/blocks/narrative-lede/narrative-lede.tsx'

export function NarrativeLedeUsage() {
  return (
    <div style={{ width: 600 }}>
      <NarrativeLede
        segments={[
          '14:27，盘中。上证 ',
          { kind: 'value', text: '3 412.58' },
          { kind: 'spark', values: [100, 99.8, 99.9, 99.6, 99.7, 100.1, 100.3, 100.42], label: '上证午后走高' },
          { kind: 'value', text: '+0.42%', tone: 'up' },
          '。五个策略里一个',
          { kind: 'value', text: '越限', tone: 'danger' },
          { kind: 'ref', id: 'lede-usage-note', mark: '1' },
          '。',
        ]}
      />
    </div>
  )
}
