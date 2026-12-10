// SPDX-License-Identifier: MIT
import { Button } from '../../src/index'
import { TactilePress } from '../../src/motion/surface/tactile-press.tsx'

export function TactilePressUsage() {
  return (
    <div style={{ display: 'flex', gap: 20, padding: 16 }}>
      <TactilePress>
        <Button>Raised</Button>
      </TactilePress>
      <TactilePress variant="keycap">
        <Button>Keycap</Button>
      </TactilePress>
      <TactilePress variant="soft">
        <Button variant="ghost">Soft</Button>
      </TactilePress>
    </div>
  )
}
