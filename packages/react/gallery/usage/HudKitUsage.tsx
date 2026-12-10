// SPDX-License-Identifier: MIT
import { HudBrackets, HudCallout, HudLayer, HudPanel, HudReadout, HudRings, HudScan, HudStage } from '../../src/index'

// A stage with three layers: rings far back, a readout card in the middle, a framed price up front.
// Every string comes from you; the kit ships no language. The dark deck colours read the tone's --hud-* variables.
export function HudKitUsage() {
  return (
    <HudStage
      aria-label="Order book HUD"
      as="section"
      tone="cyan"
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        maxWidth: 560,
        aspectRatio: '16 / 9',
        background: 'radial-gradient(75% 75% at 55% 62%, var(--hud-deep), var(--hud-void))',
      }}
    >
      <HudLayer depth={0.35} style={{ position: 'absolute', left: '25%', right: '25%', bottom: '6%' }}>
        <HudRings />
      </HudLayer>
      <HudLayer depth={0.7} style={{ position: 'absolute', top: '10%', left: '6%', width: 220 }}>
        <HudPanel skew={4} title="BOOK · 600519.XSHG">
          <HudReadout
            rows={[
              ['BID SIZE', '1905'],
              ['ASK SIZE', '1723'],
              ['MID', '1712.40'],
            ]}
          />
        </HudPanel>
      </HudLayer>
      <HudLayer depth={0.7} style={{ position: 'absolute', right: '8%', top: '52%' }}>
        <HudBrackets lockKey="600519.XSHG">
          <span style={{ color: 'var(--hud-ink)', font: '400 24px / 1 var(--font-mono)' }}>1712.40</span>
        </HudBrackets>
      </HudLayer>
      <HudCallout label="LAST 1712.40" x={0.5} y={0.72} units="fraction" />
      <HudScan />
    </HudStage>
  )
}
