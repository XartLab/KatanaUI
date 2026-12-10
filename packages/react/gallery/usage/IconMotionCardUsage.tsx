// SPDX-License-Identifier: MIT
import { Layers, PenTool } from 'lucide-react'
import { useState } from 'react'
import { IconMotionCard } from '../../src/motion/surface/icon-motion-card.tsx'

export function IconMotionCardUsage() {
  const [picked, setPicked] = useState('Layers')
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <IconMotionCard
        description="Pen and paths"
        icon={<PenTool />}
        label="Vector"
        onSelectedChange={() => setPicked('Vector')}
        selected={picked === 'Vector'}
      />
      <IconMotionCard
        description="Groups and masks"
        icon={<Layers />}
        label="Layers"
        onSelectedChange={() => setPicked('Layers')}
        selected={picked === 'Layers'}
      />
    </div>
  )
}
