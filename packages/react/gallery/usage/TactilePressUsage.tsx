// SPDX-License-Identifier: MIT
import { Button, TactilePress } from '../../src/index'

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
