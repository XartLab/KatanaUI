// SPDX-License-Identifier: MIT
// #387 PixelGrow 的演示：灵感 Soumik 的 pixel daisy，图换成我们自己的单色加一点强调色。
import { useEffect, useState, type CSSProperties } from 'react'
import { Button, MotionPreference, PixelGrow } from '../../src/index.ts'
import { LiveToggle } from '../LiveToggle.tsx'
import { useLiveEnabled } from '../live-sim.ts'
import { Cell, Row } from './parts.tsx'

const LIVE_LABELS = { group: '自动播放', live: '实时', paused: '暂停' }

export const DAISY = [
  '.....ppp.....',
  '..pp.ppp.pp..',
  '..ppqqqqqpp..',
  '....qyyyq....',
  '.ppqyooyyqpp.',
  '.ppqyoooyqpp.',
  '.ppqyyoyyqpp.',
  '....qyyyq....',
  '..ppqqqqqpp..',
  '..pp.ppp.pp..',
  '.....ppp.....',
  '......g......',
  '......g......',
  '....l.g......',
  '....llg......',
  '......g......',
  '......g......',
]
export const DAISY_PALETTE = {
  p: 'var(--k-content-tertiary-foreground)',
  q: 'var(--k-content-secondary-foreground)',
  y: 'var(--k-content-primary-foreground)',
  o: 'var(--accent)',
  g: 'var(--k-content-secondary-foreground)',
  l: 'var(--k-content-tertiary-foreground)',
}
const GLYPH = ['kk...kk', 'kk..kk.', 'kk.kk..', 'kkkk...', 'kk.kk..', 'kk..kk.', 'kk...kk']
const GLYPH_PALETTE = { k: 'var(--k-content-primary-foreground)' }
const ISLANDS = ['a......a', '........', '...aa...', '...aa...', '........', 'a......a']
const ISLAND_PALETTE = { a: 'var(--accent)' }

const GRID: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
  gap: 12,
  width: '100%',
  maxWidth: 960,
}
const FRAME: CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  minHeight: 240,
  padding: 16,
  border: '1px solid var(--line-100)',
  background: 'var(--k-surface-base-background)',
}

export function PixelGrowDemo() {
  const [round, setRound] = useState(0)
  const [sound, setSound] = useState(false)
  const [live] = useLiveEnabled()
  useEffect(() => {
    if (!live) return
    const timer = window.setInterval(() => setRound((n) => n + 1), 5200)
    return () => window.clearInterval(timer)
  }, [live])
  return (
    <div className="gal-stack" data-gallery-motion="pixel-grow" style={{ width: '100%', maxWidth: 960 }}>
      <Row>
        <LiveToggle labels={LIVE_LABELS} />
        <Button size="sm" onClick={() => setRound((n) => n + 1)}>
          重播
        </Button>
        <Button aria-pressed={sound} size="sm" onClick={() => setSound((on) => !on)}>
          {sound ? '声音：开' : '声音：关'}
        </Button>
        <span className="gal-note">
          顺序是算出来的：8 邻接广度优先，步数 = 到种子格的最短格数，同一步从正上方顺时针；第 i 格晚 i 个 --stagger。
        </span>
      </Row>
      <div style={GRID}>
        <Cell name="从下长（默认）：茎 → 花心 → 花瓣">
          <div style={FRAME}>
            <PixelGrow art={DAISY} key={round} label="一朵像素花" palette={DAISY_PALETTE} sound={sound} />
          </div>
        </Cell>
        <Cell name="蓝图：编号 + 网格">
          <div style={FRAME}>
            <PixelGrow
              art={DAISY}
              cell={16}
              grid
              key={round}
              label="带编号的像素花"
              palette={DAISY_PALETTE}
              showOrder
            />
          </div>
        </Cell>
        <Cell name="从中心长 · 字形 · 慢一倍">
          <div style={FRAME}>
            <PixelGrow
              art={GLYPH}
              cell={18}
              from="center"
              key={round}
              label="字母 K"
              pace={2}
              palette={GLYPH_PALETTE}
            />
          </div>
        </Cell>
        <Cell name="定格：长到 0.4（still）">
          <div style={FRAME}>
            <PixelGrow
              art={DAISY}
              cell={16}
              grid
              label="长到一半的像素花"
              palette={DAISY_PALETTE}
              showOrder
              still={0.4}
            />
          </div>
        </Cell>
        <Cell name="减少动态效果：直接出现">
          <div style={FRAME}>
            <MotionPreference value="reduce">
              <PixelGrow art={DAISY} key={round} label="像素花" palette={DAISY_PALETTE} />
            </MotionPreference>
          </div>
        </Cell>
        <Cell name="最坏情况：不连通的几块、只有一格、空图">
          <div style={{ ...FRAME, gap: 16 }}>
            <PixelGrow
              art={ISLANDS}
              cell={16}
              from="center"
              grid
              key={round}
              label="几块"
              palette={ISLAND_PALETTE}
              showOrder
            />
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <PixelGrow art={['a']} cell={16} key={round} label="一格" palette={ISLAND_PALETTE} />
              <PixelGrow art={[]} label="空图" palette={ISLAND_PALETTE} />
            </div>
          </div>
        </Cell>
      </div>
    </div>
  )
}
