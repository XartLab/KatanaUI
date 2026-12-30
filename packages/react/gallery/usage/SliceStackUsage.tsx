// SPDX-License-Identifier: MIT
import { SliceStack } from '../../src/index'
import { TILTROTOR, TILTROTOR_PALETTE } from '../assets/tiltrotor.ts'

export function SliceStackUsage() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'end' }}>
      <SliceStack pose={{ angle: -0.5, scale: 2 }} label="Tiltrotor" layers={TILTROTOR} palette={TILTROTOR_PALETTE} />
      <SliceStack
        pose={{ angle: -0.5, scale: 2, explode: 1, explodeGap: 5 }}
        layers={TILTROTOR}
        palette={TILTROTOR_PALETTE}
      />
    </div>
  )
}
