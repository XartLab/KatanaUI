// SPDX-License-Identifier: MIT
import { MonitorLabel, SectorDial } from '../../src/index'

export function SectorDialUsage() {
  return (
    <SectorDial
      sectors={['Cortex · 01', 'Relay · 02', 'Lattice · 03']}
      node={'NODE\n01'}
      corners={{
        topLeft: <MonitorLabel caption="on node-01 master">Ring scan</MonitorLabel>,
        topRight: (
          <MonitorLabel kind="counter" caption="Time remaining to purge">
            118,400.20
          </MonitorLabel>
        ),
        bottomLeft: <MonitorLabel>Sector no. 318</MonitorLabel>,
        bottomRight: (
          <MonitorLabel kind="counter" caption="Time since scan">
            6.00
          </MonitorLabel>
        ),
      }}
    />
  )
}
